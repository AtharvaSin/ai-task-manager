"""Pydantic schemas for Google integration."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# =============================================================================
# OAuth Schemas
# =============================================================================

class GoogleAuthURLResponse(BaseModel):
    """Response containing Google OAuth authorization URL."""

    authorization_url: str
    state: str


class GoogleCallbackRequest(BaseModel):
    """Request from Google OAuth callback."""

    code: str
    state: str


class GoogleConnectionStatus(BaseModel):
    """Google connection status for a user."""

    connected: bool
    email: Optional[str] = None
    sync_calendar_enabled: bool = False
    sync_tasks_enabled: bool = False
    selected_calendar_id: Optional[str] = None
    selected_tasklist_id: Optional[str] = None
    last_token_refresh: Optional[str] = None


# =============================================================================
# Calendar Schemas
# =============================================================================

class GoogleCalendar(BaseModel):
    """Schema for a Google Calendar."""

    id: str
    summary: str
    description: Optional[str] = None
    primary: bool = False
    background_color: Optional[str] = None
    access_role: Optional[str] = None


class GoogleCalendarList(BaseModel):
    """List of Google Calendars."""

    calendars: list[GoogleCalendar]


# =============================================================================
# Task List Schemas
# =============================================================================

class GoogleTaskList(BaseModel):
    """Schema for a Google Task List."""

    id: str
    title: str
    updated: Optional[str] = None


class GoogleTaskListList(BaseModel):
    """List of Google Task Lists."""

    task_lists: list[GoogleTaskList]


# =============================================================================
# Sync Schemas
# =============================================================================

class SyncSettingsUpdate(BaseModel):
    """Schema for updating sync settings."""

    sync_calendar_enabled: Optional[bool] = None
    sync_tasks_enabled: Optional[bool] = None
    selected_calendar_id: Optional[str] = None
    selected_tasklist_id: Optional[str] = None
    conflict_strategy: Optional[str] = Field(
        None,
        pattern="^(newest_wins|local_wins|google_wins|manual)$"
    )


class SyncTriggerRequest(BaseModel):
    """Request to trigger a sync operation."""

    sync_calendar: bool = True
    sync_tasks: bool = True


class SyncResultResponse(BaseModel):
    """Response from a sync operation."""

    success: bool
    created_local: int = 0
    created_google: int = 0
    updated_local: int = 0
    updated_google: int = 0
    deleted_local: int = 0
    deleted_google: int = 0
    conflicts: int = 0
    errors: list[str] = []


class FullSyncResponse(BaseModel):
    """Response from a full sync operation."""

    calendar: SyncResultResponse
    tasks: SyncResultResponse


class SyncStatusResponse(BaseModel):
    """Current sync status."""

    connected: bool
    email: Optional[str] = None
    calendar_sync_enabled: bool = False
    tasks_sync_enabled: bool = False
    last_calendar_sync: Optional[str] = None
    last_tasks_sync: Optional[str] = None
    pending_changes: int = 0


class SyncLogEntry(BaseModel):
    """A sync log entry."""

    id: int
    type: str
    direction: str
    started_at: str
    completed_at: Optional[str] = None
    success: bool
    total_changes: int
    errors_count: int
    error_message: Optional[str] = None


class SyncHistoryResponse(BaseModel):
    """Sync history response."""

    entries: list[SyncLogEntry]
