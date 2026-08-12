# import re
# from fastapi import UploadFile, File
# from typing import List
# from uuid import uuid4

# from fastapi import APIRouter, Depends, HTTPException, Query
# from datetime import datetime, timezone, timedelta

# from urllib.parse import urlparse
# import logging

# import os
# from pathlib import Path
# from bson import ObjectId
# from teacher_backend.db.mongodb import db
# from teacher_backend.auth.guards import role_guard
# from teacher_backend.schemas.announcements import (
#     AnnouncementCreateRequest,
#     AnnouncementResponse,
#     PublishResponse,
# )
# from pymongo.errors import DuplicateKeyError
# UPLOAD_DIR = Path("uploads/announcements")
# MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
# ALLOWED_MIME = {"image/png", "image/jpeg", "application/pdf"}

# def normalize_role(role: str | None) -> str:
#     r = (role or "").strip().lower()
#     return "admin" if r in ("admin", "administrator") else r

# def safe_filename(name: str | None) -> str:
#     base = os.path.basename(name or "file")
#     base = base.replace("\x00", "")
#     return base[:120]

# router = APIRouter(prefix="/announcements", tags=["announcements"])
# logger = logging.getLogger(__name__)
 
 
# def _now():
#     return datetime.now(timezone.utc)
 
 
# # def _get_user_doc(uid: str) -> dict:
# #     u = db["users"].find_one({"uid": uid}, {"_id": 0})
# #     if not u:
# #         raise HTTPException(status_code=401, detail="User not found")
# #     return u
 
# # def _get_user_doc(uid: str) -> dict:
# #     u = db["users"].find_one(
# #         {"$or": [
# #             {"uid": uid},
# #             {"userId": uid},
# #             {"adminId": uid},
# #             {"teacherId": uid},
# #             {"studentId": uid},
# #         ]},
# #         {"_id": 0},
# #     )
# #     if not u:
# #         raise HTTPException(status_code=401, detail="User not found")
# #     return u
# # def _get_user_doc(uid: str) -> dict:
# #     # ✅ 1) Try firebase uid first (MOST IMPORTANT)
# #     u = db["users"].find_one({"uid": uid}, {"_id": 0})
# #     if u:
# #         return u

# #     # ✅ 2) Fallback: if uid is actually A001/A004 etc
# #     u = db["users"].find_one(
# #         {"$or": [
# #             {"userId": uid},
# #             {"adminId": uid},
# #             {"teacherId": uid},
# #             {"studentId": uid},
# #         ]},
# #         {"_id": 0},
# #     )
# #     if not u:
# #         raise HTTPException(status_code=401, detail="User not found")
# #     return u
# def _get_user_doc(key: str) -> dict:
#     key = (key or "").strip()
#     if not key:
#         raise HTTPException(status_code=401, detail="User key missing")

#     # ✅ if key looks like A001/T001/S001 then we should NOT try uid first
#     is_human_id = bool(re.match(r"^[ATS]\d{3,}$", key, re.I))

#     if not is_human_id:
#         # ✅ 1) Try firebase uid first
#         u = db["users"].find_one({"uid": key}, {"_id": 0})
#         if u:
#             return u

#     # ✅ 2) Fallback: human IDs
#     u = db["users"].find_one(
#         {"$or": [
#             {"userId": key},
#             {"adminId": key},
#             {"teacherId": key},
#             {"studentId": key},
#             {"email": key},
#             {"username": key},
#         ]},
#         {"_id": 0},
#     )

#     if not u:
#         raise HTTPException(status_code=401, detail=f"User not found for key={key}")

#     return u

# def _get_admin_doc_by_userid(user_id: str) -> dict:
#     u = db["users"].find_one(
#         {"$or": [{"userId": user_id}, {"adminId": user_id}]},
#         {"_id": 0},
#     )
#     if not u:
#         raise HTTPException(status_code=401, detail="Admin not found")
#     return u


# # def to_json(doc: dict) -> dict:
# #     doc = dict(doc)
# #     doc["_id"] = str(doc["_id"])
    
# #     # Convert UTC datetime fields to IST (UTC+5:30)
# #     ist_offset = timedelta(hours=5, minutes=30)
# #     for field in ['createdAt', 'updatedAt', 'publishedAt', 'readAt']:
# #         if field in doc and doc[field]:
# #             dt = doc[field]
# #             if isinstance(dt, datetime):
# #                 # Ensure it's timezone-aware (assume UTC if naive)
# #                 if dt.tzinfo is None:
# #                     dt = dt.replace(tzinfo=timezone.utc)
# #                 # Convert to IST
# #                 ist_dt = dt + ist_offset
# #                 # Store as ISO string for JSON serialization
# #                 doc[field] = ist_dt.replace(tzinfo=None).isoformat()
    
# #     return doc
# def to_json(doc: dict) -> dict:
#     doc = dict(doc)
#     doc["_id"] = str(doc["_id"])

#     for field in ["createdAt", "updatedAt", "publishedAt", "readAt"]:
#         if field in doc and doc[field]:
#             dt = doc[field]
#             if isinstance(dt, datetime):
#                 if dt.tzinfo is None:
#                     dt = dt.replace(tzinfo=timezone.utc)
#                 doc[field] = dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")

#     return doc

 
# def _normalize_class(value: str | None) -> str:
#     return (value or "").strip().lower()


# def _normalize_classes(values) -> list[str]:
#     return [_normalize_class(v) for v in (values or []) if _normalize_class(v)]


# def _get_user_identifier(user_doc: dict) -> str:
#     """
#     Stable identifier used in announcement_reads.userId.
#     Falls back to studentId/parentId/uid for legacy accounts missing userId.
#     """
#     return (
#         (user_doc.get("userId") or "").strip()
#         or (user_doc.get("studentId") or "").strip()
#         or (user_doc.get("parentId") or "").strip()
#         or (user_doc.get("uid") or "").strip()
#     )


