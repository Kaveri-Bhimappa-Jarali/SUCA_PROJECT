# tests_recent.py (or wherever you defined /api/tests/recent)
import re
from datetime import datetime

from fastapi import APIRouter, Request

router = APIRouter(tags=["Tests"])

def _get_tests_collection(request: Request):
    coll = getattr(request.app.state, "mongo_tests", None)
    if coll is None:
        raise RuntimeError("app.state.mongo_tests not set")
    return coll

def _get_profiles_collection(request: Request):
    return getattr(request.app.state, "mongo_profiles", None)  # may be None

@router.get("/tests/recent")
def recent_tests(
    request: Request,
    uid: str | None = None,
    email: str | None = None,
    student_id: str | None = None,
    subject: str | None = None,
    limit: int = 5,
):
    coll = _get_tests_collection(request)
    profiles = _get_profiles_collection(request)

    sid = (student_id or "").strip()
    eml = (email or "").strip().lower()

    # Try to resolve S### from uid if we don't have one yet
    if not sid and uid and profiles is not None:
        prof = profiles.find_one(
            {"$or": [{"auth_uid": uid}, {"uid": uid}, {"userId": uid}]},
            {"userId": 1, "email": 1, "_id": 0},
        )
        if prof:
            sid = (prof.get("userId") or "").strip()
            if not eml:
                eml = (prof.get("email") or "").strip().lower()

    # If we still can't identify the student, return an empty list (200)
    if not sid and not eml:
        return {"student_id": "", "count": 0, "recent": []}

    q = {}
    if sid:
        q["studentId"] = sid
    else:
        q["email"] = {"$regex": f"^{re.escape(eml)}$", "$options": "i"}

    if subject:
        q["subject"] = {"$regex": f"^{re.escape(subject)}$", "$options": "i"}

    limit = max(1, min(limit, 20))
    cur = coll.find(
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

    items = []
    for d in cur:
        sc = float(d.get("score") or 0)
        risk = "Low" if sc >= 70 else "Medium" if sc >= 40 else "High"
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

    return {"student_id": sid, "count": len(items), "recent": items}
