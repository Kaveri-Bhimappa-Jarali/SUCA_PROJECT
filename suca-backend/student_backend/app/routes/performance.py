# student_backend/app/routes/performance.py
import re
from datetime import datetime

from fastapi import APIRouter, HTTPException, Request

router = APIRouter(prefix="/performance", tags=["Performance"])

# ---- helpers to get collections from app.state ----
def _get_tests_collection(request: Request):
    coll = getattr(request.app.state, "mongo_tests", None)
    if coll is None:
        raise RuntimeError("app.state.mongo_tests is not set.")
    return coll

def _get_profiles_collection(request: Request):
    coll = getattr(request.app.state, "mongo_profiles", None)
    if coll is None:
        raise RuntimeError("app.state.mongo_profiles is not set.")
    return coll

def _get_users_collection(request: Request):
    coll = getattr(request.app.state, "mongo_users", None)
    if coll is None:
        raise RuntimeError("app.state.mongo_users is not set.")
    return coll

# ---- resolve canonical S### for this user (uid/email/student_id) ----
def _resolve_sid(
    request: Request,
    student_id: str | None = "",
    uid: str | None = "",
    email: str | None = "",
) -> str:
    sid = (student_id or "").strip()
    if re.fullmatch(r"S\d{1,6}", sid):
        return sid

    uid = (uid or "").strip()
    email = (email or "").strip().lower()

    # 1) try student_profiles by uid/email
    profs = _get_profiles_collection(request)
    q_or = []
    if uid:
        q_or.extend([
            {"auth_uid": uid},
            {"uid": uid},
            {"userId": uid},
        ])
    if email:
        q_or.append({"email": {"$regex": f"^{re.escape(email)}$", "$options": "i"}})

    if q_or:
        prof = profs.find_one({"$or": q_or}, {"userId": 1, "studentId": 1, "student_id": 1})
        if prof:
            return str(prof.get("studentId") or prof.get("student_id") or prof.get("userId") or "").strip()

    # 2) fallback: users collection by uid/email
    users = _get_users_collection(request)
    uq = {}
    if uid:
        uq = {"uid": uid}
    elif email:
        uq = {"email": {"$regex": f"^{re.escape(email)}$", "$options": "i"}}

    if uq:
        udoc = users.find_one(uq, {"studentId": 1, "userId": 1})
        if udoc:
            return str(udoc.get("studentId") or udoc.get("userId") or "").strip()

    # 3) last resort: whatever came in
    return sid

# ---- API: /api/performance/me ----
@router.get("/me")
def performance_me(request: Request,
                   uid: str | None = "",
                   email: str | None = "",
                   student_id: str | None = "",
                   subject: str | None = ""):
    tests = _get_tests_collection(request)

    sid = _resolve_sid(request, student_id=student_id, uid=uid, email=email)
    if not sid:
        raise HTTPException(status_code=400, detail="Could not resolve student id.")

    match: dict = {"studentId": sid}
    if subject:
        match["subject"] = {"$regex": f"^{re.escape(subject)}$", "$options": "i"}

    # Fetch all individual tests sorted by date
    all_tests = list(tests.find(
        match,
        {
            "subject": 1,
            "topic": 1,
            "score": 1,
            "createdAt": 1,
            "correct": 1,
            "total": 1,
            "_id": 1
        }
    ).sort("createdAt", 1))

    # Get unique subjects
    subjects_set = set()
    test_items = []
    
    for idx, test in enumerate(all_tests):
        subj = (test.get("subject") or "").strip()
        top = (test.get("topic") or "").strip()
        subjects_set.add(subj)
        
        # Create a label for each test
        date_str = ""
        if test.get("createdAt"):
            try:
                dt = test["createdAt"]
                if isinstance(dt, str):
                    dt = datetime.fromisoformat(dt.replace('Z', '+00:00'))
                date_str = dt.strftime("%m/%d %H:%M")
            except:
                date_str = f"Test {idx + 1}"
        else:
            date_str = f"Test {idx + 1}"
        
        test_label = f"{date_str}"
        if top:
            test_label = f"{top} - {date_str}"
        
        test_items.append({
            "subject": subj,
            "topic": top,
            "score": round(float(test.get("score", 0.0)), 2),
            "test_label": test_label,
            "createdAt": test.get("createdAt"),
            "correct": test.get("correct", 0),
            "total": test.get("total", 0),
            "test_id": str(test.get("_id", ""))
        })

    summary = {
        "student_id": sid,
        "subjects": sorted([s for s in subjects_set if s]),
        "test_count": len(test_items),
        "generated_at": datetime.utcnow().isoformat() + "Z",
    }
    return {"summary": summary, "tests": test_items}