# def _get_student_class(user_doc: dict, uid: str) -> str:
#     cls = _normalize_class(user_doc.get("class") or user_doc.get("section"))
#     if cls:
#         return cls

#     user_id = _get_user_identifier(user_doc)
#     sp = db["student_profiles"].find_one(
#         {
#             "$or": [
#                 {"auth_uid": uid},
#                 {"uid": uid},
#                 {"userId": user_id},
#                 {"studentId": user_id},
#             ]
#         },
#         {"class": 1, "section": 1, "_id": 0},
#     ) or {}
#     return _normalize_class(sp.get("class") or sp.get("section"))


# def _find_announcement(announcement_id: str) -> dict | None:
#     ann = db["announcements"].find_one({"announcementId": announcement_id})
#     if ann:
#         return ann

#     try:
#         obj_id = ObjectId(announcement_id)
#     except Exception:
#         return None

#     return db["announcements"].find_one({"_id": obj_id})


# def _validate_attachments(attachments: list[dict]):
#     """
#     Validate attachment URLs.
#     - Production: Only allow HTTPS
#     - Development: Allow HTTP for localhost/127.0.0.1
#     """
#     for a in attachments or []:
#         url = (a.get("url") or "").strip()
#         if not url:
#             raise HTTPException(status_code=400, detail="Attachment url is required")
        
#         parsed = urlparse(url)
        
#         # Allow http for localhost/127.0.0.1 (development)
#         if parsed.scheme == "http":
#             hostname = parsed.hostname or ""
#             if hostname not in ["localhost", "127.0.0.1"]:
#                 raise HTTPException(
#                     status_code=400, 
#                     detail="Attachment url must be https (http only allowed for localhost)"
#                 )
#         elif parsed.scheme != "https":
#             raise HTTPException(status_code=400, detail="Attachment url must be http or https")
# def _can_upload_attachments(role: str, user_doc: dict, ann: dict) -> bool:
#     # Admin can attach to any announcement
#     if role == "admin":
#         return True

#     # Teacher can attach only to their class announcements (NOT school),
#     # and only within assigned classes, and not admin-created.
#     if role == "teacher":
#         if ann.get("targetType") != "class":
#             return False
#         assigned = _normalize_classes(user_doc.get("assigned_classes"))
#         if _normalize_class(ann.get("targetClass")) not in assigned:
#             return False
#         created_by_role = normalize_role(ann.get("createdByRole"))

#         if created_by_role == "admin":
#             return False
#         return True

#     return False

 
# # @router.post("", response_model=AnnouncementResponse)
# # def create_announcement(
# #     payload: AnnouncementCreateRequest,
# #     auth=Depends(role_guard(["teacher", "admin", "administrator"])),
# # ):
# #     """
# #     CREATE = DRAFT ONLY
# #     Admin: can create school or class
# #     Teacher: can create class only, and only within assigned_classes
# #     """
# #     uid = auth["uid"]
# #     role = auth["role"]

# #     user_doc = _get_user_doc(uid)
# #     user_id = user_doc.get("userId") or user_doc.get("teacherId") or user_doc.get("adminId")
# #     if not user_id:
# #         raise HTTPException(status_code=401, detail="userId missing for user")
# #     assigned = _normalize_classes(user_doc.get("assigned_classes"))
# #     target_class_norm = _normalize_class(payload.targetClass)
 
# #     # Enforce Phase-1: school-wide only admin
# #     if payload.targetType == "school" and role != "admin":
# #         raise HTTPException(status_code=403, detail="Only admin can create school-wide announcements")
 
# #     # Teacher scoping
# #     if role == "teacher":
# #         if payload.targetType != "class":
# #             raise HTTPException(status_code=403, detail="Teacher can only create class announcements")
# #         if not target_class_norm:
# #             raise HTTPException(status_code=400, detail="targetClass required for class announcement")
# #         if target_class_norm not in assigned:
# #             raise HTTPException(status_code=403, detail="targetClass not in teacher assigned_classes")
 
# #     if payload.targetType == "class" and not target_class_norm:
# #         raise HTTPException(status_code=400, detail="targetClass is required when targetType=class")
 
# #     # validate attachment metadata (no fetching)
# #     _validate_attachments([a.model_dump() for a in payload.attachments])
 
# #     now = _now()
# #     is_published = False
# #     published_at = None

# #      # Handle publish status from frontend
# #     # is_published = getattr(payload, 'isPublished', False)
# #     # published_at = now if is_published else None
# #     # CREATE = DRAFT ONLY (client cannot control publish state)
      

 
# #     # CREATE = DRAFT ONLY (client cannot control publish state)
# #     doc = {
# #         "announcementId": str(uuid4()),
# #         "title": payload.title,
# #         "message": payload.message,
# #         "createdByUserId": user_id,
# #         "createdByRole": role,
# #         "targetType": payload.targetType,
# #         "targetClass": target_class_norm if payload.targetType == "class" else None,
# #         "visibleTo": payload.visibleTo,
# #         "isPublished": is_published,      # ✅ Changed
# #         "publishedAt": published_at, 
# #         "priority": payload.priority,
# #         "attachments": [a.model_dump() for a in payload.attachments],
# #         "createdAt": now,
# #         "updatedAt": now,
# #     }
 
# #     try:
# #         res = db["announcements"].insert_one(doc)
# #     except DuplicateKeyError:
# #         raise HTTPException(status_code=409, detail="announcementId already exists") from None
# #     created = db["announcements"].find_one({"_id": res.inserted_id})
# #     return to_json(created)
# # @router.post("", response_model=AnnouncementResponse)
# # def create_announcement(
# #     payload: AnnouncementCreateRequest,
# #     auth=Depends(role_guard(["teacher", "admin", "administrator"])),
# # ):
# #     # ✅ DEBUG (remove later if you want)
# #     print("AUTH OBJECT 👉", auth)

# #     """
# #     CREATE = DRAFT ONLY
# #     Admin: can create school or class
# #     Teacher: can create class only, and only within assigned_classes
# #     """

