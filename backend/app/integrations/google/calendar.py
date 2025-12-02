"""Google Calendar API client."""

from datetime import datetime, timedelta
from typing import Optional
from zoneinfo import ZoneInfo

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError


class GoogleCalendarClient:
    """Client for interacting with Google Calendar API."""

    def __init__(self, credentials: Credentials):
        """Initialize the Calendar client with OAuth credentials.

        Args:
            credentials: Valid Google OAuth2 credentials.
        """
        self.service = build("calendar", "v3", credentials=credentials)

    def list_calendars(self) -> list[dict]:
        """List all calendars accessible to the user.

        Returns:
            List of calendar dictionaries with id, summary, and primary status.
        """
        try:
            result = self.service.calendarList().list().execute()
            calendars = result.get("items", [])

            return [
                {
                    "id": cal.get("id"),
                    "summary": cal.get("summary"),
                    "description": cal.get("description"),
                    "primary": cal.get("primary", False),
                    "background_color": cal.get("backgroundColor"),
                    "access_role": cal.get("accessRole"),
                }
                for cal in calendars
            ]
        except HttpError as e:
            raise RuntimeError(f"Failed to list calendars: {e}")

    def list_events(
        self,
        calendar_id: str = "primary",
        time_min: Optional[datetime] = None,
        time_max: Optional[datetime] = None,
        max_results: int = 100,
        single_events: bool = True,
        order_by: str = "startTime",
    ) -> list[dict]:
        """List events from a calendar.

        Args:
            calendar_id: The calendar ID (default: primary).
            time_min: Start of time range (default: now).
            time_max: End of time range (default: 30 days from now).
            max_results: Maximum number of events to return.
            single_events: Expand recurring events into instances.
            order_by: Sort order (startTime or updated).

        Returns:
            List of event dictionaries.
        """
        if time_min is None:
            time_min = datetime.utcnow()
        if time_max is None:
            time_max = time_min + timedelta(days=30)

        try:
            result = self.service.events().list(
                calendarId=calendar_id,
                timeMin=time_min.isoformat() + "Z",
                timeMax=time_max.isoformat() + "Z",
                maxResults=max_results,
                singleEvents=single_events,
                orderBy=order_by,
            ).execute()

            return result.get("items", [])
        except HttpError as e:
            raise RuntimeError(f"Failed to list events: {e}")

    def get_event(self, calendar_id: str, event_id: str) -> dict:
        """Get a specific event by ID.

        Args:
            calendar_id: The calendar ID.
            event_id: The event ID.

        Returns:
            Event dictionary.
        """
        try:
            return self.service.events().get(
                calendarId=calendar_id,
                eventId=event_id
            ).execute()
        except HttpError as e:
            if e.resp.status == 404:
                raise ValueError(f"Event not found: {event_id}")
            raise RuntimeError(f"Failed to get event: {e}")

    def create_event(
        self,
        calendar_id: str,
        summary: str,
        start_time: datetime,
        end_time: datetime,
        description: Optional[str] = None,
        location: Optional[str] = None,
        timezone: str = "UTC",
        attendees: Optional[list[str]] = None,
    ) -> dict:
        """Create a new calendar event.

        Args:
            calendar_id: The calendar ID.
            summary: Event title.
            start_time: Event start time.
            end_time: Event end time.
            description: Optional event description.
            location: Optional event location.
            timezone: Timezone for the event (default: UTC).
            attendees: Optional list of attendee emails.

        Returns:
            Created event dictionary with ID.
        """
        event_body = {
            "summary": summary,
            "start": {
                "dateTime": start_time.isoformat(),
                "timeZone": timezone,
            },
            "end": {
                "dateTime": end_time.isoformat(),
                "timeZone": timezone,
            },
        }

        if description:
            event_body["description"] = description
        if location:
            event_body["location"] = location
        if attendees:
            event_body["attendees"] = [{"email": email} for email in attendees]

        try:
            return self.service.events().insert(
                calendarId=calendar_id,
                body=event_body
            ).execute()
        except HttpError as e:
            raise RuntimeError(f"Failed to create event: {e}")

    def update_event(
        self,
        calendar_id: str,
        event_id: str,
        summary: Optional[str] = None,
        start_time: Optional[datetime] = None,
        end_time: Optional[datetime] = None,
        description: Optional[str] = None,
        location: Optional[str] = None,
        timezone: str = "UTC",
    ) -> dict:
        """Update an existing calendar event.

        Args:
            calendar_id: The calendar ID.
            event_id: The event ID to update.
            summary: New event title (optional).
            start_time: New start time (optional).
            end_time: New end time (optional).
            description: New description (optional).
            location: New location (optional).
            timezone: Timezone for datetime values.

        Returns:
            Updated event dictionary.
        """
        try:
            # Get current event
            event = self.service.events().get(
                calendarId=calendar_id,
                eventId=event_id
            ).execute()

            # Update fields
            if summary is not None:
                event["summary"] = summary
            if description is not None:
                event["description"] = description
            if location is not None:
                event["location"] = location
            if start_time is not None:
                event["start"] = {
                    "dateTime": start_time.isoformat(),
                    "timeZone": timezone,
                }
            if end_time is not None:
                event["end"] = {
                    "dateTime": end_time.isoformat(),
                    "timeZone": timezone,
                }

            return self.service.events().update(
                calendarId=calendar_id,
                eventId=event_id,
                body=event
            ).execute()
        except HttpError as e:
            if e.resp.status == 404:
                raise ValueError(f"Event not found: {event_id}")
            raise RuntimeError(f"Failed to update event: {e}")

    def delete_event(self, calendar_id: str, event_id: str) -> bool:
        """Delete a calendar event.

        Args:
            calendar_id: The calendar ID.
            event_id: The event ID to delete.

        Returns:
            True if deleted successfully.
        """
        try:
            self.service.events().delete(
                calendarId=calendar_id,
                eventId=event_id
            ).execute()
            return True
        except HttpError as e:
            if e.resp.status == 404:
                # Already deleted
                return True
            raise RuntimeError(f"Failed to delete event: {e}")

    def get_events_updated_since(
        self,
        calendar_id: str,
        updated_min: datetime,
        max_results: int = 250,
    ) -> list[dict]:
        """Get events that have been updated since a specific time.

        Useful for incremental sync.

        Args:
            calendar_id: The calendar ID.
            updated_min: Minimum update timestamp.
            max_results: Maximum number of events.

        Returns:
            List of updated/deleted events.
        """
        try:
            result = self.service.events().list(
                calendarId=calendar_id,
                updatedMin=updated_min.isoformat() + "Z",
                maxResults=max_results,
                singleEvents=False,  # Include recurring event masters
                showDeleted=True,  # Include deleted events for sync
            ).execute()

            return result.get("items", [])
        except HttpError as e:
            raise RuntimeError(f"Failed to get updated events: {e}")

    def batch_create_events(
        self,
        calendar_id: str,
        events: list[dict]
    ) -> list[dict]:
        """Create multiple events in a batch.

        Args:
            calendar_id: The calendar ID.
            events: List of event dictionaries with required fields.

        Returns:
            List of created event dictionaries.
        """
        created_events = []

        for event_data in events:
            try:
                created = self.create_event(
                    calendar_id=calendar_id,
                    summary=event_data["summary"],
                    start_time=event_data["start_time"],
                    end_time=event_data["end_time"],
                    description=event_data.get("description"),
                    location=event_data.get("location"),
                    timezone=event_data.get("timezone", "UTC"),
                )
                created_events.append(created)
            except Exception as e:
                created_events.append({"error": str(e), "data": event_data})

        return created_events
