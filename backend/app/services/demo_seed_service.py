from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.models.assessment import Assessment
from app.models.review import Review
from app.models.semester import Semester
from app.models.study_session import StudySession
from app.models.subject import Subject
from app.models.task import Task
from app.models.topic import Topic
from app.models.user import User


def seed_demo_for_user(db: Session, user: User) -> dict:
    now = datetime.now(timezone.utc)

    semester = (
        db.query(Semester)
        .filter(Semester.user_id == user.id, Semester.name == "Semestre Atual")
        .first()
    )
    if not semester:
        semester = Semester(
            user_id=user.id,
            name="Semestre Atual",
            year=now.year,
            period=2 if now.month >= 7 else 1,
            status="ACTIVE",
        )
        db.add(semester)
        db.commit()
        db.refresh(semester)

    subjects_data = [
        {
            "name": "Cálculo III",
            "code": "MAT003",
            "professor": "Prof. Silva",
            "color": "#4f46e5",
            "description": "Integrais múltiplas e cálculo vetorial.",
        },
        {
            "name": "Física Moderna",
            "code": "FIS004",
            "professor": "Prof. Costa",
            "color": "#0ea5e9",
            "description": "Relatividade e mecânica quântica.",
        },
        {
            "name": "Estrutura de Dados",
            "code": "COMP001",
            "professor": "Prof. Santos",
            "color": "#10b981",
            "description": "Árvores, grafos e algoritmos de busca.",
        },
    ]

    created_subjects = []
    for s in subjects_data:
        subject = (
            db.query(Subject)
            .filter(Subject.semester_id == semester.id, Subject.name == s["name"])
            .first()
        )
        if not subject:
            subject = Subject(
                semester_id=semester.id,
                name=s["name"],
                code=s["code"],
                professor=s["professor"],
                color=s["color"],
                description=s["description"],
            )
            db.add(subject)
            db.commit()
            db.refresh(subject)
        created_subjects.append(subject)

    topics_data = {
        "Cálculo III": [
            {"name": "Integrais Duplas", "difficulty": "MEDIUM", "status": "COMPLETED"},
            {"name": "Integrais Triplas", "difficulty": "HARD", "status": "IN_PROGRESS"},
            {"name": "Teorema de Green", "difficulty": "HARD", "status": "NOT_STARTED"},
        ],
        "Física Moderna": [
            {"name": "Relatividade Restrita", "difficulty": "HARD", "status": "COMPLETED"},
            {"name": "Efeito Fotoelétrico", "difficulty": "MEDIUM", "status": "IN_PROGRESS"},
        ],
        "Estrutura de Dados": [
            {"name": "Árvores Binárias", "difficulty": "MEDIUM", "status": "COMPLETED"},
            {"name": "Árvores AVL", "difficulty": "HARD", "status": "NOT_STARTED"},
        ],
    }

    topics_by_subject: dict[str, list[Topic]] = {}
    for subject in created_subjects:
        subject_topics: list[Topic] = []
        for t in topics_data.get(subject.name, []):
            topic = (
                db.query(Topic)
                .filter(Topic.subject_id == subject.id, Topic.name == t["name"])
                .first()
            )
            if not topic:
                topic = Topic(
                    subject_id=subject.id,
                    name=t["name"],
                    difficulty=t["difficulty"],
                    status=t["status"],
                )
                db.add(topic)
                db.commit()
                db.refresh(topic)
            subject_topics.append(topic)
        topics_by_subject[subject.name] = subject_topics

    tasks_data = [
        {
            "title": "Lista de Integrais",
            "status": "COMPLETED",
            "priority": "HIGH",
            "subject_idx": 0,
            "days_offset": -1,
        },
        {
            "title": "Trabalho de Relatividade",
            "status": "PENDING",
            "priority": "HIGH",
            "subject_idx": 1,
            "days_offset": 2,
        },
        {
            "title": "Implementar Árvore Binária",
            "status": "PENDING",
            "priority": "MEDIUM",
            "subject_idx": 2,
            "days_offset": 5,
        },
    ]

    for t_data in tasks_data:
        subject = created_subjects[t_data["subject_idx"]]
        existing_task = (
            db.query(Task)
            .filter(Task.user_id == user.id, Task.title == t_data["title"])
            .first()
        )
        if not existing_task:
            task = Task(
                user_id=user.id,
                subject_id=subject.id,
                title=t_data["title"],
                status=t_data["status"],
                priority=t_data["priority"],
                due_date=now + timedelta(days=t_data["days_offset"]),
                completed_at=now if t_data["status"] == "COMPLETED" else None,
            )
            db.add(task)
            db.commit()

    assessments_data = [
        {
            "title": "Prova 1 - Cálculo III",
            "type": "PROVA",
            "days_offset": 4,
            "subject_idx": 0,
        },
        {
            "title": "Seminário de Mecânica Quântica",
            "type": "TRABALHO",
            "days_offset": 9,
            "subject_idx": 1,
        },
    ]

    for a_data in assessments_data:
        subject = created_subjects[a_data["subject_idx"]]
        existing_assessment = (
            db.query(Assessment)
            .filter(
                Assessment.user_id == user.id,
                Assessment.title == a_data["title"],
            )
            .first()
        )
        if not existing_assessment:
            assessment = Assessment(
                user_id=user.id,
                subject_id=subject.id,
                title=a_data["title"],
                type=a_data["type"],
                date=now + timedelta(days=a_data["days_offset"]),
            )
            assessment.topics = topics_by_subject.get(subject.name, [])[:2]
            db.add(assessment)
            db.commit()

    for idx, subject in enumerate(created_subjects):
        existing_session = (
            db.query(StudySession)
            .filter(
                StudySession.user_id == user.id,
                StudySession.subject_id == subject.id,
            )
            .first()
        )
        if not existing_session:
            start = now - timedelta(days=idx + 1, hours=2)
            duration_seconds = (60 + idx * 30) * 60
            end = start + timedelta(seconds=duration_seconds)
            session = StudySession(
                user_id=user.id,
                subject_id=subject.id,
                start_time=start,
                end_time=end,
                duration=duration_seconds,
                notes=f"Estudo inicial de {subject.name}",
            )
            db.add(session)
            db.commit()

    for subject in created_subjects:
        for topic in topics_by_subject.get(subject.name, []):
            if topic.status == "COMPLETED":
                existing_review = (
                    db.query(Review)
                    .filter(Review.user_id == user.id, Review.topic_id == topic.id)
                    .first()
                )
                if not existing_review:
                    db.add(
                        Review(
                            user_id=user.id,
                            topic_id=topic.id,
                            due_date=now,
                            review_number=1,
                            status="PENDING",
                        )
                    )
                    db.commit()

    return {
        "message": "Dados de demonstração populados com sucesso!",
        "semester_id": str(semester.id),
        "subjects_count": len(created_subjects),
    }
