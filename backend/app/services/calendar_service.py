from datetime import datetime, timedelta, timezone
from typing import List, Optional
from uuid import UUID
from sqlalchemy.orm import Session, joinedload

from app.models.assessment import Assessment
from app.models.review import Review
from app.models.study_session import StudySession
from app.models.task import Task
from app.models.topic import Topic
from app.schemas.calendar import CalendarEvent


def get_calendar_events(
    db: Session,
    user_id: UUID,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
) -> List[CalendarEvent]:
    events: List[CalendarEvent] = []

    task_query = (
        db.query(Task)
        .options(joinedload(Task.subject))
        .filter(Task.user_id == user_id, Task.due_date.isnot(None))
    )
    if start_date:
        task_query = task_query.filter(Task.due_date >= start_date)
    if end_date:
        task_query = task_query.filter(Task.due_date <= end_date)

    for task in task_query.all():
        events.append(
            CalendarEvent(
                id=task.id,
                title=task.title,
                type="TASK",
                date=task.due_date,
                status=task.status,
                subject_name=task.subject.name if task.subject else None,
                color=task.subject.color if task.subject else None,
            )
        )

    session_query = (
        db.query(StudySession)
        .options(joinedload(StudySession.subject))
        .filter(StudySession.user_id == user_id)
    )
    if start_date:
        session_query = session_query.filter(StudySession.start_time >= start_date)
    if end_date:
        session_query = session_query.filter(StudySession.start_time <= end_date)

    for session in session_query.all():
        subject_name = session.subject.name if session.subject else "Sem disciplina"
        events.append(
            CalendarEvent(
                id=session.id,
                title=f"Estudo: {subject_name}",
                type="SESSION",
                date=session.start_time,
                end_date=session.end_time,
                subject_name=subject_name,
                color=session.subject.color if session.subject else None,
            )
        )

    assessment_query = (
        db.query(Assessment)
        .options(joinedload(Assessment.subject))
        .filter(Assessment.user_id == user_id, Assessment.date.isnot(None))
    )
    if start_date:
        assessment_query = assessment_query.filter(Assessment.date >= start_date)
    if end_date:
        assessment_query = assessment_query.filter(Assessment.date <= end_date)

    for assessment in assessment_query.all():
        events.append(
            CalendarEvent(
                id=assessment.id,
                title=f"{assessment.type}: {assessment.title}",
                type="ASSESSMENT",
                date=assessment.date,
                subject_name=assessment.subject.name if assessment.subject else None,
                color=assessment.subject.color if assessment.subject else None,
            )
        )

    review_query = (
        db.query(Review)
        .options(joinedload(Review.topic).joinedload(Topic.subject))
        .filter(Review.user_id == user_id)
    )
    if start_date:
        review_query = review_query.filter(Review.due_date >= start_date)
    if end_date:
        review_query = review_query.filter(Review.due_date <= end_date)

    for review in review_query.all():
        topic_name = review.topic.name if review.topic else "Conteúdo"
        subject = review.topic.subject if review.topic else None
        events.append(
            CalendarEvent(
                id=review.id,
                title=f"Revisão: {topic_name}",
                type="REVIEW",
                date=review.due_date,
                status=review.status,
                subject_name=subject.name if subject else None,
                color=subject.color if subject else None,
            )
        )

    events.sort(key=lambda x: x.date)
    return events


def _ics_escape(value: str) -> str:
    return (
        value.replace("\\", "\\\\")
        .replace(";", "\\;")
        .replace(",", "\\,")
        .replace("\r\n", "\\n")
        .replace("\n", "\\n")
    )


def _format_ics_utc(dt: datetime) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    else:
        dt = dt.astimezone(timezone.utc)
    return dt.strftime("%Y%m%dT%H%M%SZ")


def generate_ics_calendar(db: Session, user_id: UUID) -> str:
    now_stamp = _format_ics_utc(datetime.now(timezone.utc))
    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//StudyApp//Plataforma de Estudos//PT-BR",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
    ]

    assessments = (
        db.query(Assessment)
        .options(joinedload(Assessment.subject))
        .filter(Assessment.user_id == user_id, Assessment.date.isnot(None))
        .order_by(Assessment.date.asc())
        .all()
    )

    for assessment in assessments:
        subject_label = assessment.subject.name if assessment.subject else "Disciplina"
        summary = f"[{assessment.type}] {assessment.title} ({subject_label})"
        dt_start = _format_ics_utc(assessment.date)
        dt_end = _format_ics_utc(assessment.date + timedelta(hours=2))
        lines.extend(
            [
                "BEGIN:VEVENT",
                f"UID:assessment-{assessment.id}@studyapp.local",
                f"DTSTAMP:{now_stamp}",
                f"DTSTART:{dt_start}",
                f"DTEND:{dt_end}",
                f"SUMMARY:{_ics_escape(summary)}",
                f"DESCRIPTION:{_ics_escape(f'Disciplina: {subject_label} | Peso: {assessment.weight}')}",
                "END:VEVENT",
            ]
        )

    tasks = (
        db.query(Task)
        .options(joinedload(Task.subject))
        .filter(Task.user_id == user_id, Task.due_date.isnot(None))
        .order_by(Task.due_date.asc())
        .all()
    )

    for task in tasks:
        subject_label = task.subject.name if task.subject else "Geral"
        summary = f"[Tarefa] {task.title} ({subject_label})"
        dt_start = _format_ics_utc(task.due_date)
        duration_minutes = task.estimated_duration or 60
        dt_end = _format_ics_utc(task.due_date + timedelta(minutes=duration_minutes))
        description_parts = [f"Disciplina: {subject_label}", f"Prioridade: {task.priority}", f"Status: {task.status}"]
        if task.description:
            description_parts.append(task.description)
        lines.extend(
            [
                "BEGIN:VEVENT",
                f"UID:task-{task.id}@studyapp.local",
                f"DTSTAMP:{now_stamp}",
                f"DTSTART:{dt_start}",
                f"DTEND:{dt_end}",
                f"SUMMARY:{_ics_escape(summary)}",
                f"DESCRIPTION:{_ics_escape(' | '.join(description_parts))}",
                "END:VEVENT",
            ]
        )

    lines.append("END:VCALENDAR")
    return "\r\n".join(lines) + "\r\n"
