from datetime import datetime, timedelta, timezone
from typing import List, Optional
from uuid import UUID
from fastapi import HTTPException
from sqlalchemy.orm import Session, joinedload

from app.models.review import Review
from app.models.topic import Topic
from app.schemas.review import ReviewUpdate

BASE_INTERVALS = [1, 3, 7, 15, 30]


def _next_interval_index(current_interval_days: int, difficulty: Optional[str]) -> int:
    try:
        idx = BASE_INTERVALS.index(current_interval_days)
    except ValueError:
        idx = 0
        for i, days in enumerate(BASE_INTERVALS):
            if current_interval_days >= days:
                idx = i

    if difficulty == "EASY":
        return min(len(BASE_INTERVALS) - 1, idx + 2)
    if difficulty == "HARD":
        return max(0, idx - 1)
    return min(len(BASE_INTERVALS) - 1, idx + 1)


def schedule_review_for_topic(
    db: Session,
    user_id: UUID,
    topic_id: UUID,
    interval_days: Optional[int] = None,
    review_number: Optional[int] = None,
) -> Review:
    existing_pending = (
        db.query(Review)
        .filter(
            Review.user_id == user_id,
            Review.topic_id == topic_id,
            Review.status == "PENDING",
        )
        .first()
    )
    if existing_pending:
        return existing_pending

    last_completed = (
        db.query(Review)
        .filter(
            Review.user_id == user_id,
            Review.topic_id == topic_id,
            Review.status == "COMPLETED",
        )
        .order_by(Review.review_number.desc())
        .first()
    )

    if interval_days is None:
        if last_completed:
            next_idx = _next_interval_index(
                last_completed.interval_days,
                last_completed.difficulty,
            )
            interval_days = BASE_INTERVALS[next_idx]
        else:
            interval_days = BASE_INTERVALS[0]

    if review_number is None:
        review_number = (last_completed.review_number + 1) if last_completed else 1

    now = datetime.now(timezone.utc)
    new_review = Review(
        user_id=user_id,
        topic_id=topic_id,
        due_date=now + timedelta(days=interval_days),
        review_number=review_number,
        interval_days=interval_days,
        status="PENDING",
    )
    db.add(new_review)
    return new_review


def list_reviews(
    db: Session,
    user_id: UUID,
    status: Optional[str] = None,
) -> List[Review]:
    query = (
        db.query(Review)
        .options(joinedload(Review.topic).joinedload(Topic.subject))
        .filter(Review.user_id == user_id)
    )
    if status:
        query = query.filter(Review.status == status)
    return query.order_by(Review.due_date.asc()).all()


def update_review(
    db: Session,
    user_id: UUID,
    review_id: UUID,
    review_update: ReviewUpdate,
) -> Review:
    review = (
        db.query(Review)
        .options(joinedload(Review.topic).joinedload(Topic.subject))
        .filter(Review.id == review_id, Review.user_id == user_id)
        .first()
    )
    if not review:
        raise HTTPException(status_code=404, detail="Revisão não encontrada.")

    update_data = review_update.model_dump(exclude_unset=True)
    completing = (
        "status" in update_data
        and update_data["status"] == "COMPLETED"
        and review.status != "COMPLETED"
    )

    if "status" in update_data:
        if completing:
            update_data["completed_at"] = datetime.now(timezone.utc)
        elif update_data["status"] == "PENDING":
            update_data["completed_at"] = None

    for key, value in update_data.items():
        setattr(review, key, value)

    next_review_due_date = None
    if completing:
        next_idx = _next_interval_index(
            review.interval_days or BASE_INTERVALS[0],
            review.difficulty,
        )
        next_interval = BASE_INTERVALS[next_idx]
        next_review = schedule_review_for_topic(
            db=db,
            user_id=user_id,
            topic_id=review.topic_id,
            interval_days=next_interval,
            review_number=review.review_number + 1,
        )
        next_review_due_date = next_review.due_date

    db.commit()
    db.refresh(review)
    review.next_review_due_date = next_review_due_date
    return review
