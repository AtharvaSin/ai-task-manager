"""Journal Insight database model."""

from datetime import datetime
from typing import Any, Dict, List, Optional

from sqlalchemy import DateTime, Float, ForeignKey, Integer, JSON, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class JournalInsight(Base):
    """Model for storing AI-generated journal insights."""

    __tablename__ = "journal_insights"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # Foreign key to journal entry (one-to-one relationship)
    journal_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("journals.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )

    # Analysis results
    themes: Mapped[Optional[List[str]]] = mapped_column(
        JSON, nullable=True, default=list
    )
    mood_score: Mapped[Optional[float]] = mapped_column(
        Float, nullable=True
    )  # 1-10 scale
    energy_indicators: Mapped[Optional[List[str]]] = mapped_column(
        JSON, nullable=True, default=list
    )
    action_suggestions: Mapped[Optional[List[str]]] = mapped_column(
        JSON, nullable=True, default=list
    )
    patterns_detected: Mapped[Optional[List[str]]] = mapped_column(
        JSON, nullable=True, default=list
    )

    # Full analysis response (for future reference)
    raw_analysis: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON, nullable=True, default=dict
    )

    # Metadata
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    # Relationship to journal (optional - depends on if you want lazy loading)
    # journal = relationship("Journal", back_populates="insight")

    def __repr__(self) -> str:
        return f"<JournalInsight(id={self.id}, journal_id={self.journal_id}, mood_score={self.mood_score})>"

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for API response."""
        return {
            "id": self.id,
            "journal_id": self.journal_id,
            "themes": self.themes,
            "mood_score": self.mood_score,
            "energy_indicators": self.energy_indicators,
            "action_suggestions": self.action_suggestions,
            "patterns_detected": self.patterns_detected,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