# #     # ✅ uid may be None for admin in your case
# #     uid = auth.get("uid")
# #     role = (auth.get("role") or "").strip().lower()
# #     login_user_id = (auth.get("userId") or "").strip()  # ✅ A001 / A004 etc

# #     print("UID 👉", uid)
# #     print("LOGIN USER ID 👉", login_user_id)
# #     print("ROLE 👉", role)

# #     # ✅ Find user using uid OR userId fallback
# #     lookup_key = uid or login_user_id
# #     if not lookup_key:
# #         raise HTTPException(status_code=401, detail="No uid/userId found in auth")

# #     user_doc = _get_user_doc(lookup_key)
# #     print("USER DOC 👉", user_doc)

# #     # ✅ Normalize role (administrator -> admin)
# #     created_role = "admin" if role in ["admin", "administrator"] else role

# #     # ✅ Choose correct ID to store in announcement.createdByUserId
# #     if created_role == "admin":
# #         user_id = (user_doc.get("adminId") or user_doc.get("userId") or "").strip()
# #     elif created_role == "teacher":
# #         user_id = (user_doc.get("teacherId") or user_doc.get("userId") or "").strip()
# #     else:
# #         user_id = (user_doc.get("userId") or "").strip()

# #     print("FINAL CREATED ROLE 👉", created_role)
# #     print("FINAL CREATED USER ID 👉", user_id)

# #     if not user_id:
# #         raise HTTPException(status_code=401, detail="userId/adminId missing for user")

# #     assigned = _normalize_classes(user_doc.get("assigned_classes"))
# #     target_class_norm = _normalize_class(payload.targetClass)

# #     # ✅ Enforce: school-wide announcements only admin
# #     if payload.targetType == "school" and created_role != "admin":
# #         raise HTTPException(status_code=403, detail="Only admin can create school-wide announcements")

# #     # ✅ Teacher scoping rules
# #     if created_role == "teacher":
# #         if payload.targetType != "class":
# #             raise HTTPException(status_code=403, detail="Teacher can only create class announcements")
# #         if not target_class_norm:
# #             raise HTTPException(status_code=400, detail="targetClass required for class announcement")
# #         if target_class_norm not in assigned:
# #             raise HTTPException(status_code=403, detail="targetClass not in teacher assigned_classes")

# #     if payload.targetType == "class" and not target_class_norm:
# #         raise HTTPException(status_code=400, detail="targetClass is required when targetType=class")

# #     # ✅ validate attachments
# #     _validate_attachments([a.model_dump() for a in payload.attachments])

# #     now = _now()
# #     is_published = False
# #     published_at = None

# #     doc = {
# #         "announcementId": str(uuid4()),
# #         "title": payload.title,
# #         "message": payload.message,
# #         "createdByUserId": user_id,        # ✅ adminId/teacherId stored here
# #         "createdByRole": created_role,     # ✅ admin / teacher
# #         "targetType": payload.targetType,
# #         "targetClass": target_class_norm if payload.targetType == "class" else None,
# #         "visibleTo": payload.visibleTo,
# #         "isPublished": is_published,
# #         "publishedAt": published_at,
# #         "priority": payload.priority,
# #         "attachments": [a.model_dump() for a in payload.attachments],
# #         "createdAt": now,
# #         "updatedAt": now,
# #     }

# #     try:
# #         res = db["announcements"].insert_one(doc)
# #     except DuplicateKeyError:
# #         raise HTTPException(status_code=409, detail="announcementId already exists") from None

# #     created = db["announcements"].find_one({"_id": res.inserted_id})
# #     return to_json(created)


# @router.post("", response_model=AnnouncementResponse)
# def create_announcement(
#     payload: AnnouncementCreateRequest,
#     auth=Depends(role_guard(["teacher", "admin", "administrator"])),
# ):
#     role = normalize_role(auth.get("role"))

#     uid = (auth.get("uid") or "").strip()
#     login_user_id = (auth.get("userId") or "").strip()

#     # ✅ Manager blocker fix: admin fallback to uid if userId missing
#     lookup_key = (login_user_id or uid) if role == "admin" else uid
#     if not lookup_key:
#         raise HTTPException(status_code=401, detail="No uid/userId found in token")

#     user_doc = _get_user_doc(lookup_key)

#     # Choose correct creator id
#     if role == "admin":
#         user_id = (user_doc.get("adminId") or user_doc.get("userId") or user_doc.get("uid") or "").strip()
#     elif role == "teacher":
#         user_id = (user_doc.get("teacherId") or user_doc.get("userId") or user_doc.get("uid") or "").strip()
#     else:
#         user_id = (user_doc.get("userId") or user_doc.get("uid") or "").strip()

#     if not user_id:
#         raise HTTPException(status_code=401, detail="Unable to resolve user identifier")

#     assigned = _normalize_classes(user_doc.get("assigned_classes"))
#     target_class_norm = _normalize_class(payload.targetClass)

#     # Only admin can create school-wide
#     if payload.targetType == "school" and role != "admin":
#         raise HTTPException(status_code=403, detail="Only admin can create school-wide announcements")

#     # Teacher can only create class announcements in assigned classes
#     if role == "teacher":
#         if payload.targetType != "class":
#             raise HTTPException(status_code=403, detail="Teacher can only create class announcements")
#         if not target_class_norm:
#             raise HTTPException(status_code=400, detail="targetClass required for class announcement")
#         if target_class_norm not in assigned:
#             raise HTTPException(status_code=403, detail="targetClass not in teacher assigned_classes")

#     if payload.targetType == "class" and not target_class_norm:
#         raise HTTPException(status_code=400, detail="targetClass is required when targetType=class")

#     _validate_attachments([a.model_dump() for a in payload.attachments])

#     now = _now()

