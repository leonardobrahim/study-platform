from datetime import datetime, timedelta, timezone
from uuid import UUID
from sqlalchemy import case, func
from sqlalchemy.orm import Session, joinedload, selectinload

from app.models.assessment import Assessment
from app.models.review import Review
from app.models.semester import Semester
from app.models.study_session import StudySession
from app.models.subject import Subject
from app.models.task import Task
from app.models.topic import Topic
from app.schemas.dashboard import (
    DashboardResponse,
    HeatmapDay,
    PriorityStudyItem,
    ReviewsSummary,
    SessionSummary,
    StudyTimeByDay,
    StudyTimeBySubject,
    SubjectProgress,
    TaskSummary,
)


def _compute_heatmap_level(seconds: int) -> int:
    if seconds <= 0:
        return 0
    if seconds < 1800:  # < 30 min
        return 1
    if seconds < 3600:  # 30-60 min
        return 2
    if seconds < 7200:  # 1-2h
        return 3
    return 4


def _build_study_queue(
    db: Session,
    user_id: UUID,
    now: datetime,
    today_start: datetime,
    today_end: datetime,
) -> list[PriorityStudyItem]:
    scored_items: list[tuple[int, datetime, PriorityStudyItem]] = []

    pending_reviews = (
        db.query(Review)
        .options(joinedload(Review.topic).joinedload(Topic.subject))
        .filter(Review.user_id == user_id, Review.status == "PENDING")
        .order_by(Review.due_date.asc())
        .limit(10)
        .all()
    )
    for review in pending_reviews:
        due = review.due_date
        if due.tzinfo is None:
            due = due.replace(tzinfo=timezone.utc)
        if due <= today_end:
            is_overdue = due < today_start
            score = 100 if is_overdue else 85
            subject = review.topic.subject if review.topic else None
            scored_items.append(
                (
                    score,
                    due,
                    PriorityStudyItem(
                        id=review.id,
                        kind="REVIEW",
                        title=review.topic.name if review.topic else "Revisão",
                        subtitle=f"Revisão #{review.review_number} • {subject.name if subject else 'Geral'}",
                        urgency_label="Revisão atrasada" if is_overdue else "Revisão hoje",
                        subject_id=subject.id if subject else None,
                        subject_name=subject.name if subject else None,
                        subject_color=subject.color if subject else None,
                        topic_id=review.topic_id,
                        due_date=review.due_date,
                    ),
                )
            )

    seven_days_end = today_end + timedelta(days=7)
    upcoming_assessments = (
        db.query(Assessment)
        .options(joinedload(Assessment.subject), selectinload(Assessment.topics))
        .filter(
            Assessment.user_id == user_id,
            Assessment.date.isnot(None),
            Assessment.date >= today_start,
            Assessment.date <= seven_days_end,
        )
        .order_by(Assessment.date.asc())
        .limit(8)
        .all()
    )
    for assessment in upcoming_assessments:
        due = assessment.date
        if due.tzinfo is None:
            due = due.replace(tzinfo=timezone.utc)
        days_until = max(0, (due.date() - now.date()).days)
        score = 95 - days_until * 3
        first_pending_topic = next(
            (t for t in assessment.topics if t.status != "COMPLETED"),
            assessment.topics[0] if assessment.topics else None,
        )
        urgency = (
            "Prova hoje!"
            if days_until == 0
            else "Prova amanhã"
            if days_until == 1
            else f"Em {days_until} dias"
        )
        scored_items.append(
            (
                score,
                due,
                PriorityStudyItem(
                    id=assessment.id,
                    kind="ASSESSMENT",
                    title=assessment.title,
                    subtitle=f"{assessment.type} • {assessment.subject.name if assessment.subject else 'Disciplina'}",
                    urgency_label=urgency,
                    subject_id=assessment.subject_id,
                    subject_name=assessment.subject.name if assessment.subject else None,
                    subject_color=assessment.subject.color if assessment.subject else None,
                    topic_id=first_pending_topic.id if first_pending_topic else None,
                    due_date=assessment.date,
                ),
            )
        )

    pending_tasks = (
        db.query(Task)
        .options(joinedload(Task.subject))
        .filter(Task.user_id == user_id, Task.status == "PENDING")
        .order_by(Task.due_date.asc().nullslast(), Task.created_at.desc())
        .limit(10)
        .all()
    )
    for task in pending_tasks:
        due = task.due_date
        if due is not None and due.tzinfo is None:
            due = due.replace(tzinfo=timezone.utc)
        if due is not None and due < today_start:
            score = 90
            urgency = "Tarefa atrasada"
        elif due is not None and due <= today_end:
            score = 80
            urgency = "Vence hoje"
        elif due is not None:
            days_until = max(1, (due.date() - now.date()).days)
            score = max(40, 75 - days_until * 2)
            urgency = f"Prazo em {days_until}d"
        else:
            score = 35 if task.priority == "HIGH" else 20
            urgency = "Prioridade alta" if task.priority == "HIGH" else "Sem prazo"

        if task.priority == "HIGH":
            score += 5

        scored_items.append(
            (
                score,
                due or (now + timedelta(days=365)),
                PriorityStudyItem(
                    id=task.id,
                    kind="TASK",
                    title=task.title,
                    subtitle=task.subject.name if task.subject else "Tarefa geral",
                    urgency_label=urgency,
                    subject_id=task.subject_id,
                    subject_name=task.subject.name if task.subject else None,
                    subject_color=task.subject.color if task.subject else None,
                    topic_id=task.topic_id,
                    due_date=task.due_date,
                ),
            )
        )

    scored_items.sort(key=lambda item: (-item[0], item[1]))
    return [item[2] for item in scored_items[:6]]


