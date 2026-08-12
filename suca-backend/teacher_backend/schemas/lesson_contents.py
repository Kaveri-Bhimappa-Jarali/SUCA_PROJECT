from pydantic import BaseModel, Field, HttpsUrl, root_validator, validator
from typing import List, Optional, Literal
from datetime import datetime

ContentType = Literal["pdf", "image", "link", "mixed"]
LessonStatus = Literal["planned", "completed"]
VisibleToRole = Literal["student", "parent"]


class AttachmentMeta(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    url: HttpsUrl
    mimeType: str = Field(..., min_length=1, max_length=200)
    size: int = Field(..., ge=0)


class LessonContentCreateRequest(BaseModel):
    class_: str = Field(..., min_length=1, max_length=200, alias="class")
    subject: str = Field(..., min_length=1, max_length=200)
    title: str = Field(..., min_length=1, max_length=150)
    description: Optional[str] = None
    contentType: ContentType
    chapter: Optional[str] = None
    topicTags: Optional[List[str]] = None
    files: Optional[List[AttachmentMeta]] = None
    links: Optional[List[HttpsUrl]] = None
    lessonStatus: LessonStatus = "planned"
    visibleTo: List[VisibleToRole]
    isPublished: bool = True

    @validator("visibleTo")
    def validate_visible_to(cls, value):
        if not value:
            raise ValueError("visibleTo must not be empty")
        return value

    @root_validator
    def validate_content(cls, values):
        files = values.get("files")
        links = values.get("links")
        content_type = values.get("contentType")
        has_files = bool(files)
        has_links = bool(links)

        if not (has_files or has_links):
            raise ValueError("At least one of files or links must be provided")

        if content_type == "link" and not has_links:
            raise ValueError("links must be provided when contentType is link")
        if content_type in ("pdf", "image") and not has_files:
            raise ValueError("files must be provided when contentType is pdf or image")
        if content_type == "mixed" and not (has_files or has_links):
            raise ValueError("files or links must be provided when contentType is mixed")
        return values

    class Config:
        allow_population_by_field_name = True


class LessonContentUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=150)
    description: Optional[str] = None
    contentType: Optional[ContentType] = None
    chapter: Optional[str] = None
    topicTags: Optional[List[str]] = None
    files: Optional[List[AttachmentMeta]] = None
    links: Optional[List[HttpsUrl]] = None
    lessonStatus: Optional[LessonStatus] = None
    visibleTo: Optional[List[VisibleToRole]] = None
    isPublished: Optional[bool] = None

    @validator("visibleTo")
    def validate_visible_to(cls, value):
        if value is not None and len(value) == 0:
            raise ValueError("visibleTo must not be empty")
        return value

    @root_validator
    def validate_content_update(cls, values):
        content_type = values.get("contentType")
        files = values.get("files")
        links = values.get("links")
        has_files = files is not None and len(files) > 0
        has_links = links is not None and len(links) > 0

        if content_type == "link" and not has_links:
            raise ValueError("links must be provided when contentType is link")
        if content_type in ("pdf", "image") and not has_files:
            raise ValueError("files must be provided when contentType is pdf or image")
        if content_type == "mixed" and not (has_files or has_links):
            raise ValueError("files or links must be provided when contentType is mixed")
        return values


class LessonContentResponse(BaseModel):
    contentId: str
    class_: str = Field(..., alias="class")
    subject: str
    title: str
    description: Optional[str] = None
    contentType: ContentType
    chapter: Optional[str] = None
    topicTags: Optional[List[str]] = None
    files: Optional[List[AttachmentMeta]] = None
    links: Optional[List[HttpsUrl]] = None
    lessonStatus: LessonStatus
    visibleTo: List[VisibleToRole]
    isPublished: bool
    createdByUserId: str
    createdByRole: str
    createdAt: datetime
    updatedAt: datetime

    class Config:
        allow_population_by_field_name = True