#     doc = {
#         "announcementId": str(uuid4()),
#         "title": payload.title,
#         "message": payload.message,
#         "createdByUserId": user_id,
#         "createdByRole": role,
#         "targetType": payload.targetType,
#         "targetClass": target_class_norm if payload.targetType == "class" else None,
#         "visibleTo": payload.visibleTo,
#         "isPublished": False,
#         "publishedAt": None,
#         "priority": payload.priority,
#         "attachments": [a.model_dump() for a in payload.attachments],
#         "createdAt": now,
#         "updatedAt": now,
#     }

#     try:
#         res = db["announcements"].insert_one(doc)
#     except DuplicateKeyError:
#         raise HTTPException(status_code=409, detail="announcementId already exists") from None

#     created = db["announcements"].find_one({"_id": res.inserted_id})
#     return to_json(created)


# @router.post("/{announcementId}/attachments")
# async def upload_announcement_attachments(
#     announcementId: str,
#     files: List[UploadFile] = File([]),
#     auth=Depends(role_guard(["teacher", "admin", "administrator"])),
# ):
#     role = normalize_role(auth.get("role"))
#     uid = (auth.get("uid") or "").strip()
#     login_user_id = (auth.get("userId") or "").strip()

#     # ✅ Existence check
#     ann = _find_announcement(announcementId)
#     if not ann:
#         raise HTTPException(status_code=404, detail="Announcement not found")

#     # Resolve user doc for authorization
#     lookup_key = (login_user_id or uid) if role == "admin" else uid
#     if not lookup_key:
#         raise HTTPException(status_code=401, detail="No uid/userId found in token")
#     user_doc = _get_user_doc(lookup_key)

#     # ✅ Authorization check
#     if not _can_upload_attachments(role, user_doc, ann):
#         raise HTTPException(status_code=403, detail="Not authorized to upload attachments")

#     if not files:
#         raise HTTPException(status_code=400, detail="No files received")

#     UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

#     uploaded = []
#     for f in files:
#         if f.content_type not in ALLOWED_MIME:
#             raise HTTPException(status_code=400, detail=f"Unsupported file type: {f.content_type}")

#         original = safe_filename(f.filename)
#         unique_name = f"{uuid4()}_{original}"
#         save_path = UPLOAD_DIR / unique_name

#         size = 0
#         try:
#             with open(save_path, "wb") as out:
#                 while True:
#                     chunk = await f.read(1024 * 1024)
#                     if not chunk:
#                         break
#                     size += len(chunk)
#                     if size > MAX_FILE_SIZE:
#                         raise HTTPException(status_code=413, detail=f"File too large: {original}")
#                     out.write(chunk)
#         except HTTPException:
#             try:
#                 if save_path.exists():
#                     save_path.unlink()
#             except Exception:
#                 pass
#             raise

#         uploaded.append({
#             "id": str(uuid4()),
#             "name": original,
#             "contentType": f.content_type,
#             "size": size,
#             "url": f"/uploads/announcements/{unique_name}",
#         })

#     # ✅ Persist attachments safely
#     db["announcements"].update_one(
#         {"_id": ann["_id"]},
#         {"$push": {"attachments": {"$each": uploaded}}},
#     )

#     return {"ok": True, "attachments": uploaded}


# @router.post("/{announcementId}/publish", response_model=PublishResponse)
# def publish_announcement(
#     announcementId: str,
#     auth=Depends(role_guard(["teacher", "admin", "administrator"])),
# ):
#     """
#     Explicit publish endpoint.
#     Sets publishedAt server-side.
#     Teacher can publish only for their assigned class.
#     """
#     uid = auth["uid"]
#     role = normalize_role(auth.get("role"))

    
 
#     user_doc = _get_user_doc(uid)
#     assigned = _normalize_classes(user_doc.get("assigned_classes"))
 
#     ann = db["announcements"].find_one({"announcementId": announcementId})
#     if not ann:
#         raise HTTPException(status_code=404, detail="Announcement not found")
 
#     # Only admin can publish school-wide
#     if ann.get("targetType") == "school" and role != "admin":
#            raise HTTPException(status_code=403, detail="Only admin can publish school-wide announcements")

 
#     # Teacher can publish only their class announcements
#     if role == "teacher":
#         if ann.get("targetType") != "class":
#             raise HTTPException(status_code=403, detail="Teacher can publish class announcements only")
#         if _normalize_class(ann.get("targetClass")) not in assigned:
#             raise HTTPException(status_code=403, detail="Teacher cannot publish for this class")
 
#     # idempotent
#     if ann.get("isPublished") is True:
#         return {"ok": True, "status": "already_published", "publishedAt": ann.get("publishedAt")}
 
#     now = _now()
#     db["announcements"].update_one(
#         {"announcementId": announcementId},
#         {"$set": {"isPublished": True, "publishedAt": now, "updatedAt": now}},
#     )
#     updated = db["announcements"].find_one({"announcementId": announcementId})
#     return {"ok": True, "data": to_json(updated)}
 
 
# @router.get("", response_model=list[AnnouncementResponse])
# def list_announcements(
#     limit: int = Query(20, ge=1, le=100),
#     skip: int = Query(0, ge=0),
#     targetClass: str | None = Query(None),
#     auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
# ):
#     uid = auth["uid"]
#     role = normalize_role(auth.get("role"))

    
#     user_doc = _get_user_doc(uid)

#     q = {}

#     if role in ["student", "parent"]:
#         q["isPublished"] = True
#         q["visibleTo"] = {"$in": [role]}

#         student_class = _get_student_class(user_doc, uid)
#         if student_class:
#             q["$or"] = [
#                 {"targetType": "school"},
#                 {"targetType": "class", "targetClass": student_class},
#             ]
#         else:
#             q["targetType"] = "school"

#     elif role == "teacher":
#         assigned = _normalize_classes(user_doc.get("assigned_classes"))
#         q["$or"] = [
#             # ✅ visibleTo is array, so use $in
#            {"targetType": "school", "isPublished": True},

#             {"targetType": "class", "targetClass": {"$in": assigned}},
#         ]

