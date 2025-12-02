"""Google synchronization API endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.integrations.google.auth import google_auth_service
from app.integrations.google.sync import GoogleSyncService
from app.integrations.google.calendar import GoogleCalendarClient
from app.integrations.google.tasks import GoogleTasksClient
from app.schemas.google import (
    GoogleCalendarList,
    GoogleCalendar,
    GoogleTaskListList,
    GoogleTaskList,
    SyncSettingsUpdate,
    SyncTriggerRequest,
    SyncResultResponse,
    FullSyncResponse,
    SyncStatusResponse,
    SyncHistoryResponse,
    SyncLogEntry,
)
from app.models.google_credential import GoogleCredential

router = APIRouter(prefix="/sync", tags=["Google Sync"])

# Temporary user ID until auth is implemented
DEFAULT_USER_ID = "default-user"


def get_sync_service(db: Session = Depends(get_db)) -> GoogleSyncService:
    """Dependency to get sync service."""
    return GoogleSyncService(db, google_auth_service)


def get_google_credential(db: Session) -> GoogleCredential:
    """Get Google credential for current user."""
    cred = db.query(GoogleCredential).filter(
        GoogleCredential.user_id == DEFAULT_USER_ID,
        GoogleCredential.is_active == True,
    ).first()

    if not cred:
        raise HTTPException(
            status_code=404,
            detail="Google account not connected",
        )

    return cred


# =============================================================================
# Sync Operations
# =============================================================================

@router.post("/calendar", response_model=SyncResultResponse)
async def sync_calendar(
    db: Session = Depends(get_db),
    sync_service: GoogleSyncService = Depends(get_sync_service),
):
    """Trigger calendar synchronization."""
    result = sync_service.sync_calendar(DEFAULT_USER_ID)

    return SyncResultResponse(
        success=result.success,
        created_local=result.created_local,
        created_google=result.created_google,
        updated_local=result.updated_local,
        updated_google=result.updated_google,
        deleted_local=result.deleted_local,
        deleted_google=result.deleted_google,
        conflicts=result.conflicts,
        errors=result.errors,
    )


@router.post("/tasks", response_model=SyncResultResponse)
async def sync_tasks(
    db: Session = Depends(get_db),
    sync_service: GoogleSyncService = Depends(get_sync_service),
):
    """Trigger tasks synchronization."""
    result = sync_service.sync_tasks(DEFAULT_USER_ID)

    return SyncResultResponse(
        success=result.success,
        created_local=result.created_local,
        created_google=result.created_google,
        updated_local=result.updated_local,
        updated_google=result.updated_google,
        deleted_local=result.deleted_local,
        deleted_google=result.deleted_google,
        conflicts=result.conflicts,
        errors=result.errors,
    )


@router.post("/all", response_model=FullSyncResponse)
async def sync_all(
    request: SyncTriggerRequest = None,
    db: Session = Depends(get_db),
    sync_service: GoogleSyncService = Depends(get_sync_service),
):
    """Trigger full synchronization (calendar and tasks)."""
    if request is None:
        request = SyncTriggerRequest()

    result = sync_service.full_sync(DEFAULT_USER_ID)

    return FullSyncResponse(
        calendar=SyncResultResponse(**result["calendar"]),
        tasks=SyncResultResponse(**result["tasks"]),
    )


@router.get("/status", response_model=SyncStatusResponse)
async def get_sync_status(
    sync_service: GoogleSyncService = Depends(get_sync_service),
):
    """Get current sync status."""
    status = sync_service.get_sync_status(DEFAULT_USER_ID)
    return SyncStatusResponse(**status)


@router.get("/history", response_model=SyncHistoryResponse)
async def get_sync_history(
    limit: int = 10,
    sync_service: GoogleSyncService = Depends(get_sync_service),
):
    """Get sync history."""
    entries = sync_service.get_sync_history(DEFAULT_USER_ID, limit)
    return SyncHistoryResponse(
        entries=[SyncLogEntry(**entry) for entry in entries]
    )


# =============================================================================
# Settings
# =============================================================================

@router.put("/settings")
async def update_sync_settings(
    settings: SyncSettingsUpdate,
    db: Session = Depends(get_db),
):
    """Update sync settings."""
    cred = get_google_credential(db)

    if settings.sync_calendar_enabled is not None:
        cred.sync_calendar_enabled = settings.sync_calendar_enabled
    if settings.sync_tasks_enabled is not None:
        cred.sync_tasks_enabled = settings.sync_tasks_enabled
    if settings.selected_calendar_id is not None:
        cred.selected_calendar_id = settings.selected_calendar_id
    if settings.selected_tasklist_id is not None:
        cred.selected_tasklist_id = settings.selected_tasklist_id

    db.commit()

    return {"message": "Sync settings updated"}


# =============================================================================
# Google Resources
# =============================================================================

@router.get("/calendars", response_model=GoogleCalendarList)
async def list_google_calendars(
    db: Session = Depends(get_db),
):
    """List available Google Calendars."""
    credentials = google_auth_service.get_valid_credentials(db, DEFAULT_USER_ID)
    if not credentials:
        raise HTTPException(
            status_code=404,
            detail="Google account not connected",
        )

    client = GoogleCalendarClient(credentials)
    calendars = client.list_calendars()

    return GoogleCalendarList(
        calendars=[GoogleCalendar(**cal) for cal in calendars]
    )


@router.get("/tasklists", response_model=GoogleTaskListList)
async def list_google_tasklists(
    db: Session = Depends(get_db),
):
    """List available Google Task Lists."""
    credentials = google_auth_service.get_valid_credentials(db, DEFAULT_USER_ID)
    if not credentials:
        raise HTTPException(
            status_code=404,
            detail="Google account not connected",
        )

    client = GoogleTasksClient(credentials)
    task_lists = client.list_task_lists()

    return GoogleTaskListList(
        task_lists=[GoogleTaskList(**tl) for tl in task_lists]
    )
