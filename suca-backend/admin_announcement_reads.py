"""
Admin Announcement Read Receipts

Tracks which users have read admin announcements.
Similar to teacher announcement reads but for admin announcements visible to all.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime, timezone, timedelta
from bson import ObjectId
import logging

from teacher_backend.db.mongodb import db
from teacher_backend.auth.guards import role_guard
from teacher_backend.schemas.announcement_reads import MarkReadRequest
from admin_guard import admin_jwt_guard
from pymongo.errors import DuplicateKeyError

router = APIRouter(prefix="/admin/announcement-reads", tags=["admin-announcement-reads"])

logger = logging.getLogger(__name__)


def _ensure_indexes():
    """Ensure compound unique index on admin_announcement_reads"""
    try:
        existing_indexes = list(db["admin_announcement_reads"].list_indexes())
        index_names = [idx["name"] for idx in existing_indexes]
        
        if "announcementId_1_userId_1" not in index_names:
            db["admin_announcement_reads"].create_index(
                [("announcementId", 1), ("userId", 1)],
                unique=True,
                name="announcementId_1_userId_1"
            )
            logger.info("Created compound unique index on admin_announcement_reads")
    except Exception as e:
        logger.error("Failed to ensure indexes: %s", e)


# Ensure indexes on startup
_ensure_indexes()


def _now():
    return datetime.now(timezone.utc)


def _get_user_doc(uid: str) -> dict:
    u = db["users"].find_one({"uid": uid}, {"_id": 0})
    if not u:
        raise HTTPException(status_code=401, detail="User not found")
    return u


def _get_user_identifier(user_doc: dict) -> str:
    """Get stable user identifier"""
    return (
        (user_doc.get("userId") or "").strip()
        or (user_doc.get("studentId") or "").strip()
        or (user_doc.get("parentId") or "").strip()
        or (user_doc.get("uid") or "").strip()
    )


def to_json(doc: dict) -> dict:
    """Convert to JSON with IST timezone conversion"""
    doc = dict(doc)
    doc["_id"] = str(doc["_id"])
    
    # Convert UTC datetime fields to IST (UTC+5:30)
    ist_offset = timedelta(hours=5, minutes=30)
    for field in ['createdAt', 'updatedAt', 'readAt']:
        if field in doc and doc[field]:
            dt = doc[field]
            if isinstance(dt, datetime):
                # Ensure it's timezone-aware (assume UTC if naive)
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                # Convert to IST
                ist_dt = dt + ist_offset
                # Store as ISO string for JSON serialization
                doc[field] = ist_dt.replace(tzinfo=None).isoformat()
    
    return doc


@router.post("/{announcementId}/read")
def mark_admin_announcement_read(
    announcementId: str,
    payload: MarkReadRequest = None,
    auth=Depends(role_guard(["student", "parent", "teacher"])),
):
    """
    Student/Parent/Teacher mark admin announcement as read.
    Idempotent + race-safe using upsert.
    """
    uid = auth["uid"]
    role = auth["role"]

    user_doc = _get_user_doc(uid)
    user_id = _get_user_identifier(user_doc)
    if not user_id:
        raise HTTPException(status_code=401, detail="userId missing for user")

    now = _now()

    # Verify announcement exists and is published
    ann = db["announcements"].find_one(
        {"announcementId": announcementId},
        {"_id": 1, "isPublished": 1, "visibleTo": 1, "createdByUserId": 1},
    )
    
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    if not ann.get("isPublished"):
        raise HTTPException(status_code=403, detail="Announcement is not published")

    # Check if this is an admin announcement
    if ann.get("createdByUserId") != "A001":
        raise HTTPException(status_code=403, detail="Only admin announcements can be marked as read here")

    visible_to = ann.get("visibleTo") or []
    if not isinstance(visible_to, list):
        visible_to = [visible_to] if visible_to else []

    if role not in visible_to:
        raise HTTPException(status_code=403, detail=f"Announcement not visible to role '{role}'")

    # Use announcementId or fallback to _id
    canonical_id = str(ann.get("announcementId") or ann.get("_id"))
    
    device_info = payload.deviceInfo.model_dump() if payload and payload.deviceInfo else None
    
    update = {
        "$set": {
            "announcementId": canonical_id,
            "userId": user_id,
            "readAt": now,
            "role": role,
            "deviceInfo": device_info,
        },
        "$setOnInsert": {"createdAt": now},
    }

    try:
        db["admin_announcement_reads"].update_one(
            {"announcementId": canonical_id, "userId": user_id},
            update,
            upsert=True,
        )
    except DuplicateKeyError:
        # Retry as normal update in case of race condition
        db["admin_announcement_reads"].update_one(
            {"announcementId": canonical_id, "userId": user_id},
            {"$set": update["$set"]},
            upsert=False,
        )

    return {"ok": True}


@router.get("")
def list_admin_announcement_reads(
    announcementId: str = Query(None),
    limit: int = Query(50, ge=1, le=200),
    skip: int = Query(0, ge=0),
    auth=Depends(admin_jwt_guard),
):
    """
    Admin only: List read receipts for an admin announcement.
    """
    if not announcementId:
        raise HTTPException(status_code=400, detail="announcementId is required")

    # Verify announcement exists and belongs to admin
    ann = db["announcements"].find_one(
        {"announcementId": announcementId},
        {"createdByUserId": 1},
    )
    
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    if ann.get("createdByUserId") != "A001":
        raise HTTPException(status_code=403, detail="Can only view reads for admin announcements")

    # List all reads for this announcement
    reads = list(
        db["admin_announcement_reads"]
        .find({"announcementId": announcementId})
        .sort([("readAt", -1)])
        .skip(skip)
        .limit(limit)
    )

    return [to_json(r) for r in reads]


@router.get("/{announcementId}/read-count")
def get_admin_announcement_read_count(
    announcementId: str,
    auth=Depends(admin_jwt_guard),
):
    """
    Admin only: Get count of users who have read this announcement.
    """
    # Verify announcement exists and belongs to admin
    ann = db["announcements"].find_one(
        {"announcementId": announcementId},
        {"createdByUserId": 1},
    )
    
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")

    if ann.get("createdByUserId") != "A001":
        raise HTTPException(status_code=403, detail="Can only view reads for admin announcements")

    count = db["admin_announcement_reads"].count_documents({"announcementId": announcementId})
    
    return {"announcementId": announcementId, "readCount": count}


@router.get("/for-user/admin-announcements")
def list_admin_announcements_for_user(
    limit: int = Query(50, ge=1, le=100),
    skip: int = Query(0, ge=0),
    auth=Depends(role_guard(["student", "parent", "teacher"])),
):
    """
    Get all published admin announcements visible to the requesting user,
    with isRead status for each announcement.
    """
    uid = auth["uid"]
    role = auth["role"]
    
    try:
        user_doc = _get_user_doc(uid)
        user_id = _get_user_identifier(user_doc)
    except:
        user_id = uid

    # Get all published admin announcements visible to this role
    query = {
        "createdByUserId": "A001",
        "isPublished": True,
        "visibleTo": role
    }
    
    announcements = list(
        db["announcements"]
        .find(query)
        .sort([("publishedAt", -1), ("createdAt", -1)])
        .skip(skip)
        .limit(limit)
    )
    
    # Get read status for each announcement
    read_records = {}
    if announcements:
        ann_ids = [ann.get("announcementId") or str(ann.get("_id")) for ann in announcements]
        reads = list(
            db["admin_announcement_reads"].find({
                "announcementId": {"$in": ann_ids},
                "userId": user_id
            })
        )
        for read_record in reads:
            read_records[read_record.get("announcementId")] = True
    
    # Add isRead flag to each announcement
    result = []
    for ann in announcements:
        ann_json = to_json(ann)
        ann_id = ann_json.get("announcementId") or ann_json.get("_id")
        ann_json["isRead"] = read_records.get(ann_id, False)
        result.append(ann_json)
    
    return result
