# Google Tasks Integration

> Sync tasks with Google Tasks.

**Last Updated:** 2024-11-30
**Status:** Planned

---

## Overview

This document outlines the planned Google Tasks integration for syncing tasks between the AI Task Manager and Google Tasks.

---

## Planned Features

| Feature | Priority | Description |
|---------|----------|-------------|
| Read Tasks | High | Fetch tasks from Google Tasks |
| Create Tasks | High | Push tasks to Google Tasks |
| Update Tasks | Medium | Sync status and changes |
| Task Lists | Low | Support multiple lists |

---

## Prerequisites

### Google Cloud Setup

1. Enable Google Tasks API in Cloud Console
2. Use same OAuth credentials as Calendar
3. Add Tasks scopes to consent screen

### Required Scopes

```python
GOOGLE_TASKS_SCOPES = [
    "https://www.googleapis.com/auth/tasks.readonly",
    "https://www.googleapis.com/auth/tasks"
]
```

---

## Planned Architecture

```mermaid
graph TB
    subgraph App["AI Task Manager"]
        A[Task Service]
        B[Google Tasks Service]
        C[Sync Service]
    end

    subgraph Google["Google Tasks API"]
        D[Tasks API]
        E[Task Lists API]
    end

    A --> B
    B --> C
    C --> D
    C --> E
```

---

## API Endpoints (Planned)

### Check Connection Status

```http
GET /api/v1/integrations/google/tasks/status
```

### Trigger Sync

```http
POST /api/v1/integrations/google/tasks/sync
```

### Get Google Tasks

```http
GET /api/v1/integrations/google/tasks
```

### Push Task to Google

```http
POST /api/v1/tasks/{id}/push-to-google
```

---

## Data Mapping

### Task → Google Task

| Task Field | Google Task Field |
|------------|-------------------|
| `title` | `title` |
| `description` | `notes` |
| `due_date` | `due` |
| `status` (completed) | `status` = "completed" |
| `status` (other) | `status` = "needsAction" |

### Google Task → Task

| Google Task Field | Task Field |
|-------------------|------------|
| `id` | `google_task_id` (new) |
| `title` | `title` |
| `notes` | `description` |
| `due` | `due_date` |
| `status` | `status` |

### Status Mapping

| App Status | Google Status |
|------------|---------------|
| `todo` | `needsAction` |
| `in_progress` | `needsAction` |
| `completed` | `completed` |
| `cancelled` | (delete from Google) |

---

## Service Implementation (Planned)

```python
# app/services/google_tasks_service.py

from googleapiclient.discovery import build

class GoogleTasksService:
    def __init__(self, credentials):
        self.service = build('tasks', 'v1', credentials=credentials)
        self.default_list = '@default'

    def list_tasks(self, max_results: int = 100) -> List[Dict]:
        """Fetch tasks from Google Tasks."""
        result = self.service.tasks().list(
            tasklist=self.default_list,
            maxResults=max_results,
            showCompleted=True
        ).execute()
        return result.get('items', [])

    def create_task(self, task_data: Dict) -> Dict:
        """Create task in Google Tasks."""
        task = self.service.tasks().insert(
            tasklist=self.default_list,
            body=task_data
        ).execute()
        return task

    def update_task(self, task_id: str, task_data: Dict) -> Dict:
        """Update existing task."""
        task = self.service.tasks().update(
            tasklist=self.default_list,
            task=task_id,
            body=task_data
        ).execute()
        return task

    def complete_task(self, task_id: str) -> Dict:
        """Mark task as completed."""
        task = self.service.tasks().get(
            tasklist=self.default_list,
            task=task_id
        ).execute()
        task['status'] = 'completed'
        return self.update_task(task_id, task)

    def delete_task(self, task_id: str) -> None:
        """Delete task from Google Tasks."""
        self.service.tasks().delete(
            tasklist=self.default_list,
            task=task_id
        ).execute()

    def list_task_lists(self) -> List[Dict]:
        """Get all task lists."""
        result = self.service.tasklists().list().execute()
        return result.get('items', [])
```

---

## Sync Logic (Planned)

### Initial Sync

```python
async def initial_sync(user_id: str):
    """Import all Google Tasks."""
    google_tasks = google_service.list_tasks()

    for gtask in google_tasks:
        task = Task(
            title=gtask['title'],
            description=gtask.get('notes'),
            due_date=parse_google_date(gtask.get('due')),
            status='completed' if gtask['status'] == 'completed' else 'todo',
            google_task_id=gtask['id'],
            user_id=user_id
        )
        db.add(task)

    db.commit()
```

### Status Sync

```python
async def sync_task_status(task_id: str):
    """Sync task status to Google."""
    task = db.get(Task, task_id)

    if task.status == 'completed':
        google_service.complete_task(task.google_task_id)
    elif task.status == 'cancelled':
        google_service.delete_task(task.google_task_id)
```

---

## Database Changes (Planned)

### Task Model Updates

```python
class Task(Base):
    # ... existing fields ...

    # New fields for sync
    google_task_id: Mapped[Optional[str]] = mapped_column(
        String(255),
        unique=True,
        nullable=True
    )
    google_list_id: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )
    last_synced_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
```

---

## Limitations

### Google Tasks API Limitations

- No priority field in Google Tasks
- No "in progress" status
- Limited due date (date only, no time)
- No subtasks in API (UI only)
- No recurring tasks

### Workarounds

| Limitation | Workaround |
|------------|------------|
| No priority | Store in notes as tag |
| No in_progress | Keep as needsAction |
| Date only | Use start of day |
| No subtasks | Separate tasks with prefix |

---

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `401 Unauthorized` | Token expired | Refresh token |
| `403 Forbidden` | No permission | Check scopes |
| `404 Not Found` | Task deleted | Remove local copy |
| `429 Rate Limited` | Too many requests | Backoff and retry |

---

## Related Documentation

- [Integrations Overview](overview.md)
- [Google Calendar](google-calendar.md)
- [Tasks API](/docs/api/tasks-api.md)
- [Roadmap: Google Integration](/docs/roadmap/phase-3-google.md)
