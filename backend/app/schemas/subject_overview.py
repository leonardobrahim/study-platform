from typing import List
from pydantic import BaseModel

from app.schemas.assessment import AssessmentResponse
from app.schemas.study_session import StudySessionResponse
from app.schemas.subject import SubjectResponse
from app.schemas.task import TaskResponse
from app.schemas.topic import TopicResponse


class SubjectOverviewResponse(BaseModel):
    subject: SubjectResponse
    topics: List[TopicResponse]
    tasks: List[TaskResponse]
    assessments: List[AssessmentResponse]
    total_studied_seconds: int
    recent_sessions: List[StudySessionResponse]
