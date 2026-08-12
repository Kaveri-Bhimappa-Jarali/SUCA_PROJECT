# from fastapi import APIRouter, HTTPException
# from motor.motor_asyncio import AsyncIOMotorClient
# from pydantic import BaseModel
# from typing import List, Dict, Any
# import pandas as pd
# import json, os
# from fastapi import Query
# import re
# router = APIRouter()

# MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://admin:admin123@suca-backend.8zlay7c.mongodb.net/suca?retryWrites=true&w=majority&appName=SUCA-BACKEND")
# DB_NAME = os.getenv("DB_NAME", "suca")                    # 👈 from .env
# COLLECTION_NAME = os.getenv("COLLECTION_NAME", "test_results")

# client = AsyncIOMotorClient(MONGO_URI)
# db = client[DB_NAME]
# test_results_collection = db[COLLECTION_NAME]
# profiles_collection = db["student_profiles"]

# # ---- topics map (Subject -> Units/Topics). Keep or simplify if you don't need subject inference.
# BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# TOPICS_JSON_PATH = os.path.join(BASE_DIR, '..', '..', 'suca-core', 'topics.json')
# if os.path.exists(TOPICS_JSON_PATH):
#     with open(TOPICS_JSON_PATH, encoding="utf-8") as f:
#         topics_data = json.load(f)
#     topics_map = {subj['name']: subj['units'] for subj in topics_data['subjects']}
# else:
#     topics_map = {}  # fallback if file not present

# def infer_subject(topic_name: str) -> str:
#     for subject, topics in topics_map.items():
#         if topic_name == subject or topic_name in topics:
#             return subject
#     return "General"

# # ---------- models ----------
# class RecommendationItem(BaseModel):
#     subject: str
#     topic: str
#     student_score: float
#     average_score: float
#     difficulty: str
#     performance_gap: float
#     priority: str

# class RecommendationSummary(BaseModel):
#     student_id: str
#     total_topics_analyzed: int
#     improvement: int
#     excellence: int
#     high_priority: int
#     subjects: List[str]

# class RecommendationResponse(BaseModel):
#     improvement: List[RecommendationItem]
#     excellence: List[RecommendationItem]
#     summary: RecommendationSummary

# # ---------- engine ----------
# class StudentRecommendationEngine:
#     def __init__(self):
#         self.df: pd.DataFrame | None = None
#         self.topic_avg: Dict[tuple, float] = {}
#         self.is_trained = False

#     def prepare(self, data: List[Dict[str, Any]]) -> bool:
#         records: List[Dict[str, Any]] = []
#         for d in data:
#             sid = d["student_id"]
#             for subj, topics in d.get("subjects", {}).items():
#                 for topic, scores in topics.items():
#                     ma = int(scores.get("marks_assigned", 0))
#                     ms = int(scores.get("marks_scored", 0))
#                     if ma <= 0: 
#                         continue
#                     pct = (ms / ma) * 100.0
#                     records.append({"student_id": sid, "subject": subj, "topic": topic, "score": pct})
#         if not records:
#             return False
#         self.df = pd.DataFrame(records)
#         self.topic_avg = self.df.groupby(["subject", "topic"])["score"].mean().to_dict()
#         self.is_trained = True
#         return True

#     def get_recommendations(self, student_id: str):
#         if not self.is_trained or self.df is None:
#             raise Exception("Engine not trained")

#         df_s = self.df[self.df["student_id"] == student_id]
#         if df_s.empty:
#             raise Exception(f"Student {student_id} not found")

#         improvement, excellence = [], []
#         for _, row in df_s.iterrows():
#             key = (row.subject, row.topic)
#             avg = float(self.topic_avg.get(key, 0.0))
#             gap = abs(float(row.score) - avg)
#             item = {
#                 "subject": row.subject if row.subject else "General",
#                 "topic": row.topic,
#                 "student_score": round(float(row.score), 2),
#                 "average_score": round(avg, 2),
#                 "difficulty": "Medium",
#                 "performance_gap": round(gap, 2),
#             }
#             (improvement if row.score < avg else excellence).append(item)

