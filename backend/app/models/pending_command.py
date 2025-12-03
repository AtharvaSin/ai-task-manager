"""Pending command model for storing unconfirmed chat commands."""

import enum
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import UUID, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class CommandType(str, enum.Enum):
    """Types of commands that can be executed from chat."""

    ADD_TASK = "add_task"
    ADD_MEETING = "add_meeting"
    ADD_JOURNAL = "add_journal"
    EDIT_ROADMAP = "edit_roadmap"
    ADD_PHASE = "add_phase"
    UPDATE_PHASE = "update_phase"
    DELETE_PHASE = "delete_phase"
    ADD_MILESTONE = "add_milestone"
    UPDATE_MILESTONE = "update_milestone"
    DELETE_MILESTONE = "delete_milestone"
    REORDER_PHASES = "reorder_phases"
    GENERATE_RESEARCH = "generate_research"
    QUERY = "query"  # Non-actionable, continue conversation


class CommandStatus(str, enum.Enum):
    """Status of a pending command."""

    PENDING = "pending"           # Awaiting user confirmation
    CONFIRMED = "confirmed"       # User confirmed, executing
    CANCELLED = "cancelled"       # User cancelled
    EXPIRED = "expired"           # Command expired (timeout)
    EXECUTED = "executed"         # Successfully executed
    FAILED = "failed"             # Execution failed


class PendingCommand(Base):
    """Model for storing pending chat commands awaiting confirmation."""

    __tablename__ = "pending_commands"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # Unique command identifier for frontend reference
    command_id: Mapped[str] = mapped_column(
        String(36), unique=True, nullable=False, index=True,
        default=lambda: str(uuid.uuid4())
    )

    # Foreign keys
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    project_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    chat_message_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("project_chat_messages.id", ondelete="SET NULL"), nullable=True
    )

    # Command details
    command_type: Mapped[CommandType] = mapped_column(
        Enum(CommandType), nullable=False
    )
    status: Mapped[CommandStatus] = mapped_column(
        Enum(CommandStatus), default=CommandStatus.PENDING, nullable=False
    )

    # Extracted parameters from the user's message
    extracted_params: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)

    # AI confidence score for command detection (0.0 - 1.0)
    confidence: Mapped[float] = mapped_column(nullable=False, default=0.0)

    # Original user message that triggered the command
    original_message: Mapped[str] = mapped_column(Text, nullable=False)

    # Preview text shown to user
    preview_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # User modifications (if they edited before confirming)
    user_modifications: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    # Result of execution (entity ID, error message, etc.)
    execution_result: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    confirmed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    executed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Relationships
    user = relationship("User")
    project = relationship("Project")
    chat_message = relationship("ProjectChatMessage")

    def __repr__(self) -> str:
        return f"<PendingCommand(id={self.id}, type={self.command_type}, status={self.status})>"

    def is_expired(self) -> bool:
        """Check if the command has expired."""
        return datetime.now(self.expires_at.tzinfo) > self.expires_at
