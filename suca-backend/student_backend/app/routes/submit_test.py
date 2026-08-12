import re
from datetime import datetime

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

router = APIRouter(tags=["Tests"])

# ---------------------------
# Models
# ---------------------------
class TestSubmission(BaseModel):
    studentId: str = Field(..., description="Internal id or any id; we normalize to S### using profiles")
    topics: list[str]
    answers: dict[str, int]
    answer_key: dict[str, int]
    email: str | None = ""
    role: str | None = ""
    subject: str | None = ""
    topic: str | None = ""
    difficulty: str | None = ""
    # Each item can be { qid|id|key, text|question|prompt, options|choices }
    questions: list[dict] | None = None

# ---------------------------
# Helpers
# ---------------------------
# def _grade(score_pct: float) -> str:
#     if score_pct >= 90: return "A"
#     if score_pct >= 80: return "B"
#     if score_pct >= 70: return "C"
#     if score_pct >= 60: return "D"
#     return "F"
def _norm_diff(val: str | None) -> str:
    if not val:
        return "Medium"
    v = str(val).strip().lower()
    if v in {"e", "easy"}: return "Easy"
    if v in {"m", "medium"}: return "Medium"
    if v in {"h", "hard", "difficult"}: return "Hard"
    return "Medium"


def _grade(score_pct: float) -> str:
    if score_pct >= 90:
        return "A"
    if score_pct >= 80:
        return "B"
    if score_pct >= 70:
        return "C"
    if score_pct >= 60:
        return "D"
    return "F"

def _get_tests_collection(request: Request):
    coll = getattr(request.app.state, "mongo_tests", None)
    if coll is not None:
        return coll
    # Fallback (env-driven)
    import os

    from pymongo import MongoClient
    client = MongoClient(os.getenv("MONGO_URI"))
    return client[os.getenv("DB_NAME", "suca")]["test_results"]

def _get_profiles_collection(request: Request):
    coll = getattr(request.app.state, "mongo_profiles", None)
    if coll is None:
        raise RuntimeError("Set app.state.mongo_profiles = mongo_db['student_profiles']")
    return coll

def _resolve_internal_student_id(request: Request, incoming_id: str, email: str) -> str:
    # keep if already S###
    if re.fullmatch(r"S\d{1,6}", incoming_id.strip()):
        return incoming_id.strip()

    email = (email or "").strip().lower()
    if not email:
        return incoming_id.strip()

    profiles = _get_profiles_collection(request)
    try:
        profiles.create_index("email", unique=False)
    except Exception:
        pass

    prof = profiles.find_one({"email": email}, {"userId": 1})
    if prof and prof.get("userId"):
        return str(prof["userId"]).strip()

    return incoming_id.strip()

# ---------------------------
# Routes
# ---------------------------
@router.post("/submit-test")
def submit_test(data: TestSubmission, request: Request):
    # Validate
    if not data.studentId.strip():
        raise HTTPException(status_code=400, detail="studentId is required")
    if not data.topics:
        raise HTTPException(status_code=400, detail="topics are required")
    if not isinstance(data.answers, dict) or not isinstance(data.answer_key, dict):
        raise HTTPException(status_code=400, detail="answers and answer_key must be objects")

    total = len(data.answer_key or {})
    if total == 0:
        raise HTTPException(status_code=400, detail="answer_key is empty; cannot compute score")

    # --- normalize questions -> [{qid, text, options[str]}]
    norm_questions: list[dict] = []
    if data.questions:
        for i, q in enumerate(data.questions):
            qid = str(q.get("qid") or q.get("id") or q.get("key") or f"q{i+1}")
            text = (q.get("text") or q.get("question") or q.get("prompt") or q.get("label") or "").strip()
            raw_opts = q.get("options") or q.get("choices") or q.get("answers") or []
            options = [
                o if isinstance(o, str) else (o.get("text") or o.get("label") or str(o))
                for o in raw_opts
            ]
            norm_questions.append({"qid": qid, "text": text, "options": options})

    # --- normalize details from answer_key/answers (qid must be str)
    details: list[dict] = []
    correct = 0
    for k, correct_idx in (data.answer_key or {}).items():
        qid = str(k)
        selected = (data.answers or {}).get(k, None)
        ok = (selected == correct_idx)
        if ok:
            correct += 1
        details.append({
            "qid": qid,
            "selectedIndex": selected,
            "correctIndex": correct_idx,
            "is_correct": ok,
        })

    score_pct = round((correct / total) * 100.0, 2)
    grade = _grade(score_pct)

    normalized_student_id = _resolve_internal_student_id(request, data.studentId, data.email)
    subject = (data.subject or (data.topics[0] if len(data.topics) > 0 else "")).strip()
    topic   = (data.topic    or (data.topics[1] if len(data.topics) > 1 else "")).strip()

    # doc = {
    #     "_type": "test_result",
    #     "studentId": normalized_student_id,
    #     "originalStudentId": data.studentId.strip(),
    #     "email": (data.email or "").strip(),
    #     "role": (data.role or "").strip(),
    #     "topics": data.topics,
    #     "subject": subject,
    #     "topic": topic,
    #     # "difficulty": data.difficulty or "",
    #     "difficulty": "Medium",
    #     "questionCount": total,
    #     "correct": correct,
    #     "score": score_pct,
    #     "grade": grade,
    #     "answers": data.answers,
    #     "answer_key": data.answer_key,
    #     "details": details,            # for feedback (qid + indices)
    #     "questions": norm_questions,   # for feedback (text + options)
    #     "createdAt": datetime.utcnow(),
    # }
    doc = {
    "_type": "test_result",
    "studentId": normalized_student_id,
    "originalStudentId": data.studentId.strip(),
    "email": (data.email or "").strip(),
    "role": (data.role or "").strip(),
    "topics": data.topics,
    "subject": subject,
    "topic": topic,
    "difficulty": _norm_diff(data.difficulty),  # <-- FIXED
    "questionCount": total,
    "correct": correct,
    "score": score_pct,
    "grade": grade,
    "answers": data.answers,
    "answer_key": data.answer_key,
    "details": details,
    "questions": norm_questions,
    "createdAt": datetime.utcnow(),
}


    coll = _get_tests_collection(request)
    try:
        coll.create_index([("studentId", 1), ("createdAt", -1)])
        coll.create_index([("email", 1), ("createdAt", -1)])
        coll.create_index("subject")
    except Exception:
        pass

    res = coll.insert_one(doc)
    return {
        "ok": True,
        "message": f"Score {correct}/{total} = {score_pct}% (grade {grade})",
        "id": str(res.inserted_id),
        "studentId": normalized_student_id,
    }

