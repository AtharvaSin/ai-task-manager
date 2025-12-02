# Phase 3: Google Integration

> Detailed implementation plan for Google Calendar and Tasks integration.

**Last Updated:** 2024-11-30
**Target Version:** v0.3.0

---

## Overview

Integrate Google Calendar and Google Tasks to enable bidirectional synchronization, allowing users to manage their productivity across platforms seamlessly.

---

## Current State

### Planned Directory Structure

```
backend/app/integrations/google/
├── __init__.py
├── auth.py           # OAuth2 handling
├── calendar.py       # Google Calendar client
├── tasks.py          # Google Tasks client
├── sync.py           # Synchronization logic
└── models.py         # Sync state models
```

### Prerequisites

- Google Cloud Project
- OAuth 2.0 credentials
- Calendar API enabled
- Tasks API enabled
- Consent screen configured

---

## Google Cloud Setup

### 1. Create Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project: "AI Task Manager"
3. Enable APIs:
   - Google Calendar API
   - Google Tasks API

### 2. OAuth Consent Screen

**Configuration:**
- User Type: External
- App Name: AI Task Manager
- Scopes:
  - `https://www.googleapis.com/auth/calendar`
  - `https://www.googleapis.com/auth/calendar.events`
  - `https://www.googleapis.com/auth/tasks`
  - `https://www.googleapis.com/auth/tasks.readonly`

### 3. OAuth Credentials

1. Create OAuth 2.0 Client ID
2. Application Type: Web application
3. Authorized redirect URIs:
   - Development: `http://localhost:8000/api/v1/auth/google/callback`
   - Production: `https://your-domain.com/api/v1/auth/google/callback`

---

## OAuth2 Implementation

### Backend Auth Service

```python
# app/integrations/google/auth.py

from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from google.auth.transport.requests import Request
import os

class GoogleAuthService:
    SCOPES = [
        'https://www.googleapis.com/auth/calendar',
        'https://www.googleapis.com/auth/calendar.events',
        'https://www.googleapis.com/auth/tasks',
    ]

    def __init__(self):
        self.client_id = os.getenv("GOOGLE_CLIENT_ID")
        self.client_secret = os.getenv("GOOGLE_CLIENT_SECRET")
        self.redirect_uri = os.getenv("GOOGLE_REDIRECT_URI")

    def get_authorization_url(self, state: str) -> str:
        """Generate OAuth authorization URL."""
        flow = Flow.from_client_config(
            {
                "web": {
                    "client_id": self.client_id,
                    "client_secret": self.client_secret,
                    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                    "token_uri": "https://oauth2.googleapis.com/token",
                }
            },
            scopes=self.SCOPES,
            redirect_uri=self.redirect_uri
        )

        auth_url, _ = flow.authorization_url(
            access_type='offline',
            include_granted_scopes='true',
            state=state,
            prompt='consent'
        )

        return auth_url

    def exchange_code(self, code: str) -> dict:
        """Exchange authorization code for tokens."""
        flow = Flow.from_client_config(...)
        flow.fetch_token(code=code)

        credentials = flow.credentials
        return {
            "access_token": credentials.token,
            "refresh_token": credentials.refresh_token,
            "token_uri": credentials.token_uri,
            "expiry": credentials.expiry.isoformat(),
        }

    def refresh_credentials(self, refresh_token: str) -> Credentials:
        """Refresh expired credentials."""
        credentials = Credentials(
            token=None,
            refresh_token=refresh_token,
            token_uri="https://oauth2.googleapis.com/token",
            client_id=self.client_id,
            client_secret=self.client_secret
        )

        credentials.refresh(Request())
        return credentials
```

### Auth Endpoints

```python
# app/routers/auth.py

from fastapi import APIRouter, HTTPException
from fastapi.responses import RedirectResponse

router = APIRouter(prefix="/auth/google", tags=["Authentication"])

@router.get("/authorize")
async def authorize():
    """Start OAuth flow."""
    state = generate_state_token()
    auth_url = google_auth.get_authorization_url(state)
    return {"authorization_url": auth_url}

@router.get("/callback")
async def callback(code: str, state: str):
    """Handle OAuth callback."""
    # Verify state token
    if not verify_state_token(state):
        raise HTTPException(400, "Invalid state")

    # Exchange code for tokens
    tokens = google_auth.exchange_code(code)

    # Store tokens securely
    await store_user_tokens(user_id, tokens)

    # Redirect to frontend
    return RedirectResponse("/settings?google=connected")
```

