from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.study_session import (
    StudySessionFinish,
    StudySessionManual,
    StudySessionResponse,
    StudySessionStart,
)
from app.services import study_session_service

router = APIRouter()


@router.post("/start", response_model=StudySessionResponse, status_code=status.HTTP_201_CREATED)
def start_session(
    session_data: StudySessionStart,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return study_session_service.start_session(db, current_user.id, session_data)


@router.patch("/{session_id}/finish", response_model=StudySessionResponse)
def finish_session(
    session_id: UUID,
    finish_data: StudySessionFinish,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return study_session_service.finish_session(db, current_user.id, session_id, finish_data)


@router.get("/", response_model=List[StudySessionResponse])
def get_sessions(
    active_only: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return study_session_service.list_sessions(db, current_user.id, active_only=active_only)


@router.post("/manual", response_model=StudySessionResponse, status_code=status.HTTP_201_CREATED)
def create_manual_session(
    session_data: StudySessionManual,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return study_session_service.create_manual_session(db, current_user.id, session_data)


@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_session(
    session_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    study_session_service.delete_session(db, current_user.id, session_id)
    return None
