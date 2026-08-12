
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Request, Query
from typing import Any, Dict, List, Optional, Iterable, Literal
from datetime import datetime, timezone
import os, shutil, csv, io
from bson import ObjectId
from pymongo import UpdateOne
import uuid
import json
import pdfplumber
from pathlib import Path
# utils you already have
from teacher_backend.utils.auth import get_current_user
from teacher_backend.utils.csv_parser import parse_csv
from teacher_backend.utils.pdf_parser import parse_pdf
from teacher_backend.utils.test_utils import normalize_test_payload
from student_backend.suca_core.syllabus_parser import extract_subjects_and_units
from teacher_backend.db.mongodb import get_db
from teacher_backend.utils.syllabus_utils import normalize_to_canonical, merge_canonical, safe_write_json


router = APIRouter(prefix="/teacher", tags=["Teacher"])



# ---------------------------
# DB access (ensure main.py sets app.state.db before include_router)
# ---------------------------
def get_db(request: Request):
    db = getattr(request.app.state, "db", None)
    if db is None:
        raise RuntimeError(
            "app.state.db is not set. In main.py, set app.state.db = mongo_db BEFORE include_router()."
        )
    return db

# ---------------------------
# Helpers
# ---------------------------
def _grade_from_score(v) -> str:
    try:
        s = float(v)
    except Exception:
        return "N/A"
    
    if s >= 90:
        return "A+"
    elif s >= 85:
        return "A"
    elif s >= 80:
        return "B+"
    elif s >= 70:
        return "B"
    elif s >= 60:
        return "C"
    elif s >= 50:
        return "D"
    else:
        return "F"


def _to_iso_date(s: Optional[str]) -> str:
    if not s or not str(s).strip():
        return datetime.utcnow().strftime("%Y-%m-%d")
    s = str(s).strip()
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%m/%d/%Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(s, fmt).strftime("%Y-%m-%d")
        except ValueError:
            pass
    try:
        return datetime.fromisoformat(s[:10]).strftime("%Y-%m-%d")
    except Exception:
        return datetime.utcnow().strftime("%Y-%m-%d")

def parse_attendance_csv(contents: bytes) -> List[Dict[str, Any]]:
    # decode
    try:
        text = contents.decode("utf-8")
    except UnicodeDecodeError:
        text = contents.decode("latin-1")
    # sniff
    try:
        dialect = csv.Sniffer().sniff(text.splitlines()[0])
    except Exception:
        dialect = csv.excel

    reader = csv.DictReader(io.StringIO(text), dialect=dialect)

    def canon(k: Optional[str]) -> Optional[str]:
        return k.strip().lower().replace(" ", "") if k else k

    rows: List[Dict[str, Any]] = []
    for raw in reader:
        row = {canon(k): (v.strip() if isinstance(v, str) else v) for k, v in raw.items() if k is not None}
        student_id = row.get("studentid") or row.get("student_id") or row.get("id") or row.get("userid")
        if not student_id:
            continue
        date = _to_iso_date(row.get("date"))
        record: Dict[str, Any] = {**row}
        record["studentId"] = str(student_id).strip()
        record["date"] = date
        if "attendancepercentage" in record and "attendancePercentage" not in record:
            record["attendancePercentage"] = record["attendancepercentage"]
        rows.append(record)

    # dedup by (studentId, date)
    dedup: Dict[tuple, Dict[str, Any]] = {}
    for r in rows:
        dedup[(r["studentId"], r["date"])] = r
    return list(dedup.values())

def collapse_duplicates_for_keys(collection, keys: Iterable[tuple]) -> None:
    keys = list(set(keys))
    if not keys:
        return
    or_clauses = [{"studentId": sid, "date": dt} for sid, dt in keys]
    cursor = collection.aggregate([
        {"$match": {"$or": or_clauses}},
        {"$group": {"_id": {"studentId": "$studentId", "date": "$date"},
                    "ids": {"$push": "$_id"}, "count": {"$sum": 1}}},
        {"$match": {"count": {"$gt": 1}}}
    ])
    to_delete: List[ObjectId] = []
    for g in cursor:
        ids: List[ObjectId] = g["ids"]
        keep = sorted(ids)[-1]  # keep newest ObjectId
        to_delete.extend([x for x in ids if x != keep])
    if to_delete:
        collection.delete_many({"_id": {"$in": to_delete}})

# ---------------------------
# Resolve teacher – strictly from the logged-in user
# ---------------------------
def get_teacher(db, user_email: str, teacher_id: Optional[str] = None) -> Dict[str, Any]:
    me = db["users"].find_one({
        "role": "teacher",
        "email": {"$regex": f"^{user_email}$", "$options": "i"},
    })
    if not me:
        raise HTTPException(status_code=404, detail="Teacher not found for current user")

    # Optional safety: if a teacherId was passed, ensure it belongs to this user
    if teacher_id and teacher_id not in (me.get("userId"), me.get("uid")):
        raise HTTPException(status_code=403, detail="Teacher ID does not belong to the current user")

    return me

def _student_filter_for_teacher(teacher: Dict[str, Any]) -> Dict[str, Any]:
    assigned = [c.strip() for c in (teacher.get("assigned_classes") or []) if c]
    teacher_code = teacher.get("userId")  # e.g., "T001"

    ors: List[Dict[str, Any]] = []
    if assigned:
        ors.append({"class": {"$in": assigned}})
    if teacher_code:
        ors.append({"teacherId": teacher_code})
    if not ors:
        raise HTTPException(status_code=400, detail="Teacher has no assigned classes/teacherId mapping.")
    return {"$or": ors}

