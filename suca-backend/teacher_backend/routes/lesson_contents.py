from datetime import datetime
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query
from pymongo.errors import DuplicateKeyError

from teacher_backend.auth.guards import role_guard
from teacher_backend.db.mongodb import db
from teacher_backend.schemas.lesson_contents import (
    LessonContentCreateRequest,
    LessonContentUpdateRequest,
    LessonContentResponse,
    LessonStatus,
)
from pydantic import BaseModel


router = APIRouter(prefix="/lesson-contents", tags=["lesson-contents"])


def _now() -> datetime:
    return datetime.utcnow()


def _normalize_class(value: str | None) -> str:
    return (value or "").strip().lower()


def _normalize_classes(values) -> list[str]:
    return [_normalize_class(v) for v in (values or []) if _normalize_class(v)]


def _get_user_doc_for_auth(auth: dict) -> dict | None:
    uid = (auth.get("uid") or "").strip()
    user_id = (auth.get("userId") or "").strip()
    if uid:
        doc = db["users"].find_one({"uid": uid}, {"_id": 0})
        if doc:
            return doc
    if user_id:
        doc = db["users"].find_one({"userId": user_id}, {"_id": 0})
        if doc:
            return doc
    return None


def _get_auth_user_id(auth: dict, user_doc: dict | None) -> str:
    user_id = (auth.get("userId") or "").strip()
    if not user_id and user_doc:
        user_id = (
            (user_doc.get("userId") or "").strip()
            or (user_doc.get("teacherId") or "").strip()
            or (user_doc.get("studentId") or "").strip()
            or (user_doc.get("parentId") or "").strip()
        )
    if not user_id:
        raise HTTPException(status_code=401, detail="userId missing for user")
    return user_id


def _get_teacher_classes(auth: dict, user_doc: dict | None) -> list[str]:
    uid = (auth.get("uid") or "").strip()
    user_id = (auth.get("userId") or "").strip()
    if not user_id and user_doc:
        user_id = (
            (user_doc.get("userId") or "").strip()
            or (user_doc.get("teacherId") or "").strip()
        )

    q = {"$or": []}
    if user_id:
        q["$or"].append({"userId": user_id})
        q["$or"].append({"teacherId": user_id})
    if uid:
        q["$or"].append({"uid": uid})
        q["$or"].append({"auth_uid": uid})

    prof = None
    if q["$or"]:
        prof = db["teacher_profiles"].find_one(q, {"assigned_classes": 1, "assignedClasses": 1, "_id": 0})

    assigned = (prof or {}).get("assigned_classes") or (prof or {}).get("assignedClasses") or []
    if not assigned and user_doc:
        assigned = user_doc.get("assigned_classes") or user_doc.get("assignedClasses") or []
    return _normalize_classes(assigned)


def _get_student_class_by_user_id(user_id: str) -> str:
    sp = db["student_profiles"].find_one({"userId": user_id}, {"class": 1, "_id": 0}) or {}
    return _normalize_class(sp.get("class"))


def _get_parent_class_by_user_id(user_id: str) -> str:
    sp = db["student_profiles"].find_one({"parentUserId": user_id}, {"class": 1, "_id": 0}) or {}
    cls = _normalize_class(sp.get("class"))
    if not cls:
        raise HTTPException(status_code=403, detail="Parent is not linked to any student")
    return cls


def _enforce_visibility(doc: dict, role: str, user_class: str) -> None:
    if not doc.get("isPublished"):
        raise HTTPException(status_code=403, detail="Content is not published")
    visible_to = doc.get("visibleTo") or []
    if role not in visible_to:
        raise HTTPException(status_code=403, detail="Content not visible to this role")
    doc_class = _normalize_class(doc.get("class"))
    if doc_class != user_class:
        raise HTTPException(status_code=403, detail="Content is not for this class")


def _to_json(doc: dict) -> dict:
    out = dict(doc)
    if "_id" in out:
        out["_id"] = str(out["_id"])
    return out


class LessonStatusUpdateRequest(BaseModel):
    status: LessonStatus


@router.post("", response_model=LessonContentResponse)
def create_lesson_content(
    payload: LessonContentCreateRequest,
    auth=Depends(role_guard(["teacher", "admin", "administrator"])),
):
    role = (auth.get("role") or "").strip().lower()
    created_role = "admin" if role in ("admin", "administrator") else role

    user_doc = _get_user_doc_for_auth(auth)
    created_by_user_id = (auth.get("userId") or "").strip()
    if not created_by_user_id and user_doc:
        created_by_user_id = (
            (user_doc.get("userId") or "").strip()
            or (user_doc.get("teacherId") or "").strip()
            or (user_doc.get("adminId") or "").strip()
            or (user_doc.get("uid") or "").strip()
        )
    if not created_by_user_id:
        raise HTTPException(status_code=401, detail="userId missing for user")

    class_norm = _normalize_class(payload.class_)
    if not class_norm:
        raise HTTPException(status_code=400, detail="class is required")

    if created_role == "teacher":
        assigned = _get_teacher_classes(auth, user_doc)
        if class_norm not in assigned:
            raise HTTPException(status_code=403, detail="class not in teacher assigned_classes")

    now = _now()
    doc = payload.model_dump(by_alias=True)
    doc["contentId"] = str(uuid4())
    doc["class"] = class_norm
    if payload.files is not None:
        doc["files"] = [a.model_dump() for a in payload.files]
    if payload.links is not None:
        doc["links"] = [str(u) for u in payload.links]
    doc["createdByUserId"] = created_by_user_id
    doc["createdByRole"] = created_role
    doc["createdAt"] = now
    doc["updatedAt"] = now

    try:
        db["lesson_contents"].insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="contentId already exists") from None

    created = db["lesson_contents"].find_one({"contentId": doc["contentId"]})
    return _to_json(created)


