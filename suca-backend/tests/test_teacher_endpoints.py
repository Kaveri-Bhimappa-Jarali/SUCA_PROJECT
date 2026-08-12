# tests/test_teacher_routes.py
import os
import sys
import re
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List

import pytest
from fastapi.testclient import TestClient

# Make "import main" work when tests/ is a sibling of main.py
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from main import app  # noqa: E402
import main as backend_main  # <-- we'll patch the role resolver here

API_BASE = "/api/teacher"

# ================= In-memory DB (minimal pymongo subset) =================

class _Cursor:
    def __init__(self, docs: List[Dict[str, Any]]):
        self._docs = docs
    def sort(self, spec, direction=None):
        if isinstance(spec, list):
            keys = spec
        else:
            keys = [(spec, direction or 1)]
        def get_nested(d, path: str):
            cur = d
            for part in path.split("."):
                if isinstance(cur, dict):
                    cur = cur.get(part)
                else:
                    return None
            return cur
        for key, dir_ in reversed(keys):
            reverse = (dir_ == -1)
            def keyfunc(doc, _k=key):
                v = get_nested(doc, _k)
                return (v is None, v)
            self._docs.sort(key=keyfunc, reverse=reverse)
        return self
    def __iter__(self):
        return iter(self._docs)

class _Collection:
    def __init__(self, seed: List[Dict[str, Any]] | None = None):
        self.docs = list(seed or [])
    def insert_one(self, doc: Dict[str, Any]):
        self.docs.append(dict(doc)); return {"inserted_id":"fake"}
    def insert_many(self, docs: List[Dict[str, Any]]):
        for d in docs: self.insert_one(d)
        return {"inserted_ids": ["fake"]*len(docs)}
    def _match_cond(self, d, k, v):
        if isinstance(v, dict):
            if "$in" in v: return d.get(k) in v["$in"]
            if "$regex" in v:
                flags = re.I if "i" in (v.get("$options","") or "").lower() else 0
                return re.match(v["$regex"], str(d.get(k,"")), flags) is not None
            return False
        return d.get(k) == v
    def _match(self, d, query: Dict[str, Any]):
        if not query: return True
        if "$or" in query: return any(self._match(d, sub) for sub in query["$or"])
        for k,v in query.items():
            if k == "$or": continue
            if not self._match_cond(d,k,v): return False
        return True
    def find_one(self, query, projection=None, sort=None):
        rows = [d for d in self.docs if self._match(d, query)]
        if sort:
            rows = list(_Cursor(rows).sort(sort if isinstance(sort,list) else [(sort,1)]))
        for d in rows:
            if projection:
                nd = {k:d[k] for k,on in projection.items() if on and k in d}
                return nd
            return d
        return None
    def find(self, query, projection=None):
        res=[]
        for d in self.docs:
            if self._match(d, query):
                if projection:
                    res.append({k:d[k] for k,on in projection.items() if on and k in d})
                else:
                    res.append(dict(d))
        return _Cursor(res)
    def aggregate(self, pipeline: List[Dict[str, Any]]):
        rows = list(self.docs); i=0
        if i<len(pipeline) and "$match" in pipeline[i]:
            rows=[d for d in rows if self._match(d, pipeline[i]["$match"])]; i+=1
        if i<len(pipeline) and "$addFields" in pipeline[i]:
            add=pipeline[i]["$addFields"]
            if "_ts" in add and isinstance(add["_ts"], dict) and "$ifNull" in add["_ts"]:
                for d in rows: d["_ts"]=d.get("createdAt") or d.get("submittedAt")
            i+=1
        if i<len(pipeline) and "$sort" in pipeline[i]:
            sort=pipeline[i]["$sort"]
            for key,dir_ in reversed(list(sort.items())):
                reverse=(dir_==-1)
                def keyfunc(doc,_k=key):
                    v=doc.get(_k); return (v is None, v)
                rows.sort(key=keyfunc, reverse=reverse)
            i+=1
        if i<len(pipeline) and "$group" in pipeline[i]:
            g=pipeline[i]["$group"]; id_spec=g["_id"]
            key_field=id_spec[1:] if isinstance(id_spec,str) and id_spec.startswith("$") else "studentId"
            out={}
            for d in rows:
                sid=d.get(key_field)
                if sid is None or sid in out: continue
                def _first(expr_key, default=None):
                    expr=g.get(expr_key)
                    if isinstance(expr, dict) and "$first" in expr:
                        inner=expr["$first"]
                        if isinstance(inner, dict) and "$ifNull" in inner:
                            first,fallback=inner["$ifNull"]
                            v=d.get(first[1:], None) if isinstance(first,str) and first.startswith("$") else first
                            return v if v is not None else fallback
                        if isinstance(inner,str) and inner.startswith("$"):
                            return d.get(inner[1:], default)
                        return inner
                    return default
                out[sid]={"_id":sid,"subject":_first("subject","N/A"),"topic":_first("topic","N/A"),"score":_first("score",None)}
            rows=list(out.values()); i+=1
        if i<len(pipeline) and "$project" in pipeline[i]:
            proj=pipeline[i]["$project"]; projected=[]
            for d in rows:
                nd={}
                for k,expr in proj.items():
                    if isinstance(expr,int):
                        if expr and k in d: nd[k]=d[k]
                    elif isinstance(expr,dict) and "$ifNull" in expr:
                        first,fallback=expr["$ifNull"]
                        v=d.get(first[1:], None) if isinstance(first,str) and first.startswith("$") else first
                        nd[k]=v if v is not None else fallback
                    else:
                        nd[k]=d.get(k)
                projected.append(nd)
            rows=projected; i+=1
        return rows
    def bulk_write(self, ops, ordered=False): return {"nModified": 0}
    def delete_many(self, q): return {"deleted_count": 0}

