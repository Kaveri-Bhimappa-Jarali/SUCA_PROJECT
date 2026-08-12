# # # # app/routers/tests.py
# # # from fastapi import APIRouter, HTTPException, Request
# # # from pydantic import BaseModel
# # # from typing import List, Dict, Optional
# # # from datetime import datetime
# # # from student_backend.app.utils.generate_test_utils import generate_questions_from_topics

# # # router = APIRouter()

# # # class TestRequest(BaseModel):
# # #     student_id: str
# # #     topic: str
# # #     difficulty: str

# # # class QuestionOut(BaseModel):
# # #     id: int
# # #     question: str
# # #     options: List[str]
# # #     correct_answer: Optional[str] = None  # text that is in options

# # # class QuestionItem(BaseModel):
# # #     id: int
# # #     question: str
# # #     options: List[str]

# # # class TestSubmission(BaseModel):
# # #     student_id: str
# # #     name: str
# # #     email: str
# # #     subject: str
# # #     topic: str
# # #     difficulty: str
# # #     answers: Dict[str, int]       # indices from the frontend
# # #     questions: List[QuestionItem]
# # #     score: Optional[int] = None
# # #     total: Optional[int] = None
# # #     date: Optional[str] = None

# # # @router.post("/api/generate-test")
# # # def generate_test(request_data: TestRequest):
# # #     try:
# # #         raw = generate_questions_from_topics([request_data.topic], request_data.difficulty)
# # #         formatted = []
# # #         for idx, q in enumerate(raw):
# # #             formatted.append({
# # #                 "id": idx + 1,
# # #                 "question": q["question"],
# # #                 "options": q["options"],
# # #                 "correct_answer": q["correct_answer"],   # must be exactly one of options
# # #             })
# # #         return {"questions": formatted}
# # #     except Exception as e:
# # #         raise HTTPException(status_code=500, detail=f"Error generating test: {e}")

# # # @router.post("/api/submit-test")
# # # async def submit_test(data: TestSubmission, request: Request):
# # #     try:
# # #         coll = request.app.state.mongo_tests
# # #         doc = {
# # #             "uid": data.student_id,
# # #             "name": data.name,
# # #             "email": data.email,
# # #             "subject": data.subject,
# # #             "topic": data.topic,
# # #             "difficulty": data.difficulty,
# # #             "answers": data.answers,                    # indices
# # #             "questions": [q.dict() for q in data.questions],
# # #             "client_score": data.score,
# # #             "client_total": data.total,
# # #             "date": data.date,
# # #             "createdAt": datetime.utcnow(),
# # #         }
# # #         res = coll.insert_one(doc)
# # #         return {"ok": True, "id": str(res.inserted_id), "collection": coll.full_name}
# # #     except Exception as e:
# # #         raise HTTPException(status_code=500, detail=f"insert_failed: {e}")
# # from fastapi import APIRouter, HTTPException
# # from typing import Dict, List
# # from motor.motor_asyncio import AsyncIOMotorClient
# # from pydantic import BaseModel
# # from datetime import datetime
# # from bson import ObjectId
# # import uuid

# # router = APIRouter()

# # # MongoDB connection string â€” update with your credentials
# # MONGO_URI = "mongodb+srv://sneha23lk:SN603488@cluster0.em3ri7n.mongodb.net/student_dashboard?retryWrites=true&w=majority&appName=Cluster0"
# # client = AsyncIOMotorClient(MONGO_URI)
# # db = client["student_dashboard"]
# # collection = db["test_results"]

# # class TestSubmission(BaseModel):
# #     studentId: str
# #     testId: str = None  # optional, server will generate if not provided
# #     topics: List[str]
# #     answers: Dict[str, int]
# #     answer_key: Dict[str, int]

# # def convert_objectid(obj):
# #     if isinstance(obj, dict):
# #         return {k: convert_objectid(v) for k, v in obj.items()}
# #     elif isinstance(obj, list):
# #         return [convert_objectid(i) for i in obj]
# #     elif isinstance(obj, ObjectId):
# #         return str(obj)
# #     else:
# #         return obj

