"""Weekly Summary database model."""

from datetime import date, datetime
from typing import Any, Dict, List, Optional

from sqlalchemy import Date, DateTime, Float, Integer, JSON, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class WeeklySummary(Base):
    """Model for storing AI-generated weekly summaries."""

    __tablename__ = "weekly_summaries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    week_start: Mapped[date] = mapped_column(Date, nullable=False, unique=True, index=True)
    week_end: Mapped[date] = mapped_column(Date, nullable=False)

    # Task statistics
    tasks_completed: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    tasks_created: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    meetings_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    # Productivity score (0-100)
    productivity_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    # JSON analysis data
    tasks_analysis: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON, nullable=True, default=dict
    )
    time_analysis: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON, nullable=True, default=dict
    )
    mood_analysis: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON, nullable=True, default=dict
    )

    # Recommendations and highlights
    achievements: Mapped[Optional[List[str]]] = mapped_column(
        JSON, nullable=True, default=list
    )
    improvements: Mapped[Optional[List[str]]] = mapped_column(
        JSON, nullable=True, default=list
    )
    recommendations: Mapped[Optional[List[str]]] = mapped_column(
        JSON, nullable=True, default=list
    )

    # Raw summary text
    summary_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Metadata
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    def __repr__(self) -> str:
        return f"<WeeklySummary(id={self.id}, week_start={self.week_start})>"

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for API response."""
        return {
            "id": self.id,
            "week_start": self.week_start.isoformat() if self.week_start else None,
            "week_end": self.week_end.isoformat() if self.week_end else None,
            "tasks_completed": self.tasks_completed,
            "tasks_created": self.tasks_created,
            "meetings_count": self.meetings_count,
            "productivity_score": self.productivity_score,
            "tasks_analysis": self.tasks_analysis,
            "time_analysis": self.time_analysis,
            "mood_analysis": self.mood_analysis,
            "achievements": self.achievements,
            "improvements": self.improvements,
            "recommendations": self.recommendations,
            "summary_text": self.summary_text,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
