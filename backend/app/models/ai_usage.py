"""AI Usage tracking database model."""

import enum
from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, Enum, Float, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class AIProviderEnum(str, enum.Enum):
    """AI Provider enumeration."""

    OPENAI = "openai"
    GEMINI = "gemini"
    CLAUDE = "claude"


class AIFeatureEnum(str, enum.Enum):
    """AI Feature type enumeration."""

    TASK_PARSING = "task_parsing"
    JOURNAL_SUMMARY = "journal_summary"
    JOURNAL_ANALYSIS = "journal_analysis"
    DAILY_PLAN = "daily_plan"
    WEEKLY_SUMMARY = "weekly_summary"
    MOOD_ANALYSIS = "mood_analysis"


class AIUsage(Base):
    """Model for tracking AI API usage and costs."""

    __tablename__ = "ai_usage"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    provider: Mapped[AIProviderEnum] = mapped_column(
        Enum(AIProviderEnum), nullable=False, index=True
    )
    feature_type: Mapped[AIFeatureEnum] = mapped_column(
        Enum(AIFeatureEnum), nullable=False, index=True
    )
    model_used: Mapped[str] = mapped_column(String(100), nullable=False)
    tokens_input: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    tokens_output: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    cost_estimate: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    request_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False, index=True
    )

    def __repr__(self) -> str:
        return (
            f"<AIUsage(id={self.id}, provider={self.provider.value}, "
            f"feature={self.feature_type.value}, tokens={self.tokens_input + self.tokens_output})>"
        )

    @property
    def total_tokens(self) -> int:
        """Get total tokens used."""
        return self.tokens_input + self.tokens_output