def _latest_attendance_map(student_ids: List[str], db) -> Dict[str, float]:
    if not student_ids:
        return {}
    latest: Dict[str, float] = {}
    cursor = db["attendance"].find({"studentId": {"$in": student_ids}}).sort([
        ("date", -1),
        ("recordedAt", -1),
        ("_id", -1),
    ])
    seen = set()
    for doc in cursor:
        sid = doc.get("studentId")
        if not sid or sid in seen:
            continue

        pct_val = doc.get("attendancePercentage")
        if pct_val is None:
            pct_val = doc.get("attendancepercentage")

        pct = None
        if pct_val is not None:
            try:
                pct = float(pct_val)
            except (TypeError, ValueError):
                pct = None

        if pct is None:
            attended = doc.get("attendedClasses") or doc.get("attendedclasses")
            total = doc.get("totalClasses") or doc.get("totalclasses")
            try:
                a = float(attended); t = float(total)
                pct = round((a / t) * 100.0, 2) if t > 0 else 0.0
            except (TypeError, ValueError):
                pct = 0.0

        latest[sid] = round(pct, 2)
        seen.add(sid)
        if len(seen) == len(student_ids):
            break
    return latest
def extract_subjects_and_units(file_path, output_json):
    subjects = []
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            tables = page.extract_tables()
            for table in tables:
                for row in table:
                    if row and len(row) >= 2:  # subject + unit at least
                        subject = row[0].strip()
                        unit = row[1].strip()
                        subjects.append({"subject": subject, "unit": unit})

    with open(output_json, "w", encoding="utf-8") as f:
        json.dump(subjects, f, indent=2)

    return {"subjects": subjects}

# ---------------------------
# New grading function
# ---------------------------
def compute_grade(score_val):
    """Compute grade based on the new grading system"""
    if score_val is None:
        return "N/A"
    try:
        score = float(score_val)
    except (TypeError, ValueError):
        return "N/A"
    
    if score >= 90:
        return "A+"
    elif score >= 85:
        return "A"
    elif score >= 80:
        return "B+"
    elif score >= 70:
        return "B"
    elif score >= 60:
        return "C"
    elif score >= 50:
        return "D"
    else:
        return "F"

# ---------------------------
# Sync (create teacher profile if missing)
# ---------------------------
@router.post("/sync-user")
def sync_user_profile(
    request: Request,
    user=Depends(get_current_user),
    teacherId: Optional[str] = Query(None),
):
    db = request.app.state.db
    uid = teacherId or user["uid"]

    existing = db["users"].find_one({
        "$or": [
            {"email": user["email"], "role": "teacher"},
            {"userId": uid, "role": "teacher"},
            {"uid": uid, "role": "teacher"},
        ]
    })
    if existing:
        return {"exists": True, "teacherId": existing.get("userId")}

    db["users"].insert_one({
        "email": user["email"],
        "role": "teacher",
        "name": user.get("name", ""),
        "userId": uid,
        "uid": user["uid"],
        "assigned_classes": [],
        "subjects": [],
        "createdAt": datetime.utcnow(),
    })
    return {"created": True, "teacherId": uid}

# ---------------------------
# Overview
# ---------------------------
# @router.get("/overview")
# def teacher_overview(
#     user=Depends(get_current_user),
#     db=Depends(get_db),
#     teacherId: Optional[str] = Query(None),
# ):
#     teacher = get_teacher(db, user_email=user["email"], teacher_id=teacherId)
#     q = _student_filter_for_teacher(teacher)

#     # Fetch students for this teacher
#     students = list(db["student_profiles"].find(q, {"_id": 0, "userId": 1, "name": 1}))
#     sids = [s["userId"] for s in students if s.get("userId")]
#     name_map = {s["userId"]: (s.get("name") or s["userId"]) for s in students}

#     total_students = len(students)

#     # --- Attendance part ---
#     att_map = _latest_attendance_map(sids, db)
#     avg_attendance = round(sum(att_map.values()) / total_students, 2) if total_students else 0.0
#     top_attendance_students = []
#     if att_map:
#         max_att = max(att_map.values())
#         top_attendance_students = [
#             {"name": name_map.get(sid, sid), "attendance": pct}
#             for sid, pct in att_map.items()
#             if pct == max_att
#         ]

#     # --- Academic scores part (latest test result per student) ---
#     base = [
#         {"$match": {"studentId": {"$in": sids}}}, 
#         {"$addFields": {"_ts": {"$ifNull": ["$createdAt", "$submittedAt"]}}},
#     ]
#     pipeline = base + [
#         {"$sort": {"_ts": -1, "_id": -1}},
#         {"$group": {
#             "_id": "$studentId",
#             "score": {"$first": {"$ifNull": ["$score", None]}},
#         }},
#     ]
#     docs = list(db["test_results"].aggregate(pipeline))
#     latest_map = {d["_id"]: d for d in docs}

