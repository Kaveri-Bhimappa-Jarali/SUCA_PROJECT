# from fastapi import APIRouter, Depends, HTTPException, Query
# from datetime import datetime, timezone, timedelta
# from uuid import uuid4

# from teacher_backend.db.mongodb import db
# from teacher_backend.schemas.announcements import AnnouncementCreateRequest
# from admin_guard import admin_jwt_guard

# router = APIRouter(prefix="/admin/announcements", tags=["admin-announcements"])


# def _now():
#     return datetime.now(timezone.utc)


# def to_json(doc: dict) -> dict:
#     doc = dict(doc)
#     doc["_id"] = str(doc["_id"])
    
#     # Convert UTC datetime fields to IST (UTC+5:30)
#     ist_offset = timedelta(hours=5, minutes=30)
#     for field in ['createdAt', 'updatedAt', 'publishedAt']:
#         if field in doc and doc[field] and isinstance(doc[field], datetime):
#             dt = doc[field]
#             if dt.tzinfo is None:
#                 dt = dt.replace(tzinfo=timezone.utc)
#             ist_dt = dt + ist_offset
#             doc[field] = ist_dt.replace(tzinfo=None).isoformat()
    
#     return doc


# def _get_user_identifier(user_doc: dict) -> str:
#     """Get stable user identifier"""
#     return (
#         (user_doc.get("userId") or "").strip()
#         or (user_doc.get("studentId") or "").strip()
#         or (user_doc.get("parentId") or "").strip()
#         or (user_doc.get("uid") or "").strip()
#     )


# @router.post("")
# def create_announcement(payload: AnnouncementCreateRequest, auth=Depends(admin_jwt_guard)):
#     # Admin can create school OR class announcements
#     if payload.targetType == "class" and not (payload.targetClass or "").strip():
#         raise HTTPException(status_code=400, detail="targetClass required when targetType=class")

#     now = _now()

#     # ✅ Admin always uses fixed userID A001 for all announcements
#     # ✅ Admin announcements are visible to everyone (students, teachers, parents)
#     doc = {
#         "announcementId": str(uuid4()),
#         "title": payload.title,
#         "message": payload.message,
#         "createdByUserId": "A001",  # Fixed admin user ID
#         "createdByRole": "admin",
#         "targetType": payload.targetType,
#         "targetClass": (payload.targetClass or "").strip().lower() if payload.targetType == "class" else None,
#         "visibleTo": ["student", "teacher", "parent"],  # Visible to everyone
#         "isPublished": False,
#         "publishedAt": None,
#         "priority": payload.priority,
#         "attachments": [a.model_dump(by_alias=True) for a in payload.attachments],
#         "createdAt": now,
#         "updatedAt": now,
#     }

#     db["announcements"].insert_one(doc)
#     created = db["announcements"].find_one({"announcementId": doc["announcementId"]})
#     return to_json(created)


# @router.get("")
# def list_all(limit: int = Query(50, ge=1, le=100), skip: int = Query(0, ge=0), auth=Depends(admin_jwt_guard)):
#     cur = (
#         db["announcements"]
#         .find({})
#         .sort([("publishedAt", -1), ("createdAt", -1), ("_id", -1)])
#         .skip(skip)
#         .limit(limit)
#     )
#     return [to_json(d) for d in cur]


# @router.get("/{announcementId}")
# def get_announcement(announcementId: str, auth=Depends(admin_jwt_guard)):
#     """Get a single announcement by ID"""
#     ann = db["announcements"].find_one({"announcementId": announcementId})
#     if not ann:
#         raise HTTPException(status_code=404, detail="Announcement not found")
#     return {"item": to_json(ann)}


# @router.post("/{announcementId}/publish")
# def publish(announcementId: str, auth=Depends(admin_jwt_guard)):
#     ann = db["announcements"].find_one({"announcementId": announcementId})
#     if not ann:
#         raise HTTPException(status_code=404, detail="Announcement not found")

#     if ann.get("isPublished") is True:
#         return {"ok": True, "status": "already_published"}

#     now = _now()
#     db["announcements"].update_one(
#         {"announcementId": announcementId},
#         {"$set": {"isPublished": True, "publishedAt": now, "updatedAt": now}},
#     )
#     return {"ok": True}