---

## Google Calendar Integration

### Calendar Client

```python
# app/integrations/google/calendar.py

from googleapiclient.discovery import build
from datetime import datetime, timedelta

class GoogleCalendarClient:
    def __init__(self, credentials: Credentials):
        self.service = build('calendar', 'v3', credentials=credentials)

    async def list_calendars(self) -> list:
        """List user's calendars."""
        result = self.service.calendarList().list().execute()
        return result.get('items', [])

    async def list_events(
        self,
        calendar_id: str = 'primary',
        time_min: datetime = None,
        time_max: datetime = None,
        max_results: int = 100
    ) -> list:
        """List calendar events."""
        time_min = time_min or datetime.utcnow()
        time_max = time_max or (time_min + timedelta(days=30))

        result = self.service.events().list(
            calendarId=calendar_id,
            timeMin=time_min.isoformat() + 'Z',
            timeMax=time_max.isoformat() + 'Z',
            maxResults=max_results,
            singleEvents=True,
            orderBy='startTime'
        ).execute()

        return result.get('items', [])

    async def create_event(
        self,
        calendar_id: str,
        event_data: dict
    ) -> dict:
        """Create calendar event."""
        event = {
            'summary': event_data['title'],
            'location': event_data.get('location'),
            'description': event_data.get('description'),
            'start': {
                'dateTime': event_data['start_time'].isoformat(),
                'timeZone': event_data.get('timezone', 'UTC'),
            },
            'end': {
                'dateTime': event_data['end_time'].isoformat(),
                'timeZone': event_data.get('timezone', 'UTC'),
            },
        }

        return self.service.events().insert(
            calendarId=calendar_id,
            body=event
        ).execute()

    async def update_event(
        self,
        calendar_id: str,
        event_id: str,
        event_data: dict
    ) -> dict:
        """Update calendar event."""
        return self.service.events().update(
            calendarId=calendar_id,
            eventId=event_id,
            body=event_data
        ).execute()

    async def delete_event(
        self,
        calendar_id: str,
        event_id: str
    ):
        """Delete calendar event."""
        self.service.events().delete(
            calendarId=calendar_id,
            eventId=event_id
        ).execute()
```

### Data Mapping

```python
# app/integrations/google/mappers.py

def google_event_to_meeting(event: dict) -> MeetingCreate:
    """Map Google Calendar event to Meeting."""
    start = parse_google_datetime(event['start'])
    end = parse_google_datetime(event['end'])

    return MeetingCreate(
        title=event.get('summary', 'Untitled'),
        description=event.get('description'),
        location=event.get('location'),
        start_time=start,
        duration_minutes=int((end - start).total_seconds() / 60),
        google_event_id=event['id'],
        google_calendar_id=event.get('organizer', {}).get('email'),
    )

def meeting_to_google_event(meeting: Meeting) -> dict:
    """Map Meeting to Google Calendar event."""
    end_time = meeting.start_time + timedelta(minutes=meeting.duration_minutes)

    return {
        'summary': meeting.title,
        'description': meeting.description,
        'location': meeting.location,
        'start': {
            'dateTime': meeting.start_time.isoformat(),
            'timeZone': 'UTC',
        },
        'end': {
            'dateTime': end_time.isoformat(),
            'timeZone': 'UTC',
        },
    }
```

---

## Google Tasks Integration

### Tasks Client