# # @router.post("/submit-test")
# # async def submit_test(submission: TestSubmission):
# #     try:
# #         student_id = submission.studentId
# #         test_id = submission.testId or str(uuid.uuid4())  # Unique test ID generation
# #         topics = submission.topics
# #         answers = submission.answers
# #         key = submission.answer_key

# #         if not student_id:
# #             raise HTTPException(status_code=400, detail="studentId is required")
# #         if not topics or len(topics) == 0:
# #             raise HTTPException(status_code=400, detail="topics are required")

# #         total = len(key)
# #         correct = 0
# #         details = []

# #         for qid, correct_idx in key.items():
# #             selected = answers.get(qid)
# #             is_correct = (selected == correct_idx)
# #             if is_correct:
# #                 correct += 1
# #             details.append({"qid": qid, "selected": selected, "correct": correct_idx, "is_correct": is_correct})

# #         score_pct = round((correct / total) * 100, 2) if total else 0.0

# #         record = {
# #             "studentId": student_id,
# #             "testId": test_id,
# #             "topics": topics,
# #             "score": score_pct,
# #             "questionCount": total,
# #             "submittedAt": datetime.utcnow(),
# #             "details": details,
# #             "source": "testgen"
# #         }

# #         insert_result = await collection.insert_one(record)
# #         serializable_record = convert_objectid(record)

# #         return {
# #             "message": f"Score: {correct}/{total} ({score_pct}%)",
# #             "inserted_id": str(insert_result.inserted_id),
# #             "result": serializable_record
# #         }
# #     except Exception as e:
# #         import traceback
# #         traceback.print_exc()
# #         raise HTTPException(status_code=500, detail=str(e))










# # app/routes/tests.py
# import re
# from datetime import datetime

# from fastapi import APIRouter, HTTPException, Request
# from pydantic import BaseModel, Field

# router = APIRouter(tags=["Tests"])

# # ---------------------------
# # Pydantic models
# # ---------------------------
# class TestSubmission(BaseModel):
#     studentId: str = Field(..., description="Student ID (e.g. S106 or a temp value)")
#     topics: list[str] = Field(..., description='["Subject","Topic"] (or however you send it)')
#     answers: dict[str, int] = Field(..., description='User selections, e.g. {"q1":2}')
#     answer_key: dict[str, int] = Field(..., description='Correct answers, e.g. {"q1":1}')
#     email: str | None = ""
#     role: str | None = ""
#     subject: str | None = ""
#     topic: str | None = ""
#     difficulty: str | None = ""
#     questions: list[dict] | None = None  # include q text/options/explanation if you have them


# # ---------------------------
# # Helpers (collections & utilities)
# # ---------------------------
# def _tests_coll(request: Request):
#     coll = getattr(request.app.state, "mongo_tests", None)
#     if coll is not None:
#         return coll
#     # last-resort fallback (avoid in prod)
#     import os

#     from pymongo import MongoClient
#     client = MongoClient(os.getenv("MONGO_URI"))
#     return client[os.getenv("DB_NAME", "suca")]["test_results"]

# def _profiles_coll(request: Request):
#     coll = getattr(request.app.state, "mongo_profiles", None)
#     if coll is None:
#         raise RuntimeError(
#             "app.state.mongo_profiles is not set. "
#             "Bind it in main.py: app.state.mongo_profiles = mongo_db['student_profiles']"
#         )
#     return coll

# # def _grade(score_pct: float) -> str:
# #     if score_pct >= 90: return "A"
# #     if score_pct >= 80: return "B"
# #     if score_pct >= 70: return "C"
# #     if score_pct >= 60: return "D"
# #     return "F"
# def _grade(score_pct: float) -> str:
#     if score_pct >= 90:
#         return "A"
#     if score_pct >= 80:
#         return "B"
#     if score_pct >= 70:
#         return "C"
#     if score_pct >= 60:
#         return "D"
#     return "F"


# # def _risk(score_pct: float) -> str:
# #     if score_pct >= 70: return "Low"
# #     if score_pct >= 40: return "Medium"
# #     return "High"
# def _risk(score_pct: float) -> str:
#     if score_pct >= 70:
#         return "Low"
#     if score_pct >= 40:
#         return "Medium"
#     return "High"