def build_dashboard_summary(db: Session, user_id: UUID) -> DashboardResponse:
    pending_tasks = (
        db.query(Task)
        .filter(Task.user_id == user_id, Task.status == "PENDING")
        .count()
    )

    next_tasks_db = (
        db.query(Task)
        .filter(Task.user_id == user_id, Task.status == "PENDING")
        .order_by(Task.due_date.asc().nullslast(), Task.created_at.desc())
        .limit(5)
        .all()
    )
    next_tasks = [
        TaskSummary(id=t.id, title=t.title, due_date=t.due_date)
        for t in next_tasks_db
    ]

    total_time = (
        db.query(func.sum(StudySession.duration))
        .filter(
            StudySession.user_id == user_id,
            StudySession.duration.is_not(None),
        )
        .scalar()
        or 0
    )

    recent_sessions_db = (
        db.query(StudySession, Subject.name)
        .join(Subject)
        .filter(StudySession.user_id == user_id)
        .order_by(StudySession.start_time.desc())
        .limit(3)
        .all()
    )
    recent_sessions = [
        SessionSummary(
            id=session.id,
            subject_name=subject_name,
            duration=session.duration,
            start_time=session.start_time,
        )
        for session, subject_name in recent_sessions_db
    ]

    subjects_progress = []
    active_subjects = (
        db.query(Subject)
        .join(Semester)
        .filter(Semester.user_id == user_id, Semester.status == "ACTIVE")
        .all()
    )

    total_topics_overall = 0
    completed_topics_overall = 0

    if active_subjects:
        subject_ids = [s.id for s in active_subjects]
        topics_stats = (
            db.query(
                Topic.subject_id,
                func.count(Topic.id).label("total"),
                func.sum(case((Topic.status == "COMPLETED", 1), else_=0)).label(
                    "completed"
                ),
            )
            .filter(Topic.subject_id.in_(subject_ids))
            .group_by(Topic.subject_id)
            .all()
        )

        stats_map = {
            row.subject_id: {"total": row.total, "completed": row.completed or 0}
            for row in topics_stats
        }

        for subject in active_subjects:
            stats = stats_map.get(subject.id, {"total": 0, "completed": 0})
            total_topics = stats["total"]
            completed_topics = stats["completed"]
            progress = (
                round((completed_topics / total_topics) * 100, 2)
                if total_topics > 0
                else 0.0
            )

            total_topics_overall += total_topics
            completed_topics_overall += completed_topics

            subjects_progress.append(
                SubjectProgress(
                    subject_id=subject.id,
                    name=subject.name,
                    color=subject.color,
                    progress_percentage=progress,
                )
            )

    overall_progress = (
        round((completed_topics_overall / total_topics_overall) * 100, 2)
        if total_topics_overall > 0
        else 0.0
    )

    study_time_by_subject_db = (
        db.query(Subject.name, Subject.color, func.sum(StudySession.duration))
        .join(StudySession)
        .filter(
            StudySession.user_id == user_id,
            StudySession.duration.is_not(None),
        )
        .group_by(Subject.id, Subject.name, Subject.color)
        .all()
    )
    study_time_by_subject = [
        StudyTimeBySubject(
            subject_name=row[0],
            color=row[1],
            time_seconds=int(row[2] or 0),
        )
        for row in study_time_by_subject_db
    ]

    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = today_start + timedelta(days=1)
    window_start = today_start - timedelta(days=6)

    study_time_by_day = {
        (window_start + timedelta(days=i)).strftime("%d/%m"): 0 for i in range(7)
    }

    heatmap_days_count = 91  # 13 weeks
    heatmap_start = today_start - timedelta(days=heatmap_days_count - 1)
    heatmap_totals = {
        (heatmap_start + timedelta(days=i)).strftime("%Y-%m-%d"): 0
        for i in range(heatmap_days_count)
    }

    sessions_heatmap = (
        db.query(StudySession.start_time, StudySession.duration)
        .filter(
            StudySession.user_id == user_id,
            StudySession.start_time >= heatmap_start,
            StudySession.duration.is_not(None),
        )
        .all()
    )

    for start_time, duration in sessions_heatmap:
        dur = int(duration or 0)
        iso_day = start_time.strftime("%Y-%m-%d")
        if iso_day in heatmap_totals:
            heatmap_totals[iso_day] += dur
        if start_time >= window_start:
            short_day = start_time.strftime("%d/%m")
            if short_day in study_time_by_day:
                study_time_by_day[short_day] += dur

    study_time_last_7_days_list = [
        StudyTimeByDay(date=k, time_seconds=v) for k, v in study_time_by_day.items()
    ]

    study_heatmap = [
        HeatmapDay(
            date=iso_day,
            time_seconds=secs,
            level=_compute_heatmap_level(secs),
        )
        for iso_day, secs in heatmap_totals.items()
    ]

    review_counts = (
        db.query(
            func.sum(
                case(
                    (
                        (Review.due_date >= today_start) & (Review.due_date < today_end),
                        1,
                    ),
                    else_=0,
                )
            ).label("pending_today"),
            func.sum(case((Review.due_date < today_start, 1), else_=0)).label(
                "overdue"
            ),
            func.sum(case((Review.due_date >= today_end, 1), else_=0)).label(
                "upcoming"
            ),
        )
        .filter(Review.user_id == user_id, Review.status == "PENDING")
        .first()
    )

    reviews_summary = ReviewsSummary(
        pending_today=int(review_counts.pending_today or 0) if review_counts else 0,
        overdue=int(review_counts.overdue or 0) if review_counts else 0,
        upcoming=int(review_counts.upcoming or 0) if review_counts else 0,
    )

    study_queue = _build_study_queue(db, user_id, now, today_start, today_end)

    return DashboardResponse(
        total_time_studied_seconds=int(total_time),
        pending_tasks_count=pending_tasks,
        overall_progress_percentage=overall_progress,
        subjects_progress=subjects_progress,
        next_tasks=next_tasks,
        recent_sessions=recent_sessions,
        study_time_by_subject=study_time_by_subject,
        study_time_last_7_days=study_time_last_7_days_list,
        reviews_summary=reviews_summary,
        study_queue=study_queue,
        study_heatmap=study_heatmap,
    )
