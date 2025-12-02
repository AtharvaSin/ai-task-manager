"""Journal CRUD service layer."""

from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.journal import Journal, Sentiment
from app.schemas.journal import JournalCreate, JournalUpdate


def get_journal(db: Session, journal_id: int) -> Optional[Journal]:
    """Get a single journal entry by ID."""
    return db.get(Journal, journal_id)


def get_journals(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    sentiment: Optional[Sentiment] = None,
) -> List[Journal]:
    """Get a list of journal entries with optional sentiment filtering."""
    query = select(Journal)

    if sentiment:
        query = query.where(Journal.sentiment == sentiment)

    query = query.order_by(Journal.created_at.desc()).offset(skip).limit(limit)
    return list(db.scalars(query).all())


def create_journal(db: Session, journal: JournalCreate) -> Journal:
    """Create a new journal entry."""
    db_journal = Journal(**journal.model_dump())
    db.add(db_journal)
    db.commit()
    db.refresh(db_journal)
    return db_journal


def update_journal(db: Session, journal_id: int, journal: JournalUpdate) -> Optional[Journal]:
    """Update an existing journal entry."""
    db_journal = get_journal(db, journal_id)
    if not db_journal:
        return None

    update_data = journal.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_journal, field, value)

    db.commit()
    db.refresh(db_journal)
    return db_journal


def update_journal_summary(
    db: Session, journal_id: int, summary: str, sentiment: Optional[Sentiment] = None
) -> Optional[Journal]:
    """Update a journal entry's AI-generated summary and sentiment."""
    db_journal = get_journal(db, journal_id)
    if not db_journal:
        return None

    db_journal.summary = summary
    if sentiment:
        db_journal.sentiment = sentiment

    db.commit()
    db.refresh(db_journal)
    return db_journal


def delete_journal(db: Session, journal_id: int) -> bool:
    """Delete a journal entry by ID."""
    db_journal = get_journal(db, journal_id)
    if not db_journal:
        return False

    db.delete(db_journal)
    db.commit()
    return True
