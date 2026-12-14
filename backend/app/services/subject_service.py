from typing import List, Optional
from uuid import UUID
from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload, selectinload

from app.models.assessment import Assessment
from app.models.semester import Semester
from app.models.study_session import StudySession
from app.models.subject import Subject
from app.models.task import Task
from app.models.topic import Topic
from app.schemas.subject import SubjectCreate, SubjectUpdate
from app.schemas.subject_overview import SubjectOverviewResponse


def _get_user_subject(db: Session, user_id: UUID, subject_id: UUID) -> Subject:
    subject = (
        db.query(Subject)
        .join(Semester)
        .filter(Subject.id == subject_id, Semester.user_id == user_id)
        .first()
    )
    if not subject:
        raise HTTPException(status_code=404, detail="Disciplina não encontrada.")
    return subject


def create_subject(db: Session, user_id: UUID, subject: SubjectCreate) -> Subject:
    semester = (
        db.query(Semester)
        .filter(Semester.id == subject.semester_id, Semester.user_id == user_id)
        .first()
    )
    if not semester:
        raise HTTPException(
            status_code=404,
            detail="Semestre não encontrado ou não pertence a este usuário.",
        )

    new_subject = Subject(
        name=subject.name,
        semester_id=subject.semester_id,
        code=subject.code,
        professor=subject.professor,
        description=subject.description,
        color=subject.color,
        passing_grade=subject.passing_grade,
    )
    db.add(new_subject)
    db.commit()
    db.refresh(new_subject)
    return new_subject


def list_subjects(
    db: Session,
    user_id: UUID,
    semester_id: Optional[UUID] = None,
) -> List[Subject]:
    query = (
        db.query(Subject)
        .join(Semester)
        .filter(Semester.user_id == user_id)
    )
    if semester_id:
        query = query.filter(Subject.semester_id == semester_id)
    return query.order_by(Subject.created_at.asc()).all()


def get_subject_overview(
    db: Session,
    user_id: UUID,
    subject_id: UUID,
) -> SubjectOverviewResponse:
    subject = _get_user_subject(db, user_id, subject_id)

    topics = (
        db.query(Topic)
        .filter(Topic.subject_id == subject_id)
        .order_by(Topic.created_at.asc())
        .all()
    )

    tasks = (
        db.query(Task)
        .options(joinedload(Task.subject))
        .filter(Task.user_id == user_id, Task.subject_id == subject_id)
        .order_by(Task.due_date.asc().nullslast(), Task.created_at.desc())
        .all()
    )

    assessments = (
        db.query(Assessment)
        .options(selectinload(Assessment.topics), joinedload(Assessment.subject))
        .filter(Assessment.user_id == user_id, Assessment.subject_id == subject_id)
        .order_by(Assessment.date.asc().nullslast())
        .all()
    )

    total_studied_seconds = (
        db.query(func.sum(StudySession.duration))
        .filter(
            StudySession.user_id == user_id,
            StudySession.subject_id == subject_id,
            StudySession.duration.is_not(None),
        )
        .scalar()
        or 0
    )

    recent_sessions = (
        db.query(StudySession)
        .filter(
            StudySession.user_id == user_id,
            StudySession.subject_id == subject_id,
            StudySession.end_time.is_not(None),
        )
        .order_by(StudySession.start_time.desc())
        .limit(10)
        .all()
    )

    return SubjectOverviewResponse(
        subject=subject,
        topics=topics,
        tasks=tasks,
        assessments=assessments,
        total_studied_seconds=int(total_studied_seconds),
        recent_sessions=recent_sessions,
    )


def update_subject(
    db: Session,
    user_id: UUID,
    subject_id: UUID,
    subject_update: SubjectUpdate,
) -> Subject:
    subject = _get_user_subject(db, user_id, subject_id)
    update_data = subject_update.model_dump(exclude_unset=True)

    if "semester_id" in update_data:
        target_semester = (
            db.query(Semester)
            .filter(
                Semester.id == update_data["semester_id"],
                Semester.user_id == user_id,
            )
            .first()
        )
        if not target_semester:
            raise HTTPException(
                status_code=404,
                detail="Semestre de destino não encontrado ou não pertence a este usuário.",
            )

    for key, value in update_data.items():
        setattr(subject, key, value)

    db.commit()
    db.refresh(subject)
    return subject


def delete_subject(db: Session, user_id: UUID, subject_id: UUID) -> None:
    subject = _get_user_subject(db, user_id, subject_id)
    db.delete(subject)
    db.commit()
