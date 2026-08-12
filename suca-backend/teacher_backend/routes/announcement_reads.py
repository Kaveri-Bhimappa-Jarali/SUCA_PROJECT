
# # from datetime import datetime, timezone
# # from bson import ObjectId
# # from fastapi import APIRouter, Depends, HTTPException, Query
# # from pymongo.errors import DuplicateKeyError

# # from teacher_backend.db.mongodb import db
# # from teacher_backend.auth.guards import role_guard
# # from teacher_backend.schemas.announcement_reads import MarkReadRequest

# # router = APIRouter(prefix="/announcement-reads", tags=["announcement-reads"])


# # def _now() -> datetime:
# #     # Always store timezone-aware UTC timestamps
# #     return datetime.now(timezone.utc)


# # def _get_user_doc(uid: str) -> dict:
# #     """
# #     Your auth gives uid. We lookup the user document and read userId from it.
# #     This is IMPORTANT so we always use the same identifier in announcement_reads.userId,
# #     otherwise you will create duplicates.
# #     """
# #     u = db["users"].find_one({"uid": uid}, {"_id": 0})
# #     if not u:
# #         raise HTTPException(status_code=401, detail="User not found")
# #     return u


# # def to_json(doc: dict) -> dict:
# #     doc["_id"] = str(doc["_id"])
# #     # Make datetimes JSON-safe (optional but nice)
# #     for k in ("readAt", "createdAt", "updatedAt"):
# #         if k in doc and isinstance(doc[k], datetime):
# #             doc[k] = doc[k].isoformat()
# #     return doc


# # @router.post("/{announcementId}/read")
# # def mark_read(
# #     announcementId: str,
# #     payload: MarkReadRequest,
# #     auth=Depends(role_guard(["student", "parent"])),
# # ):
# #     """
# #     Student/Parent mark read.

# #     ✅ Idempotent + race-safe:
# #     - Uses update_one(..., upsert=True)
# #     - Requires unique compound index on (announcementId, userId)
# #     - If two requests race and Mongo throws DuplicateKeyError, we retry once as normal update.
# #     """
# #     uid = auth["uid"]
# #     role = auth["role"]

# #     user_doc = _get_user_doc(uid)
# #     user_id = user_doc.get("userId")
# #     if not user_id:
# #         raise HTTPException(status_code=401, detail="userId missing for user")

# #     now = _now()
# #     device_info = payload.deviceInfo.model_dump() if payload.deviceInfo else None

# #     filt = {"announcementId": announcementId, "userId": user_id}

# #     update = {
# #         "$set": {
# #             "readAt": now,
# #             "deviceInfo": device_info,
# #             "role": role,  # keep for debugging/audit
# #             "updatedAt": now,
# #         },
# #         "$setOnInsert": {
# #             "readId": f"READ-{ObjectId()}",
# #             "announcementId": announcementId,
# #             "userId": user_id,
# #             "createdAt": now,
# #         },
# #     }

# #     try:
# #         db["announcement_reads"].update_one(filt, update, upsert=True)
# #     except DuplicateKeyError:
# #         # If two requests raced, unique index may throw once. Retry as a normal update.
# #         db["announcement_reads"].update_one(filt, {"$set": update["$set"]}, upsert=False)

# #     return {"ok": True}


# # @router.get("")
# # def list_reads(
# #     announcementId: str | None = Query(None),
# #     limit: int = Query(50, ge=1, le=200),
# #     skip: int = Query(0, ge=0),
# #     auth=Depends(role_guard(["student", "parent", "teacher", "admin"])),
# # ):
# #     """
# #     ✅ Non-leaking listing policy:
# #     - student/parent: returns ONLY their own records (announcementId filter optional)
# #     - teacher/admin: MUST provide announcementId, returns reads for that announcement
# #     """
# #     uid = auth["uid"]
# #     role = auth["role"]
# #     user_doc = _get_user_doc(uid)

# #     q: dict = {}

# #     if role in ["student", "parent"]:
# #         user_id = user_doc.get("userId")
# #         if not user_id:
# #             raise HTTPException(status_code=401, detail="userId missing for user")
# #         q["userId"] = user_id
# #         # optional filter for student/parent (still safe)
# #         if announcementId:
# #             q["announcementId"] = announcementId
# #     else:
# #         # teacher/admin must specify announcementId
# #         if not announcementId:
# #             raise HTTPException(status_code=400, detail="announcementId is required for teacher/admin")
# #         q["announcementId"] = announcementId

