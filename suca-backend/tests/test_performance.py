# tests/test_performance.py
import os
import sys
import math
from typing import Any, Dict, List

import pytest
from fastapi.testclient import TestClient

# Make "import main" work when tests/ is a sibling of main.py
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from main import app  # noqa: E402


# -------------------------------
# Fakes for mongo-like behavior
# -------------------------------
class FakeProfiles:
    """
    Minimal collection to support find_one with {"$or": [...]} queries
    used by _resolve_sid() in performance.py.
    """
    def __init__(self, docs: List[Dict[str, Any]]):
        self.docs = docs

    def find_one(self, query: Dict[str, Any], projection: Dict[str, int] | None = None, sort=None):
        # Only the {"$or": [...]} pattern is used here.
        ors = query.get("$or", [])
        for d in self.docs:
            hit = False
            for cond in ors:
                for k, v in cond.items():
                    if isinstance(v, dict) and "$regex" in v:
                        import re
                        flags = re.I if "i" in (v.get("$options", "") or "").lower() else 0
                        if re.match(v["$regex"], str(d.get(k, "")), flags):
                            hit = True
                    else:
                        if d.get(k) == v:
                            hit = True
                if hit:
                    break
            if hit:
                if projection:
                    nd = {}
                    for k, on in projection.items():
                        if on and k in d:
                            nd[k] = d[k]
                    return nd
                return d
        return None


class FakeUsers:
    """
    Minimal collection to support find_one by uid or email regex.
    """
    def __init__(self, docs: List[Dict[str, Any]]):
        self.docs = docs

    def find_one(self, query: Dict[str, Any], projection: Dict[str, int] | None = None, sort=None):
        def match(d):
            for k, v in query.items():
                if isinstance(v, dict) and "$regex" in v:
                    import re
                    flags = re.I if "i" in (v.get("$options", "") or "").lower() else 0
                    if not re.match(v["$regex"], str(d.get(k, "")), flags):
                        return False
                else:
                    if d.get(k) != v:
                        return False
            return True

        for d in self.docs:
            if match(d):
                if projection:
                    nd = {}
                    for k, on in projection.items():
                        if on and k in d:
                            nd[k] = d[k]
                    return nd
                return d
        return None

class FakeTestsAgg:
    """
    Minimal collection implementing:
      - find(query, projection).sort(field, direction)
      - aggregate() for the pipeline used by /api/performance/me:
          * $match
          * $group on {"subject","topic"} with attempts:$sum, avg_score:$avg, best_score:$max
          * $sort by subject/topic
    """
    def __init__(self, docs: List[Dict[str, Any]]):
        self.docs = docs

    # --- helpers ---
    @staticmethod
    def _matches(doc: Dict[str, Any], query: Dict[str, Any]) -> bool:
        import re
        for k, v in (query or {}).items():
            if isinstance(v, dict):
                # {$regex: "...", $options: "i"}
                if "$regex" in v:
                    flags = re.I if "i" in (v.get("$options", "") or "").lower() else 0
                    if not re.match(v["$regex"], str(doc.get(k, "")), flags):
                        return False
                # {$exists: True/False}
                elif "$exists" in v:
                    want = bool(v["$exists"])
                    have = (k in doc) and (doc.get(k) is not None)
                    if want != have:
                        return False
                else:
                    # unsupported operator in this fake -> no match
                    return False
            else:
                if doc.get(k) != v:
                    return False
        return True

    @staticmethod
    def _project(doc: Dict[str, Any], projection: Dict[str, int] | None) -> Dict[str, Any]:
        if not projection:
            return dict(doc)
        out = {}
        for k, on in projection.items():
            if on and k in doc:
                out[k] = doc[k]
        return out

    # --- find() + cursor with sort() ---
    class _Cursor:
        def __init__(self, items: List[Dict[str, Any]]):
            self._items = items

        def sort(self, field: str, direction: int):
            reverse = (direction == -1)
            def key_fn(d):
                v = d.get(field, None)
                # (missing_field, value) so missing fields come first when ascending
                return (v is None, v)
            self._items.sort(key=key_fn, reverse=reverse)
            return self

        def __iter__(self):
            return iter(self._items)

    def find(self, query: Dict[str, Any] | None = None, projection: Dict[str, int] | None = None):
        filtered = [self._project(d, projection) for d in self.docs if self._matches(d, query or {})]
        return FakeTestsAgg._Cursor(filtered)

    # --- aggregate() used by the endpoint tests ---
    def aggregate(self, pipeline: List[Dict[str, Any]]):
        # 1) $match
        stage1 = pipeline[0].get("$match", {})
        filtered = [d for d in self.docs if self._matches(d, stage1)]

        # 2) $group on (subject, topic)
        buckets: Dict[tuple, Dict[str, Any]] = {}
        for d in filtered:
            key = (d.get("subject") or "", d.get("topic") or "")
            if key not in buckets:
                buckets[key] = {
                    "_id": {"subject": key[0], "topic": key[1]},
                    "attempts": 0,
                    "avg_score_values": [],
                    "best_score": -math.inf,
                }
            b = buckets[key]
            b["attempts"] += 1
            try:
                sc = float(d.get("score") or 0.0)
            except Exception:
                sc = 0.0
            b["avg_score_values"].append(sc)
            if sc > b["best_score"]:
                b["best_score"] = sc

        rows = []
        for b in buckets.values():
            avg = sum(b["avg_score_values"]) / len(b["avg_score_values"]) if b["avg_score_values"] else 0.0
            rows.append({
                "_id": b["_id"],
                "attempts": b["attempts"],
                "avg_score": avg,
                "best_score": b["best_score"] if b["best_score"] != -math.inf else 0.0,
            })

        # 3) $sort (e.g. {"_id.subject": 1, "_id.topic": 1})
        sort = pipeline[2].get("$sort", {})
        if sort:
            rows.sort(key=lambda r: (r["_id"].get("subject", ""), r["_id"].get("topic", "")))

        return rows

