# Google Calendar Integration

> Sync meetings with Google Calendar.

**Last Updated:** 2024-11-30
**Status:** Planned

---

## Overview

This document outlines the planned Google Calendar integration for syncing meetings between the AI Task Manager and Google Calendar.

---

## Planned Features

| Feature | Priority | Description |
|---------|----------|-------------|
| Read Events | High | Fetch calendar events from Google |
| Create Events | High | Push meetings to Google Calendar |
| Update Events | Medium | Sync changes bidirectionally |
| Delete Events | Medium | Remove events from Google |
| Webhooks | Low | Real-time sync via push notifications |

---

## Prerequisites

### Google Cloud Setup

1. Create project in [Google Cloud Console](https://console.cloud.google.com/)
2. Enable Google Calendar API
3. Configure OAuth consent screen
4. Create OAuth 2.0 credentials
5. Set authorized redirect URIs

### Required Scopes

```python
GOOGLE_CALENDAR_SCOPES = [
    "https://www.googleapis.com/auth/calendar.readonly",
    "https://www.googleapis.com/auth/calendar.events"
]
```

---

## Planned Architecture

```mermaid
graph TB
    subgraph App["AI Task Manager"]
        A[Meeting Service]
        B[Google Calendar Service]
        C[Sync Service]
    end

    subgraph Google["Google Calendar API"]
        D[Events API]
        E[Webhooks]
    end

    A --> B
    B --> C
    C --> D
    E --> C
```

---

## API Endpoints (Planned)

### Check Connection Status

```http
GET /api/v1/integrations/google/calendar/status
```

**Response:**
```json
{
  "connected": true,
  "email": "user@gmail.com",
  "last_sync": "2024-11-30T10:00:00Z"
}
```

### Trigger Sync

```http
POST /api/v1/integrations/google/calendar/sync
```

**Response:**
```json
{
  "synced": 15,
  "created": 3,
  "updated": 2,
  "deleted": 0
}
```

### Get Google Events

```http
GET /api/v1/integrations/google/calendar/events
```

**Query Parameters:**
- `from_date` - Start date
- `to_date` - End date

### Push Meeting to Google

```http
POST /api/v1/meetings/{id}/push-to-google
```

---

## Data Mapping

### Meeting → Google Event

| Meeting Field | Google Event Field |
|---------------|-------------------|
| `title` | `summary` |
| `datetime_start` | `start.dateTime` |
| `datetime_end` | `end.dateTime` |
| `location` | `location` |
| `notes` | `description` |

### Google Event → Meeting

| Google Event Field | Meeting Field |
|-------------------|---------------|
| `id` | `google_event_id` (new field) |
| `summary` | `title` |
| `start.dateTime` | `datetime_start` |
| `end.dateTime` | `datetime_end` |
| `location` | `location` |
| `description` | `notes` |

---

## Service Implementation (Planned)

```python
# app/services/google_calendar_service.py

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

class GoogleCalendarService:
    def __init__(self, credentials: Credentials):
        self.service = build('calendar', 'v3', credentials=credentials)

    def list_events(
        self,
        time_min: datetime,
        time_max: datetime,
        max_results: int = 100
    ) -> List[Dict]:
        """Fetch events from Google Calendar."""
        events_result = self.service.events().list(
            calendarId='primary',
            timeMin=time_min.isoformat() + 'Z',
            timeMax=time_max.isoformat() + 'Z',
            maxResults=max_results,
            singleEvents=True,
            orderBy='startTime'
        ).execute()
        return events_result.get('items', [])

    def create_event(self, event_data: Dict) -> Dict:
        """Create event in Google Calendar."""
        event = self.service.events().insert(
            calendarId='primary',
            body=event_data
        ).execute()
        return event

    def update_event(self, event_id: str, event_data: Dict) -> Dict:
        """Update existing event."""
        event = self.service.events().update(
            calendarId='primary',
            eventId=event_id,
            body=event_data
        ).execute()
        return event

    def delete_event(self, event_id: str) -> None:
        """Delete event from Google Calendar."""
        self.service.events().delete(
            calendarId='primary',
            eventId=event_id
        ).execute()
```

---

## Sync Logic (Planned)

### Initial Sync

```python
async def initial_sync(user_id: str):
    """Import all Google Calendar events."""
    google_events = google_service.list_events(
        time_min=datetime.now() - timedelta(days=30),
        time_max=datetime.now() + timedelta(days=90)
    )

    for event in google_events:
        meeting = convert_google_to_meeting(event)
        meeting.user_id = user_id
        meeting.google_event_id = event['id']
        db.add(meeting)

    db.commit()
```

### Incremental Sync

```python
async def incremental_sync(user_id: str, sync_token: str):
    """Sync only changed events since last sync."""
    changes = google_service.list_events_with_sync_token(sync_token)

    for event in changes:
        if event.get('status') == 'cancelled':
            # Delete locally
            delete_meeting_by_google_id(event['id'])
        else:
            # Create or update
            upsert_meeting(event)
```

### Conflict Resolution

| Scenario | Resolution |
|----------|------------|
| Both modified | Prefer Google (authoritative) |
| Local only | Push to Google |
| Google only | Pull to local |
| Same changes | No action |

---

## Database Changes (Planned)

### Meeting Model Updates

```python
class Meeting(Base):
    # ... existing fields ...

    # New fields for sync
    google_event_id: Mapped[Optional[str]] = mapped_column(
        String(255),
        unique=True,
        nullable=True
    )
    google_sync_token: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )
    last_synced_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
```

---

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `401 Unauthorized` | Token expired | Refresh access token |
| `403 Forbidden` | Insufficient permissions | Re-authenticate with scopes |
| `404 Not Found` | Event deleted externally | Remove local copy |
| `409 Conflict` | Concurrent modification | Fetch latest, retry |
| `429 Rate Limited` | Too many requests | Exponential backoff |

---

## Security Considerations

- Store refresh tokens encrypted
- Use short-lived access tokens
- Implement token rotation
- Audit sync operations
- Allow users to disconnect

---

## Related Documentation

- [Integrations Overview](overview.md)
- [Google OAuth2](google-oauth.md)
- [Meetings API](/docs/api/meetings-api.md)
- [Roadmap: Google Integration](/docs/roadmap/phase-3-google.md)
