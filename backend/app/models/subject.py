import uuid
from sqlalchemy import Column, Float, String, Text, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

DEFAULT_SUBJECT_COLOR = "#4f46e5"
DEFAULT_PASSING_GRADE = 6.0


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    semester_id = Column(UUID(as_uuid=True), ForeignKey("semesters.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    code = Column(String, nullable=True)
    professor = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    color = Column(String, nullable=False, default=DEFAULT_SUBJECT_COLOR, server_default=DEFAULT_SUBJECT_COLOR)
    passing_grade = Column(Float, nullable=False, default=DEFAULT_PASSING_GRADE, server_default="6.0")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    semester = relationship("Semester", back_populates="subjects")
    topics = relationship("Topic", back_populates="subject", cascade="all, delete-orphan")
    tasks = relationship("Task", back_populates="subject", cascade="all, delete-orphan")
    study_sessions = relationship("StudySession", back_populates="subject", cascade="all, delete-orphan")
    assessments = relationship("Assessment", back_populates="subject", cascade="all, delete-orphan")