# #     cur = (
# #         db["announcement_reads"]
# #         .find(q)
# #         .sort([("readAt", -1)])
# #         .skip(skip)
# #         .limit(limit)
# #     )
# #     return [to_json(d) for d in cur]

# from fastapi import APIRouter, Depends, HTTPException, Query
# import logging
# from datetime import datetime, timezone, timedelta
# from uuid import uuid4

# from bson import ObjectId
# from teacher_backend.db.mongodb import db
# from teacher_backend.auth.guards import role_guard
# from teacher_backend.schemas.announcement_reads import (
#     MarkReadRequest,
#     MarkReadResponse,
#     AnnouncementReadResponse,
# )
# from pymongo.errors import DuplicateKeyError

# router = APIRouter(prefix="/announcement-reads", tags=["announcement-reads"])

# logger = logging.getLogger(__name__)


# def _ensure_indexes():
#     """
#     Ensure the correct compound unique index exists on announcement_reads.
#     Index should be on (announcementId, userId) to allow multiple users to read same announcement.
#     """
#     try:
#         # Get existing indexes
#         existing_indexes = list(db["announcement_reads"].list_indexes())
#         index_names = [idx["name"] for idx in existing_indexes]
        
#         logger.info("Existing indexes on announcement_reads: %s", index_names)
        
#         # Check if we have the wrong single-field index
#         for idx in existing_indexes:
#             if idx["name"] != "_id_" and "announcementId" in idx.get("key", {}) and "userId" not in idx.get("key", {}):
#                 logger.warning(
#                     "Found incorrect single-field unique index on announcementId: %s. This should be dropped manually and replaced with compound index.",
#                     idx["name"]
#                 )
        
#         # Create the correct compound unique index if it doesn't exist
#         if "announcementId_1_userId_1" not in index_names:
#             logger.info("Creating compound unique index on (announcementId, userId)")
#             db["announcement_reads"].create_index(
#                 [("announcementId", 1), ("userId", 1)],
#                 unique=True,
#                 name="announcementId_1_userId_1"
#             )
#             logger.info("Compound unique index created successfully")
#         else:
#             logger.info("Compound unique index already exists")
#     except Exception as e:
#         logger.error("Failed to ensure indexes: %s", e)


# # Ensure indexes on startup
# _ensure_indexes()


# def _now():
#     return datetime.now(timezone.utc)


# def _get_user_doc(uid: str) -> dict:
#     u = db["users"].find_one({"uid": uid}, {"_id": 0})
#     if not u:
#         raise HTTPException(status_code=401, detail="User not found")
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
#         or (user_doc.get("teacherId") or "").strip()
#         or (user_doc.get("adminId") or "").strip()
#         or (user_doc.get("studentId") or "").strip()
#         or (user_doc.get("parentId") or "").strip()
#         or (user_doc.get("uid") or "").strip()
#     )


# def _get_user_class(user_doc: dict, uid: str) -> str:
#     cls = _normalize_class(user_doc.get("class") or user_doc.get("section"))
#     if not cls:
#         user_id = _get_user_identifier(user_doc)
#         sp = db["student_profiles"].find_one(
#             {
#                 "$or": [
#                     {"auth_uid": uid},
#                     {"uid": uid},
#                     {"userId": user_id},
#                     {"studentId": user_id},
#                 ]
#             },
#             {"class": 1, "section": 1, "_id": 0},
#         ) or {}
#         cls = _normalize_class(sp.get("class") or sp.get("section"))
#     return cls


# def _find_announcement(announcement_id: str) -> dict | None:
#     ann = db["announcements"].find_one(
#         {"announcementId": announcement_id},
#         {"_id": 1, "targetType": 1, "targetClass": 1, "isPublished": 1, "visibleTo": 1, "announcementId": 1},
#     )
#     if ann:
#         return ann

#     try:
#         obj_id = ObjectId(announcement_id)
#     except Exception:
#         return None

#     return db["announcements"].find_one(
#         {"_id": obj_id},
#         {"_id": 1, "targetType": 1, "targetClass": 1, "isPublished": 1, "visibleTo": 1, "announcementId": 1},
#     )


