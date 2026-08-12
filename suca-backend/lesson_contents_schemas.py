from pydantic import BaseModel, Field, HttpUrl, ConfigDict, field_validator, model_validator
from typing import List, Optional, Literal
from datetime import datetime
from urllib.parse import urlparse

ContentType = Literal["pdf", "image", "link", "mixed"]
LessonStatus = Literal["planned", "completed"]
VisibleToRole = Literal["student", "parent"]


class AttachmentMeta(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    name: str = Field(..., min_length=1, max_length=200)
    url: str
    mimeType: str = Field(..., min_length=1, max_length=200)
    size: int = Field(..., ge=0)

    @field_validator("url")
    def validate_url_https(cls, value):
        if not isinstance(value, str):
            raise ValueError("url must be a string")
        raw = value.strip()
        if not raw:
            raise ValueError("url must not be empty")

        if raw.startswith("http://") or raw.startswith("https://"):
            parsed = urlparse(raw)
            if parsed.scheme == "https":
                return raw
            if parsed.scheme == "http" and parsed.hostname in ("localhost", "127.0.0.1"):
                return raw
            raise ValueError("url must use https (http allowed only for localhost)")

        # Allow relative paths or filenames
        return raw
        return value


class LessonContentCreateRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    class_: str = Field(..., min_length=1, max_length=200, alias="class")
    subject: str = Field(..., min_length=1, max_length=200)
    title: str = Field(..., min_length=1, max_length=150)
    description: Optional[str] = None
    contentType: ContentType
    chapter: Optional[str] = None
    topicTags: Optional[List[str]] = None
    files: Optional[List[AttachmentMeta]] = None
    links: Optional[List[HttpUrl]] = None
    lessonStatus: LessonStatus = "planned"
    visibleTo: List[VisibleToRole]
    isPublished: bool = True

    @field_validator("links")
    def validate_links_https(cls, value):
        for item in value or []:
            if item.scheme != "https":
                raise ValueError("links must use https")
        return value

    @field_validator("visibleTo")
    def validate_visible_to(cls, value):
        if not value:
            raise ValueError("visibleTo must not be empty")
        return value

    @model_validator(mode="after")
    def validate_content(self):
        files = self.files
        links = self.links
        content_type = self.contentType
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
        return self


class LessonContentUpdateRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    title: Optional[str] = Field(default=None, min_length=1, max_length=150)
    description: Optional[str] = None
    contentType: Optional[ContentType] = None
    chapter: Optional[str] = None
    topicTags: Optional[List[str]] = None
    files: Optional[List[AttachmentMeta]] = None
    links: Optional[List[HttpUrl]] = None
    lessonStatus: Optional[LessonStatus] = None
    visibleTo: Optional[List[VisibleToRole]] = None
    isPublished: Optional[bool] = None

    @field_validator("links")
    def validate_links_https(cls, value):
        for item in value or []:
            if item.scheme != "https":
                raise ValueError("links must use https")
        return value

    @field_validator("visibleTo")
    def validate_visible_to(cls, value):
        if value is not None and len(value) == 0:
            raise ValueError("visibleTo must not be empty")
        return value

    @model_validator(mode="after")
    def validate_content_update(self):
        content_type = self.contentType
        files = self.files
        links = self.links
        has_files = files is not None and len(files) > 0
        has_links = links is not None and len(links) > 0

        if content_type == "link" and not has_links:
            raise ValueError("links must be provided when contentType is link")
        if content_type in ("pdf", "image") and not has_files:
            raise ValueError("files must be provided when contentType is pdf or image")
        if content_type == "mixed" and not (has_files or has_links):
            raise ValueError("files or links must be provided when contentType is mixed")
        return self


class LessonContentResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    contentId: str
    class_: str = Field(..., alias="class")
    subject: str
    title: str
    description: Optional[str] = None
    contentType: ContentType
    chapter: Optional[str] = None
    topicTags: Optional[List[str]] = None
    files: Optional[List[AttachmentMeta]] = None
    links: Optional[List[HttpUrl]] = None
    lessonStatus: LessonStatus
    visibleTo: List[VisibleToRole]
    isPublished: bool
    createdByUserId: str
    createdByRole: str
    createdAt: datetime
    updatedAt: datetime
