from datetime import datetime
from typing import Literal, Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict

ReviewStatus = Literal["PENDING", "COMPLETED"]
ReviewDifficulty = Literal["EASY", "MEDIUM", "HARD"]


class ReviewBase(BaseModel):
    pass


class ReviewCreate(ReviewBase):
    topic_id: UUID
    due_date: datetime
    review_number: int


class ReviewUpdate(BaseModel):
    status: Optional[ReviewStatus] = None
    completed_at: Optional[datetime] = None
    difficulty: Optional[ReviewDifficulty] = None


class ReviewSubjectResponse(BaseModel):
    id: UUID
    name: str
    color: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class ReviewTopicResponse(BaseModel):
    id: UUID
    name: str
    subject_id: UUID
    subject: Optional[ReviewSubjectResponse] = None

    model_config = ConfigDict(from_attributes=True)


class ReviewResponse(ReviewBase):
    id: UUID
    user_id: UUID
    topic_id: UUID
    topic: Optional[ReviewTopicResponse] = None
    due_date: datetime
    completed_at: Optional[datetime]
    status: str
    review_number: int
    interval_days: int = 1
    difficulty: Optional[str] = None
    next_review_due_date: Optional[datetime] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
