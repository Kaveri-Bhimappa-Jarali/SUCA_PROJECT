import logging
import os
import re
import time
from datetime import datetime, timedelta, timezone
from typing import Optional
from pathlib import Path
from bson import ObjectId
import firebase_admin
import requests
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, status,Request,Body, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth, credentials, firestore
from pydantic import BaseModel, Field
from pymongo import MongoClient, ReturnDocument
from pymongo.errors import OperationFailure
import bcrypt
import jwt
from gridfs import GridFS
from fastapi import File, UploadFile, Form
from fastapi.responses import StreamingResponse
import io

# Load the backend .env as early as possible so any module-level os.getenv() reads are consistent,
# even if the server is started from a different working directory.
load_dotenv(dotenv_path=Path(__file__).with_name(".env"), override=False)

# JWT config (after dotenv load)
JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret")
JWT_ALGORITHM = "HS256"

# Legacy secret kept temporarily for older admin tokens.
LEGACY_JWT_SECRET = "CHANGE_THIS_SECRET"


from admin_router import router as admin_router
from admin_announcements_router import router as admin_announcements_router
from debug_admin import router as debug_router
from fastapi.staticfiles import StaticFiles




# Routers
# from student_backend.app.routes.generate_test import router as genq_router
from student_backend.app.routes.generate_test import router as genq_router
from student_backend.app.routes.performance import router as perf_router
from student_backend.app.routes.recommendations_api import router as rec_router
from student_backend.app.routes.subjects import router as subjects_router
from student_backend.app.routes.submit_test import router as submit_router
from student_backend.app.routes.tests import router as tests_router
from student_backend.app.routes.tests_api import router as tests_api_router
from student_backend.app.routes.tests_latest import router as tests_latest_router
from student_backend.app.routes.tests_recent import router as tests_recent_router
from student_backend.app.routes.grade_prediction_api import router, initialize_grade_predictor
# from teacher_backend.routes.teacher import router as teacher_router
from teacher_backend.routes.teacher import router as teacher_router

from teacher_backend.routes.announcements import router as announcements_router
from teacher_backend.db.mongodb import (
    init_lms_announcement_indexes,
    init_lms_diary_indexes,
    init_lms_lesson_content_indexes,
)
from teacher_backend.routes.announcement_reads import router as announcement_reads_router

from admin_auth_router import router as admin_auth_router
from diary_messages_router import router as diary_messages_router, admin_router as admin_diary_router
from lesson_contents_router import router as lesson_contents_router

# ---- Logging ----
# logging.basicConfig(level=logging.INFO)
# logger = logging.getLogger("suca-backend")
# ---- Logging ----
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("suca-backend")

# ---- Firebase Admin ----
cred = credentials.Certificate("serviceAccountKey.json")
try:
    firebase_admin.get_app()
except ValueError:
    firebase_admin.initialize_app(cred)

fs = firestore.client()


# ---- MongoDB (PyMongo) ----
MONGO_URL = os.getenv("MONGO_URI")
if not MONGO_URL:
    raise RuntimeError("❌ MONGO_URI missing in .env")

try:
    client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
    client.admin.command("ping")
    logger.info("✅ Connected to MongoDB Atlas")
except Exception as e:
    raise RuntimeError(f"❌ Could not connect to MongoDB Atlas: {e}") from e

# Reuse the same client
client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
client.admin.command("ping")

mongo_db = client["suca"]
mongo_users = mongo_db["users"]
mongo_logins = mongo_db["logins"]
mongo_tests = mongo_db["test_results"]
mongo_login_events = mongo_db["login_events"]
mongo_password_resets = mongo_db["passwordResets"]
mongo_profiles = mongo_db["student_profiles"]
mongo_upload_logs = mongo_db["upload_logs"]
mongo_admin_uploads = mongo_db["administrator_uploads"]  # metadata log
fs_admin_uploads = GridFS(mongo_db, collection="admin_uploads")  # GridFS bucket
# ---- FastAPI app (single instance) ----
app = FastAPI(title="SUCA Backend", version="0.1.0", redirect_slashes=False)

CORS_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://localhost:3002",
    "http://127.0.0.1:3002",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/debug/cors")
def debug_cors():
    return {"ok": True, "origins": CORS_ORIGINS}

app.state.fs = fs

app.router.redirect_slashes = False
# Expose DB/collections on this *single* app instance
app.state.db = mongo_db
app.state.mongo_users = mongo_users
app.state.mongo_logins = mongo_logins
app.state.mongo_tests = mongo_tests
app.state.mongo_profiles = mongo_profiles
app.state.mongo_upload_logs = mongo_upload_logs
mongo_admin_uploads = mongo_db["administrator_uploads"]  # metadata log
fs_admin_uploads = GridFS(mongo_db, collection="admin_uploads")  # GridFS bucket


# ---- Config ----
FIREBASE_WEB_API_KEY = os.getenv("FIREBASE_WEB_API_KEY") or "AIzaSyBYL_zC3nMxe-Af43GmrqbB4xDL80TO6_k"

# ============= Models =============
class SignupRequest(BaseModel):
    # common
    name: str
    email: str
    role: str  # "student" | "teacher" | "admin"
    


    # student-only
    enrollmentId: str | None = None
    grade: str | None = None
    class_: str | None = Field(None, alias="class")
    dob: str | None = None  # "YYYY-MM-DD"

    # teacher-only
    assigned_classes: list[str] = Field(default_factory=list)
    subjects: list[str] = Field(default_factory=list)

      # admin-only
    username: str | None = None
    password: str | None = None


    class Config:
        allow_population_by_field_name = True


class LoginRequest(BaseModel):
    email: str
    password: str
    clientRole: str | None = None


class PasswordResetBody(BaseModel):
    email: str


class TeacherAssignBody(BaseModel):
    teacherId: str


class SetClassBody(BaseModel):
    class_name: str = Field(..., alias="class")
    override: bool = True  # set False to keep existing teacherId if already set



