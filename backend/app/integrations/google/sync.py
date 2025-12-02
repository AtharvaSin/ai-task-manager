"""Google synchronization engine for bidirectional sync.

This module provides the main GoogleSyncService class that orchestrates
synchronization between the local database and Google services.

The sync logic is split into specialized modules:
- sync_base.py: Base classes and shared utilities (SyncResult, BaseSyncService)
- calendar_sync.py: Google Calendar synchronization (CalendarSyncService)
- tasks_sync.py: Google Tasks synchronization (TasksSyncService)
"""

from datetime import datetime
from typing import Optional

from sqlalchemy.orm import Session

from app.models.sync_state import SyncState, SyncLog, SyncEntityType, SyncStatus
from app.integrations.google.auth import GoogleAuthService
from app.integrations.google.sync_base import BaseSyncService, SyncResult
from app.integrations.google.calendar_sync import CalendarSyncService
from app.integrations.google.tasks_sync import TasksSyncService


class GoogleSyncService(BaseSyncService):
    """Service for bidirectional synchronization with Google.

    This orchestrator delegates to specialized sync services for
    calendar and tasks synchronization while providing unified
    status and history tracking.
    """

    def __init__(self, db: Session, auth_service: GoogleAuthService):
        """Initialize sync service.

        Args:
            db: Database session.
            auth_service: Google auth service for credentials.
        """
        super().__init__(db, auth_service)
        self._calendar_sync = CalendarSyncService(db, auth_service)
        self._tasks_sync = TasksSyncService(db, auth_service)

    def sync_calendar(self, user_id: str) -> SyncResult:
        """Synchronize meetings with Google Calendar.

        Args:
            user_id: The user's ID.

        Returns:
            SyncResult with operation counts.
        """
        return self._calendar_sync.sync_calendar(user_id)

    def sync_tasks(self, user_id: str) -> SyncResult:
        """Synchronize tasks with Google Tasks.

        Args:
            user_id: The user's ID.

        Returns:
            SyncResult with operation counts.
        """
        return self._tasks_sync.sync_tasks(user_id)

    def full_sync(self, user_id: str) -> dict:
        """Perform full sync of both calendar and tasks.

        Args:
            user_id: The user's ID.

        Returns:
            Dictionary with calendar and tasks sync results.
        """
        calendar_result = self.sync_calendar(user_id)
        tasks_result = self.sync_tasks(user_id)

        return {
            "calendar": calendar_result.to_dict(),
            "tasks": tasks_result.to_dict(),
        }

    def get_sync_status(self, user_id: str) -> dict:
        """Get the current sync status for a user.

        Args:
            user_id: The user's ID.

        Returns:
            Dictionary with sync status information.
        """
        google_cred = self._get_google_credential(user_id)
        if not google_cred:
            return {
                "connected": False,
                "last_sync": None,
                "pending_changes": 0,
            }

        # Get last sync logs
        last_calendar_sync = self.db.query(SyncLog).filter(
            SyncLog.user_id == user_id,
            SyncLog.sync_type == SyncEntityType.MEETING,
        ).order_by(SyncLog.created_at.desc()).first()

        last_tasks_sync = self.db.query(SyncLog).filter(
            SyncLog.user_id == user_id,
            SyncLog.sync_type == SyncEntityType.TASK,
        ).order_by(SyncLog.created_at.desc()).first()

        # Count pending sync states
        pending_count = self.db.query(SyncState).filter(
            SyncState.user_id == user_id,
            SyncState.sync_status == SyncStatus.PENDING,
        ).count()

        return {
            "connected": True,
            "email": google_cred.google_email,
            "calendar_sync_enabled": google_cred.sync_calendar_enabled,
            "tasks_sync_enabled": google_cred.sync_tasks_enabled,
            "last_calendar_sync": (
                last_calendar_sync.completed_at.isoformat()
                if last_calendar_sync and last_calendar_sync.completed_at
                else None
            ),
            "last_tasks_sync": (
                last_tasks_sync.completed_at.isoformat()
                if last_tasks_sync and last_tasks_sync.completed_at
                else None
            ),
            "pending_changes": pending_count,
        }

    def get_sync_history(self, user_id: str, limit: int = 10) -> list[dict]:
        """Get sync history for a user.

        Args:
            user_id: The user's ID.
            limit: Maximum number of entries to return.

        Returns:
            List of sync log entries.
        """
        logs = self.db.query(SyncLog).filter(
            SyncLog.user_id == user_id,
        ).order_by(SyncLog.created_at.desc()).limit(limit).all()

        return [
            {
                "id": log.id,
                "type": log.sync_type.value,
                "direction": log.direction.value,
                "started_at": log.started_at.isoformat(),
                "completed_at": log.completed_at.isoformat() if log.completed_at else None,
                "success": log.success,
                "total_changes": log.total_changes,
                "errors_count": log.errors_count,
                "error_message": log.error_message,
            }
            for log in logs
        ]