#     # admin/adminstrator sees all (q stays {})

#     # optional filter (still enforce teacher scope)
#     if targetClass and role in ["teacher", "admin", "administrator"]:
#         target_norm = _normalize_class(targetClass)
#         if role == "teacher":
#             assigned = _normalize_classes(user_doc.get("assigned_classes"))
#             if target_norm not in assigned:
#                 raise HTTPException(status_code=403, detail="targetClass not in teacher assigned_classes")
#         q["targetClass"] = target_norm

#     cur = (
#         db["announcements"]
#         .find(q)
#         .sort([("publishedAt", -1), ("createdAt", -1), ("_id", -1)])
#         .skip(skip)
#         .limit(limit)
#     )

#     # Populate isRead for students/parents
#     user_id = _get_user_identifier(user_doc)
#     read_ids = set()
#     if role in ["student", "parent"] and user_id:
#         read_docs = db["announcement_reads"].find(
#             {"userId": user_id},
#             {"announcementId": 1, "_id": 0},
#         )
#         read_ids = {doc["announcementId"] for doc in read_docs}

#     def _fix_attachments(doc: dict):
#         atts = doc.get("attachments") or []
#         fixed = []
#         for att in atts:
#             if isinstance(att, dict):
#                 # ✅ url required by response model
#                 if not att.get("url") and att.get("path"):
#                     p = att["path"]  # "uploads/abc.pdf"
#                     att["url"] = p if p.startswith("/") else f"/{p}"  # "/uploads/abc.pdf"
#             fixed.append(att)
#         doc["attachments"] = fixed
#         return doc

#     result = []
#     for d in cur:
#         ann_key = d.get("announcementId") or str(d.get("_id"))
#         is_read = ann_key in read_ids

#         doc = {**d, "isRead": is_read}
#         doc = _fix_attachments(doc)

#         result.append(to_json(doc))

#     return result

# # def list_announcements(
# #     limit: int = Query(20, ge=1, le=100),
# #     skip: int = Query(0, ge=0),
# #     targetClass: str | None = Query(None),
# #     auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
# # ):
# #     """
# #     Secure list:
# #     - student/parent: only published + only visibleTo + scoped to their class/school
# #     - teacher: school announcements published only + class announcements for assigned classes
# #     - admin: sees all
# #     Sorting: publishedAt desc, fallback createdAt desc
# #     Pagination: skip + limit
# #     """
# #     uid = auth["uid"]
# #     role = auth["role"]
# #     user_doc = _get_user_doc(uid)
 
# #     q = {}
 
# #     # if role in ["student", "parent"]:
# #     #     q["isPublished"] = True
# #     #     q["visibleTo"] = role]
# #     if role in ["student", "parent"]:
# #         q["isPublished"] = True
# #         q["visibleTo"] = {"$in": [role]}   # ✅ works when visibleTo is an array
 
 
# #         student_class = _get_student_class(user_doc, uid)
 
# #         if student_class:
# #             q["$or"] = [
# #                 {"targetType": "school"},
# #                 {"targetType": "class", "targetClass": student_class},
# #             ]
# #         else:
# #             q["targetType"] = "school"
 
# #     elif role == "teacher":
# #         assigned = _normalize_classes(user_doc.get("assigned_classes"))
# #         # q["$or"] = [
# #         #     # {"targetType": "school", "isPublished": True, "visibleTo": "teacher"},  # Must be visible to teachers
# #         #     {"targetType": "class", "targetClass": {"$in": assigned}},
# #         # ]
# #         q["$or"] = [
# #                   {"targetType": "school", "isPublished": True, "visibleTo": {"$in": ["teacher"]}},
# #                {"targetType": "class", "targetClass": {"$in": assigned}},
# # ]

# #     # admin sees all (no extra filter)
 
# #     # optional filter (still enforce teacher scope)
# #     if targetClass and role in ["teacher", "admin"]:
# #         target_norm = _normalize_class(targetClass)
# #         if role == "teacher":
# #             assigned = _normalize_classes(user_doc.get("assigned_classes"))
# #             if target_norm not in assigned:
# #                 raise HTTPException(status_code=403, detail="targetClass not in teacher assigned_classes")
# #         q["targetClass"] = target_norm
 
# #     cur = (
# #         db["announcements"]
# #         .find(q)
# #         .sort([("publishedAt", -1), ("createdAt", -1), ("_id", -1)])
# #         .skip(skip)
# #         .limit(limit)
# #     )
 
# #     # Populate isRead for students/parents
# #     user_id = _get_user_identifier(user_doc)
# #     read_ids = set()
# #     if role in ["student", "parent"] and user_id:
# #         read_docs = db["announcement_reads"].find(
# #             {"userId": user_id},
# #             {"announcementId": 1, "_id": 0}
# #         )
# #         read_ids = {doc["announcementId"] for doc in read_docs}
# # def _fix_attachments(doc: dict):
# #     atts = doc.get("attachments") or []
# #     fixed = []
# #     for att in atts:
# #         if isinstance(att, dict):
# #             # if url missing but path exists, create url
# #             if not att.get("url") and att.get("path"):
# #                 p = att["path"]  # like "uploads/abc.pdf"
# #                 att["url"] = p if p.startswith("/") else f"/{p}"  # "/uploads/abc.pdf"
# #         fixed.append(att)
# #     doc["attachments"] = fixed
# #     return doc
# # result = []
# # for d in cur:
# #     ann_key = d.get("announcementId") or str(d.get("_id"))
# #     is_read = ann_key in read_ids

# #     doc = {**d, "isRead": is_read}
# #     doc = _fix_attachments(doc)   # ✅ add url if missing

# #     result.append(to_json(doc))
# # return result


#     # for d in cur:
#     #     ann_key = d.get("announcementId") or str(d.get("_id"))
#     #     is_read = ann_key in read_ids
#     #     result.append(to_json({**d, "isRead": is_read}))
#     # return result


 
# @router.get("/{announcementId}", response_model=AnnouncementResponse)
# def get_announcement(
#     announcementId: str,
#     auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
# ):
   
