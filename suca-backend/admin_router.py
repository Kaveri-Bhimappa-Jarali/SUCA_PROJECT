# admin_router.py
from fastapi import APIRouter, Request, HTTPException, Query, Depends
from typing import Dict, Any, List, Optional
from datetime import datetime
from bson import ObjectId

router = APIRouter(prefix="/admin", tags=["Administrator"])

# Re-use the same get_db you already use
def get_db(request: Request):
    db = getattr(request.app.state, "db", None)
    if db is None:
        raise RuntimeError("app.state.db not set")
    return db

# --- helper copied from teacher backend (latest attendance per student)
def _latest_attendance_map(student_ids: List[str], db) -> Dict[str, float]:
    if not student_ids:
        return {}
    latest: Dict[str, float] = {}
    cursor = db["attendance"].find({"studentId": {"$in": student_ids}}).sort([
        ("date", -1), ("recordedAt", -1), ("_id", -1),
    ])
    seen = set()
    for doc in cursor:
        sid = doc.get("studentId")
        if not sid or sid in seen:
            continue

        pct_val = doc.get("attendancePercentage") or doc.get("attendancepercentage")
        pct = None
        if pct_val is not None:
            try: pct = float(pct_val)
            except Exception: pct = None

        if pct is None:
            a = doc.get("attendedClasses") or doc.get("attendedclasses")
            t = doc.get("totalClasses") or doc.get("totalclasses")
            try:
                a = float(a); t = float(t)
                pct = round((a / t) * 100.0, 2) if t > 0 else 0.0
            except Exception:
                pct = 0.0

        latest[sid] = round(pct, 2)
        seen.add(sid)
        if len(seen) == len(student_ids):
            break
    return latest

def _grade_from_score(v) -> str:
    try: s = float(v)
    except Exception: return "N/A"
    if s >= 90: return "A+"
    if s >= 85: return "A"
    if s >= 80: return "B+"
    if s >= 70: return "B"
    if s >= 60: return "C"
    if s >= 50: return "D"
    return "F"

# 1) Get list of classes for dropdown
@router.get("/classes")
def list_classes(db = Depends(get_db)):
    names = db["student_profiles"].distinct("class")
    names = [str(n) for n in names if n not in (None, "", "N/A", "null")]
    names.sort()
    return {"classes": names}