@router.get("/tests/latest")
def latest_test(
    request: Request,
    uid: str | None = None,
    email: str | None = None,
    student_id: str | None = None,
):
    """
    Returns the most recent test for the given uid/email/student_id.
    Includes normalized `questions` (qid,text,options) and `details` (qid + indices).
    Also exposes `total` for convenience (alias of questionCount).
    """
    coll = _get_tests_collection(request)
    profiles = _get_profiles_collection(request)

    sid = (student_id or "").strip()

    # Resolve student id via UID/email if necessary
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

    d = coll.find_one(q, sort=[("createdAt", -1)])
    if not d:
        raise HTTPException(status_code=404, detail="No tests found")

    # Stringify id, add 'total' alias
    d["_id"] = str(d["_id"])
    d["total"] = int(d.get("questionCount") or 0)

    return d

@router.get("/tests/recent")
def recent_tests(
    request: Request,
    uid: str | None = None,
    email: str | None = None,
    student_id: str | None = None,
    subject: str | None = None,
    limit: int = 6,
):
    """
    Recent attempts for Performance page.
    Accepts uid/email/student_id and optional subject filter.
    """
    coll = _get_tests_collection(request)
    profiles = _get_profiles_collection(request)

    # Resolve S### if not given
    sid = (student_id or "").strip()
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

    if not sid and not email:
        raise HTTPException(status_code=400, detail="Provide uid, email or student_id")

    q = {}
    if sid:
        q["studentId"] = sid
    elif email:
        q["email"] = {"$regex": f"^{re.escape(email)}$", "$options": "i"}

    if subject:
        q["subject"] = {"$regex": f"^{re.escape(subject)}$", "$options": "i"}

    limit = max(1, min(int(limit), 20))

    cursor = coll.find(
        q,
        {
            "_id": 0,
            "subject": 1,
            "topic": 1,
            "questionCount": 1,
            "correct": 1,
            "score": 1,
            "createdAt": 1,
            "difficulty": 1,
        },
    ).sort("createdAt", -1).limit(limit)

    items: list[dict] = []
    for d in cursor:
        sc = float(d.get("score") or 0)
        if sc >= 70:
            risk = "Low"
        elif sc >= 40:
            risk = "Medium"
        else:
            risk = "High"
        items.append({
            "subject": d.get("subject") or "",
            "topic": d.get("topic") or "",
            "correct": int(d.get("correct") or 0),
            "total": int(d.get("questionCount") or 0),
            "score": sc,
            "risk": risk,
            "difficulty": d.get("difficulty") or "",
            "createdAt": (d.get("createdAt") or datetime.utcnow()).isoformat(),
        })

    return {
        "student_id": sid,
        "count": len(items),
        "recent": items,
    }
