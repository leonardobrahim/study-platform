from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.calendar import CalendarEvent
from app.services import calendar_service

router = APIRouter()


@router.get("/", response_model=List[CalendarEvent])
def get_calendar_events(
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return calendar_service.get_calendar_events(
        db=db,
        user_id=current_user.id,
        start_date=start_date,
        end_date=end_date,
    )


@router.get("/export.ics")
def export_calendar_ics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ics_content = calendar_service.generate_ics_calendar(db=db, user_id=current_user.id)
    return Response(
        content=ics_content,
        media_type="text/calendar; charset=utf-8",
        headers={
            "Content-Disposition": 'attachment; filename="studyapp-calendario.ics"'
        },
    )