#     top_score_students = []
#     valid_scores = [(sid, float(info["score"]))
#                     for sid, info in latest_map.items()
#                     if info.get("score") is not None]
#     if valid_scores:
#         max_score = max(score for _, score in valid_scores)
#         top_score_students = [
#             {"name": name_map.get(sid, sid), "score": score}
#             for sid, score in valid_scores
#             if score == max_score
#         ]

#     # --- Final Response ---
#     return {
#         "name": teacher.get("name", "Unknown"),
#         "total_students": total_students,
#         "avg_attendance": avg_attendance,
#         "assigned_classes": teacher.get("assigned_classes", []),
#         "top_attendance_students": top_attendance_students,
#         "top_score_students": top_score_students,
#     }
@router.get("/overview")
def teacher_overview(
    user=Depends(get_current_user),
    db=Depends(get_db),
    teacherId: Optional[str] = Query(None),
):
    # --- 1️⃣ Fetch teacher ---
    teacher = get_teacher(db, user_email=user["email"], teacher_id=teacherId)
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")
 
    # --- 2️⃣ Filter students for this teacher ---
    q = _student_filter_for_teacher(teacher)
    students = list(db["student_profiles"].find(q, {"_id": 0, "userId": 1, "name": 1, "risk_level": 1, "attendance": 1}))
    sids = [s["userId"] for s in students if s.get("userId")]
    name_map = {s["userId"]: (s.get("name") or s["userId"]) for s in students}
 
    total_students = len(students)
 
    # --- 3️⃣ Attendance ---
    att_map = _latest_attendance_map(sids, db)
    avg_attendance = round(sum(att_map.values()) / total_students, 2) if total_students else 0.0
 
    top_attendance_students = []
    if att_map:
        max_att = max(att_map.values())
        top_attendance_students = [
            {"name": name_map.get(sid, sid), "attendance": pct}
            for sid, pct in att_map.items()
            if pct == max_att
        ]
 
    # --- 4️⃣ Academic scores (latest test per student) ---
    base = [
        {"$match": {"studentId": {"$in": sids}}},
        {"$addFields": {"_ts": {"$ifNull": ["$createdAt", "$submittedAt"]}}}
    ]
    pipeline = base + [
        {"$sort": {"_ts": -1, "_id": -1}},
        {"$group": {
            "_id": "$studentId",
            "score": {"$first": {"$ifNull": ["$score", None]}}
        }},
    ]
    docs = list(db["test_results"].aggregate(pipeline))
    latest_map = {d["_id"]: d for d in docs}
 
    top_score_students = []
    valid_scores = [(sid, float(info["score"])) for sid, info in latest_map.items() if info.get("score") is not None]
    if valid_scores:
        max_score = max(score for _, score in valid_scores)
        top_score_students = [
            {"name": name_map.get(sid, sid), "score": score}
            for sid, score in valid_scores
            if score == max_score
        ]
 
    # --- 5️⃣ Risk Summary + Students per Risk Level ---
    risk_summary = {"high": 0, "medium": 0, "low": 0}
    risk_students = {"high": [], "medium": [], "low": []}
 
    for s in students:
        risk = (s.get("risk_level") or "low").lower()
        name = s.get("name") or s["userId"]
        if risk in risk_summary:
            risk_summary[risk] += 1
            risk_students[risk].append(name)
 
    # --- 6️⃣ Final Response ---
    return {
        "name": teacher.get("name", "Unknown"),
        "total_students": total_students,
        "avg_attendance": avg_attendance,
        "assigned_classes": teacher.get("assigned_classes", []),
        "top_attendance_students": top_attendance_students,
        "top_score_students": top_score_students,
        "risk_summary": risk_summary,
        "risk_students": risk_students,
    }
# ---------------------------
# Students list
# ---------------------------
# @router.get("/students")
# def students(
#     user=Depends(get_current_user),
#     db=Depends(get_db),
#     teacherId: Optional[str] = Query(None),
# ):
#     teacher = get_teacher(db, user_email=user["email"], teacher_id=teacherId)
#     q = _student_filter_for_teacher(teacher)

#     students_cursor = list(
#         db["student_profiles"]
#         .find(q, {"_id": 0, "userId": 1, "name": 1, "class": 1})
#         .sort("name", 1)
#     )
#     student_ids = [s.get("userId") for s in students_cursor if s.get("userId")]
#     att_map = _latest_attendance_map(student_ids, db)

#     def _safe_float(v):
#         try:
#             return float(v)
#         except Exception:
#             return None

#     def score_to_gpa(score: float) -> float:
#         if score is None:
#             return None
#         s = float(score)
#         if s >= 85: return 10.0
#         if s >= 75: return  9.0
#         if s >= 65: return  8.0
#         if s >= 55: return  7.0
#         if s >= 50: return  6.0
#         if s >= 45: return  5.0
#         if s >= 40: return  4.0
#         return 0.0

#     score_sum: Dict[str, float] = {}
#     score_cnt: Dict[str, int] = {}
#     gpa_sum:   Dict[str, float] = {}
#     gpa_cnt:   Dict[str, int] = {}

#     marks_cursor = db["test_results"].find(
#         {"studentId": {"$in": student_ids}},
#         {"_id": 0, "studentId": 1, "score": 1}
#     )

#     for m in marks_cursor:
#         sid = m.get("studentId")
#         if not sid:
#             continue
#         sc = _safe_float(m.get("score"))
#         if sc is None:
#             continue

