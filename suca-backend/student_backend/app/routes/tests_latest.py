# tests_latest.py
from datetime import datetime

from fastapi import APIRouter, Request

router = APIRouter(tags=["Tests"])

def _tests(request: Request):
    coll = getattr(request.app.state, "mongo_tests", None)
    if coll is None:
        raise RuntimeError("app.state.mongo_tests not set")
    return coll

def _profiles(request: Request):
    return getattr(request.app.state, "mongo_profiles", None)

def _resolve_sid_or_email(request: Request, uid: str | None, email: str | None):
    profiles = _profiles(request)
    sid = ""
    eml = (email or "").strip().lower()
    if not eml and profiles is not None and uid:
        p = profiles.find_one(
            {"$or": [{"auth_uid": uid}, {"uid": uid}, {"userId": uid}]},
            {"userId": 1, "email": 1}
        )
        if p:
            sid = (p.get("userId") or "").strip()
            if not eml:
                eml = (p.get("email") or "").strip().lower()
    return sid, eml

def _to_datetime(val):
    if isinstance(val, datetime):
        return val
    if isinstance(val, (int, float)):
        # support ms or s
        return datetime.fromtimestamp(val/1000 if val > 1e12 else val)
    if isinstance(val, str):
        try:
            return datetime.fromisoformat(val.replace("Z", "+00:00"))
        except Exception:
            pass
    return datetime.utcnow()

@router.get("/tests/latest")
def latest_test(request: Request, uid: str | None = None, email: str | None = None):
    coll = _tests(request)
    sid, eml = _resolve_sid_or_email(request, uid, email)

    q = {}
    if sid:
        q["studentId"] = sid
    elif eml:
        q["email"] = eml
    else:
        return {
            "topic": "", "subject": "", "difficulty": "", "createdAt": None,
            "score": 0, "correct": 0, "total": 0,
            "details": [], "questions": [], "answers": {}, "answer_key": {}
        }

    doc = coll.find_one(q, sort=[("createdAt", -1)]) or {}

    # fallbacks from legacy fields
    topics = doc.get("topics") or []
    subject = (doc.get("subject") or (topics[0] if len(topics) > 0 else "") or "").strip()
    topic   = (doc.get("topic")   or (topics[1] if len(topics) > 1 else "") or "").strip()
    difficulty = (doc.get("difficulty")
                  or doc.get("level")
                  or doc.get("difficultyLevel")
                  or "").strip()

    created = doc.get("createdAt") or doc.get("created_at") or doc.get("timestamp")
    created_dt = _to_datetime(created)

    return {
        "topic": topic,
        "subject": subject,
        "difficulty": difficulty,
        "createdAt": created_dt.isoformat(),
        "score": float(doc.get("score") or 0),
        "correct": int(doc.get("correct") or 0),
        "total": int(doc.get("questionCount") or 0),
        "details": doc.get("details") or [],
        "questions": doc.get("questions") or [],
        "answers": doc.get("answers") or {},
        "answer_key": doc.get("answer_key") or {},
    }
