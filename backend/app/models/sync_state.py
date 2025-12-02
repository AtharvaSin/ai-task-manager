"""Sync state and logging models for Google synchronization."""

import enum
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class SyncEntityType(str, enum.Enum):
    """Type of entity being synchronized."""
    MEETING = "meeting"
    TASK = "task"

    def __str__(self) -> str:
        return self.value


class SyncDirection(str, enum.Enum):
    """Direction of synchronization."""
    LOCAL_TO_GOOGLE = "local_to_google"
    GOOGLE_TO_LOCAL = "google_to_local"
    BIDIRECTIONAL = "bidirectional"

    def __str__(self) -> str:
        return self.value


class SyncStatus(str, enum.Enum):
    """Status of a sync operation."""
    SYNCED = "synced"
    PENDING = "pending"
    CONFLICT = "conflict"
    ERROR = "error"

    def __str__(self) -> str:
        return self.value


class ConflictResolution(str, enum.Enum):
    """Conflict resolution strategy."""
    NEWEST_WINS = "newest_wins"
    LOCAL_WINS = "local_wins"
    GOOGLE_WINS = "google_wins"
    MANUAL = "manual"

    def __str__(self) -> str:
        return self.value


class SyncState(Base):
    """Track sync state for each local/Google entity pair."""

    __tablename__ = "sync_states"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # User context - legacy string ID (for backward compatibility)
    user_id: Mapped[str] = mapped_column(String(255), nullable=False, index=True)

    # User UUID foreign key (preferred - use this for new code)
    user_uuid: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True
    )

    # Entity identification
    entity_type: Mapped[SyncEntityType] = mapped_column(
        Enum(
            SyncEntityType,
            name="syncentitytype",
            values_callable=lambda x: [e.value for e in x]
        ),
        nullable=False
    )
    local_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    google_id: Mapped[str] = mapped_column(String(255), nullable=False, index=True)

    # Google metadata for change detection
    google_etag: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    google_updated: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Local metadata for change detection
    local_updated: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Sync metadata
    sync_status: Mapped[SyncStatus] = mapped_column(
        Enum(
            SyncStatus,
            name="syncstatus",
            values_callable=lambda x: [e.value for e in x]
        ),
        default=SyncStatus.SYNCED, nullable=False
    )
    sync_direction: Mapped[SyncDirection] = mapped_column(
        Enum(
            SyncDirection,
            name="syncdirection",
            values_callable=lambda x: [e.value for e in x]
        ),
        default=SyncDirection.BIDIRECTIONAL, nullable=False
    )
    last_synced: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    # Conflict handling
    conflict_data: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON of conflict details

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    def __repr__(self) -> str:
        return f"<SyncState(id={self.id}, type={self.entity_type}, local={self.local_id}, google='{self.google_id}')>"


class SyncLog(Base):
    """Log of sync operations for auditing and debugging."""

    __tablename__ = "sync_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # User context - legacy string ID (for backward compatibility)
    user_id: Mapped[str] = mapped_column(String(255), nullable=False, index=True)

    # User UUID foreign key (preferred - use this for new code)
    user_uuid: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True
    )

    # Sync operation details
    sync_type: Mapped[SyncEntityType] = mapped_column(
        Enum(
            SyncEntityType,
            name="syncentitytype",
            values_callable=lambda x: [e.value for e in x]
        ),
        nullable=False
    )
    direction: Mapped[SyncDirection] = mapped_column(
        Enum(
            SyncDirection,
            name="syncdirection",
            values_callable=lambda x: [e.value for e in x]
        ),
        nullable=False
    )

    # Results
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Counts
    items_created_local: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    items_created_google: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    items_updated_local: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    items_updated_google: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    items_deleted_local: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    items_deleted_google: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    conflicts_detected: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    conflicts_resolved: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    errors_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Status
    success: Mapped[bool] = mapped_column(default=True, nullable=False)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Detailed results (JSON)
    details: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    # Timestamp
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    def __repr__(self) -> str:
        return f"<SyncLog(id={self.id}, type={self.sync_type}, success={self.success})>"

    @property
    def total_changes(self) -> int:
        """Get total number of changes made."""
        return (
            self.items_created_local + self.items_created_google +
            self.items_updated_local + self.items_updated_google +
            self.items_deleted_local + self.items_deleted_google
        )

    @property
    def duration_seconds(self) -> Optional[float]:
        """Get sync duration in seconds."""
        if self.completed_at and self.started_at:
            return (self.completed_at - self.started_at).total_seconds()
        return None