#         def prioritize(items):
#             items.sort(key=lambda x: x["performance_gap"], reverse=True)
#             n = len(items)
#             for i, it in enumerate(items):
#                 if i < max(int(n * 0.3), 1):
#                     it["priority"] = "High"
#                 elif i < int(n * 0.7):
#                     it["priority"] = "Medium"
#                 else:
#                     it["priority"] = "Low"

#         prioritize(improvement)
#         prioritize(excellence)

#         summary = {
#             "student_id": student_id,
#             "total_topics_analyzed": len(improvement) + len(excellence),
#             "improvement": len(improvement),
#             "excellence": len(excellence),
#             "high_priority": sum(1 for i in improvement if i["priority"] == "High"),
#             "subjects": list(df_s["subject"].unique()),
#         }
#         return {"improvement": improvement, "excellence": excellence, "summary": summary}

# engine = StudentRecommendationEngine()

# # ---------- data aggregation from Mongo ----------
# async def _aggregate_one_student(student_id: str) -> Dict[str, Any]:
#     # read all test_results for the student
#     cursor = test_results_collection.find({"studentId": student_id})
#     docs = await cursor.to_list(length=500)
#     data = {"student_id": student_id, "subjects": {}}

#     for doc in docs:
#         topics = doc.get("topics") or ([] if doc.get("topic") is None else [doc.get("topic")])
#         # ‘details’ present in your screenshots
#         details = doc.get("details") or []
#         total_q = int(doc.get("questionCount") or len(details) or 0)
#         score_pct = float(doc.get("score") or 0)         # e.g., 40
#         correct = int(doc.get("correct") or 0)           # e.g., 2

#         # If answers dict stores is_correct flags, convert them
#         if not details and isinstance(doc.get("answers"), dict):
#             details = [{"topic": v.get("topic"), "is_correct": bool(v.get("is_correct"))}
#                        for v in doc["answers"].values() if isinstance(v, dict)]

#         for topic in topics:
#             subject = infer_subject(topic)
#             data["subjects"].setdefault(subject, {})
#             topic_details = [d for d in details if d.get("topic") == topic]

#             if topic_details:
#                 marks_assigned = len(topic_details)
#                 marks_scored = sum(1 for d in topic_details if d.get("is_correct"))
#             else:
#                 # split evenly when we don't have per-question topics
#                 per_topic = (total_q // max(len(topics), 1)) if total_q else 0
#                 marks_assigned = max(per_topic, 0)
#                 if score_pct:   # use test percentage if given
#                     marks_scored = round(marks_assigned * (score_pct / 100.0))
#                 elif total_q:   # fallback to correct/total
#                     marks_scored = round((correct / total_q) * marks_assigned)
#                 else:
#                     marks_scored = 0

#             agg = data["subjects"][subject].setdefault(topic, {"marks_assigned": 0, "marks_scored": 0})
#             agg["marks_assigned"] += int(marks_assigned)
#             agg["marks_scored"] += int(marks_scored)

#     return data

# async def _aggregate_all_students() -> List[Dict[str, Any]]:
#     ids = await test_results_collection.distinct("studentId")
#     return [await _aggregate_one_student(sid) for sid in ids]

# # ---------- endpoints ----------
# @router.get("/{student_id}/all-tests", response_model=RecommendationResponse)
# async def get_recommendations_for_student(student_id: str):
#     all_data = await _aggregate_all_students()  # train on ALL students
#     if not all_data:
#         raise HTTPException(status_code=404, detail="No test results found")
#     if not engine.prepare(all_data):
#         raise HTTPException(status_code=500, detail="Failed to process data")
#     try:
#         return engine.get_recommendations(student_id)
#     except Exception as e:
#         raise HTTPException(status_code=404, detail=str(e))
    