# def _resolve_sid(request: Request, student_id: str = "", uid: str = "", email: str = "") -> str:
#     """
#     Figure out the canonical S### id.
#     Priority:
#       1) student_id if already looks like S###
#       2) lookup by uid in profiles
#       3) lookup by email in profiles
#       4) fallback to provided student_id (as-is)
#     """
#     s = (student_id or "").strip()
#     if s and re.fullmatch(r"S\d{1,6}", s):
#         return s

#     profs = _profiles_coll(request)

#     if uid:
#         prof = profs.find_one(
#             {"$or": [{"auth_uid": uid}, {"uid": uid}, {"userId": uid}]},
#             {"userId": 1},  # we really want the canonical S###
#         )
#         if prof and prof.get("userId"):
#             return str(prof["userId"]).strip()

#     email = (email or "").strip().lower()
#     if email:
#         prof = profs.find_one({"email": email}, {"userId": 1})
#         if prof and prof.get("userId"):
#             return str(prof["userId"]).strip()

#     return s  # could be empty, but caller may fallback to email-only queries


# def _normalize_qa(doc: dict):
#     """
#     Returns (answers, answer_key) normalized from whatever the doc has.
#     Tries common legacy names and can build an answer_key from questions[].
#     """
#     # likely keys for user's selections
#     answers = (
#         doc.get("answers")
#         or doc.get("userAnswers")
#         or doc.get("selected")
#         or {}
#     )

#     # likely keys for correct indexes
#     answer_key = (
#         doc.get("answer_key")
#         or doc.get("correctAnswers")
#         or doc.get("key")
#         or {}
#     )

#     # derive answer_key from questions if still empty
#     if not answer_key and doc.get("questions"):
#         ak = {}
#         for q in doc["questions"]:
#             qid = str(q.get("id") or q.get("_id") or q.get("qid") or "")
#             ci = (
#                 q.get("correctIndex")
#                 or q.get("answerIndex")
#                 or q.get("answer")
#                 or q.get("correct")
#             )
#             if qid and ci is not None:
#                 try:
#                     ak[qid] = int(ci)
#                 except Exception:
#                     pass
#         answer_key = ak

#     return (answers or {}), (answer_key or {})


# # ---------------------------
# # POST /submit-test
# # ---------------------------
# @router.post("/submit-test")
# def submit_test(data: TestSubmission, request: Request):
#     if not data.studentId.strip():
#         raise HTTPException(status_code=400, detail="studentId is required")
#     if not data.topics:
#         raise HTTPException(status_code=400, detail="topics are required")
#     if not isinstance(data.answers, dict) or not isinstance(data.answer_key, dict):
#         raise HTTPException(status_code=400, detail="answers and answer_key must be objects")

#     total = len(data.answer_key)
#     if total == 0:
#         raise HTTPException(status_code=400, detail="answer_key is empty; cannot compute score")

#     # compute per-question + score
#     correct = 0
#     details: list[dict] = []
#     for qid, correct_idx in data.answer_key.items():
#         selected = data.answers.get(qid, None)
#         ok = (selected == correct_idx)
#         if ok:
#             correct += 1
#         details.append({
#             "qid": qid,
#             "selectedIndex": selected,
#             "correctIndex": correct_idx,
#             "is_correct": ok,
#         })

#     score_pct = round((correct / total) * 100.0, 2)
#     grade = _grade(score_pct)

#     # normalize student id using profiles (by email if needed)
#     sid = _resolve_sid(request, student_id=data.studentId, email=data.email)

#     subject = (data.subject or (data.topics[0] if len(data.topics) > 0 else "")).strip()
#     topic   = (data.topic    or (data.topics[1] if len(data.topics) > 1 else "")).strip()

#     doc = {
#         "_type": "test_result",
#         "studentId": sid,                         # canonical S###
#         "originalStudentId": data.studentId,      # keep for audit/backfill
#         "email": (data.email or "").strip(),
#         "role": (data.role or "").strip(),
#         "topics": data.topics,
#         "subject": subject,
#         "topic": topic,
#         "difficulty": data.difficulty or "",
#         "questionCount": total,
#         "correct": correct,
#         "score": score_pct,
#         "grade": grade,
#         "answers": data.answers,
#         "answer_key": data.answer_key,
#         "details": details,                      # stored outright
#         "questions": data.questions or [],       # if you send them, we can show text/options later
#         "createdAt": datetime.utcnow(),
#     }

