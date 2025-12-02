"""Project chat message database model for AI context building."""

import enum
from datetime import datetime
from typing import Optional, TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.project import Project


class MessageRole(str, enum.Enum):
    """Chat message role enumeration."""

    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class ProjectChatMessage(Base):
    """Chat message model for project AI conversations."""

    __tablename__ = "project_chat_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # Foreign key to project
    project_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )

    # Message content
    role: Mapped[MessageRole] = mapped_column(
        Enum(
            MessageRole,
            name='messagerole',
            create_constraint=False,
            native_enum=True,
            values_callable=lambda x: [e.value for e in x]
        ),
        nullable=False
    )
    content: Mapped[str] = mapped_column(Text, nullable=False)

    # Condensation tracking - mark old messages as condensed into a summary
    is_condensed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    condensed_into_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("project_chat_messages.id", ondelete="SET NULL"), nullable=True
    )

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    # Relationships
    project: Mapped["Project"] = relationship("Project", back_populates="chat_messages")

    def __repr__(self) -> str:
        content_preview = self.content[:50] + "..." if len(self.content) > 50 else self.content
        return f"<ProjectChatMessage(id={self.id}, role={self.role}, content='{content_preview}')>"
