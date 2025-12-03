"""Custom Plan Session database model for tracking wizard state."""

import uuid
from datetime import date, datetime, timedelta
from enum import Enum
from typing import Any, Dict, List, Optional

from sqlalchemy import Boolean, Date, DateTime, Integer, JSON, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class CustomPlanSession(Base):
    """Model for storing Custom Plan Builder wizard sessions.

    Sessions are temporary and expire after 24 hours.
    They track the wizard state as users progress through the 5 steps.
    """

    __tablename__ = "custom_plan_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    session_id: Mapped[str] = mapped_column(
        String(36), unique=True, index=True, nullable=False,
        default=lambda: str(uuid.uuid4())
    )
    plan_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)

    # Wizard state
    current_step: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    # User preference for energy-aware suggestions
    consider_energy: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Context data gathered in Step 1
    context_data: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON, nullable=True, default=dict
    )

    # User selections from Step 2 (task IDs)
    selected_tasks: Mapped[Optional[List[int]]] = mapped_column(
        JSON, nullable=True, default=list
    )

    # User selections from Step 3 (meeting configurations)
    selected_meetings: Mapped[Optional[List[Dict[str, Any]]]] = mapped_column(
        JSON, nullable=True, default=list
    )

    # AI-generated task suggestions with reasoning
    task_suggestions: Mapped[Optional[List[Dict[str, Any]]]] = mapped_column(
        JSON, nullable=True, default=list
    )

    # Generated plan from Step 4
    generated_plan: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON, nullable=True, default=dict
    )

    # Optimization notes explaining AI decisions
    optimization_notes: Mapped[Optional[List[str]]] = mapped_column(
        JSON, nullable=True, default=list
    )

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )
    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False,
        default=lambda: datetime.utcnow() + timedelta(hours=24)
    )

    def __repr__(self) -> str:
        return f"<CustomPlanSession(id={self.id}, session_id={self.session_id}, step={self.current_step})>"

    def is_expired(self) -> bool:
        """Check if the session has expired."""
        return datetime.utcnow() > self.expires_at.replace(tzinfo=None)

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for API response."""
        return {
            "id": self.id,
            "session_id": self.session_id,
            "plan_date": self.plan_date.isoformat() if self.plan_date else None,
            "current_step": self.current_step,
            "consider_energy": self.consider_energy,
            "context_data": self.context_data,
            "selected_tasks": self.selected_tasks,
            "selected_meetings": self.selected_meetings,
            "task_suggestions": self.task_suggestions,
            "generated_plan": self.generated_plan,
            "optimization_notes": self.optimization_notes,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "expires_at": self.expires_at.isoformat() if self.expires_at else None,
        }