#     uid = (auth.get("uid") or "").strip()
#     role = normalize_role(auth.get("role"))
#     login_user_id = (auth.get("userId") or "").strip()
#     lookup_key = (login_user_id or uid) if role == "admin" else uid
#     user_doc = _get_user_doc(lookup_key)
    
    
 
#     ann = _find_announcement(announcementId)
#     if not ann:
#         raise HTTPException(status_code=404, detail="Announcement not found")
 
#     # --- access rules (same idea as list) ---
#     if role in ["student", "parent"]:
#         if not ann.get("isPublished"):
#             raise HTTPException(status_code=403, detail="Not allowed")
        
#         # visibleTo is a list in the schema
#         visible_to = ann.get("visibleTo")
#         if isinstance(visible_to, list):
#             if role not in visible_to:
#                 raise HTTPException(status_code=403, detail="Not allowed")
#         elif visible_to != role:
#             raise HTTPException(status_code=403, detail="Not allowed")
 
#         student_class = (user_doc.get("class") or "").strip()
#         if not student_class:
#             sp = db["student_profiles"].find_one({"uid": uid}, {"class": 1, "_id": 0}) or {}
#             student_class = (sp.get("class") or "").strip()
 
#         # if ann.get("targetType") == "class" and ann.get("targetClass") != student_class:
#         if ann.get("targetType") == "class" and _normalize_class(ann.get("targetClass")) != _normalize_class(student_class):
#             raise HTTPException(status_code=403, detail="Not allowed")

#             raise HTTPException(status_code=403, detail="Not allowed")
 
#     elif role == "teacher":
#         assigned = user_doc.get("assigned_classes") or []
 
#         if ann.get("targetType") == "school" and not ann.get("isPublished"):
#             raise HTTPException(status_code=403, detail="Not allowed")
 
#         if ann.get("targetType") == "class" and ann.get("targetClass") not in assigned:
#             raise HTTPException(status_code=403, detail="Not allowed")
 
#     # admin can view all
#     # Populate isRead for students/parents
#     user_id = _get_user_identifier(user_doc)
#     is_read = False
#     if role in ["student", "parent"] and user_id:
#         canonical_id = str(ann.get("announcementId") or ann.get("_id"))
#         read_doc = db["announcement_reads"].find_one(
#             {"announcementId": canonical_id, "userId": user_id},
#             {"_id": 1}
#         )
#         is_read = bool(read_doc)
 
#     return to_json({**ann, "isRead": is_read})
 
 
# @router.delete("/{announcementId}")
# def delete_announcement(
#     announcementId: str,
#     auth=Depends(role_guard(["teacher", "admin", "administrator"])),
# ):
#     """
#     Admin: can delete any
#     Teacher: can delete only class announcements in their assigned_classes (NOT admin announcements)
#     """
#     uid = auth["uid"]
#     role = auth["role"]
#     user_doc = _get_user_doc(uid)
#     assigned = _normalize_classes(user_doc.get("assigned_classes"))

#     ann = db["announcements"].find_one({"announcementId": announcementId})
#     if not ann:
#         raise HTTPException(status_code=404, detail="Announcement not found")

#     # ✅ Teachers cannot delete admin announcements
#     if role == "teacher":
#         created_by_role = (ann.get("createdByRole") or "").strip().lower()
#         if created_by_role in ("admin", "administrator"):
#             raise HTTPException(status_code=403, detail="Cannot delete admin announcements")
#         if ann.get("targetType") != "class":
#             raise HTTPException(status_code=403, detail="Teacher cannot delete school announcements")
#         if _normalize_class(ann.get("targetClass")) not in assigned:
#             raise HTTPException(status_code=403, detail="Teacher cannot delete for this class")

#     db["announcements"].delete_one({"announcementId": announcementId})
#     db["announcement_reads"].delete_many({"announcementId": announcementId})

#     return {"ok": True, "status": "deleted"}
import os
import re
from pathlib import Path
from typing import List
from uuid import uuid4
from urllib.parse import urlparse
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from bson import ObjectId
from pymongo.errors import DuplicateKeyError

from teacher_backend.db.mongodb import db
from teacher_backend.auth.guards import role_guard
from teacher_backend.schemas.announcements import (
    AnnouncementCreateRequest,
    AnnouncementResponse,
    PublishResponse,
)

router = APIRouter(prefix="/announcements", tags=["announcements"])

UPLOAD_DIR = Path("uploads/announcements")
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
ALLOWED_MIME = {"image/png", "image/jpeg", "application/pdf"}


def _now():
    return datetime.now(timezone.utc)


def normalize_role(role: str | None) -> str:
    r = (role or "").strip().lower()
    return "admin" if r in ("admin", "administrator") else r


def safe_filename(name: str | None) -> str:
    base = os.path.basename(name or "file")
    base = base.replace("\x00", "")
    return base[:120]


def to_json(doc: dict) -> dict:
    doc = dict(doc)
    doc["_id"] = str(doc["_id"])

    for field in ["createdAt", "updatedAt", "publishedAt", "readAt"]:
        if field in doc and doc[field]:
            dt = doc[field]
            if isinstance(dt, datetime):
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                doc[field] = dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    return doc


def _normalize_class(value: str | None) -> str:
    return (value or "").strip().lower()


def _normalize_classes(values) -> list[str]:
    return [_normalize_class(v) for v in (values or []) if _normalize_class(v)]


def _get_user_doc(key: str) -> dict:
    key = (key or "").strip()
    if not key:
        raise HTTPException(status_code=401, detail="User key missing")

    is_human_id = bool(re.match(r"^[ATS]\d{3,}$", key, re.I))

    if not is_human_id:
        u = db["users"].find_one({"uid": key}, {"_id": 0})
        if u:
            return u

    u = db["users"].find_one(
        {"$or": [
            {"userId": key},
            {"adminId": key},
            {"teacherId": key},
            {"studentId": key},
            {"email": key},
            {"username": key},
        ]},
        {"_id": 0},
    )

    if not u:
        raise HTTPException(status_code=401, detail="User not found")
    return u