# @router.get("/all-students", response_model=List[RecommendationResponse])
# async def get_recommendations_for_all_students():
#     all_data = await _aggregate_all_students()
#     if not all_data:
#         raise HTTPException(status_code=404, detail="No students found")
#     if not engine.prepare(all_data):
#         raise HTTPException(status_code=500, detail="Failed to process data")
#     out = []
#     for d in all_data:
#         try:
#             out.append(engine.get_recommendations(d["student_id"]))
#         except Exception:
#             continue
#     if not out:
#         raise HTTPException(status_code=404, detail="No recommendations found")
#     return out


import json
import os
import re
from typing import Any

import pandas as pd
from fastapi import APIRouter, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel

router = APIRouter()
CANON_REGEX = re.compile(r"^S\d+$", re.IGNORECASE)
# -------------------- Mongo config --------------------
MONGO_URI = os.getenv(
    "MONGO_URI",
    "mongodb+srv://admin:admin123@suca-backend.8zlay7c.mongodb.net/suca?retryWrites=true&w=majority&appName=SUCA-BACKEND",
)
DB_NAME = os.getenv("DB_NAME", "suca")
COLLECTION_NAME = os.getenv("COLLECTION_NAME", "test_results")

client = AsyncIOMotorClient(MONGO_URI)
db = client[DB_NAME]
test_results_collection = db[COLLECTION_NAME]
profiles_collection = db["student_profiles"]

# -------------------- Subject/Topic map (optional) --------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
TOPICS_JSON_PATH = os.path.join(BASE_DIR, "..", "..", "suca-core", "topics.json")
if os.path.exists(TOPICS_JSON_PATH):
    with open(TOPICS_JSON_PATH, encoding="utf-8") as f:
        topics_data = json.load(f)
    topics_map = {subj["name"]: subj["units"] for subj in topics_data["subjects"]}
else:
    topics_map = {}  # fallback if file not present

def infer_subject(topic_name: str) -> str:
    for subject, topics in topics_map.items():
        if topic_name == subject or topic_name in topics:
            return subject
    return "General"

# -------------------- Pydantic models --------------------
class RecommendationItem(BaseModel):
    subject: str
    topic: str
    student_score: float
    average_score: float
    difficulty: str
    performance_gap: float
    priority: str

class RecommendationSummary(BaseModel):
    student_id: str
    total_topics_analyzed: int
    improvement: int
    excellence: int
    high_priority: int
    subjects: list[str]

class RecommendationResponse(BaseModel):
    improvement: list[RecommendationItem]
    excellence: list[RecommendationItem]
    summary: RecommendationSummary

# -------------------- Recommendation engine --------------------
class StudentRecommendationEngine:
    def __init__(self):
        self.df: pd.DataFrame | None = None
        self.topic_avg: dict[tuple, float] = {}
        self.is_trained = False






    def prepare(self, data: list[dict[str, Any]]) -> bool:
        records: list[dict[str, Any]] = []
        for d in data:
            sid = d["student_id"]
            for subj, topics in d.get("subjects", {}).items():
                for topic, scores in topics.items():
                    ma = int(scores.get("marks_assigned", 0))
                    ms = int(scores.get("marks_scored", 0))
                    if ma <= 0:
                        continue
                    pct = (ms / ma) * 100.0
                    records.append(
                        {"student_id": sid, "subject": subj, "topic": topic, "score": pct}
                    )
        if not records:
            return False
        self.df = pd.DataFrame(records)
        self.topic_avg = self.df.groupby(["subject", "topic"])["score"].mean().to_dict()
        self.is_trained = True
        return True

    def get_recommendations(self, student_id: str):
        if not self.is_trained or self.df is None:
            raise Exception("Engine not trained")

        df_s = self.df[self.df["student_id"] == student_id]
        if df_s.empty:
            raise Exception(f"Student {student_id} not found")

        improvement, excellence = [], []
        for _, row in df_s.iterrows():
            key = (row.subject, row.topic)
            avg = float(self.topic_avg.get(key, 0.0))
            gap = abs(float(row.score) - avg)
            item = {
                "subject": row.subject if row.subject else "General",
                "topic": row.topic,
                "student_score": round(float(row.score), 2),
                "average_score": round(avg, 2),
                "difficulty": "Medium",
                "performance_gap": round(gap, 2),
            }
            (improvement if row.score < avg else excellence).append(item)

        def prioritize(items):
            items.sort(key=lambda x: x["performance_gap"], reverse=True)
            n = len(items)
            for i, it in enumerate(items):
                if i < max(int(n * 0.3), 1):
                    it["priority"] = "High"
                elif i < int(n * 0.7):
                    it["priority"] = "Medium"
                else:
                    it["priority"] = "Low"

        prioritize(improvement)
        prioritize(excellence)

        summary = {
            "student_id": student_id,
            "total_topics_analyzed": len(improvement) + len(excellence),
            "improvement": len(improvement),
            "excellence": len(excellence),
            "high_priority": sum(1 for i in improvement if i["priority"] == "High"),
            "subjects": list(df_s["subject"].unique()),
        }
        return {"improvement": improvement, "excellence": excellence, "summary": summary}

