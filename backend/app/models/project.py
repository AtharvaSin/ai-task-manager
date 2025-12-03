"""Project database model for Project Intelligence feature."""

import enum
import uuid
from datetime import datetime
from typing import List, Optional, TYPE_CHECKING

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import UUID, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.task import Task
    from app.models.meeting import Meeting
    from app.models.project_chat import ProjectChatMessage
    from app.models.project_roadmap import ProjectRoadmap


class ProjectStatus(str, enum.Enum):
    """Project status enumeration."""

    IDEATION = "ideation"          # Initial exploration phase
    PLANNING = "planning"          # Roadmap being developed
    IN_PROGRESS = "in_progress"    # Active execution
    ON_HOLD = "on_hold"            # Paused
    COMPLETED = "completed"        # Done
    ARCHIVED = "archived"          # Hidden from main view


class Project(Base):
    """Project model for organizing work around ideas and goals."""

    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # Foreign key to user
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )

    # Core fields
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    goals: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # What user wants to achieve
    status: Mapped[ProjectStatus] = mapped_column(
        Enum(
            ProjectStatus,
            name='projectstatus',
            create_constraint=False,
            native_enum=True,
            values_callable=lambda x: [e.value for e in x]
        ),
        default=ProjectStatus.IDEATION, nullable=False
    )

    # AI-generated context (built through chat)
    ai_context_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # Condensed chat insights
    research_report: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)    # Structured research

    # Metadata
    color: Mapped[str] = mapped_column(String(7), default="#7C3AED", nullable=False)  # Project accent color
    icon: Mapped[str] = mapped_column(String(50), default="folder", nullable=False)   # Icon name

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="projects")
    chat_messages: Mapped[List["ProjectChatMessage"]] = relationship(
        "ProjectChatMessage", back_populates="project", cascade="all, delete-orphan"
    )
    roadmap: Mapped[Optional["ProjectRoadmap"]] = relationship(
        "ProjectRoadmap", back_populates="project", uselist=False, cascade="all, delete-orphan"
    )
    tasks: Mapped[List["Task"]] = relationship("Task", back_populates="project")
    meetings: Mapped[List["Meeting"]] = relationship("Meeting", back_populates="project")

    def __repr__(self) -> str:
        return f"<Project(id={self.id}, name='{self.name}', status={self.status})>"