#         score_sum[sid] = score_sum.get(sid, 0.0) + sc
#         score_cnt[sid] = score_cnt.get(sid, 0) + 1

#         gp = score_to_gpa(sc)
#         if gp is not None:
#             gpa_sum[sid] = gpa_sum.get(sid, 0.0) + gp
#             gpa_cnt[sid] = gpa_cnt.get(sid, 0) + 1

#     result = []
#     for s in students_cursor:
#         sid = s["userId"]

#         avg_score = round(score_sum[sid] / score_cnt[sid], 2) if score_cnt.get(sid) else 0.0
#         cgpa = round(gpa_sum[sid] / gpa_cnt[sid], 2) if gpa_cnt.get(sid) else 0.0
#         attendance = round(att_map.get(sid, 0.0), 2)

#         if cgpa < 4.0 or attendance < 50:
#             risk = "high"
#         elif cgpa < 6.0 or attendance < 75:
#             risk = "medium"
#         else:
#             risk = "low"

#         result.append({
#             "userId": sid,
#             "name": s.get("name") or sid,
#             "class": s.get("class") or "-",
#             "avg_score": avg_score,
#             "cgpa": cgpa,
#             "attendance": attendance,
#             "risk_level": risk,
#         })

#     return {"students": result}
@router.get("/students")
def students(
    user=Depends(get_current_user),
    db=Depends(get_db),
    teacherId: Optional[str] = Query(None),
    hover_metric: Optional[str] = Query("attendance"),  # Add this parameter
):
    teacher = get_teacher(db, user_email=user["email"], teacher_id=teacherId)
    q = _student_filter_for_teacher(teacher)

    students_cursor = list(
        db["student_profiles"]
        .find(q, {"_id": 0, "userId": 1, "name": 1, "class": 1, "uid": 1, "auth_uid": 1})
        .sort("name", 1)
    )
    student_ids = [s.get("userId") for s in students_cursor if s.get("userId")]
    att_map = _latest_attendance_map(student_ids, db)

    def _safe_float(v):
        try:
            return float(v)
        except Exception:
            return None

    def score_to_gpa(score: float) -> float:
        if score is None:
            return None
        s = float(score)
        if s >= 85: return 10.0
        if s >= 75: return  9.0
        if s >= 65: return  8.0
        if s >= 55: return  7.0
        if s >= 50: return  6.0
        if s >= 45: return  5.0
        if s >= 40: return  4.0
        return 0.0

    score_sum: Dict[str, float] = {}
    score_cnt: Dict[str, int] = {}
    gpa_sum:   Dict[str, float] = {}
    gpa_cnt:   Dict[str, int] = {}

    marks_cursor = db["test_results"].find(
        {"studentId": {"$in": student_ids}},
        {"_id": 0, "studentId": 1, "score": 1}
    )

    for m in marks_cursor:
        sid = m.get("studentId")
        if not sid:
            continue
        sc = _safe_float(m.get("score"))
        if sc is None:
            continue

        score_sum[sid] = score_sum.get(sid, 0.0) + sc
        score_cnt[sid] = score_cnt.get(sid, 0) + 1

        gp = score_to_gpa(sc)
        if gp is not None:
            gpa_sum[sid] = gpa_sum.get(sid, 0.0) + gp
            gpa_cnt[sid] = gpa_cnt.get(sid, 0) + 1

    result = []
    for s in students_cursor:
        sid = s["userId"]

        avg_score = round(score_sum[sid] / score_cnt[sid], 2) if score_cnt.get(sid) else 0.0
        cgpa = round(gpa_sum[sid] / gpa_cnt[sid], 2) if gpa_cnt.get(sid) else 0.0
        attendance = round(att_map.get(sid, 0.0), 2)

        if cgpa < 4.0 or attendance < 50:
            risk = "high"
        elif cgpa < 6.0 or attendance < 75:
            risk = "medium"
        else:
            risk = "low"

        # Return all metrics for hover functionality
        result.append({
            "userId": sid,
            "name": s.get("name") or sid,
            "class": s.get("class") or "-",
            "uid": s.get("uid") or s.get("auth_uid"),
            "avg_score": avg_score,
            "cgpa": cgpa,
            "attendance": attendance,
            "risk_level": risk,
            # Include all hoverable metrics
            "metrics": {
                "attendance": attendance,
                "cgpa": cgpa,
                "avg_score": avg_score,
                "risk_level": risk
            }
        })

    return {"students": result}
# ---------------------------
# Attendance endpoints
# ---------------------------
@router.get("/attendance")
def attendance(user=Depends(get_current_user), db=Depends(get_db), teacherId: Optional[str] = Query(None)):
    teacher = get_teacher(db, user_email=user["email"], teacher_id=teacherId)
    q = _student_filter_for_teacher(teacher)
    students = list(db["student_profiles"].find(q, {"_id": 0, "userId": 1, "name": 1}))
    sids = [s["userId"] for s in students if s.get("userId")]
    att_map = _latest_attendance_map(sids, db)
    trend = [{"student": s.get("name") or s["userId"], "attendance": att_map.get(s["userId"], 0.0)} for s in students]
    return {"attendance_trend": trend}

