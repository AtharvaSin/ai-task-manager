"""Pydantic schemas for Meeting model."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class MeetingBase(BaseModel):
    """Base schema for Meeting with common fields."""

    title: str = Field(..., min_length=1, max_length=255)
    datetime_start: datetime
    datetime_end: Optional[datetime] = None
    location: Optional[str] = Field(None, max_length=255)
    notes: Optional[str] = None


class MeetingCreate(MeetingBase):
    """Schema for creating a new meeting."""

    pass


class MeetingUpdate(BaseModel):
    """Schema for updating an existing meeting."""

    title: Optional[str] = Field(None, min_length=1, max_length=255)
    datetime_start: Optional[datetime] = None
    datetime_end: Optional[datetime] = None
    location: Optional[str] = Field(None, max_length=255)
    notes: Optional[str] = None


class MeetingRead(MeetingBase):
    """Schema for reading a meeting."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
