from __future__ import annotations

from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

TeacherMessageType = Literal["comment", "complaint", "appreciation"]
StudentMessageType = Literal["note", "complaint"]
AnyMessageType = Literal["comment", "complaint", "appreciation", "note"]


class AttachmentMeta(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    name: str = Field(..., min_length=1, max_length=200)
    url: str = Field(..., min_length=1, max_length=2048)
    mimeType: Optional[str] = None
    size: Optional[int] = Field(default=None, ge=0, alias="sizeBytes")


class MessageCreateTeacher(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    studentUid: str = Field(..., min_length=1, max_length=128)
    studentId: Optional[str] = Field(default=None, min_length=1, max_length=64)
    messageType: TeacherMessageType
    message: str = Field(..., min_length=1, max_length=5000)
    attachments: List[AttachmentMeta] = Field(default_factory=list)


class MessageCreateStudent(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    teacherUid: str = Field(..., min_length=1, max_length=128)
    messageType: StudentMessageType
    message: str = Field(..., min_length=1, max_length=5000)
    attachments: List[AttachmentMeta] = Field(default_factory=list)


class MessageResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    _id: str
    messageId: str
    messageType: AnyMessageType
    message: str
    direction: Literal["teacher_to_student", "student_to_teacher"]
    fromRole: Literal["teacher", "student"]
    toRole: Literal["teacher", "student"]
    teacherUid: str
    studentUid: str
    teacherId: Optional[str] = None
    studentId: Optional[str] = None
    classId: Optional[str] = None
    attachments: List[AttachmentMeta] = Field(default_factory=list)
    createdAt: datetime
    updatedAt: datetime
    acknowledgedAt: Optional[datetime] = None
    acknowledged: Optional[bool] = None


class AckResponse(BaseModel):
    ok: bool
    messageId: str
    acknowledgedAt: Optional[datetime] = None
    alreadyAcknowledged: bool = False


class ListResponse(BaseModel):
    ok: bool
    total: int
    items: List[MessageResponse]