#     coll = _tests_coll(request)
#     try:
#         coll.create_index([("studentId", 1), ("createdAt", -1)])
#     except Exception:
#         pass

#     try:
#         res = coll.insert_one(doc)
#     # except Exception as e:
#     #     raise HTTPException(status_code=500, detail=f"insert_failed: {e}")
#     except Exception as e:
#           raise HTTPException(status_code=500, detail=f"insert_failed: {e}") from e


#     return {
#         "ok": True,
#         "message": f"Score {correct}/{total} = {score_pct}% (grade {grade})",
#         "id": str(res.inserted_id),
#         "studentId": sid,
#     }


# # ---------------------------
# # GET /tests/latest
# # ---------------------------
# @router.get("/tests/latest")
# def latest_test(
#     request: Request,
#     uid: str | None = None,
#     email: str | None = None,
#     student_id: str | None = None,
#     subject: str | None = None,
# ):
#     """
#     Return the user's most recent test. Accepts uid or email or student_id.
#     If subject is provided, filters to that subject.
#     """
#     coll = _tests_coll(request)
#     # profs = _profiles_coll(request)

#     sid = _resolve_sid(request, student_id=student_id, uid=uid, email=email)
#     email = (email or "").strip().lower()

#     if not sid and not email:
#         raise HTTPException(status_code=400, detail="Provide studentId (S###), uid or email")

#     query = {}
#     if sid:
#         query["studentId"] = sid
#     else:
#         query["email"] = {"$regex": f"^{re.escape(email)}$", "$options": "i"}

#     if subject:
#         query["subject"] = {"$regex": f"^{re.escape(subject)}$", "$options": "i"}

#     doc = coll.find_one(query, sort=[("createdAt", -1)])  # newest first
#     if not doc:
#         raise HTTPException(status_code=404, detail="No tests found")

#     # normalize QA and reconstruct details if missing
#     answers, answer_key = _normalize_qa(doc)

#     if not doc.get("details") and (answers or answer_key):
#         details = []
#         keys = list(answer_key.keys() or answers.keys())
#         for qid in keys:
#             sel = answers.get(qid, None)
#             cidx = answer_key.get(qid, None)
#             details.append({
#                 "qid": qid,
#                 "selectedIndex": None if sel is None else int(sel),
#                 "correctIndex": None if cidx is None else int(cidx),
#                 "is_correct": (sel is not None and cidx is not None and int(sel) == int(cidx)),
#             })
#         doc["details"] = details

#     # enrich from stored questions (if available)
#     qmap = {}
#     for q in (doc.get("questions") or []):
#         qid = str(q.get("id") or q.get("_id") or q.get("qid") or "")
#         if qid:
#             qmap[qid] = {
#                 "question": q.get("question") or q.get("text") or "",
#                 "options": q.get("options") or q.get("choices") or [],
#                 "explanation": q.get("explanation") or q.get("explain") or "",
#             }
#     for d in (doc.get("details") or []):
#         extra = qmap.get(str(d.get("qid")))
#         if extra:
#             d.update(extra)

#     total = int(doc.get("questionCount") or len(answer_key) or 0)
#     correct = int(doc.get("correct") or sum(1 for d in (doc.get("details") or []) if d.get("is_correct")))
#     score = float(doc.get("score") or (round(correct / max(1, total) * 100, 2)))
#     created = doc.get("createdAt") or datetime.utcnow()

#     return {
#         "ok": True,
#         "summary": {
#             "student_id": doc.get("studentId", sid),
#             "subject": doc.get("subject") or "",
#             "topic": doc.get("topic") or "",
#             "difficulty": doc.get("difficulty") or "",
#             "createdAt": created.isoformat(),
#             "correct": correct,
#             "total": total,
#             "score": score,
#             "grade": _grade(score),
#             "risk": _risk(score),
#         },
#         "details": doc.get("details") or [],  # list with qid, question, options, selectedIndex, correctIndex, is_correct, explanation?
#     }