@router.get("/attendance-summary")
def attendance_summary(user=Depends(get_current_user), db=Depends(get_db),
                       threshold: float = 60.0, teacherId: Optional[str] = Query(None)):
    teacher = get_teacher(db, user_email=user["email"], teacher_id=teacherId)
    q = _student_filter_for_teacher(teacher)
    students = list(db["student_profiles"].find(q, {"_id": 0, "userId": 1, "name": 1}))
    sids = [s["userId"] for s in students if s.get("userId")]
    att_map = _latest_attendance_map(sids, db)
    low = [{"name": s.get("name") or s["userId"], "attendance": att_map.get(s["userId"], 0.0)}
           for s in students if att_map.get(s["userId"], 0.0) < threshold]
    low.sort(key=lambda r: r["attendance"])
    return {"students": low}

@router.get("/attendance-all")
def attendance_all(user=Depends(get_current_user), db=Depends(get_db), teacherId: Optional[str] = Query(None)):
    teacher = get_teacher(db, user_email=user["email"], teacher_id=teacherId)
    q = _student_filter_for_teacher(teacher)
    students = list(db["student_profiles"].find(q, {"_id": 0, "userId": 1, "name": 1}))
    sids = [s["userId"] for s in students if s.get("userId")]
    att_map = _latest_attendance_map(sids, db)
    rows = [{"name": s.get("name") or s["userId"], "attendance": att_map.get(s["userId"], 0.0)} for s in students]
    rows.sort(key=lambda r: r["attendance"], reverse=True)
    return {"students": rows}

# ---------------------------
# Gradebook (returns row_id for unique React keys)
# ---------------------------
@router.get("/gradebook")
def gradebook(
    user=Depends(get_current_user),
    db=Depends(get_db),
    teacherId: Optional[str] = Query(None),
    mode: Optional[str] = Query(None),  # "all" | None("latest")
):
    teacher = get_teacher(db, user_email=user["email"], teacher_id=teacherId)
    q = _student_filter_for_teacher(teacher)

    students = list(db["student_profiles"].find(q, {"_id": 0, "userId": 1, "name": 1}))
    if not students:
        return {"students": []}

    sids = [s["userId"] for s in students if s.get("userId")]
    name_map = {s["userId"]: (s.get("name") or s["userId"]) for s in students}

    # List of known subjects to help identify when subject name appears in topics
    KNOWN_SUBJECTS = {
        "Artificial Intelligence & Machine Learning",
        "Java Programming",
        "Database Management System",
        "Javascript",
        "Python",
        "Data Structures",
        "Operating Systems",
        "Computer Networks"
    }

    def clean_subject_and_topics(subject, topics):
        """
        Separates subject from topics and cleans both.
        Returns (clean_subject, clean_topics_list)
        """
        # Handle topics conversion to list
        if isinstance(topics, str):
            if topics.strip() in ["", "N/A", "null", "None"]:
                topics_list = []
            elif ";" in topics:
                topics_list = [s.strip() for s in topics.split(";") if s.strip()]
            elif "," in topics:
                topics_list = [s.strip() for s in topics.split(",") if s.strip()]
            else:
                topics_list = [topics.strip()]
        elif isinstance(topics, list):
            topics_list = [str(t).strip() for t in topics if t and str(t).strip() not in ["", "N/A", "null", "None"]]
        else:
            topics_list = []

        # Determine actual subject
        actual_subject = None
        
        # First check if subject field has valid value
        if subject and isinstance(subject, str):
            subject = subject.strip()
            if subject not in ["", "N/A", "null", "None"]:
                actual_subject = subject
        
        # If no valid subject, check if first topic is a known subject
        if not actual_subject and topics_list:
            first_topic = topics_list[0]
            if first_topic in KNOWN_SUBJECTS:
                actual_subject = first_topic
                topics_list = topics_list[1:]  # Remove subject from topics
        
        # Filter out subject names from remaining topics
        filtered_topics = [t for t in topics_list if t not in KNOWN_SUBJECTS]
        
        # Final fallback
        if not actual_subject:
            actual_subject = "General"
        
        return actual_subject, filtered_topics

    def format_topics(topics_list):
        """Convert topics list to display string"""
        if not topics_list:
            return "N/A"
        return ", ".join(topics_list)

    base = [
        {"$match": {"studentId": {"$in": sids}}},
        {"$addFields": {"_ts": {"$ifNull": ["$createdAt", "$submittedAt"]}}},
    ]

    rows: List[Dict[str, Any]] = []

    if (mode or "").lower() == "all":
        # ALL MODE - Show all test results
        pipeline = base + [
            {"$sort": {"_ts": -1, "_id": -1}},
            {"$project": {
                "_id": 1,
                "studentId": 1,
                "subject": 1,
                "topics": 1,
                "score": 1,
            }},
        ]
        docs = list(db["test_results"].aggregate(pipeline))
        
        for d in docs:
            sid = d.get("studentId")
            sc = d.get("score")
            raw_subject = d.get("subject")
            raw_topics = d.get("topics")
            
            # Clean and separate subject from topics
            clean_subject, clean_topics = clean_subject_and_topics(raw_subject, raw_topics)
            
            rows.append({
                "row_id": str(d.get("_id")),
                "userId": sid,
                "name": name_map.get(sid, sid),
                "subject": clean_subject,
                "topic": format_topics(clean_topics),
                "score": sc if sc is not None else "N/A",
                "grade": compute_grade(sc),
            })
    else:
        # LATEST MODE - Show only latest result per student
        pipeline = base + [
            {"$sort": {"_ts": -1, "_id": -1}},
            {"$group": {
                "_id": "$studentId",
                "subject": {"$first": "$subject"},
                "topics": {"$first": "$topics"},
                "score": {"$first": "$score"},
            }},
        ]
        docs = list(db["test_results"].aggregate(pipeline))
        latest_map = {d["_id"]: d for d in docs}

        for sid in sids:
            info = latest_map.get(sid, {})
            sc = info.get("score")
            raw_subject = info.get("subject")
            raw_topics = info.get("topics")
            
            # Clean and separate subject from topics
            clean_subject, clean_topics = clean_subject_and_topics(raw_subject, raw_topics)
            topic_display = format_topics(clean_topics)
            
            rows.append({
                "row_id": f"{sid}-{clean_subject}-{topic_display}",
                "userId": sid,
                "name": name_map.get(sid, sid),
                "subject": clean_subject,
                "topic": topic_display,
                "score": sc if sc is not None else "N/A",
                "grade": compute_grade(sc),
            })

    return {"students": rows}