def _get_user_identifier(user_doc: dict) -> str:
    return (
        (user_doc.get("userId") or "").strip()
        or (user_doc.get("studentId") or "").strip()
        or (user_doc.get("parentId") or "").strip()
        or (user_doc.get("uid") or "").strip()
    )


def _find_announcement(announcement_id: str) -> dict | None:
    ann = db["announcements"].find_one({"announcementId": announcement_id})
    if ann:
        return ann
    try:
        obj_id = ObjectId(announcement_id)
    except Exception:
        return None
    return db["announcements"].find_one({"_id": obj_id})


def _validate_attachments(attachments: list[dict]):
    for a in attachments or []:
        url = (a.get("url") or "").strip()
        if not url:
            raise HTTPException(status_code=400, detail="Attachment url is required")

        parsed = urlparse(url)
        if parsed.scheme == "http":
            hostname = parsed.hostname or ""
            if hostname not in ["localhost", "127.0.0.1"]:
                raise HTTPException(status_code=400, detail="Attachment url must be https (http only for localhost)")
        elif parsed.scheme != "https":
            raise HTTPException(status_code=400, detail="Attachment url must be http or https")


def _can_upload_attachments(role: str, user_doc: dict, ann: dict) -> bool:
    if role == "admin":
        return True

    if role == "teacher":
        if ann.get("targetType") != "class":
            return False
        assigned = _normalize_classes(user_doc.get("assigned_classes"))
        if _normalize_class(ann.get("targetClass")) not in assigned:
            return False
        created_by_role = normalize_role(ann.get("createdByRole"))
        if created_by_role == "admin":
            return False
        return True

    return False


@router.post("", response_model=AnnouncementResponse)
def create_announcement(
    payload: AnnouncementCreateRequest,
    auth=Depends(role_guard(["teacher", "admin", "administrator"])),
):
    role = normalize_role(auth.get("role"))

    uid = (auth.get("uid") or "").strip()
    login_user_id = (auth.get("userId") or "").strip()

    lookup_key = (login_user_id or uid) if role == "admin" else uid
    if not lookup_key:
        raise HTTPException(status_code=401, detail="No uid/userId found in token")

    user_doc = _get_user_doc(lookup_key)

    if role == "admin":
        user_id = (user_doc.get("adminId") or user_doc.get("userId") or user_doc.get("uid") or "").strip()
    else:
        user_id = (user_doc.get("teacherId") or user_doc.get("userId") or user_doc.get("uid") or "").strip()

    if not user_id:
        raise HTTPException(status_code=401, detail="Unable to resolve user identifier")

    assigned = _normalize_classes(user_doc.get("assigned_classes"))
    target_class_norm = _normalize_class(payload.targetClass)

    if payload.targetType == "school" and role != "admin":
        raise HTTPException(status_code=403, detail="Only admin can create school-wide announcements")

    if role == "teacher":
        if payload.targetType != "class":
            raise HTTPException(status_code=403, detail="Teacher can only create class announcements")
        if not target_class_norm:
            raise HTTPException(status_code=400, detail="targetClass required for class announcement")
        if target_class_norm not in assigned:
            raise HTTPException(status_code=403, detail="targetClass not in teacher assigned_classes")

    if payload.targetType == "class" and not target_class_norm:
        raise HTTPException(status_code=400, detail="targetClass is required when targetType=class")

    _validate_attachments([a.model_dump(by_alias=True) for a in payload.attachments])

    now = _now()
    doc = {
        "announcementId": str(uuid4()),
        "title": payload.title,
        "message": payload.message,
        "createdByUserId": user_id,
        "createdByRole": role,  # normalized
        "targetType": payload.targetType,
        "targetClass": target_class_norm if payload.targetType == "class" else None,
        "visibleTo": payload.visibleTo,
        "isPublished": False,
        "publishedAt": None,
        "priority": payload.priority,
        "attachments": [a.model_dump(by_alias=True) for a in payload.attachments],
        "createdAt": now,
        "updatedAt": now,
    }

    try:
        res = db["announcements"].insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="announcementId already exists") from None

    created = db["announcements"].find_one({"_id": res.inserted_id})
    return to_json(created)


@router.post("/{announcementId}/attachments")
async def upload_announcement_attachments(
    announcementId: str,
    files: List[UploadFile] = File([]),
    auth=Depends(role_guard(["teacher", "admin", "administrator"])),
):
    role = normalize_role(auth.get("role"))
    uid = (auth.get("uid") or "").strip()
    login_user_id = (auth.get("userId") or "").strip()

    ann = _find_announcement(announcementId)
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    lookup_key = (login_user_id or uid) if role == "admin" else uid
    if not lookup_key:
        raise HTTPException(status_code=401, detail="No uid/userId found in token")
    user_doc = _get_user_doc(lookup_key)

    if not _can_upload_attachments(role, user_doc, ann):
        raise HTTPException(status_code=403, detail="Not authorized to upload attachments")

    if not files:
        raise HTTPException(status_code=400, detail="No files received")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    uploaded = []
    for f in files:
        if f.content_type not in ALLOWED_MIME:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {f.content_type}")

        original = safe_filename(f.filename)
        unique_name = f"{uuid4()}_{original}"
        save_path = UPLOAD_DIR / unique_name

        size = 0
        try:
            with open(save_path, "wb") as out:
                while True:
                    chunk = await f.read(1024 * 1024)
                    if not chunk:
                        break
                    size += len(chunk)
                    if size > MAX_FILE_SIZE:
                        raise HTTPException(status_code=413, detail=f"File too large: {original}")
                    out.write(chunk)
        except HTTPException:
            if save_path.exists():
                try:
                    save_path.unlink()
                except Exception:
                    pass
            raise

        # ✅ store in schema-compatible shape
        uploaded.append({
            "name": original,
            "url": f"/uploads/announcements/{unique_name}",
            "mimeType": f.content_type,
            "sizeBytes": size,
        })

    db["announcements"].update_one(
        {"_id": ann["_id"]},
        {"$push": {"attachments": {"$each": uploaded}}},
    )

    return {"ok": True, "attachments": uploaded}