# # ---------------------------
# # GET /tests/recent
# # ---------------------------
# @router.get("/tests/recent")
# def recent_tests(
#     request: Request,
#     uid: str | None = None,
#     email: str | None = None,
#     student_id: str | None = None,
#     subject: str | None = None,
#     limit: int = 6,
# ):
#     """
#     Return recent attempts for the student (optionally filter by subject).
#     Accepts any of: uid, email, student_id.
#     """
#     coll = _tests_coll(request)

#     sid = _resolve_sid(request, student_id=student_id, uid=uid, email=email)
#     email = (email or "").strip().lower()
#     if not sid and not email:
#         raise HTTPException(status_code=400, detail="Provide uid, email or student_id")

#     q = {}
#     if sid:
#         q["studentId"] = sid
#     else:
#         q["email"] = {"$regex": f"^{re.escape(email)}$", "$options": "i"}

#     if subject:
#         q["subject"] = {"$regex": f"^{re.escape(subject)}$", "$options": "i"}

#     limit = max(1, min(limit, 20))
#     cur = coll.find(
#         q,
#         {
#             "_id": 0,
#             "subject": 1,
#             "topic": 1,
#             "questionCount": 1,
#             "correct": 1,
#             "score": 1,
#             "createdAt": 1,
#             "difficulty": 1,
#         },
#     ).sort("createdAt", -1).limit(limit)

#     items = []
#     for d in cur:
#         sc = float(d.get("score") or 0)
#         items.append({
#             "subject": d.get("subject") or "",
#             "topic": d.get("topic") or "",
#             "correct": int(d.get("correct") or 0),
#             "total": int(d.get("questionCount") or 0),
#             "score": sc,
#             "risk": _risk(sc),
#             "difficulty": d.get("difficulty") or "",
#             "createdAt": (d.get("createdAt") or datetime.utcnow()).isoformat(),
#         })

#     return {
#         "student_id": sid,
#         "count": len(items),
#         "recent": items,
#     }



# --- COUNT: tests attempted by the current user (preferred) ---
from fastapi import APIRouter, Request, HTTPException
from typing import Optional
import re

router = APIRouter()

def _get_tests_collection(request: Request):
    coll = getattr(request.app.state, "mongo_tests", None)
    if coll is None:
        raise RuntimeError("app.state.mongo_tests not set")
    return coll

def _get_profiles_collection(request: Request):
    coll = getattr(request.app.state, "mongo_profiles", None)
    if coll is None:
        raise RuntimeError("app.state.mongo_profiles not set")
    return coll

@router.get("/tests/my-count")
def tests_my_count(
    request: Request,
    uid: Optional[str] = None,
    email: Optional[str] = None,
    student_id: Optional[str] = None,
):
    """
    Returns how many tests THIS student has attempted.
    Accepts uid or email (like your other /tests/recent route) and resolves to studentId.
    """
    tests = _get_tests_collection(request)
    profiles = _get_profiles_collection(request)

    sid = (student_id or "").strip()

    # resolve studentId from uid/email if not provided
    if not sid:
        if uid:
            prof = profiles.find_one(
                {"$or": [{"auth_uid": uid}, {"uid": uid}, {"userId": uid}]},
                {"userId": 1, "email": 1}
            )
            if prof:
                sid = (prof.get("userId") or "").strip()
                email = email or prof.get("email")
        if not sid and email:
            email = email.strip().lower()

    q = {}
    if sid:
        q["studentId"] = sid
    elif email:
        q["email"] = {"$regex": f"^{re.escape(email)}$", "$options": "i"}
    else:
        raise HTTPException(status_code=400, detail="Provide uid, email or student_id")

    total = tests.count_documents(q)
    return {"ok": True, "total_tests_attempted": total}


# --- COUNT: global total (optional) ---
# @router.get("/tests/count")
# def tests_global_count(request: Request):
#     """
#     Returns the total number of test submissions in the system.
#     """
#     tests = _get_tests_collection(request)
#     total = tests.count_documents({})
#     return {"ok": True, "total_tests": total}
@router.get("/tests/my-count")
def tests_my_count(request: Request, uid: str):
    """
    Return how many tests this student has attempted.
    """
    tests = getattr(request.app.state, "mongo_tests", None)
    if tests is None:
        raise RuntimeError("app.state.mongo_tests not set")

    total = tests.count_documents({"studentId": uid})
    return {"ok": True, "total_tests_attempted": total}
