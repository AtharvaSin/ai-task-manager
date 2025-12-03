"""Plan Template database model for reusable day plans."""

from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional

from sqlalchemy import DateTime, Integer, JSON, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class DayType(str, Enum):
    """Day type categories for plan templates."""
    FOCUS_DAY = "focus_day"
    HEAVY_MEETING_DAY = "heavy_meeting_day"
    LIGHT_DAY = "light_day"
    DEADLINE_DAY = "deadline_day"
    CUSTOM = "custom"


class PlanTemplate(Base):
    """Model for storing reusable plan templates.

    Templates allow users to save and reuse successful daily plan structures
    for similar types of days (e.g., focus days, heavy meeting days).
    """

    __tablename__ = "plan_templates"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # Template identification
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Day type category
    day_type: Mapped[DayType] = mapped_column(
        String(50), nullable=False, default=DayType.CUSTOM, index=True
    )

    # Template data structure (mirrors DailyPlan structure)
    template_data: Mapped[Dict[str, Any]] = mapped_column(
        JSON, nullable=False, default=dict
    )

    # Preferences snapshot used when template was created
    preferences: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON, nullable=True, default=dict
    )

    # Usage tracking
    times_used: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_used_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    def __repr__(self) -> str:
        return f"<PlanTemplate(id={self.id}, name={self.name}, type={self.day_type})>"

    def increment_usage(self) -> None:
        """Increment the usage counter and update last_used_at."""
        self.times_used += 1
        self.last_used_at = datetime.utcnow()

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for API response."""
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "day_type": self.day_type.value if isinstance(self.day_type, DayType) else self.day_type,
            "template_data": self.template_data,
            "preferences": self.preferences,
            "times_used": self.times_used,
            "last_used_at": self.last_used_at.isoformat() if self.last_used_at else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
