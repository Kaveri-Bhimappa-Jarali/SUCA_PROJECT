from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime

AnyRole = Literal["student", "parent", "teacher", "admin"]


class ReadDeviceInfo(BaseModel):
    platform: Optional[str] = None
    appVersion: Optional[str] = None
    deviceId: Optional[str] = None


class MarkReadRequest(BaseModel):
    deviceInfo: Optional[ReadDeviceInfo] = None


class MarkReadResponse(BaseModel):
    ok: bool
    alreadyRead: Optional[bool] = None


class AnnouncementReadResponse(BaseModel):
    _id: str
    readId: Optional[str] = None
    announcementId: str
    userId: str
    role: Optional[AnyRole] = "student"  # Default to student if not found
    deviceInfo: Optional[ReadDeviceInfo] = None
    readAt: datetime
    createdAt: Optional[datetime] = None
