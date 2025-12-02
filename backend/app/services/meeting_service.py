"""Meeting CRUD service layer."""

from datetime import datetime
from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.meeting import Meeting
from app.schemas.meeting import MeetingCreate, MeetingUpdate


def get_meeting(db: Session, meeting_id: int) -> Optional[Meeting]:
    """Get a single meeting by ID."""
    return db.get(Meeting, meeting_id)


def get_meetings(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    from_date: Optional[datetime] = None,
    to_date: Optional[datetime] = None,
) -> List[Meeting]:
    """Get a list of meetings with optional date filtering."""
    query = select(Meeting)

    if from_date:
        query = query.where(Meeting.datetime_start >= from_date)
    if to_date:
        query = query.where(Meeting.datetime_start <= to_date)

    query = query.order_by(Meeting.datetime_start.asc()).offset(skip).limit(limit)
    return list(db.scalars(query).all())


def create_meeting(db: Session, meeting: MeetingCreate) -> Meeting:
    """Create a new meeting."""
    db_meeting = Meeting(**meeting.model_dump())
    db.add(db_meeting)
    db.commit()
    db.refresh(db_meeting)
    return db_meeting


def update_meeting(db: Session, meeting_id: int, meeting: MeetingUpdate) -> Optional[Meeting]:
    """Update an existing meeting."""
    db_meeting = get_meeting(db, meeting_id)
    if not db_meeting:
        return None

    update_data = meeting.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_meeting, field, value)

    db.commit()
    db.refresh(db_meeting)
    return db_meeting


def delete_meeting(db: Session, meeting_id: int) -> bool:
    """Delete a meeting by ID."""
    db_meeting = get_meeting(db, meeting_id)
    if not db_meeting:
        return False

    db.delete(db_meeting)
    db.commit()
    return True