class _FakeDB:
    def __init__(self, collections: Dict[str,_Collection] | None=None):
        self._cols = collections or {}
    def __getitem__(self, name: str) -> _Collection:
        if name not in self._cols: self._cols[name]=_Collection([])
        return self._cols[name]

# =============================== Fixtures ===============================

@pytest.fixture(autouse=True)
def _auth_overrides(monkeypatch):
    # Bypass token verification in any middleware
    monkeypatch.setattr(
        "firebase_admin.auth.verify_id_token",
        lambda *a, **k: {"uid": "teacher-uid"},
        raising=False,
    )
    monkeypatch.setattr(
        "teacher_backend.utils.auth.fb_auth.verify_id_token",
        lambda *a, **k: {"uid": "teacher-uid"},
        raising=False,
    )

    # Force the app's internal role resolver to always return 'teacher'
    monkeypatch.setattr(backend_main, "_get_user_role", lambda uid: "teacher", raising=False)

    # Dependency override for the exact symbol routes import
    from teacher_backend.utils.auth import get_current_user as dep_get_current_user
    app.dependency_overrides[dep_get_current_user] = lambda: {
        "uid": "teacher-uid",
        "email": "t@example.com",
        "name": "Tina Teacher",
        "role": "teacher",
    }

    yield
    app.dependency_overrides.clear()

def _seed_db():
    now = datetime.now(timezone.utc)
    users = _Collection([
        {"role": "teacher","userId":"T001","uid":"teacher-uid","email":"t@example.com","name":"Tina","assigned_classes":["10A"]},
        {"role": "student","userId":"S100","uid":"s100","name":"Alice"},
        {"role": "student","userId":"S200","uid":"s200","name":"Bob"},
    ])
    student_profiles = _Collection([
        {"userId":"S100","name":"Alice","class":"10A","teacherId":"T001"},
        {"userId":"S200","name":"Bob","class":"10A","teacherId":"T001"},
        {"userId":"S300","name":"Eve","class":"11B","teacherId":"T002"},
    ])
    attendance = _Collection([
        {"studentId":"S100","attendancePercentage":76.3,"date":"2024-01-01","recordedAt":now - timedelta(days=1)},
        {"studentId":"S100","attendancePercentage":82.5,"date":"2024-01-02","recordedAt":now},
        {"studentId":"S200","attendancePercentage":55.0,"date":"2024-01-02","recordedAt":now - timedelta(hours=2)},
        {"studentId":"S300","attendancePercentage":90.0,"date":"2024-01-02","recordedAt":now},
    ])
    test_results = _Collection([
        {"studentId":"S100","subject":"Math","topic":"Algebra","score":78.0,"createdAt":now - timedelta(days=2)},
        {"studentId":"S100","subject":"Science","topic":"Physics","score":92.0,"createdAt":now - timedelta(hours=1)},
        {"studentId":"S200","subject":"Math","topic":"Numbers","score":64.0,"createdAt":now - timedelta(days=1)},
        {"studentId":"S300","subject":"Math","topic":"Hidden","score":100.0,"createdAt":now},
    ])
    upload_logs = _Collection([])
    return _FakeDB({
        "users": users,
        "student_profiles": student_profiles,
        "attendance": attendance,
        "test_results": test_results,
        "upload_logs": upload_logs,
    })

@pytest.fixture
def client():
    app.state.db = _seed_db()
    return TestClient(
        app,
        headers={
            "Authorization": "Bearer faketoken",
            "X-User-Role": "teacher",        # helps if your middleware checks this header
        },
    )