@router.get("", response_model=list[LessonContentResponse])
def list_lesson_contents(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
    class_: str | None = Query(None, alias="class"),
    subject: str | None = Query(None),
    auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
):
    role = (auth.get("role") or "").strip().lower()
    user_doc = _get_user_doc_for_auth(auth)
    q: dict = {}

    if role in ("student", "parent"):
        user_id = _get_auth_user_id(auth, user_doc)
        if role == "student":
            user_class = _get_student_class_by_user_id(user_id)
            if not user_class:
                raise HTTPException(status_code=403, detail="Student has no class assigned")
        else:
            user_class = _get_parent_class_by_user_id(user_id)

        q["isPublished"] = True
        q["visibleTo"] = {"$in": [role]}
        q["class"] = user_class
        if subject:
            q["subject"] = subject

    elif role == "teacher":
        assigned = _get_teacher_classes(auth, user_doc)
        if not assigned:
            return []
        q["class"] = {"$in": assigned}
        if class_:
            class_norm = _normalize_class(class_)
            if class_norm not in assigned:
                raise HTTPException(status_code=403, detail="class not in teacher assigned_classes")
            q["class"] = class_norm
        if subject:
            q["subject"] = subject

    else:
        if class_:
            q["class"] = _normalize_class(class_)
        if subject:
            q["subject"] = subject

    skip = (page - 1) * limit
    cur = (
        db["lesson_contents"]
        .find(q)
        .sort([("createdAt", -1), ("contentId", -1)])
        .skip(skip)
        .limit(limit)
    )
    return [_to_json(d) for d in cur]


@router.get("/{contentId}", response_model=LessonContentResponse)
def get_lesson_content(
    contentId: str,
    auth=Depends(role_guard(["student", "parent", "teacher", "admin", "administrator"])),
):
    role = (auth.get("role") or "").strip().lower()
    user_doc = _get_user_doc_for_auth(auth)

    doc = db["lesson_contents"].find_one({"contentId": contentId})
    if not doc:
        raise HTTPException(status_code=404, detail="Content not found")

    if role in ("student", "parent"):
        user_id = _get_auth_user_id(auth, user_doc)
        if role == "student":
            user_class = _get_student_class_by_user_id(user_id)
            if not user_class:
                raise HTTPException(status_code=403, detail="Student has no class assigned")
        else:
            user_class = _get_parent_class_by_user_id(user_id)
        _enforce_visibility(doc, role, user_class)

    elif role == "teacher":
        assigned = _get_teacher_classes(auth, user_doc)
        if _normalize_class(doc.get("class")) not in assigned:
            raise HTTPException(status_code=403, detail="Content not in teacher assigned_classes")

    return _to_json(doc)


@router.patch("/{contentId}", response_model=LessonContentResponse)
def update_lesson_content(
    contentId: str,
    payload: LessonContentUpdateRequest,
    auth=Depends(role_guard(["teacher", "admin", "administrator"])),
):
    role = (auth.get("role") or "").strip().lower()
    user_doc = _get_user_doc_for_auth(auth)

    doc = db["lesson_contents"].find_one({"contentId": contentId})
    if not doc:
        raise HTTPException(status_code=404, detail="Content not found")

    if role == "teacher":
        assigned = _get_teacher_classes(auth, user_doc)
        if _normalize_class(doc.get("class")) not in assigned:
            raise HTTPException(status_code=403, detail="Content not in teacher assigned_classes")

    update = payload.model_dump(exclude_unset=True)
    for key in ("createdByUserId", "createdByRole", "createdAt", "updatedAt", "contentId", "class"):
        update.pop(key, None)
    if "files" in update and update["files"] is not None:
        update["files"] = [a.model_dump() for a in update["files"]]
    if "links" in update and update["links"] is not None:
        update["links"] = [str(u) for u in update["links"]]
    if not update:
        return _to_json(doc)

    update["updatedAt"] = _now()
    db["lesson_contents"].update_one({"contentId": contentId}, {"$set": update})
    updated = db["lesson_contents"].find_one({"contentId": contentId})
    return _to_json(updated)


@router.delete("/{contentId}")
def delete_lesson_content(
    contentId: str,
    auth=Depends(role_guard(["admin", "administrator"])),
):
    res = db["lesson_contents"].delete_one({"contentId": contentId})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Content not found")
    return {"ok": True, "status": "deleted"}


@router.post("/{contentId}/status", response_model=LessonContentResponse)
def set_lesson_status(
    contentId: str,
    payload: LessonStatusUpdateRequest,
    auth=Depends(role_guard(["teacher", "admin", "administrator"])),
):
    role = (auth.get("role") or "").strip().lower()
    user_doc = _get_user_doc_for_auth(auth)

    doc = db["lesson_contents"].find_one({"contentId": contentId})
    if not doc:
        raise HTTPException(status_code=404, detail="Content not found")

    if role == "teacher":
        assigned = _get_teacher_classes(auth, user_doc)
        if _normalize_class(doc.get("class")) not in assigned:
            raise HTTPException(status_code=403, detail="Content not in teacher assigned_classes")

    now = _now()
    update = {"lessonStatus": payload.status, "updatedAt": now}
    if payload.status == "completed":
        update["completedAt"] = now

    db["lesson_contents"].update_one({"contentId": contentId}, {"$set": update})
    updated = db["lesson_contents"].find_one({"contentId": contentId})
    return _to_json(updated)
