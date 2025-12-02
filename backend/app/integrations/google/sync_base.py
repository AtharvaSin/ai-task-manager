"""Base classes and utilities for Google synchronization."""

from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional

from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.sync_state import (
    SyncState,
    SyncLog,
    SyncEntityType,
    SyncDirection,
    SyncStatus,
    ConflictResolution,
)
from app.models.google_credential import GoogleCredential
from app.integrations.google.auth import GoogleAuthService
from app.integrations.google.calendar import GoogleCalendarClient
from app.integrations.google.tasks import GoogleTasksClient
from app.integrations.google.mappers import get_newer_timestamp

settings = get_settings()


@dataclass
class SyncResult:
    """Result of a sync operation."""

    success: bool = True
    created_local: int = 0
    created_google: int = 0
    updated_local: int = 0
    updated_google: int = 0
    deleted_local: int = 0
    deleted_google: int = 0
    conflicts: int = 0
    errors: list[str] = field(default_factory=list)

    def to_dict(self) -> dict:
        """Convert to dictionary for API response."""
        return {
            "success": self.success,
            "created_local": self.created_local,
            "created_google": self.created_google,
            "updated_local": self.updated_local,
            "updated_google": self.updated_google,
            "deleted_local": self.deleted_local,
            "deleted_google": self.deleted_google,
            "conflicts": self.conflicts,
            "errors": self.errors,
        }


class BaseSyncService:
    """Base class for synchronization services with common utilities."""

    def __init__(
        self,
        db: Session,
        auth_service: GoogleAuthService,
    ):
        """Initialize sync service.

        Args:
            db: Database session.
            auth_service: Google auth service for credentials.
        """
        self.db = db
        self.auth_service = auth_service
        self.conflict_strategy = ConflictResolution(
            settings.google_sync_conflict_strategy
        )

    def _get_clients(
        self,
        user_id: str
    ) -> tuple[Optional[GoogleCalendarClient], Optional[GoogleTasksClient]]:
        """Get Google API clients for a user."""
        credentials = self.auth_service.get_valid_credentials(self.db, user_id)
        if not credentials:
            return None, None

        return (
            GoogleCalendarClient(credentials),
            GoogleTasksClient(credentials),
        )

    def _get_google_credential(self, user_id: str) -> Optional[GoogleCredential]:
        """Get GoogleCredential for a user."""
        return self.db.query(GoogleCredential).filter(
            GoogleCredential.user_id == user_id,
            GoogleCredential.is_active == True
        ).first()

    def _get_sync_state(
        self,
        user_id: str,
        entity_type: SyncEntityType,
        local_id: Optional[int] = None,
        google_id: Optional[str] = None,
    ) -> Optional[SyncState]:
        """Get sync state for an entity."""
        query = self.db.query(SyncState).filter(
            SyncState.user_id == user_id,
            SyncState.entity_type == entity_type,
        )

        if local_id:
            query = query.filter(SyncState.local_id == local_id)
        if google_id:
            query = query.filter(SyncState.google_id == google_id)

        return query.first()

    def _create_sync_state(
        self,
        user_id: str,
        entity_type: SyncEntityType,
        local_id: int,
        google_id: str,
        google_etag: Optional[str] = None,
        google_updated: Optional[str] = None,
    ) -> SyncState:
        """Create a new sync state record."""
        sync_state = SyncState(
            user_id=user_id,
            entity_type=entity_type,
            local_id=local_id,
            google_id=google_id,
            google_etag=google_etag,
            google_updated=datetime.fromisoformat(
                google_updated.replace("Z", "+00:00")
            ) if google_updated else None,
            sync_status=SyncStatus.SYNCED,
            last_synced=datetime.utcnow(),
        )
        self.db.add(sync_state)
        return sync_state

    def _log_sync(
        self,
        user_id: str,
        sync_type: SyncEntityType,
        result: SyncResult,
        started_at: datetime,
    ) -> SyncLog:
        """Log a sync operation."""
        log = SyncLog(
            user_id=user_id,
            sync_type=sync_type,
            direction=SyncDirection.BIDIRECTIONAL,
            started_at=started_at,
            completed_at=datetime.utcnow(),
            items_created_local=result.created_local,
            items_created_google=result.created_google,
            items_updated_local=result.updated_local,
            items_updated_google=result.updated_google,
            items_deleted_local=result.deleted_local,
            items_deleted_google=result.deleted_google,
            conflicts_detected=result.conflicts,
            conflicts_resolved=result.conflicts,
            errors_count=len(result.errors),
            success=result.success and len(result.errors) == 0,
            error_message="; ".join(result.errors) if result.errors else None,
        )
        self.db.add(log)
        return log

    def _resolve_conflict(
        self,
        local_updated: Optional[datetime],
        google_updated: Optional[str],
    ) -> str:
        """Resolve a sync conflict based on configured strategy.

        Returns:
            'local' or 'google' indicating the winner.
        """
        if self.conflict_strategy == ConflictResolution.LOCAL_WINS:
            return "local"
        elif self.conflict_strategy == ConflictResolution.GOOGLE_WINS:
            return "google"
        elif self.conflict_strategy == ConflictResolution.NEWEST_WINS:
            return get_newer_timestamp(local_updated, google_updated)
        else:
            return get_newer_timestamp(local_updated, google_updated)