engine = StudentRecommendationEngine()

# -------------------- Aggregation from Mongo --------------------
async def _aggregate_one_student(student_id: str) -> dict[str, Any]:
    """
    Build one student's topic-level marks from all tests.
    Uses test_results.studentId == <student_id>.
    """
    cursor = test_results_collection.find({"studentId": student_id})
    docs = await cursor.to_list(length=500)
    data = {"student_id": student_id, "subjects": {}}

    for doc in docs:
        topics = doc.get("topics") or ([] if doc.get("topic") is None else [doc.get("topic")])
        details = doc.get("details") or []
        total_q = int(doc.get("questionCount") or len(details) or 0)
        score_pct = float(doc.get("score") or 0)
        correct = int(doc.get("correct") or 0)

        # support legacy "answers" dict
        if not details and isinstance(doc.get("answers"), dict):
            details = [
                {"topic": v.get("topic"), "is_correct": bool(v.get("is_correct"))}
                for v in doc["answers"].values()
                if isinstance(v, dict)
            ]

        for topic in topics:
            subject = infer_subject(topic)
            data["subjects"].setdefault(subject, {})
            topic_details = [d for d in details if d.get("topic") == topic]

            if topic_details:
                marks_assigned = len(topic_details)
                marks_scored = sum(1 for d in topic_details if d.get("is_correct"))
            else:
                per_topic = (total_q // max(len(topics), 1)) if total_q else 0
                marks_assigned = max(per_topic, 0)
                if score_pct:
                    marks_scored = round(marks_assigned * (score_pct / 100.0))
                elif total_q:
                    marks_scored = round((correct / total_q) * marks_assigned)
                else:
                    marks_scored = 0

            agg = data["subjects"][subject].setdefault(
                topic, {"marks_assigned": 0, "marks_scored": 0}
            )
            agg["marks_assigned"] += int(marks_assigned)
            agg["marks_scored"] += int(marks_scored)

    return data

async def _aggregate_all_students() -> list[dict[str, Any]]:
    ids = await test_results_collection.distinct("studentId")
    return [await _aggregate_one_student(sid) for sid in ids]

# -------------------- ID normalization --------------------
async def _normalize_student_id(
    sid_or_uid: str | None = None,
    email: str | None = None,
) -> str:
    """
    Always return the canonical studentId (e.g., 'S105') used in test_results.
    Accepts: canonical S###, Firebase UID, or email.
    """
    if not sid_or_uid and not email:
        raise HTTPException(status_code=400, detail="Provide studentId/uid or email")

    # 0) If caller passed an S### and it exists, use it
    if sid_or_uid and CANON_REGEX.match(sid_or_uid):
        exists = await test_results_collection.find_one({"studentId": sid_or_uid}, {"_id": 1})
        if exists:
            return sid_or_uid

    # 1) Resolve via student_profiles → S###
    or_clauses = []
    if email:
        or_clauses.append({"email": {"$regex": f"^{re.escape(email)}$", "$options": "i"}})
    if sid_or_uid:
        or_clauses.extend([{"auth_uid": sid_or_uid}, {"uid": sid_or_uid}, {"userId": sid_or_uid}])

    prof = await profiles_collection.find_one(
        {"$or": or_clauses},
        {"studentId": 1, "student_id": 1, "_id": 0},
    )
    if prof:
        sid = prof.get("studentId") or prof.get("student_id")
        if sid and CANON_REGEX.match(sid):
            return sid

    # 2) Map from originalStudentId (where UID was stored in tests) → S###
    if sid_or_uid:
        tr = await test_results_collection.find_one(
            {"originalStudentId": sid_or_uid, "studentId": {"$regex": r"^S\d+$", "$options": "i"}},
            {"studentId": 1, "_id": 0},
        )
        if tr and tr.get("studentId"):
            return tr["studentId"]

    # 3) As a last resort, find a test by email that has an S###
    if email:
        tr = await test_results_collection.find_one(
            {"email": {"$regex": f"^{re.escape(email)}$", "$options": "i"},
             "studentId": {"$regex": r"^S\d+$", "$options": "i"}},
            {"studentId": 1, "_id": 0},
        )
        if tr and tr.get("studentId"):
            return tr["studentId"]

    raise HTTPException(status_code=404, detail="Could not resolve canonical studentId (S###)")

# -------------------- Shared compute --------------------
async def _compute_recommendations_for(student_id: str) -> RecommendationResponse:
    all_data = await _aggregate_all_students()
    if not all_data:
        raise HTTPException(status_code=404, detail="No test results found")
    if not engine.prepare(all_data):
        raise HTTPException(status_code=500, detail="Failed to process data")
    try:
        return engine.get_recommendations(student_id)
    except Exception as e:
       raise HTTPException(status_code=404, detail=str(e)) from e

 

# -------------------- Endpoints --------------------
@router.get("/me")
async def get_current_student_id(
    uid: str | None = Query(default=None),
    email: str | None = Query(default=None),
):
    """
    Resolve the logged-in student's canonical studentId (e.g., 'S105') from uid/email.
    Frontend can call:  GET /api/recommendations/me?uid=<firebaseUid>
    """
    canonical = await _normalize_student_id(sid_or_uid=uid, email=email)
    return {"student_id": canonical}

@router.get("/me/all-tests", response_model=RecommendationResponse)
async def get_my_recommendations(
    uid: str | None = Query(default=None),
    email: str | None = Query(default=None),
):
    """
    Recommendations for the current user (resolved via uid/email).
    """
    canonical = await _normalize_student_id(sid_or_uid=uid, email=email)
    return await _compute_recommendations_for(canonical)

@router.get("/{student_id}/all-tests", response_model=RecommendationResponse)
async def get_recommendations_for_student(student_id: str):
    """
    Recommendations for a specific studentId. If a UID/email-like value is passed,
    it will be normalized to the canonical studentId automatically.
    """
    canonical = await _normalize_student_id(sid_or_uid=student_id)
    return await _compute_recommendations_for(canonical)

@router.get("/all-students", response_model=list[RecommendationResponse])
async def get_recommendations_for_all_students():
    """
    Admin/testing helper: compute recs for all students found in test_results.
    """
    all_data = await _aggregate_all_students()
    if not all_data:
        raise HTTPException(status_code=404, detail="No students found")
    if not engine.prepare(all_data):
        raise HTTPException(status_code=500, detail="Failed to process data")
    out: list[RecommendationResponse] = []
    for d in all_data:
        try:
            out.append(engine.get_recommendations(d["student_id"]))
        except Exception:
            continue
    if not out:
        raise HTTPException(status_code=404, detail="No recommendations found")
    return out
