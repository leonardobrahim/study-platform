from datetime import datetime
from typing import List, Literal, Optional
from uuid import UUID
from pydantic import BaseModel


class SubjectProgress(BaseModel):
    subject_id: UUID
    name: str
    color: Optional[str] = None
    progress_percentage: float


class TaskSummary(BaseModel):
    id: UUID
    title: str
    due_date: Optional[datetime] = None


class SessionSummary(BaseModel):
    id: UUID
    subject_name: str
    duration: Optional[int] = None
    start_time: datetime


class StudyTimeBySubject(BaseModel):
    subject_name: str
    color: Optional[str] = None
    time_seconds: int


class StudyTimeByDay(BaseModel):
    date: str
    time_seconds: int


class ReviewsSummary(BaseModel):
    pending_today: int
    overdue: int
    upcoming: int


class PriorityStudyItem(BaseModel):
    id: UUID
    kind: Literal["REVIEW", "ASSESSMENT", "TASK"]
    title: str
    subtitle: str
    urgency_label: str
    subject_id: Optional[UUID] = None
    subject_name: Optional[str] = None
    subject_color: Optional[str] = None
    topic_id: Optional[UUID] = None
    due_date: Optional[datetime] = None


class HeatmapDay(BaseModel):
    date: str
    time_seconds: int
    level: int


class DashboardResponse(BaseModel):
    total_time_studied_seconds: int
    pending_tasks_count: int
    overall_progress_percentage: float
    subjects_progress: List[SubjectProgress]
    next_tasks: List[TaskSummary]
    recent_sessions: List[SessionSummary]
    study_time_by_subject: List[StudyTimeBySubject]
    study_time_last_7_days: List[StudyTimeByDay]
    reviews_summary: ReviewsSummary
    study_queue: List[PriorityStudyItem] = []
    study_heatmap: List[HeatmapDay] = []