# ---------------------------
# Alerts (simple)
# ---------------------------
@router.get("/student-alerts")
def student_alerts(
    user=Depends(get_current_user),
    db=Depends(get_db),
    teacherId: Optional[str] = Query(None),
):
    teacher = get_teacher(db, user_email=user["email"], teacher_id=teacherId)
    q = _student_filter_for_teacher(teacher)

    # Fetch students
    students_cursor = list(db["student_profiles"].find(q, {"_id": 0, "userId": 1, "name": 1}))
    student_ids = [s.get("userId") for s in students_cursor if s.get("userId")]

    # Latest attendance per student
    att_map = _latest_attendance_map(student_ids, db)

    # Helpers
    def _safe_float(v):
        try:
            return float(v)
        except Exception:
            return None

    def score_to_gpa(score: float) -> float:
        if score is None:
            return None
        s = float(score)
        if s >= 85: return 10.0
        if s >= 75: return  9.0
        if s >= 65: return  8.0
        if s >= 55: return  7.0
        if s >= 50: return  6.0
        if s >= 45: return  5.0
        if s >= 40: return  4.0
        return 0.0

    # Aggregate grade points per student
    gpa_sum: Dict[str, float] = {}
    gpa_cnt: Dict[str, int] = {}

    marks_cursor = db["test_results"].find(
        {"studentId": {"$in": student_ids}},
        {"_id": 0, "studentId": 1, "score": 1}
    )

    for m in marks_cursor:
        sid = m.get("studentId")
        if not sid:
            continue
        sc = _safe_float(m.get("score"))
        if sc is None:
            continue

        gp = score_to_gpa(sc)
        if gp is not None:
            gpa_sum[sid] = gpa_sum.get(sid, 0.0) + gp
            gpa_cnt[sid] = gpa_cnt.get(sid, 0) + 1

    # Build alerts with CGPA
    alerts = []
    for s in students_cursor:
        sid = s["userId"]
        name = s.get("name") or sid
        attendance = round(att_map.get(sid, 0.0), 2)

        # CGPA = mean grade point on 10-point scale
        cgpa = round(gpa_sum.get(sid, 0.0) / gpa_cnt.get(sid, 1), 2) if gpa_cnt.get(sid) else 0.0

        # Determine alert reason based on attendance & CGPA
        reason = None
        if attendance < 40 or cgpa < 4.0:
            reason = "Critical"
        elif attendance < 60 or cgpa < 6.0:
            reason = "Warning"

        if reason:
            alerts.append({
                "userId": sid,
                "name": name,
                "cgpa": cgpa,
                "attendance": attendance,
                "reason": reason
            })

    return {"alerts": alerts}

# ---------------------------
# Uploads (marks, attendance, syllabus)
# ---------------------------
# UPLOAD_DIR = "uploads"
# OUTPUT_JSON = "topics.json"
# os.makedirs(UPLOAD_DIR, exist_ok=True)

# @router.post("/upload-file/{upload_type}")
# async def upload_file(
#     upload_type: str,
#     file: UploadFile = File(...),
#     user=Depends(get_current_user),
#     db=Depends(get_db),
#     teacherId: Optional[str] = Query(None),
# ):
#     upload_type = (upload_type or "").lower()
#     teacher_code = teacherId or str(user["uid"])

#     if upload_type == "syllabus":
#         if not file.filename.lower().endswith(".pdf"):
#             raise HTTPException(status_code=400, detail="Only PDF files allowed for syllabus")
#         file_path = os.path.join(UPLOAD_DIR, file.filename)
#         with open(file_path, "wb") as buffer:
#             shutil.copyfileobj(file.file, buffer)
#         await file.close()

#         subjects_data = extract_subjects_and_units(file_path, OUTPUT_JSON)
#         if isinstance(subjects_data, dict) and "subjects" in subjects_data:
#             subjects_data = subjects_data["subjects"]
#         elif not isinstance(subjects_data, list):
#             subjects_data = []

#         db["upload_logs"].insert_one({
#             "teacher_id": teacher_code,
#             "upload_type": "syllabus",
#             "filename": file.filename,
#             "status": "success" if subjects_data else "empty",
#             "record_count": len(subjects_data),
#             "timestamp": datetime.utcnow(),
#         })
#         return {
#             "message": f"Syllabus uploaded and extracted successfully ({len(subjects_data)} subjects)",
#             "uploaded_count": len(subjects_data),
#             "data": subjects_data,
#         }

