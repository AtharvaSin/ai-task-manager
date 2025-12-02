# Backend Routes Documentation

> FastAPI route handlers for the AI Task Manager API.

**Last Updated:** 2024-11-30

---

## Router Overview

| Router | Prefix | Endpoints |
|--------|--------|-----------|
| [Health](#health-router) | `/` | 3 |
| [Tasks](#tasks-router) | `/api/v1/tasks` | 5 |
| [Meetings](#meetings-router) | `/api/v1/meetings` | 5 |
| [Journals](#journals-router) | `/api/v1/journals` | 5 |

---

## Health Router

**File:** `app/routers/health.py`

```python
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from redis import Redis

from app.database import get_db
from app.config import settings

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check():
    """Basic health check."""
    return {"status": "healthy"}


@router.get("/api/v1/health/db")
async def db_health_check(db: Session = Depends(get_db)):
    """Check database connectivity."""
    try:
        db.execute("SELECT 1")
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "database": "disconnected", "error": str(e)}


@router.get("/api/v1/health/full")
async def full_health_check(db: Session = Depends(get_db)):
    """Full system health check."""
    health = {
        "status": "healthy",
        "database": "connected",
        "redis": "connected",
        "version": "0.1.0"
    }

    # Check database
    try:
        db.execute("SELECT 1")
    except Exception:
        health["database"] = "disconnected"
        health["status"] = "unhealthy"

    # Check Redis
    try:
        redis = Redis.from_url(settings.REDIS_URL)
        redis.ping()
    except Exception:
        health["redis"] = "disconnected"
        health["status"] = "degraded"

    return health
```

---

## Tasks Router

**File:** `app/routers/tasks.py`

```python
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.task import TaskStatus
from app.schemas.task import TaskCreate, TaskUpdate, TaskRead
from app.services.task_service import TaskService

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("/", response_model=List[TaskRead])
async def list_tasks(
    status: Optional[str] = None,
    db: Session = Depends(get_db)
) -> List[TaskRead]:
    """
    List all tasks.

    - **status**: Optional filter by status (todo, in_progress, completed, cancelled)
    """
    service = TaskService(db)
    task_status = TaskStatus(status) if status else None
    return service.list(status=task_status)


@router.post("/", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
async def create_task(
    task: TaskCreate,
    db: Session = Depends(get_db)
) -> TaskRead:
    """
    Create a new task.

    - **title**: Required task title
    - **description**: Optional description
    - **priority**: low, medium (default), high, urgent
    - **due_date**: Optional due date (ISO 8601)
    """
    service = TaskService(db)
    return service.create(task)


@router.get("/{task_id}", response_model=TaskRead)
async def get_task(
    task_id: str,
    db: Session = Depends(get_db)
) -> TaskRead:
    """Get a single task by ID."""
    service = TaskService(db)
    task = service.get(task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    return task


@router.put("/{task_id}", response_model=TaskRead)
async def update_task(
    task_id: str,
    task_data: TaskUpdate,
    db: Session = Depends(get_db)
) -> TaskRead:
    """
    Update a task.

    All fields are optional - only provide fields to update.
    """
    service = TaskService(db)
    task = service.update(task_id, task_data)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: str,
    db: Session = Depends(get_db)
):
    """Delete a task."""
    service = TaskService(db)
    if not service.delete(task_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
```

---

## Meetings Router

**File:** `app/routers/meetings.py`

```python
from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.meeting import MeetingCreate, MeetingUpdate, MeetingRead
from app.services.meeting_service import MeetingService

router = APIRouter(prefix="/meetings", tags=["meetings"])


@router.get("/", response_model=List[MeetingRead])
async def list_meetings(
    from_date: Optional[datetime] = None,
    to_date: Optional[datetime] = None,
    db: Session = Depends(get_db)
) -> List[MeetingRead]:
    """
    List all meetings.

    - **from_date**: Optional start of date range (ISO 8601)
    - **to_date**: Optional end of date range (ISO 8601)
    """
    service = MeetingService(db)
    return service.list(from_date=from_date, to_date=to_date)


@router.post("/", response_model=MeetingRead, status_code=status.HTTP_201_CREATED)
async def create_meeting(
    meeting: MeetingCreate,
    db: Session = Depends(get_db)
) -> MeetingRead:
    """
    Create a new meeting.

    - **title**: Required meeting title
    - **datetime_start**: Required start time (ISO 8601)
    - **datetime_end**: Required end time (ISO 8601)
    - **location**: Optional location
    - **notes**: Optional notes
    """
    service = MeetingService(db)
    return service.create(meeting)


@router.get("/{meeting_id}", response_model=MeetingRead)
async def get_meeting(
    meeting_id: str,
    db: Session = Depends(get_db)
) -> MeetingRead:
    """Get a single meeting by ID."""
    service = MeetingService(db)
    meeting = service.get(meeting_id)
    if not meeting:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Meeting not found"
        )
    return meeting


@router.put("/{meeting_id}", response_model=MeetingRead)
async def update_meeting(
    meeting_id: str,
    meeting_data: MeetingUpdate,
    db: Session = Depends(get_db)
) -> MeetingRead:
    """Update a meeting."""
    service = MeetingService(db)
    meeting = service.update(meeting_id, meeting_data)
    if not meeting:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Meeting not found"
        )
    return meeting


@router.delete("/{meeting_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_meeting(
    meeting_id: str,
    db: Session = Depends(get_db)
):
    """Delete a meeting."""
    service = MeetingService(db)
    if not service.delete(meeting_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Meeting not found"
        )
```

---

## Journals Router

**File:** `app/routers/journals.py`

```python
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.journal import JournalSentiment
from app.schemas.journal import JournalCreate, JournalUpdate, JournalRead
from app.services.journal_service import JournalService

router = APIRouter(prefix="/journals", tags=["journals"])


@router.get("/", response_model=List[JournalRead])
async def list_journals(
    sentiment: Optional[str] = None,
    db: Session = Depends(get_db)
) -> List[JournalRead]:
    """
    List all journals.

    - **sentiment**: Optional filter (positive, neutral, negative, mixed)
    """
    service = JournalService(db)
    journal_sentiment = JournalSentiment(sentiment) if sentiment else None
    return service.list(sentiment=journal_sentiment)


@router.post("/", response_model=JournalRead, status_code=status.HTTP_201_CREATED)
async def create_journal(
    journal: JournalCreate,
    db: Session = Depends(get_db)
) -> JournalRead:
    """
    Create a new journal entry.

    - **content**: Required journal content

    Note: summary and sentiment will be populated by AI processing.
    """
    service = JournalService(db)
    return service.create(journal)


@router.get("/{journal_id}", response_model=JournalRead)
async def get_journal(
    journal_id: str,
    db: Session = Depends(get_db)
) -> JournalRead:
    """Get a single journal by ID."""
    service = JournalService(db)
    journal = service.get(journal_id)
    if not journal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal not found"
        )
    return journal


@router.put("/{journal_id}", response_model=JournalRead)
async def update_journal(
    journal_id: str,
    journal_data: JournalUpdate,
    db: Session = Depends(get_db)
) -> JournalRead:
    """Update a journal entry."""
    service = JournalService(db)
    journal = service.update(journal_id, journal_data)
    if not journal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal not found"
        )
    return journal


@router.delete("/{journal_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_journal(
    journal_id: str,
    db: Session = Depends(get_db)
):
    """Delete a journal entry."""
    service = JournalService(db)
    if not service.delete(journal_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal not found"
        )
```

---

## Route Patterns

### Dependency Injection

```python
# Database session injection
@router.get("/")
async def list_items(db: Session = Depends(get_db)):
    service = ItemService(db)
    return service.list()
```

### Response Models

```python
# List response
@router.get("/", response_model=List[ItemRead])
async def list_items(...) -> List[ItemRead]:
    pass

# Single item response
@router.get("/{id}", response_model=ItemRead)
async def get_item(...) -> ItemRead:
    pass
```

### Status Codes

```python
# 201 for create
@router.post("/", status_code=status.HTTP_201_CREATED)

# 204 for delete (no content)
@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)

# 200 default for GET, PUT
```

### Error Handling

```python
if not item:
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Item not found"
    )
```

---

## Router Registration

**In `app/main.py`:**

```python
from app.routers import health, tasks, meetings, journals

# Register routers
app.include_router(health.router)
app.include_router(tasks.router, prefix="/api/v1")
app.include_router(meetings.router, prefix="/api/v1")
app.include_router(journals.router, prefix="/api/v1")
```

---

## Related Documentation

- [Backend Overview](overview.md)
- [Services](services.md)
- [API Reference](/docs/api/overview.md)