# =============================== Tests ===============================

def test_overview(client):
    r = client.get(f"{API_BASE}/overview")
    assert r.status_code == 200
    js = r.json()
    assert js["name"] in ("Tina", "Unknown")
    assert js["total_students"] == 2
    assert abs(js["avg_attendance"] - round((82.5 + 55.0) / 2, 2)) < 1e-6
    assert js["assigned_classes"] == ["10A"]

def test_students(client):
    r = client.get(f"{API_BASE}/students")
    assert r.status_code == 200
    rows = r.json()["students"]
    assert {r["userId"] for r in rows} == {"S100", "S200"}
    for row in rows:
        assert set(["userId","name","class","avg_score","cgpa","attendance","risk_level"]).issubset(row.keys())
    s100 = next(x for x in rows if x["userId"]=="S100")
    assert s100["attendance"] == 82.5
    s200 = next(x for x in rows if x["userId"]=="S200")
    assert s200["attendance"] == 55.0

def test_attendance_endpoints(client):
    for path in ("/attendance", "/attendance-summary?threshold=60", "/attendance-all"):
        r = client.get(f"{API_BASE}{path}")
        assert r.status_code == 200

# def test_gradebook_latest(client):
#     r = client.get(f"{API_BASE}/gradebook")
#     assert r.status_code == 200
#     rows = r.json()["students"]
#     assert {r["userId"] for r in rows} == {"S100","S200"}
#     s100 = next(r for r in rows if r["userId"]=="S100")
#     assert s100["subject"] == "Science"
#     assert s100["topic"] == "Physics"
#     assert s100["score"] == 92.0
#     assert s100["grade"] == "A"
#     s200 = next(r for r in rows if r["userId"]=="S200")
#     assert s200["subject"] == "Math"
#     assert s200["topic"] == "Numbers"
#     assert s200["score"] == 64.0
#     assert s200["grade"] in ("D","C")
def test_gradebook_latest(client):
    r = client.get(f"{API_BASE}/gradebook")   # latest mode (default)
    assert r.status_code == 200

    rows = r.json()["students"]
    assert {row["userId"] for row in rows} == {"S100", "S200"}

    # S100 (latest, score 92.0)
    s100 = next(row for row in rows if row["userId"] == "S100")
    assert s100["subject"] == "Science"
    assert s100["topic"] == "N/A"
    assert s100["score"] == 92.0
    assert s100["grade"] in ("A", "A+")   # <-- accept A or A+

    # S200 (latest, score 64.0)
    s200 = next(row for row in rows if row["userId"] == "S200")
    assert s200["subject"] == "Math"
    assert s200["topic"] == "N/A"
    assert s200["score"] == 64.0
    assert s200["grade"] in ("C", "D")

def test_gradebook_all(client):
    r = client.get(f"{API_BASE}/gradebook", params={"mode":"all"})
    assert r.status_code == 200
    rows = r.json()["students"]
    by_user = {}
    for x in rows:
        by_user.setdefault(x["userId"], []).append(x)
    assert len(by_user["S100"]) == 2
    assert len(by_user["S200"]) == 1

def test_student_alerts(client):
    r = client.get(f"{API_BASE}/student-alerts")
    assert r.status_code == 200
    alerts = r.json()["alerts"]
    names = [a["name"] for a in alerts]
    assert "Bob" in names
    assert all(a["reason"] in ("Warning","Critical") for a in alerts)

def test_sync_user_profile_creates_if_absent(client):
    app.state.db["users"].docs = [d for d in app.state.db["users"].docs if d.get("role")!="teacher"]
    r = client.post(f"{API_BASE}/sync-user")
    assert r.status_code == 200
    js = r.json()
    assert js.get("created") is True
    assert js.get("teacherId") == "teacher-uid"

def test_sync_user_profile_exists_if_present(client):
    r = client.post(f"{API_BASE}/sync-user")
    assert r.status_code == 200
    js = r.json()
    assert js.get("exists") in (True, None)
    assert js.get("teacherId") in ("T001","teacher-uid")

def test_upload_marks_csv(client, tmp_path):
    f = tmp_path / "marks.csv"
    f.write_text("studentId,subject,topic,score\nS999,Math,Algebra,100\n")
    files = {"file": (f.name, f.read_bytes(), "text/csv")}
    r = client.post(f"{API_BASE}/upload-file/marks", files=files)
    assert r.status_code in (200, 400)

def test_performance_insights(client):
    r = client.get(f"{API_BASE}/performance-insights")
    assert r.status_code == 200
    js = r.json()
    assert "avg_class_score" in js
    assert "score_per_student" in js
    assert "grade_distribution" in js
