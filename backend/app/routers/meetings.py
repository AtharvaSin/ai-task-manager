"""Meeting API endpoints."""

from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.meeting import MeetingCreate, MeetingRead, MeetingUpdate
from app.services import meeting_service
from app.services.auto_sync_service import sync_meeting_to_google, delete_meeting_from_google

router = APIRouter(prefix="/meetings", tags=["Meetings"])


@router.post("/", response_model=MeetingRead, status_code=status.HTTP_201_CREATED)
def create_meeting(meeting: MeetingCreate, db: Session = Depends(get_db)):
    """Create a new meeting."""
    created_meeting = meeting_service.create_meeting(db, meeting)
    # Auto-sync to Google Calendar (non-blocking)
    sync_meeting_to_google(db, created_meeting)
    return created_meeting


@router.get("/", response_model=List[MeetingRead])
def list_meetings(
    skip: int = 0,
    limit: int = 100,
    from_date: Optional[datetime] = None,
    to_date: Optional[datetime] = None,
    db: Session = Depends(get_db),
):
    """Get a list of meetings with optional date filtering."""
    return meeting_service.get_meetings(
        db, skip=skip, limit=limit, from_date=from_date, to_date=to_date
    )


@router.get("/{meeting_id}", response_model=MeetingRead)
def get_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Get a single meeting by ID."""
    meeting = meeting_service.get_meeting(db, meeting_id)
    if not meeting:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Meeting with id {meeting_id} not found",
        )
    return meeting


@router.put("/{meeting_id}", response_model=MeetingRead)
def update_meeting(
    meeting_id: int, meeting: MeetingUpdate, db: Session = Depends(get_db)
):
    """Update an existing meeting."""
    updated_meeting = meeting_service.update_meeting(db, meeting_id, meeting)
    if not updated_meeting:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Meeting with id {meeting_id} not found",
        )
    # Auto-sync to Google Calendar (non-blocking)
    sync_meeting_to_google(db, updated_meeting)
    return updated_meeting


@router.delete("/{meeting_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Delete a meeting by ID."""
    # Delete from Google first (while we still have the meeting)
    delete_meeting_from_google(db, meeting_id)
    deleted = meeting_service.delete_meeting(db, meeting_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Meeting with id {meeting_id} not found",
        )
    return None
