from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.subject import SubjectCreate, SubjectResponse, SubjectUpdate
from app.schemas.subject_overview import SubjectOverviewResponse
from app.services import subject_service

router = APIRouter()


@router.post("/", response_model=SubjectResponse, status_code=status.HTTP_201_CREATED)
def create_subject(
    subject: SubjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return subject_service.create_subject(db, current_user.id, subject)


@router.get("/", response_model=List[SubjectResponse])
def get_subjects(
    semester_id: Optional[UUID] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return subject_service.list_subjects(db, current_user.id, semester_id=semester_id)


@router.get("/{subject_id}/overview", response_model=SubjectOverviewResponse)
def get_subject_overview(
    subject_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return subject_service.get_subject_overview(db, current_user.id, subject_id)


@router.patch("/{subject_id}", response_model=SubjectResponse)
def update_subject(
    subject_id: UUID,
    subject_update: SubjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return subject_service.update_subject(db, current_user.id, subject_id, subject_update)


@router.delete("/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject(
    subject_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    subject_service.delete_subject(db, current_user.id, subject_id)
    return None