# @router.post("/{announcementId}/read", response_model=MarkReadResponse)
# def mark_read(
#     announcementId: str,
#     payload: MarkReadRequest,
#     auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
# ):
#     """
#     Mark announcement as read.
#     Idempotent + race-safe using upsert (unique index announcementId+userId).
#     """
#     uid = auth["uid"]
#     role = auth["role"]

#     # For admin/administrator roles, user_doc may not exist in MongoDB
#     try:
#         user_doc = _get_user_doc(uid)
#     except HTTPException as e:
#         if role in ["admin", "administrator"]:
#             # Admin users may not have a MongoDB document, that's OK
#             user_doc = {}
#         else:
#             raise

#     user_id = _get_user_identifier(user_doc)
#     if not user_id:
#         # If no userId in document and admin, use the uid as fallback
#         if role in ["admin", "administrator"]:
#             user_id = uid
#         else:
#             raise HTTPException(status_code=401, detail="userId missing for user")

#     now = _now()

#     ann = _find_announcement(announcementId)
#     if not ann:
#         raise HTTPException(status_code=404, detail="Announcement not found")

#     if not ann.get("isPublished"):
#         raise HTTPException(status_code=403, detail="Announcement is not published")

#     visible_to = ann.get("visibleTo") or []
#     if not isinstance(visible_to, list):
#         visible_to = [visible_to] if visible_to else []

#     if role not in visible_to:
#         raise HTTPException(status_code=403, detail=f"Announcement not visible to role '{role}'")

#     if ann.get("targetType") == "class":
#         target_class_norm = _normalize_class(ann.get("targetClass"))
#         if role == "teacher":
#             assigned = _normalize_classes(user_doc.get("assigned_classes") or user_doc.get("assignedClasses"))
#             if target_class_norm not in assigned:
#                 raise HTTPException(status_code=403, detail="Announcement is not for any of teacher assigned_classes")
#         else:
#             user_class = _get_user_class(user_doc, uid)

#             if not user_class:
#                 raise HTTPException(status_code=403, detail="Student has no class assigned")

#             if target_class_norm != user_class:
#                 raise HTTPException(
#                     status_code=403,
#                     detail=f"Announcement is for class '{target_class_norm}', student is in '{user_class}'",
#                 )

#     # Use the same canonical ID logic as the list endpoint: prefer announcementId, fallback to _id
#     canonical_id = str(ann.get("announcementId") or ann.get("_id"))
    
#     update = {
#         "$set": {
#             "announcementId": canonical_id,
#             "userId": user_id,
#             "readAt": now,
#         },
#         "$setOnInsert": {"createdAt": now},
#     }

#     try:
#         res = db["announcement_reads"].update_one(
#             {"announcementId": canonical_id, "userId": user_id},
#             update,
#             upsert=True,
#         )
#     except DuplicateKeyError:
#         # In case of a rare race condition, retry as a normal update
#         res = db["announcement_reads"].update_one(
#             {"announcementId": canonical_id, "userId": user_id},
#             {"$set": update["$set"]},
#             upsert=False,
#         )
#     except Exception as exc:
#         logger.exception(
#             "mark_read failed: uid=%s announcementId=%s canonicalId=%s error=%s",
#             uid,
#             announcementId,
#             canonical_id,
#             str(exc)
#         )
#         raise

#     already = res.upserted_id is None
#     return {"ok": True, "alreadyRead": already}


# @router.get("", response_model=list[AnnouncementReadResponse])
# def list_reads(
#     announcementId: str | None = Query(None),
#     limit: int = Query(50, ge=1, le=200),
#     skip: int = Query(0, ge=0),
#     auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
# ):
#     """
#     Non-leaking listing:
#     - student/parent: return ONLY their records
#     - teacher/admin: must provide announcementId (only reads for that announcement)
#     """
#     uid = auth["uid"]
#     role = auth["role"]
    
#     # For admin/administrator roles, user_doc may not exist in MongoDB
#     try:
#         user_doc = _get_user_doc(uid)
#     except HTTPException as e:
#         if role in ["admin", "administrator"]:
#             # Admin users may not have a MongoDB document, that's OK
#             user_doc = {}
#         else:
#             raise

#     q = {}

#     if role in ["student", "parent"]:
#         user_id = _get_user_identifier(user_doc)
#         if not user_id:
#             raise HTTPException(status_code=401, detail="userId missing for user")
#         q["userId"] = user_id

