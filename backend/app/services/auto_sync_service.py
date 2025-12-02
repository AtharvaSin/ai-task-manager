"""Auto-sync service for automatic Google sync on CRUD operations."""

import logging
from datetime import datetime
from typing import Optional

from sqlalchemy.orm import Session

from app.models.task import Task, TaskStatus
from app.models.meeting import Meeting
from app.models.google_credential import GoogleCredential
from app.models.sync_state import SyncState, SyncEntityType, SyncStatus
from app.integrations.google.auth import google_auth_service
from app.integrations.google.tasks import GoogleTasksClient
from app.integrations.google.calendar import GoogleCalendarClient

logger = logging.getLogger(__name__)

DEFAULT_USER_ID = "default-user"


def _get_google_credential(db: Session) -> Optional[GoogleCredential]:
    """Get active GoogleCredential for default user."""
    return db.query(GoogleCredential).filter(
        GoogleCredential.user_id == DEFAULT_USER_ID,
        GoogleCredential.is_active == True
    ).first()


def _get_sync_state(
    db: Session,
    entity_type: SyncEntityType,
    local_id: int
) -> Optional[SyncState]:
    """Get sync state for a local entity."""
    return db.query(SyncState).filter(
        SyncState.user_id == DEFAULT_USER_ID,
        SyncState.entity_type == entity_type,
        SyncState.local_id == local_id
    ).first()