#     elif upload_type in ("marks", "attendance"):
#         if not file.filename.lower().endswith(".csv"):
#             raise HTTPException(status_code=400, detail=f"Only CSV files allowed for {upload_type}")
#         contents = await file.read()
#         await file.close()

#         if upload_type == "marks":
#             data: List[Dict[str, Any]] = parse_csv(contents, upload_type)
#             if not data:
#                 raise HTTPException(status_code=400, detail="No valid data found in uploaded file")
#             data = [normalize_test_payload(row) for row in data]
#             db["test_results"].insert_many(data)
#             db["upload_logs"].insert_one({
#                 "teacher_id": teacher_code,
#                 "upload_type": "marks",
#                 "filename": file.filename,
#                 "status": "success",
#                 "record_count": len(data),
#                 "timestamp": datetime.utcnow(),
#             })
#             return {"message": f"Marks uploaded successfully ({len(data)} records)", "uploaded_count": len(data)}

#         else:
#             rows: List[Dict[str, Any]] = parse_attendance_csv(contents)
#             if not rows:
#                 raise HTTPException(status_code=400, detail="No valid data found in uploaded file")

#             collection = db["attendance"]
#             keys = [(r["studentId"], r["date"]) for r in rows]
#             collapse_duplicates_for_keys(collection, keys)

#             now_iso = datetime.utcnow().isoformat()
#             ops: List[UpdateOne] = []
#             for r in rows:
#                 sid, dt = r.get("studentId"), r.get("date")
#                 if not sid or not dt:
#                     continue
#                 r["lastModified"] = now_iso
#                 ops.append(UpdateOne({"studentId": sid, "date": dt}, {"$set": r}, upsert=True))

#             if ops:
#                 collection.bulk_write(ops, ordered=False)
#             collapse_duplicates_for_keys(collection, keys)

#             db["upload_logs"].insert_one({
#                 "teacher_id": teacher_code,
#                 "upload_type": "attendance",
#                 "filename": file.filename,
#                 "status": "success",
#                 "record_count": len(rows),
#                 "timestamp": datetime.utcnow(),
#             })
#             return {"message": f"Attendance uploaded successfully ({len(rows)} records)", "uploaded_count": len(rows)}

#     raise HTTPException(status_code=400, detail=f"Invalid upload type {upload_type!r}")
UPLOAD_DIR = "uploads"
OUTPUT_JSON = "topics.json"
os.makedirs(UPLOAD_DIR, exist_ok=True)
 
# Define both topics.json paths relative to this file
HERE = Path(__file__).resolve().parent
# Adjust based on your file structure - assuming this is in teacher_backend/routes/
BACKEND_ROOT = HERE.parent.parent  # Go up to suca-backend root
 
# Two locations for topics.json
TOPICS_PATH_1 = BACKEND_ROOT / "student_backend" / "app" / "topics.json"
TOPICS_PATH_2 = BACKEND_ROOT / "topics.json"
 
@router.post("/upload-file/{upload_type}")
async def upload_file(
    upload_type: str,
    file: UploadFile = File(...),
    user=Depends(get_current_user),
    db=Depends(get_db),
    teacherId: Optional[str] = Query(None),
):
    upload_type = (upload_type or "").lower()
    teacher_code = teacherId or str(user["uid"])
 
    if upload_type == "syllabus":
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files allowed for syllabus")
       
        # Save the uploaded file
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        await file.close()
 
        # Extract subjects and units using pdf_parser.py with BOTH output paths
        from teacher_backend.utils.pdf_parser import extract_subjects_and_units
       
        # Call with additional_paths to save to both locations
        subjects_data = extract_subjects_and_units(
            pdf_path=file_path,
            output_json=str(TOPICS_PATH_1),  # Primary: student_backend/app/topics.json
            additional_paths=[str(TOPICS_PATH_2)]  # Secondary: suca-backend/topics.json
        )
       
        # Calculate counts
        # subjects_data format: {"subjects": [{"name": "...", "units": [...]}, ...]}
        subject_count = len(subjects_data.get("subjects", []))
        total_units = sum(len(s.get("units", [])) for s in subjects_data.get("subjects", []))
 
        # Log the upload
        db["upload_logs"].insert_one({
            "teacher_id": teacher_code,
            "upload_type": "syllabus",
            "filename": file.filename,
            "status": "success" if subjects_data.get("subjects") else "empty",
            "record_count": subject_count,
            "unit_count": total_units,
            "timestamp": datetime.utcnow(),
            "saved_locations": 2  # Indicate dual save
        })
       
        return {
            "message": f"Syllabus uploaded and extracted successfully ({subject_count} subjects, {total_units} units) - Saved to 2 locations",
            "uploaded_count": subject_count,
            "unit_count": total_units,
            "data": subjects_data,
            "saved_to": [str(TOPICS_PATH_1), str(TOPICS_PATH_2)]  # Show where it saved
        }
 
    elif upload_type in ("marks", "attendance"):
        if not file.filename.lower().endswith(".csv"):
            raise HTTPException(status_code=400, detail=f"Only CSV files allowed for {upload_type}")
       
        contents = await file.read()
        await file.close()
 
        if upload_type == "marks":
            data: List[Dict[str, Any]] = parse_csv(contents, upload_type)
            if not data:
                raise HTTPException(status_code=400, detail="No valid data found in uploaded file")
           
            data = [normalize_test_payload(row) for row in data]
            db["test_results"].insert_many(data)
           
            db["upload_logs"].insert_one({
                "teacher_id": teacher_code,
                "upload_type": "marks",
                "filename": file.filename,
                "status": "success",
                "record_count": len(data),
                "timestamp": datetime.utcnow(),
            })
           
            return {
                "message": f"Marks uploaded successfully ({len(data)} records)",
                "uploaded_count": len(data)
            }
 
        else:  # attendance
            rows: List[Dict[str, Any]] = parse_attendance_csv(contents)
            if not rows:
                raise HTTPException(status_code=400, detail="No valid data found in uploaded file")
 
            collection = db["attendance"]
            keys = [(r["studentId"], r["date"]) for r in rows]
            collapse_duplicates_for_keys(collection, keys)
 
            now_iso = datetime.utcnow().isoformat()
            ops: List[UpdateOne] = []
            for r in rows:
                sid, dt = r.get("studentId"), r.get("date")
                if not sid or not dt:
                    continue
                r["lastModified"] = now_iso
                ops.append(UpdateOne(
                    {"studentId": sid, "date": dt},
                    {"$set": r},
                    upsert=True
                ))
 
            if ops:
                collection.bulk_write(ops, ordered=False)
            collapse_duplicates_for_keys(collection, keys)
 
            db["upload_logs"].insert_one({
                "teacher_id": teacher_code,
                "upload_type": "attendance",
                "filename": file.filename,
                "status": "success",
                "record_count": len(rows),
                "timestamp": datetime.utcnow(),
            })
           
            return {
                "message": f"Attendance uploaded successfully ({len(rows)} records)",
                "uploaded_count": len(rows)
            }
 
    raise HTTPException(status_code=400, detail=f"Invalid upload type {upload_type!r}")