```python
# app/integrations/google/tasks.py

from googleapiclient.discovery import build

class GoogleTasksClient:
    def __init__(self, credentials: Credentials):
        self.service = build('tasks', 'v1', credentials=credentials)

    async def list_task_lists(self) -> list:
        """List user's task lists."""
        result = self.service.tasklists().list().execute()
        return result.get('items', [])

    async def list_tasks(
        self,
        tasklist_id: str = '@default',
        show_completed: bool = False
    ) -> list:
        """List tasks in a task list."""
        result = self.service.tasks().list(
            tasklist=tasklist_id,
            showCompleted=show_completed,
            showHidden=show_completed
        ).execute()

        return result.get('items', [])

    async def create_task(
        self,
        tasklist_id: str,
        task_data: dict
    ) -> dict:
        """Create task in task list."""
        task = {
            'title': task_data['title'],
            'notes': task_data.get('notes'),
            'due': task_data.get('due_date'),
        }

        return self.service.tasks().insert(
            tasklist=tasklist_id,
            body=task
        ).execute()

    async def update_task(
        self,
        tasklist_id: str,
        task_id: str,
        task_data: dict
    ) -> dict:
        """Update task."""
        return self.service.tasks().update(
            tasklist=tasklist_id,
            task=task_id,
            body=task_data
        ).execute()

    async def complete_task(
        self,
        tasklist_id: str,
        task_id: str
    ) -> dict:
        """Mark task as completed."""
        task = self.service.tasks().get(
            tasklist=tasklist_id,
            task=task_id
        ).execute()

        task['status'] = 'completed'

        return self.service.tasks().update(
            tasklist=tasklist_id,
            task=task_id,
            body=task
        ).execute()

    async def delete_task(
        self,
        tasklist_id: str,
        task_id: str
    ):
        """Delete task."""
        self.service.tasks().delete(
            tasklist=tasklist_id,
            task=task_id
        ).execute()
```

### Task Data Mapping

```python
# app/integrations/google/mappers.py

def google_task_to_task(gtask: dict) -> TaskCreate:
    """Map Google Task to Task."""
    return TaskCreate(
        title=gtask.get('title', 'Untitled'),
        notes=gtask.get('notes'),
        due_date=parse_google_date(gtask.get('due')),
        status='completed' if gtask.get('status') == 'completed' else 'todo',
        google_task_id=gtask['id'],
        google_tasklist_id=gtask.get('parent'),
    )

def task_to_google_task(task: Task) -> dict:
    """Map Task to Google Task."""
    return {
        'title': task.title,
        'notes': task.notes,
        'due': task.due_date.isoformat() if task.due_date else None,
        'status': 'completed' if task.status == TaskStatus.COMPLETED else 'needsAction',
    }
```

---

## Synchronization Engine

### Sync State Model

```python
# app/models/sync.py

class SyncState(Base):
    __tablename__ = "sync_states"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    entity_type = Column(String, nullable=False)  # 'meeting' or 'task'
    local_id = Column(String, nullable=False)
    google_id = Column(String, nullable=False)
    google_etag = Column(String)
    last_synced = Column(DateTime, default=func.now())
    sync_direction = Column(String)  # 'local_to_google', 'google_to_local', 'bidirectional'
    conflict_status = Column(String)  # 'none', 'local_wins', 'google_wins', 'manual'
```

### Sync Service

```python
# app/integrations/google/sync.py

class GoogleSyncService:
    def __init__(
        self,
        db: Session,
        calendar_client: GoogleCalendarClient,
        tasks_client: GoogleTasksClient
    ):
        self.db = db
        self.calendar = calendar_client
        self.tasks = tasks_client

    async def sync_calendar(self, user_id: str) -> SyncResult:
        """Synchronize calendar events with meetings."""
        result = SyncResult()

        # Get local meetings with Google IDs
        local_meetings = self._get_synced_meetings(user_id)

        # Get Google events
        google_events = await self.calendar.list_events()

        # Detect changes
        to_create_local, to_create_google, to_update, conflicts = \
            self._detect_changes(local_meetings, google_events)

        # Apply changes
        for event in to_create_local:
            meeting = google_event_to_meeting(event)
            self._create_local_meeting(meeting)
            result.created_local += 1

        for meeting in to_create_google:
            event = meeting_to_google_event(meeting)
            await self.calendar.create_event('primary', event)
            result.created_google += 1

        # Handle conflicts
        for conflict in conflicts:
            await self._resolve_conflict(conflict)
            result.conflicts += 1

        return result

    async def sync_tasks(self, user_id: str) -> SyncResult:
        """Synchronize Google Tasks with local tasks."""
        # Similar logic to calendar sync
        pass

    def _detect_changes(
        self,
        local_items: list,
        google_items: list
    ) -> tuple:
        """Detect sync changes between local and Google."""
        local_by_google_id = {
            item.google_id: item
            for item in local_items
            if item.google_id
        }

        google_ids = {item['id'] for item in google_items}

        to_create_local = []
        to_create_google = []
        to_update = []
        conflicts = []

        for g_item in google_items:
            if g_item['id'] not in local_by_google_id:
                to_create_local.append(g_item)
            else:
                local_item = local_by_google_id[g_item['id']]
                if self._has_conflict(local_item, g_item):
                    conflicts.append((local_item, g_item))
                elif self._needs_update(local_item, g_item):
                    to_update.append((local_item, g_item))

        for local_item in local_items:
            if local_item.google_id is None:
                to_create_google.append(local_item)

        return to_create_local, to_create_google, to_update, conflicts

    async def _resolve_conflict(
        self,
        conflict: tuple,
        strategy: str = 'newest_wins'
    ):
        """Resolve sync conflict."""
        local_item, google_item = conflict

        if strategy == 'newest_wins':
            local_updated = local_item.updated_at
            google_updated = parse_google_datetime(google_item['updated'])

            if google_updated > local_updated:
                # Google wins - update local
                await self._update_local_from_google(local_item, google_item)
            else:
                # Local wins - update Google
                await self._update_google_from_local(local_item, google_item)
```