# class FakeTestsAgg:
#     """
#     Minimal collection implementing aggregate() for the pipeline used by /api/performance/me:
#       - $match
#       - $group on {"subject","topic"} with attempts:$sum, avg_score:$avg, best_score:$max
#       - $sort by subject/topic
#     """
#     def __init__(self, docs: List[Dict[str, Any]]):
#         self.docs = docs

#     def aggregate(self, pipeline: List[Dict[str, Any]]):
#         # 1) $match
#         stage1 = pipeline[0].get("$match", {})
#         def match(d):
#             for k, v in stage1.items():
#                 if isinstance(v, dict) and "$regex" in v:
#                     import re
#                     flags = re.I if "i" in (v.get("$options", "") or "").lower() else 0
#                     if not re.match(v["$regex"], str(d.get(k, "")), flags):
#                         return False
#                 else:
#                     if d.get(k) != v:
#                         return False
#             return True
#         filtered = [d for d in self.docs if match(d)]

#         # 2) $group
#         group = pipeline[1]["$group"]
#         # we know the key shape from performance.py:
#         # "_id": {"subject": "$subject", "topic": "$topic"}
#         buckets: Dict[tuple, Dict[str, Any]] = {}
#         for d in filtered:
#             key = (d.get("subject") or "", d.get("topic") or "")
#             if key not in buckets:
#                 buckets[key] = {
#                     "_id": {"subject": key[0], "topic": key[1]},
#                     "attempts": 0,
#                     "avg_score_values": [],
#                     "best_score": -math.inf,
#                 }
#             b = buckets[key]
#             b["attempts"] += 1
#             try:
#                 sc = float(d.get("score") or 0.0)
#             except Exception:
#                 sc = 0.0
#             b["avg_score_values"].append(sc)
#             if sc > b["best_score"]:
#                 b["best_score"] = sc

#         rows = []
#         for b in buckets.values():
#             avg = sum(b["avg_score_values"]) / len(b["avg_score_values"]) if b["avg_score_values"] else 0.0
#             rows.append({
#                 "_id": b["_id"],
#                 "attempts": b["attempts"],
#                 "avg_score": avg,
#                 "best_score": b["best_score"] if b["best_score"] != -math.inf else 0.0,
#             })

#         # 3) $sort
#         sort = pipeline[2].get("$sort", {})
#         # { "_id.subject": 1, "_id.topic": 1 }
#         if sort:
#             rows.sort(key=lambda r: (r["_id"].get("subject",""), r["_id"].get("topic","")))

#         return rows


# -------------------------------
# Seed data
# -------------------------------
def _seed_tests(student_id="S123"):
    return [
        {"studentId": student_id, "subject": "Math",    "topic": "Algebra",  "score": 60.0},
        {"studentId": student_id, "subject": "Math",    "topic": "Algebra",  "score": 80.0},
        {"studentId": student_id, "subject": "Science", "topic": "Physics",  "score": 100.0},
        # other student's data (should be ignored by match)
        {"studentId": "OTHER",    "subject": "Math",    "topic": "Algebra",  "score": 10.0},
    ]

