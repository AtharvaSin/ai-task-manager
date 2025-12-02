"""Google Calendar synchronization service."""

from datetime import datetime
from typing import Optional

from sqlalchemy.orm import Session

from app.models.meeting import Meeting
from app.models.sync_state import SyncState, SyncEntityType
from app.integrations.google.auth import GoogleAuthService
from app.integrations.google.mappers import (
    google_event_to_meeting,
    meeting_to_google_event,
    update_meeting_from_google,
    is_meeting_different,
)
from app.integrations.google.sync_base import BaseSyncService, SyncResult


class CalendarSyncService(BaseSyncService):
    """Service for bidirectional synchronization with Google Calendar."""

    def __init__(self, db: Session, auth_service: GoogleAuthService):
        """Initialize calendar sync service.

        Args:
            db: Database session.
            auth_service: Google auth service for credentials.
        """
        super().__init__(db, auth_service)

    def sync_calendar(self, user_id: str) -> SyncResult:
        """Synchronize meetings with Google Calendar.

        Args:
            user_id: The user's ID.

        Returns:
            SyncResult with operation counts.
        """
        result = SyncResult()
        started_at = datetime.utcnow()

        try:
            calendar_client, _ = self._get_clients(user_id)
            if not calendar_client:
                result.success = False
                result.errors.append("Google not connected")
                return result

            google_cred = self._get_google_credential(user_id)
            if not google_cred or not google_cred.sync_calendar_enabled:
                result.success = False
                result.errors.append("Calendar sync not enabled")
                return result

            calendar_id = google_cred.selected_calendar_id or "primary"

            # Get all Google events
            google_events = calendar_client.list_events(
                calendar_id=calendar_id,
                max_results=250,
            )
            google_events_by_id = {e["id"]: e for e in google_events}

            # Get all local meetings with Google IDs
            local_meetings = self.db.query(Meeting).all()

            # Get existing sync states
            sync_states = self.db.query(SyncState).filter(
                SyncState.user_id == user_id,
                SyncState.entity_type == SyncEntityType.MEETING,
            ).all()
            sync_by_google_id = {s.google_id: s for s in sync_states}
            sync_by_local_id = {s.local_id: s for s in sync_states}

            # Process Google events -> Local
            self._sync_google_to_local(
                user_id=user_id,
                calendar_client=calendar_client,
                calendar_id=calendar_id,
                google_events_by_id=google_events_by_id,
                sync_by_google_id=sync_by_google_id,
                result=result,
            )

            # Process Local meetings -> Google
            self._sync_local_to_google(
                user_id=user_id,
                calendar_client=calendar_client,
                calendar_id=calendar_id,
                local_meetings=local_meetings,
                sync_by_local_id=sync_by_local_id,
                result=result,
            )

            self.db.commit()

        except Exception as e:
            result.success = False
            result.errors.append(str(e))
            self.db.rollback()

        # Log the sync
        self._log_sync(user_id, SyncEntityType.MEETING, result, started_at)
        self.db.commit()

        return result

    def _sync_google_to_local(
        self,
        user_id: str,
        calendar_client,
        calendar_id: str,
        google_events_by_id: dict,
        sync_by_google_id: dict,
        result: SyncResult,
    ) -> None:
        """Sync events from Google to local database.

        Args:
            user_id: The user's ID.
            calendar_client: Google Calendar client.
            calendar_id: Google Calendar ID.
            google_events_by_id: Dict of Google events keyed by ID.
            sync_by_google_id: Dict of sync states keyed by Google ID.
            result: SyncResult to update.
        """
        for event_id, event in google_events_by_id.items():
            sync_state = sync_by_google_id.get(event_id)

            if sync_state:
                # Existing synced meeting - check for updates
                meeting = self.db.query(Meeting).get(sync_state.local_id)
                if meeting and is_meeting_different(meeting, event):
                    # Determine winner
                    winner = self._resolve_conflict(
                        meeting.updated_at,
                        event.get("updated"),
                    )

                    if winner == "google":
                        update_meeting_from_google(meeting, event)
                        result.updated_local += 1
                    else:
                        # Update Google with local version
                        calendar_client.update_event(
                            calendar_id,
                            event_id,
                            **meeting_to_google_event(meeting),
                        )
                        result.updated_google += 1

                    sync_state.last_synced = datetime.utcnow()
            else:
                # New event from Google - create locally
                meeting_data = google_event_to_meeting(event)
                meeting = Meeting(
                    title=meeting_data["title"],
                    datetime_start=meeting_data["datetime_start"],
                    datetime_end=meeting_data["datetime_end"],
                    location=meeting_data.get("location"),
                    notes=meeting_data.get("notes"),
                )
                self.db.add(meeting)
                self.db.flush()  # Get the ID

                self._create_sync_state(
                    user_id=user_id,
                    entity_type=SyncEntityType.MEETING,
                    local_id=meeting.id,
                    google_id=event_id,
                    google_etag=event.get("etag"),
                    google_updated=event.get("updated"),
                )
                result.created_local += 1

    def _sync_local_to_google(
        self,
        user_id: str,
        calendar_client,
        calendar_id: str,
        local_meetings: list,
        sync_by_local_id: dict,
        result: SyncResult,
    ) -> None:
        """Sync meetings from local database to Google.

        Args:
            user_id: The user's ID.
            calendar_client: Google Calendar client.
            calendar_id: Google Calendar ID.
            local_meetings: List of local Meeting objects.
            sync_by_local_id: Dict of sync states keyed by local ID.
            result: SyncResult to update.
        """
        for meeting in local_meetings:
            sync_state = sync_by_local_id.get(meeting.id)

            if not sync_state:
                # New local meeting - create on Google
                try:
                    event_data = meeting_to_google_event(meeting)
                    created_event = calendar_client.create_event(
                        calendar_id=calendar_id,
                        summary=event_data["summary"],
                        start_time=meeting.datetime_start,
                        end_time=meeting.datetime_end or meeting.datetime_start,
                        description=event_data.get("description"),
                        location=event_data.get("location"),
                    )

                    self._create_sync_state(
                        user_id=user_id,
                        entity_type=SyncEntityType.MEETING,
                        local_id=meeting.id,
                        google_id=created_event["id"],
                        google_etag=created_event.get("etag"),
                        google_updated=created_event.get("updated"),
                    )
                    result.created_google += 1
                except Exception as e:
                    result.errors.append(f"Failed to create event: {e}")