@router.post("/{announcementId}/publish", response_model=PublishResponse)
def publish_announcement(
    announcementId: str,
    auth=Depends(role_guard(["teacher", "admin", "administrator"])),
):
    role = normalize_role(auth.get("role"))
    uid = (auth.get("uid") or "").strip()
    login_user_id = (auth.get("userId") or "").strip()

    lookup_key = (login_user_id or uid) if role == "admin" else uid
    user_doc = _get_user_doc(lookup_key)
    assigned = _normalize_classes(user_doc.get("assigned_classes"))

    ann = db["announcements"].find_one({"announcementId": announcementId})
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    if ann.get("targetType") == "school" and role != "admin":
        raise HTTPException(status_code=403, detail="Only admin can publish school-wide announcements")

    if role == "teacher":
        if ann.get("targetType") != "class":
            raise HTTPException(status_code=403, detail="Teacher can publish class announcements only")
        if _normalize_class(ann.get("targetClass")) not in assigned:
            raise HTTPException(status_code=403, detail="Teacher cannot publish for this class")

    if ann.get("isPublished") is True:
        return {"ok": True, "status": "already_published", "publishedAt": ann.get("publishedAt")}

    now = _now()
    db["announcements"].update_one(
        {"announcementId": announcementId},
        {"$set": {"isPublished": True, "publishedAt": now, "updatedAt": now}},
    )
    updated = db["announcements"].find_one({"announcementId": announcementId})
    return {"ok": True, "data": to_json(updated)}


@router.get("", response_model=list[AnnouncementResponse])
def list_announcements(
    limit: int = Query(20, ge=1, le=100),
    skip: int = Query(0, ge=0),
    targetClass: str | None = Query(None),
    auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
):
    role = normalize_role(auth.get("role"))
    uid = (auth.get("uid") or "").strip()
    login_user_id = (auth.get("userId") or "").strip()
    lookup_key = (login_user_id or uid) if role == "admin" else uid
    user_doc = _get_user_doc(lookup_key)

    q = {}

    if role in ["student", "parent"]:
        q["isPublished"] = True
        q["visibleTo"] = {"$in": [role]}
        # class scoping is done in your existing helper logic; keep your current if needed

    elif role == "teacher":
        assigned = _normalize_classes(user_doc.get("assigned_classes"))
        q["$or"] = [
            {"targetType": "school", "isPublished": True},  # ✅ no visibleTo filter
            {"targetType": "class", "targetClass": {"$in": assigned}},
        ]

    if targetClass and role in ["teacher", "admin"]:
        target_norm = _normalize_class(targetClass)
        if role == "teacher":
            assigned = _normalize_classes(user_doc.get("assigned_classes"))
            if target_norm not in assigned:
                raise HTTPException(status_code=403, detail="targetClass not in teacher assigned_classes")
        q["targetClass"] = target_norm

    cur = (
        db["announcements"]
        .find(q)
        .sort([("publishedAt", -1), ("createdAt", -1), ("_id", -1)])
        .skip(skip)
        .limit(limit)
    )

    return [to_json(d) for d in cur]


@router.get("/{announcementId}", response_model=AnnouncementResponse)
def get_announcement(
    announcementId: str,
    auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
):
    role = normalize_role(auth.get("role"))
    uid = (auth.get("uid") or "").strip()
    login_user_id = (auth.get("userId") or "").strip()
    lookup_key = (login_user_id or uid) if role == "admin" else uid
    user_doc = _get_user_doc(lookup_key)

    ann = _find_announcement(announcementId)
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    if role in ["student", "parent"]:
        if not ann.get("isPublished"):
            raise HTTPException(status_code=403, detail="Not allowed")
        visible_to = ann.get("visibleTo") or []
        if role not in (visible_to if isinstance(visible_to, list) else [visible_to]):
            raise HTTPException(status_code=403, detail="Not allowed")

    if role == "teacher":
        assigned = _normalize_classes(user_doc.get("assigned_classes"))
        if ann.get("targetType") == "school" and not ann.get("isPublished"):
            raise HTTPException(status_code=403, detail="Not allowed")
        if ann.get("targetType") == "class":
            if _normalize_class(ann.get("targetClass")) not in assigned:
                raise HTTPException(status_code=403, detail="Not allowed")

    return to_json(ann)


@router.delete("/{announcementId}")
def delete_announcement(
    announcementId: str,
    auth=Depends(role_guard(["teacher", "admin", "administrator"])),
):
    role = normalize_role(auth.get("role"))
    uid = (auth.get("uid") or "").strip()
    login_user_id = (auth.get("userId") or "").strip()
    lookup_key = (login_user_id or uid) if role == "admin" else uid
    user_doc = _get_user_doc(lookup_key)

    assigned = _normalize_classes(user_doc.get("assigned_classes"))

    ann = db["announcements"].find_one({"announcementId": announcementId})
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    if role == "teacher":
        created_by_role = normalize_role(ann.get("createdByRole"))
        if created_by_role == "admin":
            raise HTTPException(status_code=403, detail="Cannot delete admin announcements")
        if ann.get("targetType") != "class":
            raise HTTPException(status_code=403, detail="Teacher cannot delete school announcements")
        if _normalize_class(ann.get("targetClass")) not in assigned:
            raise HTTPException(status_code=403, detail="Teacher cannot delete for this class")

    db["announcements"].delete_one({"announcementId": announcementId})
    db["announcement_reads"].delete_many({"announcementId": announcementId})
    return {"ok": True, "status": "deleted"}