def _create_sync_state(
    db: Session,
    entity_type: SyncEntityType,
    local_id: int,
    google_id: str,
    google_etag: Optional[str] = None,
    google_updated: Optional[str] = None,
) -> SyncState:
    """Create a new sync state record."""
    sync_state = SyncState(
        user_id=DEFAULT_USER_ID,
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
    db.add(sync_state)
    return sync_state


# =============================================================================
# Task Sync Functions
# =============================================================================


def sync_task_to_google(db: Session, task: Task) -> bool:
    """Sync a task to Google Tasks after create/update.

    Args:
        db: Database session.
        task: The Task instance to sync.

    Returns:
        True if sync succeeded, False otherwise.
    """
    try:
        google_cred = _get_google_credential(db)
        if not google_cred or not google_cred.sync_tasks_enabled:
            logger.debug("Google Tasks sync not enabled, skipping")
            return False

        credentials = google_auth_service.get_valid_credentials(db, DEFAULT_USER_ID)
        if not credentials:
            logger.warning("No valid Google credentials found")
            return False

        tasks_client = GoogleTasksClient(credentials)
        tasklist_id = google_cred.selected_tasklist_id or "@default"

        # Check if this task already exists in Google
        sync_state = _get_sync_state(db, SyncEntityType.TASK, task.id)

        if sync_state:
            # Update existing task in Google
            try:
                status = "completed" if task.status == TaskStatus.COMPLETED else "needsAction"
                tasks_client.update_task(
                    tasklist_id=tasklist_id,
                    task_id=sync_state.google_id,
                    title=task.title,
                    notes=task.description,
                    due_date=task.due_date,
                    status=status,
                )
                sync_state.last_synced = datetime.utcnow()
                sync_state.sync_status = SyncStatus.SYNCED
                db.commit()
                logger.info(f"Updated task {task.id} in Google Tasks")
                return True
            except Exception as e:
                logger.error(f"Failed to update task in Google: {e}")
                sync_state.sync_status = SyncStatus.ERROR
                db.commit()
                return False
        else:
            # Create new task in Google
            try:
                created_task = tasks_client.create_task(
                    tasklist_id=tasklist_id,
                    title=task.title,
                    notes=task.description,
                    due_date=task.due_date,
                )

                # If task is already completed, mark it as such
                if task.status == TaskStatus.COMPLETED:
                    tasks_client.complete_task(tasklist_id, created_task["id"])

                _create_sync_state(
                    db=db,
                    entity_type=SyncEntityType.TASK,
                    local_id=task.id,
                    google_id=created_task["id"],
                    google_etag=created_task.get("etag"),
                    google_updated=created_task.get("updated"),
                )
                db.commit()
                logger.info(f"Created task {task.id} in Google Tasks with ID {created_task['id']}")
                return True
            except Exception as e:
                logger.error(f"Failed to create task in Google: {e}")
                return False

    except Exception as e:
        logger.error(f"Error syncing task to Google: {e}")
        return False


def delete_task_from_google(db: Session, task_id: int) -> bool:
    """Delete a task from Google Tasks before local deletion.

    Args:
        db: Database session.
        task_id: The ID of the task being deleted.

    Returns:
        True if delete succeeded or task wasn't synced, False on error.
    """
    try:
        sync_state = _get_sync_state(db, SyncEntityType.TASK, task_id)
        if not sync_state:
            # Task was never synced to Google
            return True

        google_cred = _get_google_credential(db)
        if not google_cred or not google_cred.sync_tasks_enabled:
            # Just remove sync state
            db.delete(sync_state)
            db.commit()
            return True

        credentials = google_auth_service.get_valid_credentials(db, DEFAULT_USER_ID)
        if not credentials:
            db.delete(sync_state)
            db.commit()
            return True

        tasks_client = GoogleTasksClient(credentials)
        tasklist_id = google_cred.selected_tasklist_id or "@default"

        try:
            tasks_client.delete_task(tasklist_id, sync_state.google_id)
            logger.info(f"Deleted task {task_id} from Google Tasks")
        except Exception as e:
            logger.warning(f"Failed to delete task from Google (may already be deleted): {e}")

        # Always remove sync state
        db.delete(sync_state)
        db.commit()
        return True

    except Exception as e:
        logger.error(f"Error deleting task from Google: {e}")
        return False


# =============================================================================
# Meeting/Calendar Sync Functions
# =============================================================================


def sync_meeting_to_google(db: Session, meeting: Meeting) -> bool:
    """Sync a meeting to Google Calendar after create/update.

    Args:
        db: Database session.
        meeting: The Meeting instance to sync.

    Returns:
        True if sync succeeded, False otherwise.
    """
    try:
        google_cred = _get_google_credential(db)
        if not google_cred or not google_cred.sync_calendar_enabled:
            logger.debug("Google Calendar sync not enabled, skipping")
            return False

        credentials = google_auth_service.get_valid_credentials(db, DEFAULT_USER_ID)
        if not credentials:
            logger.warning("No valid Google credentials found")
            return False

        calendar_client = GoogleCalendarClient(credentials)
        calendar_id = google_cred.selected_calendar_id or "primary"

        # Check if this meeting already exists in Google
        sync_state = _get_sync_state(db, SyncEntityType.MEETING, meeting.id)

        if sync_state:
            # Update existing event in Google
            try:
                calendar_client.update_event(
                    calendar_id=calendar_id,
                    event_id=sync_state.google_id,
                    summary=meeting.title,
                    start_time=meeting.datetime_start,
                    end_time=meeting.datetime_end or meeting.datetime_start,
                    description=meeting.notes,
                    location=meeting.location,
                )
                sync_state.last_synced = datetime.utcnow()
                sync_state.sync_status = SyncStatus.SYNCED
                db.commit()
                logger.info(f"Updated meeting {meeting.id} in Google Calendar")
                return True
            except Exception as e:
                logger.error(f"Failed to update meeting in Google: {e}")
                sync_state.sync_status = SyncStatus.ERROR
                db.commit()
                return False
        else:
            # Create new event in Google
            try:
                created_event = calendar_client.create_event(
                    calendar_id=calendar_id,
                    summary=meeting.title,
                    start_time=meeting.datetime_start,
                    end_time=meeting.datetime_end or meeting.datetime_start,
                    description=meeting.notes,
                    location=meeting.location,
                )

                _create_sync_state(
                    db=db,
                    entity_type=SyncEntityType.MEETING,
                    local_id=meeting.id,
                    google_id=created_event["id"],
                    google_etag=created_event.get("etag"),
                    google_updated=created_event.get("updated"),
                )
                db.commit()
                logger.info(f"Created meeting {meeting.id} in Google Calendar with ID {created_event['id']}")
                return True
            except Exception as e:
                logger.error(f"Failed to create meeting in Google: {e}")
                return False

    except Exception as e:
        logger.error(f"Error syncing meeting to Google: {e}")
        return False


def delete_meeting_from_google(db: Session, meeting_id: int) -> bool:
    """Delete a meeting from Google Calendar before local deletion.

    Args:
        db: Database session.
        meeting_id: The ID of the meeting being deleted.

    Returns:
        True if delete succeeded or meeting wasn't synced, False on error.
    """
    try:
        sync_state = _get_sync_state(db, SyncEntityType.MEETING, meeting_id)
        if not sync_state:
            # Meeting was never synced to Google
            return True

        google_cred = _get_google_credential(db)
        if not google_cred or not google_cred.sync_calendar_enabled:
            # Just remove sync state
            db.delete(sync_state)
            db.commit()
            return True

        credentials = google_auth_service.get_valid_credentials(db, DEFAULT_USER_ID)
        if not credentials:
            db.delete(sync_state)
            db.commit()
            return True

        calendar_client = GoogleCalendarClient(credentials)
        calendar_id = google_cred.selected_calendar_id or "primary"

        try:
            calendar_client.delete_event(calendar_id, sync_state.google_id)
            logger.info(f"Deleted meeting {meeting_id} from Google Calendar")
        except Exception as e:
            logger.warning(f"Failed to delete meeting from Google (may already be deleted): {e}")

        # Always remove sync state
        db.delete(sync_state)
        db.commit()
        return True

    except Exception as e:
        logger.error(f"Error deleting meeting from Google: {e}")
        return False