#     else:
#         if not announcementId:
#             raise HTTPException(status_code=400, detail="announcementId is required for teacher/admin")

#         ann = _find_announcement(announcementId)
#         if not ann:
#             raise HTTPException(status_code=404, detail="Announcement not found")

#         canonical_id = str(ann.get("announcementId") or announcementId)
#         q["announcementId"] = canonical_id

#         if role == "teacher":
#             assigned = _normalize_classes(user_doc.get("assigned_classes"))
#             if ann.get("targetType") == "school":
#                 raise HTTPException(status_code=403, detail="Teacher cannot view reads for school announcements")
#             if _normalize_class(ann.get("targetClass")) not in assigned:
#                 raise HTTPException(status_code=403, detail="Teacher cannot view reads for this class")

#     cur = (
#         db["announcement_reads"]
#         .find(q)
#         .sort([("readAt", -1), ("_id", -1)])
#         .skip(skip)
#         .limit(limit)
#     )

#     # Enrich with user role information
#     result = []
#     for doc in cur:
#         user_id = doc.get("userId")
        
#         # Look up user to get their role
#         user_doc = db["users"].find_one(
#             {"$or": [
#                 {"userId": user_id},
#                 {"teacherId": user_id},
#                 {"adminId": user_id},
#                 {"studentId": user_id},
#                 {"parentId": user_id},
#                 {"uid": user_id}
#             ]},
#             {"role": 1, "_id": 0}
#         )
        
#         # Default to 'student' if role not found
#         user_role = user_doc.get("role") if user_doc else "student"
        
#         # Add role to document
#         enriched = {**doc, "role": user_role}
#         result.append(to_json(enriched))
    
#     return result
from fastapi import APIRouter, Depends, HTTPException, Query
import logging
from datetime import datetime, timezone
from bson import ObjectId
from pymongo.errors import DuplicateKeyError

from teacher_backend.db.mongodb import db
from teacher_backend.auth.guards import role_guard
from teacher_backend.schemas.announcement_reads import (
    MarkReadRequest,
    MarkReadResponse,
    AnnouncementReadResponse,
)

router = APIRouter(prefix="/announcement-reads", tags=["announcement-reads"])
logger = logging.getLogger(__name__)


def _ensure_indexes():
    try:
        existing_indexes = list(db["announcement_reads"].list_indexes())
        index_names = [idx["name"] for idx in existing_indexes]
        if "announcementId_1_userId_1" not in index_names:
            db["announcement_reads"].create_index(
                [("announcementId", 1), ("userId", 1)],
                unique=True,
                name="announcementId_1_userId_1"
            )
    except Exception as e:
        logger.error("Failed to ensure indexes: %s", e)


_ensure_indexes()


def _now():
    return datetime.now(timezone.utc)


def normalize_role(role: str | None) -> str:
    r = (role or "").strip().lower()
    return "admin" if r in ("admin", "administrator") else r


def _get_user_doc(uid: str) -> dict:
    u = db["users"].find_one({"uid": uid}, {"_id": 0})
    if not u:
        raise HTTPException(status_code=401, detail="User not found")
    return u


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


def _get_user_identifier(user_doc: dict) -> str:
    return (
        (user_doc.get("userId") or "").strip()
        or (user_doc.get("teacherId") or "").strip()
        or (user_doc.get("adminId") or "").strip()
        or (user_doc.get("studentId") or "").strip()
        or (user_doc.get("parentId") or "").strip()
        or (user_doc.get("uid") or "").strip()
    )


def _get_user_class(user_doc: dict, uid: str) -> str:
    cls = _normalize_class(user_doc.get("class") or user_doc.get("section"))
    if not cls:
        user_id = _get_user_identifier(user_doc)
        sp = db["student_profiles"].find_one(
            {"$or": [{"auth_uid": uid}, {"uid": uid}, {"userId": user_id}, {"studentId": user_id}]},
            {"class": 1, "section": 1, "_id": 0},
        ) or {}
        cls = _normalize_class(sp.get("class") or sp.get("section"))
    return cls


