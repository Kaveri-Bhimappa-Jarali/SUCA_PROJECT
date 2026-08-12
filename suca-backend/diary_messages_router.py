from __future__ import annotations

# Test plan:
# - Teacher A -> Student X (uidX) send message, student sees it in /me
# - Student X replies -> teacher sees it when filtering by studentUid uidX

import os
import logging
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, ValidationError

from teacher_backend.auth.guards import role_guard

router = APIRouter(prefix="/diary/messages", tags=["diary-messages"])
admin_router = APIRouter(prefix="/admin/diary", tags=["admin-diary-messages"])

logger = logging.getLogger("diary-messages")

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_MESSAGE_TYPES_TEACHER = {"comment", "complaint", "appreciation"}
ALLOWED_MESSAGE_TYPES_STUDENT = {"note", "complaint"}


class TeacherMessagePayload(BaseModel):
    messageType: str | None = None
    type: str | None = None
    category: str | None = None
    message: str
    studentUid: str | None = None
    studentId: str | None = None
    attachments: list[dict] | None = None


class StudentMessagePayload(BaseModel):
    messageType: str | None = None
    type: str | None = None
    category: str | None = None
    message: str
    teacherUid: str | None = None
    attachments: list[dict] | None = None


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _normalize_role(value: str | None) -> str:
    r = (value or "").strip().lower()
    return "admin" if r in ("admin", "administrator") else r


def _normalize_message_type(value: str | None) -> str:
    return (value or "").strip().lower()


def _get_db(request: Request):
    db = getattr(request.app.state, "db", None)
    if db is None:
        raise RuntimeError("app.state.db not set")
    return db


def _get_user_by_uid(db, uid: str) -> dict | None:
    return db["users"].find_one({"uid": uid}, {"_id": 0})


def _get_user_by_user_id(db, user_id: str) -> dict | None:
    if not user_id:
        return None
    return db["users"].find_one({"userId": user_id}, {"_id": 0})


def _get_student_profile(db, student_uid: str | None, student_id: str | None) -> dict | None:
    ors: list[dict[str, Any]] = []
    if student_uid:
        ors.extend([{"uid": student_uid}, {"auth_uid": student_uid}])
    if student_id:
        ors.extend([{"userId": student_id}, {"studentId": student_id}])
    if not ors:
        return None
    return db["student_profiles"].find_one({"$or": ors}, {"_id": 0})


def _extract_message_type(payload: dict, allowed: set[str]) -> str:
    for key in ("messageType", "type", "category"):
        raw = payload.get(key)
        if raw:
            mt = _normalize_message_type(raw)
            if mt in allowed:
                return mt
    raise HTTPException(status_code=400, detail="Invalid messageType")


def _jsonify(doc: dict) -> dict:
    out = dict(doc)
    if "_id" in out:
        out["_id"] = str(out["_id"])
    for key in ("createdAt", "updatedAt", "acknowledgedAt"):
        dt = out.get(key)
        if isinstance(dt, datetime):
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            out[key] = dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    if "messageType" in out and "category" not in out:
        out["category"] = out.get("messageType")
    return out


def _save_uploads(request: Request, files: Iterable) -> list[dict]:
    attachments: list[dict] = []
    base = str(request.base_url).rstrip("/")
    for f in files:
        if not f:
            continue
        ext = Path(f.filename or "").suffix.lower()
        name = f.filename or "attachment"
        stored = f"{uuid4().hex}{ext}"
        dest = UPLOAD_DIR / stored
        blob = f.file.read()
        dest.write_bytes(blob)
        attachments.append(
            {
                "name": name,
                "mimeType": f.content_type,
                "sizeBytes": len(blob),
                "url": f"{base}/uploads/{stored}",
            }
        )
    return attachments


async def _parse_request_payload(request: Request) -> tuple[dict, list[dict]]:
    ctype = (request.headers.get("content-type") or "").lower()
    if "multipart/form-data" in ctype:
        form = await request.form()
        payload = {k: v for k, v in form.items() if not hasattr(v, "filename")}
        file_items = []
        if "file" in form:
            file_items.append(form.get("file"))
        if "files" in form:
            try:
                file_items.extend(form.getlist("files"))
            except Exception:
                pass
        attachments = _save_uploads(request, file_items)
        return payload, attachments
    data = await request.json()
    attachments = data.get("attachments") or []
    return data, attachments