# @router.delete("/{announcementId}")
# def delete(announcementId: str, auth=Depends(admin_jwt_guard)):
#     ann = db["announcements"].find_one({"announcementId": announcementId})
#     if not ann:
#         raise HTTPException(status_code=404, detail="Announcement not found")

#     db["announcements"].delete_one({"announcementId": announcementId})
#     db["announcement_reads"].delete_many({"announcementId": announcementId})
#     return {"ok": True, "status": "deleted"}



from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Form
from datetime import datetime, timezone, timedelta
from uuid import uuid4
from typing import List, Optional
import os
import uuid
import shutil

from teacher_backend.db.mongodb import db
from teacher_backend.schemas.announcements import AnnouncementCreateRequest
from admin_guard import admin_jwt_guard

router = APIRouter(prefix="/admin/announcements", tags=["admin-announcements"])


# ----------------------------
# Upload config
# ----------------------------
UPLOAD_DIR = os.path.join("uploads", "announcements")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Optional: allowed file types (you can expand)
ALLOWED_MIME_PREFIXES = (
    "application/pdf",
    "image/",
    "text/plain",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
)

MAX_FILE_SIZE_MB = 15  # optional safety


def _now():
    return datetime.now(timezone.utc)


def to_json(doc: dict) -> dict:
    doc = dict(doc)
    doc["_id"] = str(doc["_id"])

    # Convert UTC datetime fields to IST (UTC+5:30)
    ist_offset = timedelta(hours=5, minutes=30)
    for field in ["createdAt", "updatedAt", "publishedAt"]:
        if field in doc and doc[field] and isinstance(doc[field], datetime):
            dt = doc[field]
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            ist_dt = dt + ist_offset
            doc[field] = ist_dt.replace(tzinfo=None).isoformat()

    return doc


def _sanitize_filename(name: str) -> str:
    name = (name or "").strip()
    # basic sanitize
    name = name.replace("\\", "_").replace("/", "_").replace("..", "_")
    return name[:180] if name else "file"


def _save_upload_file(upload: UploadFile) -> dict:
    """
    Saves file to UPLOAD_DIR and returns attachment dict
    in the format your frontend expects.
    """
    original_name = _sanitize_filename(upload.filename or "file")
    ext = os.path.splitext(original_name)[1].lower()

    # Validate mime (light validation)
    content_type = (upload.content_type or "").lower()
    if content_type:
        ok = any(
            content_type.startswith(prefix) if prefix.endswith("/") else content_type == prefix
            for prefix in ALLOWED_MIME_PREFIXES
        )
        if not ok:
            raise HTTPException(
                status_code=400,
                detail=f"File type not allowed: {content_type}",
            )

    # Generate stored filename
    stored_name = f"{uuid.uuid4().hex}{ext}"
    save_path = os.path.join(UPLOAD_DIR, stored_name)

    # Save file
    with open(save_path, "wb") as buffer:
        shutil.copyfileobj(upload.file, buffer)

    # Size check
    size = 0
    try:
        size = os.path.getsize(save_path)
        if size > MAX_FILE_SIZE_MB * 1024 * 1024:
            try:
                os.remove(save_path)
            except:
                pass
            raise HTTPException(
                status_code=400,
                detail=f"File too large (max {MAX_FILE_SIZE_MB}MB): {original_name}",
            )
    except:
        pass

    # ✅ define BEFORE return (no indentation mistake)
    BASE_URL = os.getenv("PUBLIC_BASE_URL", "http://127.0.0.1:8000")

    return {
        "name": original_name,
        "url": f"{BASE_URL}/uploads/announcements/{stored_name}",
        "mimeType": content_type or "application/octet-stream",
        "size": size,
    }

