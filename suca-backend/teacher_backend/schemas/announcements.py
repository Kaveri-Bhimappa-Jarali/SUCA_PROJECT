# # from pydantic import BaseModel, Field
# # from typing import Literal, Optional, List
# # from datetime import datetime

# # TargetType = Literal["school", "class"]
# # PriorityType = Literal["low", "normal", "high"]
# # VisibleToRole = Literal["student", "parent", "teacher"]
# # AnyRole = Literal["student", "parent", "teacher", "admin"]


# # class AttachmentMeta(BaseModel):
# #     name: str = Field(..., min_length=1, max_length=200)
# #     url: str = Field(..., min_length=1, max_length=2048)
# #     mimeType: Optional[str] = None
# #     # Accept legacy "sizeBytes" input, but expose "size" in API responses.
# #     size: Optional[int] = Field(default=None, ge=0, alias="sizeBytes")

# #     class Config:
# #         allow_population_by_field_name = True


# # class AnnouncementCreateRequest(BaseModel):
# #     title: str = Field(..., min_length=1, max_length=200)
# #     message: str = Field(..., min_length=1, max_length=5000)
# #     targetType: TargetType
# #     targetClass: Optional[str] = None
# #     visibleTo: List[VisibleToRole] = Field(default_factory=lambda: ["student", "parent"])
# #     attachments: List[AttachmentMeta] = Field(default_factory=list)
# #     priority: PriorityType = "normal"
# #     isPublished: Optional[bool] = False 
# #     publishedAt: Optional[str] = None  


# # class AnnouncementResponse(BaseModel):
# #     _id: str
# #     announcementId: str
# #     title: str
# #     message: str
# #     createdByUserId: str
# #     createdByRole: AnyRole
# #     targetType: TargetType
# #     targetClass: Optional[str] = None
# #     visibleTo: List[VisibleToRole]
# #     isPublished: bool
# #     publishedAt: Optional[datetime] = None
# #     priority: PriorityType
# #     attachments: List[AttachmentMeta]
# #     createdAt: datetime
# #     updatedAt: datetime
# #     isRead: Optional[bool] = False  # ✅ For student/parent


# # class PublishResponse(BaseModel):
# #     ok: bool
# #     data: Optional[AnnouncementResponse] = None
# #     status: Optional[str] = None
# #     publishedAt: Optional[datetime] = None


# from pydantic import BaseModel, Field
# from typing import Literal, Optional, List
# from datetime import datetime

# TargetType = Literal["school", "class"]
# PriorityType = Literal["low", "normal", "high"]

# # Requirement: visibleTo is ONLY for student/parent visibility
# VisibleToRole = Literal["student", "parent", "teacher", "admin"]


# # Store role as normalized server-side ("administrator" => "admin")
# AnyRole = Literal["student", "parent", "teacher", "admin"]


# class AttachmentMeta(BaseModel):
#     name: str = Field(..., min_length=1, max_length=200)
#     url: str = Field(..., min_length=1, max_length=2048)
#     mimeType: Optional[str] = None
#     # accept legacy input name sizeBytes but return as size
#     size: Optional[int] = Field(default=None, ge=0, alias="sizeBytes")

#     class Config:
#         allow_population_by_field_name = True


# class AnnouncementCreateRequest(BaseModel):
#     title: str = Field(..., min_length=1, max_length=200)
#     message: str = Field(..., min_length=1, max_length=5000)
#     targetType: TargetType
#     targetClass: Optional[str] = None
#     visibleTo: List[VisibleToRole] = Field(default_factory=lambda: ["student", "parent"])
#     attachments: List[AttachmentMeta] = Field(default_factory=list)
#     priority: PriorityType = "normal"
#     # Draft-only: no isPublished/publishedAt accepted


# class AnnouncementResponse(BaseModel):
#     _id: str
#     announcementId: str
#     title: str
#     message: str
#     createdByUserId: str
#     createdByRole: AnyRole
#     targetType: TargetType
#     targetClass: Optional[str] = None
#     visibleTo: List[VisibleToRole]
#     isPublished: bool
#     publishedAt: Optional[datetime] = None
#     priority: PriorityType
#     attachments: List[AttachmentMeta]
#     createdAt: datetime
#     updatedAt: datetime
#     isRead: Optional[bool] = False


# class PublishResponse(BaseModel):
#     ok: bool
#     data: Optional[AnnouncementResponse] = None
#     status: Optional[str] = None
#     publishedAt: Optional[datetime] = None

from pydantic import BaseModel, Field
from typing import Literal, Optional, List
from datetime import datetime

TargetType = Literal["school", "class"]
PriorityType = Literal["low", "normal", "high"]

# ✅ Requirement: visibleTo is ONLY for student/parent visibility
VisibleToRole = Literal["student", "parent"]

# ✅ stored normalized in DB ("administrator" -> "admin")
AnyRole = Literal["student", "parent", "teacher", "admin"]


class AttachmentMeta(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    url: str = Field(..., min_length=1, max_length=2048)
    mimeType: Optional[str] = None
    size: Optional[int] = Field(default=None, ge=0, alias="sizeBytes")

    class Config:
        allow_population_by_field_name = True


class AnnouncementCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=1, max_length=5000)
    targetType: TargetType
    targetClass: Optional[str] = None

    # default: students + parents
    visibleTo: List[VisibleToRole] = Field(default_factory=lambda: ["student", "parent"])
    attachments: List[AttachmentMeta] = Field(default_factory=list)
    priority: PriorityType = "normal"
    # ✅ Draft-only: no isPublished/publishedAt accepted


class AnnouncementResponse(BaseModel):
    _id: str
    announcementId: str
    title: str
    message: str
    createdByUserId: str
    createdByRole: AnyRole
    targetType: TargetType
    targetClass: Optional[str] = None
    visibleTo: List[VisibleToRole]
    isPublished: bool
    publishedAt: Optional[datetime] = None
    priority: PriorityType
    attachments: List[AttachmentMeta]
    createdAt: datetime
    updatedAt: datetime
    isRead: Optional[bool] = False


class PublishResponse(BaseModel):
    ok: bool
    data: Optional[AnnouncementResponse] = None
    status: Optional[str] = None
    publishedAt: Optional[datetime] = None