def _resolve_teacher_uid(db, profile: dict | None) -> tuple[str | None, str | None]:
    if not profile:
        return None, None
    teacher_uid = (
        profile.get("classTeacherUid")
        or profile.get("teacherUid")
        or profile.get("class_teacher_uid")
        or profile.get("teacher_uid")
    )
    teacher_id = (
        profile.get("teacherId")
        or profile.get("classTeacherId")
        or profile.get("class_teacher_id")
        or profile.get("teacher_id")
    )
    if teacher_uid:
        teacher_doc = _get_user_by_uid(db, teacher_uid) or {}
        return teacher_uid, teacher_doc.get("userId") or teacher_id
    if teacher_id:
        teacher_doc = _get_user_by_user_id(db, teacher_id) or {}
        return teacher_doc.get("uid"), teacher_doc.get("userId") or teacher_id
    return None, None


@router.post("/teacher")
async def create_teacher_message(
    request: Request,
    auth: dict = Depends(role_guard(["teacher", "educator"])),
):
    role = _normalize_role(auth.get("role"))
    teacher_uid = auth.get("uid")
    if not teacher_uid:
        raise HTTPException(status_code=401, detail="Missing teacher uid")

    payload_raw, uploaded_attachments = await _parse_request_payload(request)
    try:
        payload = TeacherMessagePayload.model_validate(payload_raw).model_dump()
    except ValidationError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e

    message_type = _extract_message_type(payload, ALLOWED_MESSAGE_TYPES_TEACHER)
    message = (payload.get("message") or "").strip()
    if not message:
        raise HTTPException(status_code=400, detail="Message is required")

    db = _get_db(request)
    student_uid = (payload.get("studentUid") or "").strip()
    student_id = (payload.get("studentId") or "").strip()
    student_doc = {}
    if student_uid:
        student_doc = _get_user_by_uid(db, student_uid) or {}
        if not student_doc and not student_id:
            student_doc = _get_user_by_user_id(db, student_uid) or {}
            if student_doc:
                student_id = (student_doc.get("userId") or student_uid).strip()
                student_uid = (student_doc.get("uid") or student_uid).strip()
    if not student_uid and student_id:
        student_doc = _get_user_by_user_id(db, student_id) or {}
        student_uid = (student_doc.get("uid") or "").strip()
    if not student_uid:
        raise HTTPException(status_code=422, detail="studentUid is required")

    if not student_doc:
        student_doc = _get_user_by_uid(db, student_uid) or {}
    teacher_doc = _get_user_by_uid(db, teacher_uid) or {}

    student_id = (student_doc.get("userId") or student_id or student_uid).strip()
    teacher_id = (teacher_doc.get("userId") or teacher_uid).strip()

    profile = _get_student_profile(db, student_uid, student_id) or {}
    class_id = (profile.get("class") or profile.get("classId") or profile.get("section") or "").strip()

    attachments = uploaded_attachments or (payload.get("attachments") or [])
    now = _now()

    doc = {
        "messageId": str(uuid4()),
        "messageType": message_type,
        "message": message,
        "direction": "teacher_to_student",
        "fromRole": "teacher",
        "toRole": "student",
        "teacherUid": teacher_uid,
        "studentUid": student_uid,
        "teacherId": teacher_id,
        "studentId": student_id,
        "classId": class_id,
        "attachments": attachments,
        "createdAt": now,
        "updatedAt": now,
    }
    db["student_diary_messages"].insert_one(doc)
    return _jsonify(doc)


@router.post("/student")
async def create_student_message(
    request: Request,
    auth: dict = Depends(role_guard(["student"])),
):
    student_uid = auth.get("uid")
    if not student_uid:
        raise HTTPException(status_code=401, detail="Missing student uid")

    payload_raw, uploaded_attachments = await _parse_request_payload(request)
    try:
        payload = StudentMessagePayload.model_validate(payload_raw).model_dump()
    except ValidationError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e

    message_type = _extract_message_type(payload, ALLOWED_MESSAGE_TYPES_STUDENT)
    message = (payload.get("message") or "").strip()
    if not message:
        raise HTTPException(status_code=400, detail="Message is required")

    db = _get_db(request)
    student_doc = _get_user_by_uid(db, student_uid) or {}
    student_id = (student_doc.get("userId") or student_uid).strip()

    profile = _get_student_profile(db, student_uid, student_id)
    teacher_uid = (payload.get("teacherUid") or "").strip()
    if not teacher_uid:
        teacher_uid, teacher_id = _resolve_teacher_uid(db, profile)
    else:
        teacher_doc = _get_user_by_uid(db, teacher_uid) or {}
        teacher_id = (teacher_doc.get("userId") or teacher_uid).strip()
    if not teacher_uid:
        raise HTTPException(status_code=422, detail="teacherUid is required")

    class_id = ""
    if profile:
        class_id = (profile.get("class") or profile.get("classId") or profile.get("section") or "").strip()

    attachments = uploaded_attachments or (payload.get("attachments") or [])
    now = _now()

    doc = {
        "messageId": str(uuid4()),
        "messageType": message_type,
        "message": message,
        "direction": "student_to_teacher",
        "fromRole": "student",
        "toRole": "teacher",
        "teacherUid": teacher_uid,
        "studentUid": student_uid,
        "teacherId": teacher_id or teacher_uid,
        "studentId": student_id,
        "classId": class_id,
        "attachments": attachments,
        "createdAt": now,
        "updatedAt": now,
    }
    db["student_diary_messages"].insert_one(doc)
    return _jsonify(doc)