# ---------------------------
# Performance insights (clean path)
# ---------------------------
@router.get("/performance-insights")
def performance_insights(
    user=Depends(get_current_user),
    db=Depends(get_db),
    teacherId: Optional[str] = Query(None),
):
    teacher = get_teacher(db, user_email=user["email"], teacher_id=teacherId)
    q = _student_filter_for_teacher(teacher)

    students = list(db["student_profiles"].find(q, {"_id": 0, "userId": 1, "name": 1}))
    if not students:
        return {
            "avg_class_score": 0,
            "score_per_student": [],
            "top_5_students": [],
            "low_5_students": [],
            "total_students": 0,
            "grade_distribution": {}
        }

    sids = [s["userId"] for s in students if s.get("userId")]
    name_map = {s["userId"]: (s.get("name") or s["userId"]) for s in students}

    base = [
        {"$match": {"studentId": {"$in": sids}}},
        {"$addFields": {"_ts": {"$ifNull": ["$createdAt", "$submittedAt"]}}},
    ]
    pipeline = base + [
        {"$sort": {"_ts": -1, "_id": -1}},
        {"$group": {
            "_id": "$studentId",
            "subject": {"$first": {"$ifNull": ["$subject", "N/A"]}},
            "topic":   {"$first": {"$ifNull": ["$topic", "N/A"]}},
            "score":   {"$first": {"$ifNull": ["$score", None]}},
        }},
    ]
    docs = list(db["test_results"].aggregate(pipeline))
    latest_map = {d["_id"]: d for d in docs}

    student_scores = []
    valid_scores = []
    grade_counts = {"A+": 0, "A": 0, "B+": 0, "B": 0, "C": 0, "D": 0, "F": 0, "N/A": 0}

    for sid in sids:
        info = latest_map.get(sid, {})
        score = info.get("score", None)
        name = name_map.get(sid, sid)
        score_value = score if score is not None else 0
        student_scores.append({"name": name, "score": score_value, "userId": sid})
        if score is not None:
            try:
                valid_scores.append(float(score))
            except (TypeError, ValueError):
                pass
        grade_counts[compute_grade(score)] += 1

    avg_class_score = round(sum(valid_scores) / len(valid_scores), 2) if valid_scores else 0
    sorted_students = sorted(student_scores, key=lambda x: x["score"], reverse=True)
    top_5_students = [{"name": s["name"], "score": s["score"], "grade": compute_grade(s["score"])} for s in sorted_students[:5]]
    low_5_students = [{"name": s["name"], "score": s["score"], "grade": compute_grade(s["score"])} for s in sorted_students[-5:]]
    low_5_students.reverse()
    score_per_student = [{"student": s["name"], "score": s["score"]} for s in sorted_students]

    return {
        "avg_class_score": avg_class_score,
        "score_per_student": score_per_student,
        "top_5_students": top_5_students,
        "low_5_students": low_5_students,
        "total_students": len(students),
        "grade_distribution": grade_counts,
        "students_with_scores": len(valid_scores),
        "students_without_scores": len(students) - len(valid_scores),
        "class_performance": {
            "excellent": grade_counts["A+"] + grade_counts["A"],
            "good": grade_counts["B+"] + grade_counts["B"],
            "average": grade_counts["C"],
            "below_average": grade_counts["D"],
            "failing": grade_counts["F"],
            "no_data": grade_counts["N/A"]
        }
    }
