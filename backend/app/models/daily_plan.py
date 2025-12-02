"""Daily Plan database model."""

from datetime import date, datetime
from typing import Any, Dict, List, Optional

from sqlalchemy import Date, DateTime, JSON, Integer, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class DailyPlan(Base):
    """Model for storing AI-generated daily plans."""

    __tablename__ = "daily_plans"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    plan_date: Mapped[date] = mapped_column(Date, nullable=False, unique=True, index=True)

    # JSON fields for structured plan data
    plan_content: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON, nullable=True, default=dict
    )
    task_priorities: Mapped[Optional[List[int]]] = mapped_column(
        JSON, nullable=True, default=list
    )
    time_blocks: Mapped[Optional[List[Dict[str, Any]]]] = mapped_column(
        JSON, nullable=True, default=list
    )

    # Text recommendations
    energy_recommendations: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    focus_areas: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    breaks: Mapped[Optional[List[str]]] = mapped_column(JSON, nullable=True, default=list)

    # Metadata
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    def __repr__(self) -> str:
        return f"<DailyPlan(id={self.id}, date={self.plan_date})>"

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for API response."""
        return {
            "id": self.id,
            "plan_date": self.plan_date.isoformat() if self.plan_date else None,
            "plan_content": self.plan_content,
            "task_priorities": self.task_priorities,
            "time_blocks": self.time_blocks,
            "energy_recommendations": self.energy_recommendations,
            "focus_areas": self.focus_areas,
            "breaks": self.breaks,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