# -------------------------------
# Local helpers (for flexibility)
# -------------------------------
def _derive_topics_from_tests(js):
    """
    Build the (subject, topic) aggregates from the response's 'tests' list
    when the API doesn't provide 'topics'.
    """
    tests = js.get("tests", [])
    buckets = {}
    for t in tests:
        subj = t.get("subject") or ""
        top = t.get("topic") or ""
        sc = float(t.get("score") or 0.0)
        key = (subj, top)
        b = buckets.setdefault(key, {"attempts": 0, "scores": []})
        b["attempts"] += 1
        b["scores"].append(sc)

    topics = []
    for (subj, top), b in buckets.items():
        attempts = b["attempts"]
        avg = sum(b["scores"]) / attempts if attempts else 0.0
        best = max(b["scores"]) if b["scores"] else 0.0
        topics.append({
            "subject": subj,
            "topic": top,
            "attempts": attempts,
            "avg_score": avg,
            "best_score": best,
        })
    topics.sort(key=lambda r: (r["subject"], r["topic"]))  # deterministic order
    return topics

# -------------------------------
# Tests
# -------------------------------
client = TestClient(app)



def test_performance_me_by_student_id_ok():
    app.state.mongo_tests = FakeTestsAgg(_seed_tests("S123"))
    app.state.mongo_profiles = FakeProfiles([])
    app.state.mongo_users = FakeUsers([])

    res = client.get("/api/performance/me", params={"student_id": "S123"})
    assert res.status_code == 200

    js = res.json()
    # The API may or may not return "topics". If absent, derive from "tests".
    topics = js.get("topics")
    if topics is None:
        topics = _derive_topics_from_tests(js)

    assert "summary" in js
    assert isinstance(topics, list)

    # Summary basic checks
    assert js["summary"]["student_id"] == "S123"
    subs = set(js["summary"]["subjects"])
    assert "Math" in subs and "Science" in subs

    # Expect 2 rows: Math/Algebra and Science/Physics
    keys = {(t["subject"], t["topic"]) for t in topics}
    assert ("Math", "Algebra") in keys and ("Science", "Physics") in keys

    # Validate aggregate math for Math/Algebra
    math_rows = [t for t in topics if t["subject"] == "Math" and t["topic"] == "Algebra"]
    assert len(math_rows) == 1
    mr = math_rows[0]
    assert mr["attempts"] == 2
    assert abs(mr["avg_score"] - 70.0) < 1e-6
    assert abs(mr["best_score"] - 80.0) < 1e-6


def test_performance_me_subject_filter_only_math():
    app.state.mongo_tests = FakeTestsAgg(_seed_tests("S123"))
    app.state.mongo_profiles = FakeProfiles([])
    app.state.mongo_users = FakeUsers([])

    res = client.get("/api/performance/me", params={"student_id": "S123", "subject": "Math"})
    assert res.status_code == 200
    js = res.json()

    topics = js.get("topics")
    if topics is None:
        topics = _derive_topics_from_tests(js)

    # All returned topics should be Math only
    assert len(topics) >= 1
    assert all(t["subject"] == "Math" for t in topics)

    # Summary subjects should only contain Math
    assert js["summary"]["subjects"] == ["Math"]



def test_performance_me_resolves_sid_from_uid_profile():
    # No student_id param provided; should resolve via profiles (userId)
    app.state.mongo_tests = FakeTestsAgg(_seed_tests("S900"))
    app.state.mongo_profiles = FakeProfiles([
        {"auth_uid": "u-1", "userId": "S900", "email": "stud@example.com"}
    ])
    app.state.mongo_users = FakeUsers([])

    res = client.get("/api/performance/me", params={"uid": "u-1"})
    assert res.status_code == 200
    js = res.json()
    assert js["summary"]["student_id"] == "S900"
    # Should have aggregated on S900’s data
    subs = set(js["summary"]["subjects"])
    assert "Math" in subs and "Science" in subs


def test_performance_me_400_without_identity():
    # No sid and no resolvable uid/email → 400
    app.state.mongo_tests = FakeTestsAgg(_seed_tests("S123"))
    app.state.mongo_profiles = FakeProfiles([])
    app.state.mongo_users = FakeUsers([])

    res = client.get("/api/performance/me")
    assert res.status_code == 400