def _find_announcement(announcement_id: str) -> dict | None:
    ann = db["announcements"].find_one(
        {"announcementId": announcement_id},
        {"_id": 1, "targetType": 1, "targetClass": 1, "isPublished": 1, "visibleTo": 1, "announcementId": 1},
    )
    if ann:
        return ann
    try:
        obj_id = ObjectId(announcement_id)
    except Exception:
        return None
    return db["announcements"].find_one(
        {"_id": obj_id},
        {"_id": 1, "targetType": 1, "targetClass": 1, "isPublished": 1, "visibleTo": 1, "announcementId": 1},
    )


@router.post("/{announcementId}/read", response_model=MarkReadResponse)
def mark_read(
    announcementId: str,
    payload: MarkReadRequest,
    auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
):
    uid = auth["uid"]
    role = normalize_role(auth["role"])

    user_doc = {}
    if role not in ["admin"]:
        user_doc = _get_user_doc(uid)

    user_id = _get_user_identifier(user_doc) or uid
    now = _now()

    ann = _find_announcement(announcementId)
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    if not ann.get("isPublished"):
        raise HTTPException(status_code=403, detail="Announcement is not published")

    # ✅ visibleTo applies ONLY to student/parent
    if role in ["student", "parent"]:
        visible_to = ann.get("visibleTo") or []
        if not isinstance(visible_to, list):
            visible_to = [visible_to] if visible_to else []
        if role not in visible_to:
            raise HTTPException(status_code=403, detail="Announcement not visible to your role")

    # class scoping
    if ann.get("targetType") == "class":
        target_class_norm = _normalize_class(ann.get("targetClass"))
        if role == "teacher":
            assigned = _normalize_classes(user_doc.get("assigned_classes") or user_doc.get("assignedClasses"))
            if target_class_norm not in assigned:
                raise HTTPException(status_code=403, detail="Not for any of teacher assigned classes")
        elif role in ["student", "parent"]:
            user_class = _get_user_class(user_doc, uid)
            if not user_class or target_class_norm != user_class:
                raise HTTPException(status_code=403, detail="Not for your class")

    canonical_id = str(ann.get("announcementId") or ann.get("_id"))

    update = {
        "$set": {"announcementId": canonical_id, "userId": user_id, "readAt": now},
        "$setOnInsert": {"createdAt": now},
    }

    try:
        res = db["announcement_reads"].update_one(
            {"announcementId": canonical_id, "userId": user_id},
            update,
            upsert=True,
        )
    except DuplicateKeyError:
        res = db["announcement_reads"].update_one(
            {"announcementId": canonical_id, "userId": user_id},
            {"$set": update["$set"]},
            upsert=False,
        )

    already = res.upserted_id is None
    return {"ok": True, "alreadyRead": already}


@router.get("", response_model=list[AnnouncementReadResponse])
def list_reads(
    announcementId: str | None = Query(None),
    limit: int = Query(50, ge=1, le=200),
    skip: int = Query(0, ge=0),
    auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
):
    uid = auth["uid"]
    role = normalize_role(auth["role"])

    user_doc = {}
    if role not in ["admin"]:
        user_doc = _get_user_doc(uid)

    q = {}

    if role in ["student", "parent"]:
        user_id = _get_user_identifier(user_doc)
        if not user_id:
            raise HTTPException(status_code=401, detail="userId missing for user")
        q["userId"] = user_id
    else:
        if not announcementId:
            raise HTTPException(status_code=400, detail="announcementId is required for teacher/admin")
        ann = _find_announcement(announcementId)
        if not ann:
            raise HTTPException(status_code=404, detail="Announcement not found")
        q["announcementId"] = str(ann.get("announcementId") or announcementId)

    cur = (
        db["announcement_reads"]
        .find(q)
        .sort([("readAt", -1), ("_id", -1)])
        .skip(skip)
        .limit(limit)
    )

    docs = list(cur)
    if not docs:
        return []

    # ✅ batch role enrichment (no N+1)
    user_ids = list({d.get("userId") for d in docs if d.get("userId")})
    users = db["users"].find(
        {"$or": [{"userId": {"$in": user_ids}}, {"uid": {"$in": user_ids}}]},
        {"userId": 1, "uid": 1, "role": 1, "_id": 0},
    )
    role_map = {}
    for u in users:
        if u.get("userId"):
            role_map[u["userId"]] = u.get("role")
        if u.get("uid"):
            role_map[u["uid"]] = u.get("role")

    result = []
    for d in docs:
        r = role_map.get(d.get("userId")) or "student"
        enriched = {**d, "role": r}
        result.append(to_json(enriched))

    return result