# 2) Class alert summary (LOW / MEDIUM / HIGH + details)
@router.get("/class-alert")
def class_alert(
    className: str = Query(..., alias="class"),
    db = Depends(get_db)
):
    className = className.strip()
    if not className:
        raise HTTPException(status_code=400, detail="class is required")

    # students in this class
    students = list(db["student_profiles"].find(
        {"class": className},
        {"_id": 0, "userId": 1, "name": 1}
    ))
    sids = [s["userId"] for s in students if s.get("userId")]
    name_map = {s["userId"]: (s.get("name") or s["userId"]) for s in students}

    total = len(sids)
    if total == 0:
        return {
            "class": className, "total_students": 0,
            "avg_attendance": 0, "avg_cgpa": 0,
            "risk_level": "low", "alerts": []
        }

    # --- Attendance
    att_map = _latest_attendance_map(sids, db)
    avg_att = round(sum(att_map.values()) / total, 2) if total else 0.0

    # --- Scores → CGPA (quick 10-point map like you use)
    def score_to_gpa(score: float) -> float:
        s = float(score)
        if s >= 85: return 10.0
        if s >= 75: return  9.0
        if s >= 65: return  8.0
        if s >= 55: return  7.0
        if s >= 50: return  6.0
        if s >= 45: return  5.0
        if s >= 40: return  4.0
        return 0.0

    gpa_sum, gpa_cnt = {}, {}
    for tr in db["test_results"].find({"studentId": {"$in": sids}}, {"studentId": 1, "score": 1}):
        sid = tr.get("studentId")
        sc  = tr.get("score")
        if sid is None or sc is None: 
            continue
        try:
            gp = score_to_gpa(float(sc))
        except Exception:
            continue
        gpa_sum[sid] = gpa_sum.get(sid, 0.0) + gp
        gpa_cnt[sid] = gpa_cnt.get(sid, 0) + 1

    cgpa_map = {sid: round(gpa_sum[sid]/gpa_cnt[sid], 2) for sid in gpa_cnt}
    avg_cgpa = round(sum(cgpa_map.get(sid, 0.0) for sid in sids) / total, 2)

    # --- Build per-student alerts (same logic you use)
    alerts = []
    for sid in sids:
        att = round(att_map.get(sid, 0.0), 2)
        cgpa = cgpa_map.get(sid, 0.0)
        reason = None
        if att < 40 or cgpa < 4.0:
            reason = "Critical"
        elif att < 60 or cgpa < 6.0:
            reason = "Warning"
        if reason:
            alerts.append({"userId": sid, "name": name_map.get(sid, sid), "attendance": att, "cgpa": cgpa, "reason": reason})

    ratio = len(alerts) / total

    # --- Risk level (class)
    # tweak thresholds as you like
    if avg_att < 60 or avg_cgpa < 5.0 or ratio >= 0.30:
        risk = "high"
    elif avg_att < 75 or avg_cgpa < 6.5 or ratio >= 0.15:
        risk = "medium"
    else:
        risk = "low"

    return {
        "class": className,
        "total_students": total,
        "avg_attendance": avg_att,
        "avg_cgpa": avg_cgpa,
        "risk_level": risk,
        "alerts_count": len(alerts),
        "alerts": alerts
    }




@router.get("/class-students")
def get_class_students(class_name: Optional[str] = Query(None), db=Depends(get_db)):
    """
    Fetch students for a given class.
    Example: /api/admin/class-students?class_name=class-a
    """
    if not class_name:
        return {"students": []}
   
   
    # Assuming 'student_profiles' collection has 'class' or 'class_name' field
    stds = list(
        db["student_profiles"].find(
            {"class": class_name},
            {"_id": 0, "userId": 1, "name": 1, "email": 1}
        )
    )
 
    sids = [s["userId"] for s in stds if s.get("userId")]
    name_map = {s["userId"]: (s.get("name") or s["userId"]) for s in stds}
    email_map = {s["userId"]: (s.get("email") or s["userId"]) for s in stds}
 
    total = len(sids)
 
    # --- Attendance
    att_map = _latest_attendance_map(sids, db)
 
    # cgpa
    def score_to_gpa(score: float) -> float:
        s = float(score)
        if s >= 85: return 10.0
        if s >= 75: return  9.0
        if s >= 65: return  8.0
        if s >= 55: return  7.0
        if s >= 50: return  6.0
        if s >= 45: return  5.0
        if s >= 40: return  4.0
        return 0.0
 
    gpa_sum, gpa_cnt = {}, {}
    for tr in db["test_results"].find({"studentId": {"$in": sids}}, {"studentId": 1, "score": 1}):
        sid = tr.get("studentId")
        sc  = tr.get("score")
        if sid is None or sc is None:
            continue
        try:
            gp = score_to_gpa(float(sc))
        except Exception:
            continue
        gpa_sum[sid] = gpa_sum.get(sid, 0.0) + gp
        gpa_cnt[sid] = gpa_cnt.get(sid, 0) + 1
 
    cgpa_map = {sid: round(gpa_sum[sid]/gpa_cnt[sid], 2) for sid in gpa_cnt}
 
    students=[]
    for sid in sids:
        att = round(att_map.get(sid, 0.0), 2)
        cgpa = cgpa_map.get(sid, 0.0)
        students.append({"userId": sid, "name": name_map.get(sid, sid), "email": email_map.get(sid, sid), "attendance": att, "cgpa": cgpa})
   
 
    return {"students": students}