@app.get("/api/admin/stats")
def admin_stats():
    """
    Count unique teachers/students with stricter teacher rules:
      teacher: role=='teacher' AND (valid teacherId like T### OR non-empty assigned_classes)
               -> count unique by preferred key: teacherId -> uid -> email
      student: role=='student' -> unique by studentId -> uid -> email
    """
    try:
        # ---------- Teachers (strict) ----------
        teacher_filter = {
            "role": {"$regex": r"^teacher$", "$options": "i"},
            "$or": [
                {"teacherId": {"$regex": r"^T\d{3,}$"}},                 # T###+
                {"assigned_classes.0": {"$exists": True}}                # array has at least 1
            ],
        }

        t_keys = set()
        for d in mongo_users.find(
            teacher_filter, {"teacherId": 1, "uid": 1, "email": 1, "_id": 0}
        ):
            key = (
                (d.get("teacherId") or "").strip()
                or (d.get("uid") or "").strip()
                or (d.get("email") or "").strip().lower()
            )
            if key:
                t_keys.add(key)

        # ---------- Students (same union logic as before) ----------
        s_keys = set()
        for d in mongo_users.find(
            {"role": {"$regex": r"^student$", "$options": "i"}},
            {"studentId": 1, "uid": 1, "email": 1, "_id": 0},
        ):
            key = (
                (d.get("studentId") or "").strip()
                or (d.get("uid") or "").strip()
                or (d.get("email") or "").strip().lower()
            )
            if key:
                s_keys.add(key)

        return {"ok": True, "teachers": len(t_keys), "students": len(s_keys)}
    except Exception as e:
        logger.error("admin_stats failed: %s", e)
        return {"ok": False, "teachers": 0, "students": 0}

@app.get("/api/admin/stats/debug-teachers")
def admin_stats_debug_teachers():
    """
    Shows which teacher docs are being counted under the strict rule.
    """
    try:
        teacher_filter = {
            "role": {"$regex": r"^teacher$", "$options": "i"},
            "$or": [
                {"teacherId": {"$regex": r"^T\d{3,}$"}},
                {"assigned_classes.0": {"$exists": True}},
            ],
        }
        out = []
        for d in mongo_users.find(
            teacher_filter,
            {"teacherId": 1, "uid": 1, "email": 1, "name": 1, "assigned_classes": 1, "_id": 0},
        ):
            out.append({
                "teacherId": d.get("teacherId", ""),
                "uid": d.get("uid", ""),
                "email": d.get("email", ""),
                "name": d.get("name", ""),
                "assigned_classes_len": len(d.get("assigned_classes") or []),
            })
        return {"count": len(out), "teachers": out}
    except Exception as e:
        logger.error("admin_stats_debug_teachers failed: %s", e)
        return {"error": str(e)}




def _normalize_role(s: str) -> str:
    m = (s or "").strip().lower()
    # accept either "admin" or "administrator"
    return "admin" if m in ("admin", "administrator", "admins", "administrators") else m


DEFAULT_TEACHER_ID = os.getenv("DEFAULT_TEACHER_ID", "")

def _auto_pick_teacher_for_class(db, class_name: str) -> str | None:
    """
    Return teacher.userId if exactly one teacher has this class in assigned_classes.
    Matching is case-insensitive to avoid 'Class-C' vs 'class-C' mismatches.
    """
    cn = (class_name or "").strip()
    if not cn:
        return None

    q = {
        "role": "teacher",
        "assigned_classes": {
            "$elemMatch": {
                "$regex": f"^{re.escape(cn)}$",
                "$options": "i"
            }
        }
    }
    matches = list(db["users"].find(q, {"userId": 1, "_id": 0}))
    if len(matches) == 1:
        return str(matches[0]["userId"])
    return None


def _parse_dob(s: str | None) -> datetime | None:
    if not s:
        return None
    s = str(s).strip()
    for fmt in ("%Y-%m-%d", "%m/%d/%Y", "%d/%m/%Y"):
        try:
            return datetime.strptime(s, fmt)
        except ValueError:
            pass
    return None

# ====== SAFE index creation (numbered names, skip duplicates) ======
def _index_keys_tuple(ix):
    # Example: OrderedDict([('userId', 1), ('submittedAt', -1)]) -> (('userId', 1), ('submittedAt', -1))
    return tuple(ix["key"].items())


def create_index_if_missing(coll, keys: list[tuple], name: str, **opts):
    desired = tuple(keys)
    try:
        for ix in coll.list_indexes():
            if _index_keys_tuple(ix) == desired:
                logger.info(
                    f"ℹ️  {coll.name}: index with same keys exists as '{ix['name']}', skipping '{name}'"
                )
                return ix["name"]
        return coll.create_index(keys, name=name, **opts)
    except OperationFailure as e:
        logger.warning(f"⚠️  {coll.name}: create_index failed for '{name}': {e}")
        return None


def ensure_indexes(db):
    # test_results indexes (1..5)
    tr = db["test_results"]
    create_index_if_missing(tr, [("userId", 1), ("submittedAt", -1)], name="1_user_submittedAt")
    create_index_if_missing(tr, [("uid", 1), ("submittedAt", -1)], name="2_uid_submittedAt")
    create_index_if_missing(tr, [("testId", 1), ("submittedAt", -1)], name="3_test_submittedAt")
    create_index_if_missing(tr, [("subject", 1), ("submittedAt", -1)], name="4_subject_submittedAt")
    create_index_if_missing(tr, [("createdAt", -1)], name="5_createdAt_desc")

    # upload_logs indexes (1..5)
    ul = db["upload_logs"]
    create_index_if_missing(ul, [("uid", 1), ("createdAt", -1)], name="1_uid_createdAt")
    create_index_if_missing(ul, [("userId", 1), ("createdAt", -1)], name="2_user_createdAt")
    create_index_if_missing(ul, [("status", 1), ("createdAt", -1)], name="3_status_createdAt")
    create_index_if_missing(ul, [("filename", 1), ("createdAt", -1)], name="4_filename_createdAt")
    create_index_if_missing(ul, [("createdAt", -1)], name="5_createdAt_desc")


# ====== Role Guard dependency (server-side authz) ======
bearer_scheme = HTTPBearer(auto_error=False)