### Sync Scheduler

```python
# app/tasks/sync_tasks.py

from celery import shared_task

@shared_task
def sync_user_calendar(user_id: str):
    """Background task to sync calendar."""
    credentials = get_user_credentials(user_id)
    calendar_client = GoogleCalendarClient(credentials)

    sync_service = GoogleSyncService(db, calendar_client, None)
    result = await sync_service.sync_calendar(user_id)

    log_sync_result(user_id, 'calendar', result)

@shared_task
def sync_user_tasks(user_id: str):
    """Background task to sync tasks."""
    credentials = get_user_credentials(user_id)
    tasks_client = GoogleTasksClient(credentials)

    sync_service = GoogleSyncService(db, None, tasks_client)
    result = await sync_service.sync_tasks(user_id)

    log_sync_result(user_id, 'tasks', result)

# Periodic sync
@app.on_after_configure.connect
def setup_periodic_tasks(sender, **kwargs):
    sender.add_periodic_task(
        300.0,  # Every 5 minutes
        sync_all_users.s(),
        name='sync-all-users'
    )
```

---

## Frontend Integration

### Google Connect Button

```typescript
// src/components/settings/GoogleConnect.tsx

export function GoogleConnect() {
  const [isConnected, setIsConnected] = useState(false);
  const { data: status } = useGoogleConnectionStatus();

  const handleConnect = async () => {
    const { authorization_url } = await authService.getGoogleAuthUrl();
    window.location.href = authorization_url;
  };

  const handleDisconnect = async () => {
    await authService.disconnectGoogle();
    setIsConnected(false);
  };

  if (status?.connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Google Connected</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Connected as {status.email}</p>
          <Button variant="outline" onClick={handleDisconnect}>
            Disconnect
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Connect Google</CardTitle>
      </CardHeader>
      <CardContent>
        <Button onClick={handleConnect}>
          <GoogleIcon className="mr-2" />
          Connect Google Account
        </Button>
      </CardContent>
    </Card>
  );
}
```

### Sync Status Component

```typescript
// src/components/sync/SyncStatus.tsx

export function SyncStatus() {
  const { data: syncStatus } = useSyncStatus();
  const syncMutation = useTriggerSync();

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">
        Last synced: {formatRelative(syncStatus?.lastSynced)}
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => syncMutation.mutate()}
        disabled={syncMutation.isPending}
      >
        {syncMutation.isPending ? <Spinner /> : <RefreshCw />}
      </Button>
    </div>
  );
}
```

---

## Implementation Checklist

### Week 1: OAuth Setup
- [ ] Create Google Cloud project
- [ ] Configure OAuth consent screen
- [ ] Create OAuth credentials
- [ ] Implement auth endpoints
- [ ] Token storage and refresh

### Week 2: Calendar Integration
- [ ] Calendar client implementation
- [ ] Event CRUD operations
- [ ] Data mapping functions
- [ ] Basic sync logic

### Week 3: Tasks Integration
- [ ] Tasks client implementation
- [ ] Task CRUD operations
- [ ] Data mapping functions
- [ ] Basic sync logic

### Week 4: Sync Engine
- [ ] Sync state tracking
- [ ] Conflict detection
- [ ] Conflict resolution
- [ ] Background sync tasks
- [ ] Frontend integration

---

## Related Documentation

- [Feature Roadmap](features.md)
- [Google Calendar Integration](/docs/integrations/google-calendar.md)
- [Google Tasks Integration](/docs/integrations/google-tasks.md)
