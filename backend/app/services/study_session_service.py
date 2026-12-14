from datetime import datetime, timedelta, timezone
from typing import List, Optional
from uuid import UUID
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.semester import Semester
from app.models.study_session import StudySession
from app.models.subject import Subject
from app.models.topic import Topic
from app.schemas.study_session import (
    StudySessionFinish,
    StudySessionManual,
    StudySessionStart,
)
from app.services import review_service


def _validate_subject_and_optional_topic(
    db: Session,
    user_id: UUID,
    subject_id: UUID,
    topic_id: Optional[UUID],
) -> Optional[Topic]:
    subject = (
        db.query(Subject)
        .join(Semester)
        .filter(Subject.id == subject_id, Semester.user_id == user_id)
        .first()
    )
    if not subject:
        raise HTTPException(status_code=404, detail="Disciplina não encontrada.")

    if topic_id:
        topic = (
            db.query(Topic)
            .filter(Topic.id == topic_id, Topic.subject_id == subject_id)
            .first()
        )
        if not topic:
            raise HTTPException(
                status_code=404,
                detail="Conteúdo não encontrado nesta disciplina.",
            )
        return topic
    return None


def _sync_topic_and_review(db: Session, user_id: UUID, topic_id: Optional[UUID]) -> None:
    if not topic_id:
        return
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if topic and topic.status == "NOT_STARTED":
        topic.status = "IN_PROGRESS"
    review_service.schedule_review_for_topic(db, user_id, topic_id)


def start_session(
    db: Session,
    user_id: UUID,
    session_data: StudySessionStart,
) -> StudySession:
    active_session = (
        db.query(StudySession)
        .filter(
            StudySession.user_id == user_id,
            StudySession.end_time.is_(None),
        )
        .first()
    )

    if active_session:
        raise HTTPException(
            status_code=400,
            detail="Você já tem uma sessão de estudo em andamento. Finalize-a primeiro.",
        )

    _validate_subject_and_optional_topic(
        db,
        user_id,
        session_data.subject_id,
        session_data.topic_id,
    )

    new_session = StudySession(
        user_id=user_id,
        subject_id=session_data.subject_id,
        topic_id=session_data.topic_id,
        start_time=datetime.now(timezone.utc),
    )

    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    return new_session


def finish_session(
    db: Session,
    user_id: UUID,
    session_id: UUID,
    finish_data: StudySessionFinish,
) -> StudySession:
    session = (
        db.query(StudySession)
        .filter(
            StudySession.id == session_id,
            StudySession.user_id == user_id,
            StudySession.end_time.is_(None),
        )
        .first()
    )

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Sessão ativa não encontrada ou já finalizada.",
        )

    session.end_time = datetime.now(timezone.utc)
    session.duration = finish_data.duration
    if finish_data.notes:
        session.notes = finish_data.notes

    _sync_topic_and_review(db, user_id, session.topic_id)

    db.commit()
    db.refresh(session)
    return session


def list_sessions(
    db: Session,
    user_id: UUID,
    active_only: bool = False,
) -> List[StudySession]:
    query = db.query(StudySession).filter(StudySession.user_id == user_id)

    if active_only:
        query = query.filter(StudySession.end_time.is_(None))

    return query.order_by(StudySession.start_time.desc()).all()


def create_manual_session(
    db: Session,
    user_id: UUID,
    session_data: StudySessionManual,
) -> StudySession:
    _validate_subject_and_optional_topic(
        db,
        user_id,
        session_data.subject_id,
        session_data.topic_id,
    )

    start_time = session_data.session_date or datetime.now(timezone.utc)
    duration_seconds = session_data.duration_minutes * 60
    end_time = start_time + timedelta(seconds=duration_seconds)

    new_session = StudySession(
        user_id=user_id,
        subject_id=session_data.subject_id,
        topic_id=session_data.topic_id,
        start_time=start_time,
        end_time=end_time,
        duration=duration_seconds,
        notes=session_data.notes,
    )
    db.add(new_session)
    _sync_topic_and_review(db, user_id, session_data.topic_id)
    db.commit()
    db.refresh(new_session)
    return new_session


def delete_session(
    db: Session,
    user_id: UUID,
    session_id: UUID,
) -> None:
    session = (
        db.query(StudySession)
        .filter(
            StudySession.id == session_id,
            StudySession.user_id == user_id,
        )
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Sessão de estudo não encontrada.")

    db.delete(session)
    db.commit()