def _get_token_from_auth_header(creds: HTTPAuthorizationCredentials | None) -> str | None:
    return creds.credentials if creds and creds.scheme.lower() == "bearer" else None


def _verify_token_and_get_uid(id_token: str) -> str:
    try:
        decoded = auth.verify_id_token(id_token, clock_skew_seconds=60)
        return decoded.get("uid")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from e


def _get_user_role(uid: str) -> str:
    udoc = mongo_users.find_one({"uid": uid}, {"role": 1})
    if udoc and udoc.get("role"):
        return (udoc["role"] or "").strip().lower()
    try:
        fs_doc = fs.collection("users").document(uid).get()
        return ((fs_doc.to_dict() or {}).get("role") or "").strip().lower()
    except Exception:
        return "unknown"


@app.get("/api/users/me")
def api_users_me(authorization: str | None = Header(None)):
    """Return the authenticated user's document (role, assigned_classes, email, uid).

    Expects `Authorization: Bearer <Firebase ID token>` header. Falls back to Firestore
    if no Mongo document exists for the user.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization header. Use: Bearer <Firebase ID token>",
            headers={"WWW-Authenticate": "Bearer"},
        )

    id_token = authorization.split(" ", 1)[1]
    try:
        uid = _verify_token_and_get_uid(id_token)
    except HTTPException:
        raise

    # Try MongoDB first
    user_doc = mongo_users.find_one({"uid": uid}, {"_id": 0})
    if user_doc:
        return user_doc

    # Fallback: Firestore
    try:
        fs_doc = fs.collection("users").document(uid).get()
        data = fs_doc.to_dict() or {}
        data["uid"] = uid
        return data
    except Exception:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")


def role_guard(allowed_roles: list[str]):
    allowed = {r.strip().lower() for r in (allowed_roles or [])}

    # async def _dep(creds: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    async def _dep(
    creds: HTTPAuthorizationCredentials = Depends(bearer_scheme),  # noqa: B008
):

        token = _get_token_from_auth_header(creds)
        if not token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Missing Bearer token",
                headers={"WWW-Authenticate": "Bearer"},
            )
        uid = _verify_token_and_get_uid(token)
        role = _get_user_role(uid)
        if role not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role mismatch: need one of {sorted(allowed)}, got '{role or 'unknown'}'",
            )
        return {"uid": uid, "role": role}

    return _dep


# ---- Dashboard role policy ----

def hybrid_role_guard(allowed_roles: list[str]):
    async def _dep(authorization: str = Header(...)):
        if not authorization.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Missing Authorization header")

        token = authorization.split(" ", 1)[1]

        # ---- Try Firebase token (students / teachers / parents) ----
        try:
            decoded = auth.verify_id_token(token, clock_skew_seconds=60)
            uid = decoded.get("uid")

            user = mongo_users.find_one({"uid": uid})
            if user and user.get("role"):
                role = (user.get("role") or "").lower()
            else:
                # Firestore fallback for users not yet mirrored into Mongo
                try:
                    fs_doc = fs.collection("users").document(uid).get()
                    fs_data = fs_doc.to_dict() or {}
                    role = (fs_data.get("role") or "").lower()
                    if role:
                        mongo_users.update_one(
                            {"uid": uid},
                            {"$set": {"uid": uid, "role": role, "email": fs_data.get("email", "")}},
                            upsert=True,
                        )
                    else:
                        raise HTTPException(status_code=403, detail="User role not found")
                except HTTPException:
                    raise
                except Exception:
                    raise HTTPException(status_code=403, detail="User not found")

        except Exception:
            # ---- Fallback: JWT token (admin) ----
            try:
                try:
                    payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
                except Exception:
                    payload = jwt.decode(token, LEGACY_JWT_SECRET, algorithms=[JWT_ALGORITHM])
                uid = payload.get("uid") or payload.get("userId") or payload.get("username") or payload.get("email")
                role = (payload.get("role") or "").lower()
            except Exception:
                raise HTTPException(status_code=401, detail="Invalid or expired token")

        if role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail=f"Role '{role}' not allowed"
            )

        return {"uid": uid, "role": role}

    return _dep

def is_dashboard_login_allowed(account_role: str, dashboard_role: str | None) -> tuple[bool, str]:
    """
    Admin dashboard: allow ANY account role (student/teacher/admin).
    Student dashboard: only 'student'.
    Teacher dashboard: only 'teacher'.
    """
    ar = (account_role or "").strip().lower()
    dr = (dashboard_role or "").strip().lower()

    if not dr:
        return True, "no_dashboard_role_specified"
    if dr == "admin":
        return True, "admin_dashboard_all_roles_allowed"
    if dr == "student":
        return (ar == "student"), "student_dashboard_requires_student_role"
    if dr == "teacher":
        return (ar == "teacher"), "teacher_dashboard_requires_teacher_role"
    return False, f"unknown_dashboard_role_{dr}"


# ============= Startup debug =============
@app.on_event("startup")
async def show_routes():
    print("\n== Registered routes ==")
    for r in app.routes:
        if getattr(r, "methods", None):
            print(f"{sorted(r.methods)} {r.path}")
    print("== End routes ==\n")

    # ensure indexes at startup (safe, idempotent)
    try:
        ensure_indexes(mongo_db)
        logger.info("✅ Mongo indexes ensured for test_results & upload_logs (skipping duplicates if present)")
    except Exception as e:
        logger.error("❌ Failed to ensure Mongo indexes: %s", e)


# ============= Utility/debug endpoints =============
@app.get("/")
def root():
    return {"message": "SUCA backend is running ✅"}


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/debug/mongo-where")
def mongo_where():
    full_name = app.state.mongo_tests.full_name
    count = app.state.mongo_tests.count_documents({})
    return {"collection": full_name, "count": count}


@app.get("/api/debug/mongo-ping")
def mongo_ping():
    result = mongo_db.command("ping")
    return {"ok": result["ok"]}


@app.get("/api/logins")
def get_all_logins():
    docs = list(mongo_logins.find({}, {"_id": 0}))
    return {"logins": docs}


# --- Atomic counters for human-readable IDs ---
# def get_next_human_id(db, role: str) -> str:
#     """
#     Return S### for students (starting from S101)
#     and T### for teachers (starting from T001).
#     We ONLY $inc seq, then add an offset in code to avoid operator conflicts.
#     """
#     role = (role or "").lower()
#     if role == "student":
#         key, prefix, start_offset = "S_counter", "S", 100  # 100 + 1 => 101
#     else:
#         key, prefix, start_offset = "T_counter", "T", 0  # 0 + 1 => 001