# =========================================================
# ✅ NEW: MULTIPART CREATE (file upload)
# =========================================================
@router.post("", summary="Create announcement (supports file upload)")
async def create_announcement_multipart(
    title: str = Form(...),
    message: str = Form(...),
    targetType: str = Form("school"),
    targetClass: Optional[str] = Form(None),
    priority: str = Form("normal"),
    visibleTo: List[str] = Form([]),
    files: List[UploadFile] = File([]),
    auth=Depends(admin_jwt_guard),
):
    """
    This endpoint accepts multipart/form-data.
    Frontend sends:
      - title, message, targetType, targetClass, priority
      - visibleTo repeated values: visibleTo=student&visibleTo=teacher...
      - files: multiple files
    """

    # Validate class rules
    if targetType == "class" and not (targetClass or "").strip():
        raise HTTPException(status_code=400, detail="targetClass required when targetType=class")

    now = _now()

    # Upload files (if any)
    attachments: List[dict] = []
    if files:
        for f in files:
            if not f:
                continue
            attachments.append(_save_upload_file(f))

    # Force admin visibility (your rule)
    visible_to_final = ["student", "teacher", "parent"]

    doc = {
        "announcementId": str(uuid4()),
        "title": (title or "").strip(),
        "message": (message or "").strip(),
        "createdByUserId": "A001",
        "createdByRole": "admin",
        "targetType": (targetType or "school").strip(),
        "targetClass": (targetClass or "").strip().lower() if (targetType == "class") else None,
        "visibleTo": visible_to_final,
        "isPublished": False,
        "publishedAt": None,
        "priority": (priority or "normal").strip(),
        "attachments": attachments,   # ✅ now attachments are stored as uploaded file metadata
        "createdAt": now,
        "updatedAt": now,
    }

    db["announcements"].insert_one(doc)
    created = db["announcements"].find_one({"announcementId": doc["announcementId"]})
    return to_json(created)


# =========================================================
# (Optional) Keep old JSON create route if you want
# If you keep it, it must have a DIFFERENT PATH to avoid conflicts
# =========================================================
@router.post("/json", summary="Create announcement (JSON only)")
def create_announcement_json(payload: AnnouncementCreateRequest, auth=Depends(admin_jwt_guard)):
    if payload.targetType == "class" and not (payload.targetClass or "").strip():
        raise HTTPException(status_code=400, detail="targetClass required when targetType=class")

    now = _now()

    doc = {
        "announcementId": str(uuid4()),
        "title": payload.title,
        "message": payload.message,
        "createdByUserId": "A001",
        "createdByRole": "admin",
        "targetType": payload.targetType,
        "targetClass": (payload.targetClass or "").strip().lower() if payload.targetType == "class" else None,
        "visibleTo": ["student", "teacher", "parent"],
        "isPublished": False,
        "publishedAt": None,
        "priority": payload.priority,
        "attachments": [a.model_dump(by_alias=True) for a in payload.attachments],
        "createdAt": now,
        "updatedAt": now,
    }

    db["announcements"].insert_one(doc)
    created = db["announcements"].find_one({"announcementId": doc["announcementId"]})
    return to_json(created)


@router.get("")
def list_all(
    limit: int = Query(50, ge=1, le=100),
    skip: int = Query(0, ge=0),
    auth=Depends(admin_jwt_guard),
):
    cur = (
        db["announcements"]
        .find({})
        .sort([("publishedAt", -1), ("createdAt", -1), ("_id", -1)])
        .skip(skip)
        .limit(limit)
    )
    return [to_json(d) for d in cur]


@router.get("/{announcementId}")
def get_announcement(announcementId: str, auth=Depends(admin_jwt_guard)):
    ann = db["announcements"].find_one({"announcementId": announcementId})
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")
    return {"item": to_json(ann)}


@router.post("/{announcementId}/publish")
def publish(announcementId: str, auth=Depends(admin_jwt_guard)):
    ann = db["announcements"].find_one({"announcementId": announcementId})
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    if ann.get("isPublished") is True:
        return {"ok": True, "status": "already_published"}

    now = _now()
    db["announcements"].update_one(
        {"announcementId": announcementId},
        {"$set": {"isPublished": True, "publishedAt": now, "updatedAt": now}},
    )
    return {"ok": True}


@router.delete("/{announcementId}")
def delete(announcementId: str, auth=Depends(admin_jwt_guard)):
    ann = db["announcements"].find_one({"announcementId": announcementId})
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    # Optional: delete files from disk too
    try:
        for att in ann.get("attachments", []) or []:
            url = (att.get("url") or "").strip()
            if url.startswith("/uploads/announcements/"):
                fname = url.split("/uploads/announcements/")[-1]
                fpath = os.path.join(UPLOAD_DIR, fname)
                if os.path.isfile(fpath):
                    os.remove(fpath)
    except:
        pass

    db["announcements"].delete_one({"announcementId": announcementId})
    db["announcement_reads"].delete_many({"announcementId": announcementId})
    return {"ok": True, "status": "deleted"}
