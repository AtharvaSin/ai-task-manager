"""Pydantic schemas for Journal model."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.journal import Sentiment


class JournalBase(BaseModel):
    """Base schema for Journal with common fields."""

    content: str = Field(..., min_length=1)


class JournalCreate(JournalBase):
    """Schema for creating a new journal entry."""

    manual_mood_emoji: str = Field(..., max_length=10, description="Mood emoji selected by user")
    manual_mood_score: float = Field(..., ge=1.0, le=10.0, description="Mood score 1-10")


class JournalUpdate(BaseModel):
    """Schema for updating an existing journal entry."""

    content: Optional[str] = Field(None, min_length=1)
    manual_mood_emoji: Optional[str] = Field(None, max_length=10)
    manual_mood_score: Optional[float] = Field(None, ge=1.0, le=10.0)


class JournalRead(JournalBase):
    """Schema for reading a journal entry."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    summary: Optional[str] = None
    sentiment: Optional[Sentiment] = None
    manual_mood_emoji: Optional[str] = None
    manual_mood_score: Optional[float] = None
    created_at: datetime
    updated_at: datetime