#     doc = db["counters"].find_one_and_update(
#         {"_id": key},
#         {"$inc": {"seq": 1}},
#         upsert=True,
#         return_document=ReturnDocument.AFTER,
#     )
#     seq_now = int(doc.get("seq", 1))
#     num = start_offset + seq_now
#     return f"{prefix}{num:03d}"
def get_next_human_id(db, role: str) -> str:
    role = (role or "").lower()
    if role == "student":
        key, prefix, start_offset = "S_counter", "S", 100
    elif role == "teacher":
        key, prefix, start_offset = "T_counter", "T", 0
    elif role == "admin":
        key, prefix, start_offset = "A_counter", "A", 0
    else:
        key, prefix, start_offset = "X_counter", "X", 0

    doc = db["counters"].find_one_and_update(
        {"_id": key},
        {"$inc": {"seq": 1}},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    num = int(doc.get("seq", 1)) + start_offset
    return f"{prefix}{num:03d}"


def upsert_student_profile_from_user(user_doc: dict, db):
    if (user_doc.get("role") or "").lower() != "student":
        return

    user_id = user_doc.get("userId") or user_doc.get("studentId") or user_doc.get("uid")
    if not user_id:
        return

    profile = {
        "userId": user_id,
        "email": (user_doc.get("email") or "").strip().lower(),
        "auth_uid": user_doc.get("uid") or "",
        "name": user_doc.get("name") or user_id,
        "class": user_doc.get("class") or user_doc.get("section") or "",
        "teacherId": user_doc.get("teacherId", ""),
        "dob": user_doc.get("dob") or None,
        "updatedAt": datetime.now(timezone.utc),
    }
    db["student_profiles"].update_one(
        {"userId": user_id},
        {"$set": profile},
        upsert=True,
    )


# --------------------------------------------------------------------
@app.patch("/api/students/{userId}/class")
def set_student_class(userId: str, body: SetClassBody):
    new_class = (body.class_name or "").strip()
    if not new_class:
        raise HTTPException(status_code=400, detail="class cannot be empty")

    # 1) update class in both collections
    mongo_profiles.update_one(
        {"userId": userId},
        {"$set": {"class": new_class, "updatedAt": datetime.now(timezone.utc)}},
    )
    mongo_users.update_one({"userId": userId}, {"$set": {"class": new_class}})

    # 2) choose teacherId
    current = mongo_profiles.find_one({"userId": userId}, {"teacherId": 1, "_id": 0}) or {}
    already = (current.get("teacherId") or "").strip()

    if (not already) or body.override:
        auto_tid = _auto_pick_teacher_for_class(mongo_db, new_class)
        tid = auto_tid or DEFAULT_TEACHER_ID or ""  # may be blank if no mapping/default
        mongo_profiles.update_one(
            {"userId": userId},
            {"$set": {"teacherId": tid, "updatedAt": datetime.now(timezone.utc)}},
        )
        mongo_users.update_one({"userId": userId}, {"$set": {"teacherId": tid}})
    else:
        tid = already

    return {"ok": True, "userId": userId, "class": new_class, "teacherId": tid}

@app.post("/api/signup")
def signup_user(data: SignupRequest):
    try:
        role_raw = (data.role or "").strip().lower()
        # accept both "administrator" and "admin"
        role = "admin" if role_raw in ("administrator", "admin", "administrators", "admins") else role_raw

        logger.info("signup: start email=%s role=%s", data.email, role)

        # ========================== ADMINISTRATOR ==========================
        # Admins do NOT use Firebase. We only store in Mongo with a hashed password.
        if role == "admin":
            if not data.username or not data.password or not data.name:
                raise HTTPException(
                    status_code=400,
                    detail="Missing name/username/password for administrator.",
                )

            # A### sequence
            human_code = get_next_human_id(mongo_db, role)

            # Build admin doc
            user_doc = {
                # Note: No Firebase uid for admins
                "userId": human_code,
                "adminId": human_code,
                "role": "admin",
                "name": data.name.strip(),
                "username": data.username.strip(),
                # store bcrypt hash, never plaintext
                "password": bcrypt.hashpw(
                    data.password.encode("utf-8"), bcrypt.gensalt()
                ).decode("utf-8"),
                "createdAt": datetime.now(timezone.utc),
            }

            # Save to Mongo only
            mongo_users.update_one({"userId": human_code}, {"$set": user_doc}, upsert=True)
            logger.info("signup: ADMIN stored in Mongo userId=%s username=%s", human_code, data.username)

            return {"message": "Admin signup successful.", "userId": human_code}

        # ======================= STUDENT / TEACHER ========================
        # From here down is your existing Firebase + Firestore + Mongo flow.
        # We require an email for these roles.
        if not data.email:
            raise HTTPException(status_code=400, detail="Email is required for student/teacher signup.")

        # 1) Create or find Firebase user quickly
        uid = None
        try:
            user = auth.create_user(email=data.email)
            uid = user.uid
            logger.info("signup: created uid=%s (admin SDK)", uid)
        except Exception as admin_err:
            logger.warning("signup: Admin create_user failed: %s", admin_err)
            signup_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={FIREBASE_WEB_API_KEY}"
            r = requests.post(
                signup_url,
                json={
                    "email": data.email,
                    "password": "Temp#" + str(int(time.time())),  # temp; user resets
                    "returnSecureToken": True,
                },
                timeout=8,
            )
            body_text = r.text
            try:
                body_json = r.json()
            except Exception:
                body_json = {}

            if r.status_code == 200 and isinstance(body_json, dict) and "localId" in body_json:
                uid = body_json["localId"]
                logger.info("signup: created uid=%s (REST)", uid)
            else:
                msg = body_json.get("error", {}).get("message") if isinstance(body_json, dict) else None
                if msg == "EMAIL_EXISTS":
                    try:
                        existing = auth.get_user_by_email(data.email)
                        uid = existing.uid
                        logger.info("signup: using existing uid=%s (EMAIL_EXISTS)", uid)
                    except Exception as lookup_err:
                        logger.error("signup: EMAIL_EXISTS but lookup failed: %s", lookup_err)
                        raise HTTPException(status_code=400, detail="Email already exists. Try password reset.") from lookup_err
                elif msg == "OPERATION_NOT_ALLOWED":
                    raise HTTPException(
                        status_code=400,
                        detail="Enable Email/Password sign-in in Firebase Console.",
                    ) from None
                elif msg == "INVALID_API_KEY":
                    raise HTTPException(
                        status_code=400,
                        detail="FIREBASE_WEB_API_KEY is invalid or for a different project.",
                    ) from None
                else:
                    raise HTTPException(
                        status_code=400, detail=f"Firebase signUp error: {msg or body_text}"
                    ) from None

        if not uid:
            raise HTTPException(status_code=400, detail="Could not obtain Firebase UID.")

        # 2) Human-friendly ID (S### | T###)
        human_code = get_next_human_id(mongo_db, role)

        # 3) Build profile
        user_doc = {
            "uid": uid,
            "userId": human_code,  # secondary ID
            "name": data.name,
            "email": data.email,
            "role": role,  # "student" or "teacher"
            "createdAt": datetime.now(timezone.utc),
        }

        if role == "student":
            dob_dt = _parse_dob(data.dob)  # datetime or None
            user_doc.update(
                {
                    "studentId": human_code,
                    "enrollmentId": data.enrollmentId or "",
                    "grade": data.grade or "",
                    "class": (data.class_ or ""),
                    "dob": dob_dt,
                }
            )
        elif role == "teacher":
            user_doc.update(
                {
                    "teacherId": human_code,
                    "assigned_classes": [c for c in (data.assigned_classes or []) if c],
                    "subjects": [s for s in (data.subjects or []) if s],
                }
            )
        else:
            # guard in case an unknown role slips through
            raise HTTPException(status_code=400, detail=f"Unsupported role '{role_raw}'")

        # 4) Save to Firestore + Mongo
        fs.collection("users").document(uid).set(user_doc)
        mongo_users.update_one({"uid": uid}, {"$set": user_doc}, upsert=True)
        logger.info("signup: stored profile uid=%s", uid)

        # Mirror student to student_profiles
        upsert_student_profile_from_user(user_doc, mongo_db)

        # 5) Ask Google to send reset email (non-fatal if fails)
        try:
            reset_endpoint = f"https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key={FIREBASE_WEB_API_KEY}"
            payload = {
                "requestType": "PASSWORD_RESET",
                "email": data.email,
                "continueUrl": "http://localhost:3000/login",
                "canHandleCodeInApp": False,
            }
            r = requests.post(reset_endpoint, json=payload, timeout=8)
            r.raise_for_status()
            logger.info("signup: password email requested")
        except Exception as e:
            logger.warning("signup: password email failed (non-fatal): %s", e)

        # 6) Done
        return {
            "message": "Signup successful. Password setup link sent to email.",
            "uid": uid,
            "userId": human_code,
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error("❌ Signup Error: %s", e)
        raise HTTPException(status_code=400, detail=str(e)) from e

# @app.post("/api/signup")
# def signup_user(data: SignupRequest):
#     try:
#         role = (data.role or "").strip().lower()
#         logger.info("signup: start email=%s role=%s", data.email, role)

#         # 1) Create or find Firebase user quickly
#         uid = None
#         try:
#             user = auth.create_user(email=data.email)
#             uid = user.uid
#             logger.info("signup: created uid=%s (admin)", uid)
#         except Exception as admin_err:
#             logger.warning("signup: Admin create_user failed: %s", admin_err)
#             signup_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={FIREBASE_WEB_API_KEY}"
#             r = requests.post(
#                 signup_url,
#                 json={
#                     "email": data.email,
#                     "password": "Temp#" + str(int(time.time())),  # temp; user resets
#                     "returnSecureToken": True,
#                 },
#                 timeout=8,
#             )
#             body_text = r.text
#             try:
#                 body_json = r.json()
#             except Exception:
#                 body_json = {}

#             if r.status_code == 200 and isinstance(body_json, dict) and "localId" in body_json:
#                 uid = body_json["localId"]
#                 logger.info("signup: created uid=%s (REST)", uid)
#             else:
#                 msg = body_json.get("error", {}).get("message") if isinstance(body_json, dict) else None
#                 if msg == "EMAIL_EXISTS":
#                     try:
#                         existing = auth.get_user_by_email(data.email)
#                         uid = existing.uid
#                         logger.info("signup: using existing uid=%s (EMAIL_EXISTS)", uid)
#                     except Exception as lookup_err:
#                         logger.error("signup: EMAIL_EXISTS but lookup failed: %s", lookup_err)
#                         raise HTTPException(status_code=400, detail="Email already exists. Try password reset.") from lookup_err
#                 elif msg == "OPERATION_NOT_ALLOWED":
#                      raise HTTPException(
#                          status_code=400,
#                          detail="Enable Email/Password sign-in in Firebase Console.",
#                      ) from None
#                     # raise HTTPException(
#                     #     status_code=400,
#                     #     detail="Enable Email/Password sign-in in Firebase Console.",
#                     # )
#                 elif msg == "INVALID_API_KEY":
#                     # raise HTTPException(
#                     #     status_code=400,
#                     #     detail="FIREBASE_WEB_API_KEY is invalid or for a different project.",
#                     # )
#                     raise HTTPException(
#                         status_code=400,
#                         detail="FIREBASE_WEB_API_KEY is invalid or for a different project.",
#                      ) from None
                    
#                 else:
#                     # raise HTTPException(status_code=400, detail=f"Firebase signUp error: {msg or body_text}")
#                     raise HTTPException(
#     status_code=400, detail=f"Firebase signUp error: {msg or body_text}"
# ) from None

#         if not uid:
#             raise HTTPException(status_code=400, detail="Could not obtain Firebase UID.")

#         # 2) Human-friendly ID (S### | T###)
#         human_code = get_next_human_id(mongo_db, role)

#         # 3) Build profile
#         user_doc = {
#             "uid": uid,
#             "userId": human_code,  # secondary ID
#             "name": data.name,
#             "email": data.email,
#             "role": role,
#             "createdAt": datetime.now(timezone.utc),
#         }

#         if role == "student":
#             dob_dt = _parse_dob(data.dob)  # datetime or None
#             user_doc.update(
#                 {
#                     "studentId": human_code,
#                     "enrollmentId": data.enrollmentId or "",
#                     "grade": data.grade or "",
#                     "class": (data.class_ or ""),
#                     "dob": dob_dt,
#                 }
#             )
#         elif role == "teacher":
#             user_doc.update(
#                 {
#                     "teacherId": human_code,
#                     "assigned_classes": [c for c in (data.assigned_classes or []) if c],
#                     "subjects": [s for s in (data.subjects or []) if s],
#                 }
                
#             )

#         elif role == "administrator":
#            user_doc.update({
#         "adminId": human_code,
#         "username": data.username,
#         "password": bcrypt.hashpw(
#             data.password.encode("utf-8"), bcrypt.gensalt()
#         ).decode("utf-8"),
#     })


        

#         # 4) Save to Firestore + Mongo
#         fs.collection("users").document(uid).set(user_doc)
#         mongo_users.update_one({"uid": uid}, {"$set": user_doc}, upsert=True)
#         logger.info("signup: stored profile uid=%s", uid)

#         # Mirror student to student_profiles
#         upsert_student_profile_from_user(user_doc, mongo_db)

#         # 5) Ask Google to send reset email (non-fatal if fails)
#         try:
#             reset_endpoint = f"https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key={FIREBASE_WEB_API_KEY}"
#             payload = {
#                 "requestType": "PASSWORD_RESET",
#                 "email": data.email,
#                 "continueUrl": "http://localhost:3000/login",
#                 "canHandleCodeInApp": False,
#             }
#             r = requests.post(reset_endpoint, json=payload, timeout=8)
#             r.raise_for_status()
#             logger.info("signup: password email requested")
#         except Exception as e:
#             logger.warning("signup: password email failed (non-fatal): %s", e)

#         # 6) Done
#         return {"message": "Signup successful. Password setup link sent to email.", "uid": uid, "userId": human_code}

#     except HTTPException:
#         raise
#     except Exception as e:
#         logger.error("❌ Signup Error: %s", e)
#         raise HTTPException(status_code=400, detail=str(e)) from e


@app.post("/api/login")
def login_user(data: LoginRequest):
    try:
        # 1) Firebase email/password login (server-side)
        login_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={FIREBASE_WEB_API_KEY}"
        payload = {"email": data.email, "password": data.password, "returnSecureToken": True}
        r = requests.post(login_url, json=payload, timeout=15)

        try:
            logger.info("🔸 Firebase login: status=%s body=%s", r.status_code, r.json())
        except Exception:
            logger.info("🔸 Firebase login: status=%s (non-JSON) body=%s", r.status_code, r.text)

        res_data = r.json()
        if "error" in res_data:
            msg = res_data["error"].get("message", "LOGIN_FAILED")
            raise HTTPException(status_code=400, detail=msg)

        uid = res_data["localId"]
        now = datetime.now(timezone.utc)

        # 2) discover role from server (Firestore copy or Mongo if you prefer)
        role_client = (data.clientRole or "").strip().lower()  # "admin" | "teacher" | "student"
        udoc = fs.collection("users").document(uid).get()
        udata = udoc.to_dict() or {}
        role_detected = (udata.get("role") or "").strip().lower()

        # 3) >>> ROLE ENFORCEMENT (dashboard-aware) <<<
        allowed, reason = is_dashboard_login_allowed(role_detected, role_client)
        if not allowed:
            raise HTTPException(
                status_code=403,
                detail={
                    "code": "ROLE_MISMATCH",
                    "message": f"Role mismatch for dashboard '{role_client}': account role is '{role_detected}'",
                    "dashboard": role_client,
                    "accountRole": role_detected,
                    "reason": reason,
                },
            )

        # 4) snapshot we will store
        login_snapshot = {
            "uid": uid,
            "email": data.email,
            "role": role_client or role_detected or "unknown",
            "role_client": role_client,
            "role_detected": role_detected,
            "lastLogin": now,
            "loginMethod": "login",
        }

        # 5) upsert latest login
        try:
            mongo_logins.update_one({"uid": uid}, {"$set": login_snapshot}, upsert=True)
        except Exception as me:
            logger.error("❌ mongo_logins upsert failed | uid=%s err=%s", uid, me)

        # 6) append an event
        try:
            mongo_login_events.insert_one({**login_snapshot, "_type": "login_event", "createdAt": now})
        except Exception as me:
            logger.error("❌ mongo_login_events insert failed | uid=%s err=%s", uid, me)

        # 7) success: return idToken + echo back the dashboard
        return {
            "message": "Login successful",
            "uid": uid,
            "idToken": res_data.get("idToken"),
            "role": role_detected,             # the account's real role
            "dashboard": role_client or None,  # the requested dashboard ("admin" here)
            "policy": reason,
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error("❌ Login Error: %s", e)
        raise HTTPException(status_code=400, detail="LOGIN_EXCEPTION") from e


@app.get("/api/login-events/{uid}")
def get_login_events(uid: str, limit: int = 10):
    # sort even if some old rows lack createdAt
    cur = mongo_login_events.find({"uid": uid}).sort(
        [("createdAt", -1), ("lastLogin", -1), ("_id", -1)]
    ).limit(limit)

    out = []
    for d in cur:
        d.pop("_id", None)
        if "createdAt" not in d and "lastLogin" in d:
            d["createdAt"] = d["lastLogin"]
        out.append(d)
    return {"uid": uid, "count": len(out), "events": out}
# @app.get("/api/logs")
# def get_logs():
#     cur = mongo_db["upload_logs"].find().sort("timestamp", -1)
#     out = []
#     for d in cur:
#         # convert ObjectId to string
#         _id = d.get("_id")
#         if _id is not None:
#             d["_id"] = str(_id)
 
#         # normalize timestamp to ISO string (safe for JS Date)
#         ts = d.get("timestamp")
#         if isinstance(ts, datetime):
#             d["timestamp"] = ts.isoformat()  # e.g. "2025-09-14T07:10:05.395000+00:00"
#         else:
#             # fallback: try to stringify whatever is present
#             try:
#                 d["timestamp"] = str(ts) if ts is not None else None
#             except Exception:
#                 d["timestamp"] = None
 
#         out.append(d)
 
#     return out  



@app.get("/api/logs")
def get_logs():
    cur = mongo_db["upload_logs"].find().sort("timestamp", -1)
    out = []
    for d in cur:
        d = dict(d)  # avoid mutating the cursor’s internal state

        # ObjectId -> str
        _id = d.get("_id")
        if isinstance(_id, ObjectId):
            d["_id"] = str(_id)

        # datetime -> ISO string
        ts = d.get("timestamp")
        if isinstance(ts, datetime):
            d["timestamp"] = ts.isoformat()
        else:
            try:
                d["timestamp"] = str(ts) if ts is not None else None
            except Exception:
                d["timestamp"] = None

        out.append(d)
    return out


@app.post("/api/admin/login")
def admin_login(data: dict = Body(...)):
    raw = (data.get("username") or "").strip()
    password = data.get("password") or ""
    if not raw or not password:
        raise HTTPException(status_code=400, detail="Username and password required")

    needle = raw.lower()

    # 1) Find by username OR email (case-insensitive)
    admin_doc = mongo_users.find_one({
        "$or": [
            {"username": needle},
            {"email": needle},
        ]
    })

    if not admin_doc:
        raise HTTPException(status_code=404, detail="Administrator account not found.")

    # 2) Role check: allow either "admin" or "administrator"
    role_val = (admin_doc.get("role") or "").strip().lower()
    if role_val not in ("administrator", "admin"):
        raise HTTPException(status_code=403, detail="Role mismatch: not an administrator account.")

    # 3) Verify password
    stored_hash = (admin_doc.get("password") or "").encode("utf-8")
    if not stored_hash or not bcrypt.checkpw(password.encode("utf-8"), stored_hash):
        raise HTTPException(status_code=401, detail="Invalid password.")

    # 4) Issue JWT
    # payload = {
    #     # Some admin accounts may not have a Firebase uid; include userId/email too.
    #     "uid": admin_doc.get("uid"),
    #     "userId": admin_doc.get("userId"),
    #     "email": admin_doc.get("email"),
    #     "username": admin_doc.get("username") or admin_doc.get("email"),
    #     "role": "administrator",  # normalize outward
    #     "exp": datetime.now(timezone.utc) + timedelta(hours=3),
    # }
    payload = {
    # ✅ Always give a working uid (for admins use their A###)
    "uid": admin_doc.get("uid") or admin_doc.get("userId"),
    "userId": admin_doc.get("userId"),
    "email": admin_doc.get("email"),
    "username": admin_doc.get("username") or admin_doc.get("email"),
    "role": "administrator",
    "exp": datetime.now(timezone.utc) + timedelta(hours=3),
}

    token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

    try:
        mongo_login_events.insert_one({
            "uid": admin_doc.get("uid"),
            "username": admin_doc.get("username"),
            "role": "administrator",
            "createdAt": datetime.now(timezone.utc),
            "_type": "admin_login",
        })
    except Exception as e:
        logger.warning("admin_login: log insert failed: %s", e)

#     return {
#     "message": "Administrator login successful.",
#     "token": token,
#     "role": "administrator",
#     "dashboard": "administrator",   # <-- IMPORTANT
#     "uid": admin_doc.get("uid"),
#     "userId": admin_doc.get("userId"),
# }     
    return {
    "message": "Administrator login successful.",
    "token": token,
    "role": "administrator",
    "dashboard": "administrator",
    "uid": payload["uid"],         # ✅ now A002
    "userId": admin_doc.get("userId"),
}


# FastAPI will return JSON list of dicts
# @app.post("/api/password-reset")
# def password_reset(body: PasswordResetBody):
#     try:
#         reset_url = f"https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key={FIREBASE_WEB_API_KEY}"
#         payload = {
#             "requestType": "PASSWORD_RESET",
#             "email": body.email,
#             "continueUrl": "http://localhost:3000/login",
#             "canHandleCodeInApp": False,
#         }
 
#         res = requests.post(reset_url, json=payload, timeout=8)
 
#         if res.status_code != 200:
#             # Try to extract Firebase error message if present
#             msg = ""
#             try:
#                 err = res.json().get("error", {})
#                 msg = err.get("message", "")
#             except Exception:
#                 msg = res.text or "RESET_FAILED"
 
#             raise HTTPException(status_code=400, detail=msg or "RESET_FAILED")
 
#         return {"ok": True, "message": "Password reset email sent."}
 
#     except requests.RequestException as e:
#         # Network/HTTP layer error
#         raise HTTPException(status_code=502, detail=f"RESET_HTTP_ERROR: {e}") from e
@app.post("/api/password-reset")   # 👈 must match exactly
def password_reset(body: PasswordResetBody):
    try:
        reset_url = f"https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key={FIREBASE_WEB_API_KEY}"
        payload = {
            "requestType": "PASSWORD_RESET",
            "email": body.email,
            "continueUrl": "http://localhost:3000/login",
            "canHandleCodeInApp": False,
        }
 
        res = requests.post(reset_url, json=payload, timeout=8)
 
        if res.status_code != 200:
            msg = res.json().get("error", {}).get("message", "RESET_FAILED")
            raise HTTPException(status_code=400, detail=msg)
 
        return {"ok": True, "message": "Password reset email sent."}
 
    # except requests.RequestException as e:
    #     raise HTTPException(status_code=502, detail=f"RESET_HTTP_ERROR: {e}")
    except requests.RequestException:
          raise HTTPException(status_code=502, detail="RESET_HTTP_ERROR") from None
    

@app.post("/api/admin/uploads")
async def admin_upload_pdf(
    file: UploadFile = File(...),
    adminId: str = Form(...),
):
    """
    Upload a syllabus PDF. Stores binary in GridFS, and metadata in 'administrator_uploads'.
    Metadata includes adminId, filename, contentType, size, createdAt, gridfs_id.
    """
    try:
        if not file or not file.filename:
            raise HTTPException(status_code=400, detail="No file provided.")
        if (file.content_type or "").lower() != "application/pdf":
            raise HTTPException(status_code=400, detail="Only PDF files are allowed.")

        blob = await file.read()
        if not blob:
            raise HTTPException(status_code=400, detail="Empty file.")

        # Store binary PDF into GridFS
        gfid = fs_admin_uploads.put(
            blob,
            filename=file.filename,
            contentType=file.content_type,
            uploader=adminId,
            createdAt=datetime.now(timezone.utc),
        )

        # Write metadata row we can query quickly
        meta = {
            "adminId": adminId,
            "filename": file.filename,
            "contentType": file.content_type,
            "size": len(blob),
            "gridfs_id": str(gfid),
            "createdAt": datetime.now(timezone.utc),
            "status": "uploaded",
        }
        mongo_admin_uploads.insert_one(meta)

        return {"ok": True, "message": "Upload successful", "gridfsId": str(gfid)}
    except HTTPException:
        raise
    except Exception as e:
        logger.error("❌ admin_upload_pdf error: %s", e)
        raise HTTPException(status_code=500, detail="UPLOAD_FAILED") from e

@app.get("/api/admin/uploads")
def list_admin_uploads(adminId: str | None = None, limit: int = 25):
    q = {}
    if adminId:
        q["adminId"] = adminId
    docs = (
        mongo_admin_uploads.find(q).sort("createdAt", -1).limit(max(1, min(limit, 100)))
    )
    out = []
    for d in docs:
        d["_id"] = str(d["_id"])
        out.append(d)
    return {"ok": True, "items": out}

@app.get("/api/admin/uploads/{grid_id}")
def download_admin_upload(grid_id: str):
    try:
        gf = fs_admin_uploads.get(ObjectId(grid_id))
    except Exception:
        raise HTTPException(status_code=404, detail="FILE_NOT_FOUND") from None
    return StreamingResponse(
        io.BytesIO(gf.read()),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{gf.filename}"'}
    )

# ---- Apply routers (teacher protected; students open) ----
app.include_router(subjects_router, prefix="/api", tags=["student"])
app.include_router(genq_router, prefix="/api", tags=["student"])
app.include_router(submit_router, prefix="/api", tags=["student"])
app.include_router(tests_router, prefix="/api", tags=["tests"])
# Teacher routes → only teacher or admin
# app.include_router(
#     teacher_router,
#     prefix="/api",
#     dependencies=[Depends(role_guard(["teacher", "admin"]))],
# )
app.include_router(
    teacher_router,
    prefix="/api",
    dependencies=[Depends(hybrid_role_guard(
        ["teacher", "admin", "administrator"]
    ))],
)


app.include_router(
    announcements_router,
    prefix="/api",
    dependencies=[Depends(hybrid_role_guard(
        ["teacher", "admin", "administrator", "student", "parent"]
    ))],
)


app.include_router(
    announcement_reads_router,
    prefix="/api",
    dependencies=[Depends(hybrid_role_guard(
        ["teacher", "admin", "administrator", "student", "parent"]
    ))],
)

app.include_router(
    lesson_contents_router,
    prefix="/api",
    dependencies=[Depends(hybrid_role_guard(
        ["teacher", "admin", "administrator", "student", "parent"]
    ))],
)




app.include_router(rec_router, prefix="/api/recommendations")
app.include_router(perf_router, prefix="/api", tags=["student"])
app.include_router(admin_router)
# Tests routers (deduped and aliased)
app.include_router(tests_router, prefix="/api")
app.include_router(tests_api_router) 
app.include_router(tests_latest_router, prefix="/api")
app.include_router(tests_recent_router, prefix="/api", tags=["student"])

app.include_router(router, prefix="/grade")
# @app.on_event("startup")
# async def _startup():
#     print("[startup] initializing grade predictor...")
#     init_grade_predictor()
@app.on_event("startup")
async def _init_grade():
    initialize_grade_predictor()

# app.include_router(teacher_router, prefix="/api")
app.include_router(teacher_router, prefix="/api/teacher", tags=["Teacher"])
app.include_router(debug_router, prefix="/api")
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from teacher_backend.routes import uploads
import mimetypes

app.include_router(admin_announcements_router, prefix="/api")
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.include_router(uploads.router, prefix="/api")
app.include_router(admin_auth_router, prefix="/api")
app.include_router(diary_messages_router, prefix="/api")
app.include_router(admin_diary_router, prefix="/api")
# Custom file serving endpoint with proper headers for viewing PDFs/images in browser
@app.get("/uploads/{filename}")
async def serve_upload(filename: str):
    """
    Serve uploaded files with proper headers for viewing in browser
    """
    file_path = Path("uploads") / filename
    
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    # Detect mime type
    mime_type, _ = mimetypes.guess_type(str(file_path))
    if not mime_type:
        mime_type = "application/octet-stream"
    
    # For PDFs and images, set Content-Disposition to inline so browser displays them
    # For other files, set to attachment to download
    if mime_type in ["application/pdf", "image/png", "image/jpeg", "image/jpg", "image/gif"]:
        content_disposition = "inline"
    else:
        content_disposition = f"attachment; filename={filename}"
    
    return FileResponse(
        path=file_path,
        media_type=mime_type,
        headers={
            "Content-Disposition": content_disposition,
            "Cache-Control": "public, max-age=3600"
        }
    )

@app.on_event("startup")
def startup_indexes():
    init_lms_announcement_indexes()
    init_lms_diary_indexes()
    init_lms_lesson_content_indexes()




# ---- Run (dev) ----
if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