@router.get("/me")
def list_student_messages(
    request: Request,
    auth: dict = Depends(role_guard(["student"])),
):
    student_uid = auth.get("uid")
    db = _get_db(request)
    logger.info("diary list_student_messages filter=%s", {"studentUid": student_uid})
    cur = (
        db["student_diary_messages"]
        .find({"studentUid": student_uid})
        .sort([("createdAt", 1), ("_id", 1)])
    )
    return [_jsonify(d) for d in cur]


@router.get("/teacher-lookup")
def get_student_teacher_lookup(
    request: Request,
    auth: dict = Depends(role_guard(["student"])),
):
    db = _get_db(request)
    student_uid = auth.get("uid")
    if not student_uid:
        raise HTTPException(status_code=401, detail="Missing student uid")
    student_doc = _get_user_by_uid(db, student_uid) or {}
    student_id = (student_doc.get("userId") or student_uid).strip()
    profile = _get_student_profile(db, student_uid, student_id)
    teacher_uid, teacher_id = _resolve_teacher_uid(db, profile)
    if not teacher_uid:
        raise HTTPException(status_code=404, detail="Class teacher not found")
    class_id = ""
    if profile:
        class_id = (profile.get("class") or profile.get("classId") or profile.get("section") or "").strip()
    return {
        "studentUid": student_uid,
        "studentId": student_id,
        "teacherUid": teacher_uid,
        "teacherId": teacher_id,
        "classId": class_id,
    }


@router.get("/teacher")
def list_teacher_messages(
    request: Request,
    studentUid: str | None = Query(None),
    studentId: str | None = Query(None),
    classId: str | None = Query(None),
    auth: dict = Depends(role_guard(["teacher", "educator"])),
):
    teacher_uid = auth.get("uid")
    db = _get_db(request)
    q: dict[str, Any] = {"teacherUid": teacher_uid}
    if studentUid:
        q["studentUid"] = studentUid
    elif studentId:
        student_doc = _get_user_by_user_id(db, studentId) or {}
        q["studentUid"] = student_doc.get("uid") or studentId
    if classId:
        q["classId"] = classId
    logger.info("diary list_teacher_messages filter=%s", q)
    cur = (
        db["student_diary_messages"]
        .find(q)
        .sort([("createdAt", 1), ("_id", 1)])
    )
    return [_jsonify(d) for d in cur]


@router.post("/{messageId}/ack")
def acknowledge_message(
    messageId: str,
    request: Request,
    auth: dict = Depends(role_guard(["student"])),
):
    db = _get_db(request)
    student_uid = auth.get("uid")
    now = _now()
    doc = db["student_diary_messages"].find_one({"messageId": messageId})
    if not doc:
        raise HTTPException(status_code=404, detail="Message not found")
    if doc.get("studentUid") != student_uid:
        raise HTTPException(status_code=403, detail="Not allowed")
    already = bool(doc.get("acknowledgedAt"))
    if not already:
        db["student_diary_messages"].update_one(
            {"messageId": messageId},
            {"$set": {"acknowledgedAt": now, "updatedAt": now}},
        )
    ack_iso = now.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    return {
        "ok": True,
        "messageId": messageId,
        "alreadyAcknowledged": already,
        "acknowledgedAt": ack_iso,
    }


@admin_router.get("/messages")
def list_admin_messages(
    request: Request,
    teacherUid: str | None = Query(None),
    studentUid: str | None = Query(None),
    classId: str | None = Query(None),
    direction: str | None = Query(None),
    messageType: str | None = Query(None),
    acknowledged: str | None = Query(None),
    auth: dict = Depends(role_guard(["admin"])),
):
    db = _get_db(request)
    q: dict[str, Any] = {}
    if teacherUid:
        q["teacherUid"] = teacherUid
    if studentUid:
        q["studentUid"] = studentUid
    if classId:
        q["classId"] = classId
    if direction:
        q["direction"] = direction
    if messageType:
        q["messageType"] = _normalize_message_type(messageType)
    if acknowledged in ("true", "false"):
        q["acknowledgedAt"] = {"$ne": None} if acknowledged == "true" else None
    cur = (
        db["student_diary_messages"]
        .find(q)
        .sort([("createdAt", 1), ("_id", 1)])
    )
    return [_jsonify(d) for d in cur]
