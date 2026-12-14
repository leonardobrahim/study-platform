from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field, field_validator

DEFAULT_SUBJECT_COLOR = "#4f46e5"
DEFAULT_PASSING_GRADE = 6.0


class SubjectBase(BaseModel):
    name: str
    semester_id: UUID
    code: Optional[str] = None
    professor: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = DEFAULT_SUBJECT_COLOR
    passing_grade: float = Field(default=DEFAULT_PASSING_GRADE, ge=0, le=100)

    @field_validator("color", mode="before")
    @classmethod
    def normalize_color(cls, value: Optional[str]) -> str:
        if not value or not str(value).strip():
            return DEFAULT_SUBJECT_COLOR
        return str(value).strip()


class SubjectCreate(SubjectBase):
    pass


class SubjectUpdate(BaseModel):
    name: Optional[str] = None
    semester_id: Optional[UUID] = None
    code: Optional[str] = None
    professor: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None
    passing_grade: Optional[float] = Field(default=None, ge=0, le=100)

    @field_validator("color", mode="before")
    @classmethod
    def normalize_color_update(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = str(value).strip()
        return cleaned or DEFAULT_SUBJECT_COLOR


class SubjectResponse(SubjectBase):
    id: UUID
    color: str = DEFAULT_SUBJECT_COLOR
    passing_grade: float = DEFAULT_PASSING_GRADE
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
