# Backend Services Documentation

> Business logic layer for the AI Task Manager.

**Last Updated:** 2024-11-30

---

## Service Overview

| Service | Purpose | Status |
|---------|---------|--------|
| [TaskService](#taskservice) | Task CRUD operations | ✅ Complete |
| [MeetingService](#meetingservice) | Meeting CRUD operations | ✅ Complete |
| [JournalService](#journalservice) | Journal CRUD + AI integration | ✅ Complete |
| [ClaudeService](#claudeservice) | AI text processing | ⚠️ Partial |

---

## Service Architecture

```python
# Common service pattern
class EntityService:
    def __init__(self, db: Session):
        self.db = db

    def list(self, **filters) -> List[Entity]:
        """List entities with optional filtering."""
        pass

    def get(self, id: str) -> Optional[Entity]:
        """Get single entity by ID."""
        pass

    def create(self, data: EntityCreate) -> Entity:
        """Create new entity."""
        pass

    def update(self, id: str, data: EntityUpdate) -> Optional[Entity]:
        """Update existing entity."""
        pass

    def delete(self, id: str) -> bool:
        """Delete entity."""
        pass
```

---

## TaskService

**File:** `app/services/task_service.py`

```python
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.task import Task, TaskStatus
from app.schemas.task import TaskCreate, TaskUpdate


class TaskService:
    """Service for task management operations."""

    def __init__(self, db: Session):
        self.db = db

    def list(self, status: Optional[TaskStatus] = None) -> List[Task]:
        """
        List all tasks with optional status filtering.

        Args:
            status: Filter by task status (optional)

        Returns:
            List of Task objects
        """
        query = select(Task)

        if status:
            query = query.where(Task.status == status)

        query = query.order_by(Task.created_at.desc())

        return list(self.db.scalars(query).all())

    def get(self, task_id: str) -> Optional[Task]:
        """
        Get a single task by ID.

        Args:
            task_id: Task UUID

        Returns:
            Task object or None if not found
        """
        return self.db.get(Task, task_id)

    def create(self, task_data: TaskCreate) -> Task:
        """
        Create a new task.

        Args:
            task_data: Validated task creation data

        Returns:
            Created Task object
        """
        task = Task(**task_data.model_dump())
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return task

    def update(self, task_id: str, task_data: TaskUpdate) -> Optional[Task]:
        """
        Update an existing task.

        Args:
            task_id: Task UUID
            task_data: Partial update data

        Returns:
            Updated Task object or None if not found
        """
        task = self.get(task_id)
        if not task:
            return None

        update_data = task_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(task, field, value)

        self.db.commit()
        self.db.refresh(task)
        return task

    def delete(self, task_id: str) -> bool:
        """
        Delete a task.

        Args:
            task_id: Task UUID

        Returns:
            True if deleted, False if not found
        """
        task = self.get(task_id)
        if not task:
            return False

        self.db.delete(task)
        self.db.commit()
        return True
```

### Usage in Router

```python
@router.get("/tasks/")
async def list_tasks(
    status: Optional[str] = None,
    db: Session = Depends(get_db)
) -> List[TaskRead]:
    service = TaskService(db)
    return service.list(status=TaskStatus(status) if status else None)

@router.post("/tasks/", status_code=201)
async def create_task(
    task: TaskCreate,
    db: Session = Depends(get_db)
) -> TaskRead:
    service = TaskService(db)
    return service.create(task)
```

---

## MeetingService

**File:** `app/services/meeting_service.py`

```python
from typing import List, Optional
from datetime import datetime
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.meeting import Meeting
from app.schemas.meeting import MeetingCreate, MeetingUpdate


class MeetingService:
    """Service for meeting/calendar operations."""

    def __init__(self, db: Session):
        self.db = db

    def list(
        self,
        from_date: Optional[datetime] = None,
        to_date: Optional[datetime] = None
    ) -> List[Meeting]:
        """
        List meetings with optional date range filtering.

        Args:
            from_date: Start of date range (optional)
            to_date: End of date range (optional)

        Returns:
            List of Meeting objects
        """
        query = select(Meeting)

        if from_date:
            query = query.where(Meeting.datetime_start >= from_date)

        if to_date:
            query = query.where(Meeting.datetime_start <= to_date)

        query = query.order_by(Meeting.datetime_start.asc())

        return list(self.db.scalars(query).all())

    def get(self, meeting_id: str) -> Optional[Meeting]:
        """Get a single meeting by ID."""
        return self.db.get(Meeting, meeting_id)

    def create(self, meeting_data: MeetingCreate) -> Meeting:
        """Create a new meeting."""
        meeting = Meeting(**meeting_data.model_dump())
        self.db.add(meeting)
        self.db.commit()
        self.db.refresh(meeting)
        return meeting

    def update(
        self,
        meeting_id: str,
        meeting_data: MeetingUpdate
    ) -> Optional[Meeting]:
        """Update an existing meeting."""
        meeting = self.get(meeting_id)
        if not meeting:
            return None

        update_data = meeting_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(meeting, field, value)

        self.db.commit()
        self.db.refresh(meeting)
        return meeting

    def delete(self, meeting_id: str) -> bool:
        """Delete a meeting."""
        meeting = self.get(meeting_id)
        if not meeting:
            return False

        self.db.delete(meeting)
        self.db.commit()
        return True
```

---

## JournalService

**File:** `app/services/journal_service.py`

```python
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.journal import Journal, JournalSentiment
from app.schemas.journal import JournalCreate, JournalUpdate


class JournalService:
    """Service for journal operations with AI integration."""

    def __init__(self, db: Session):
        self.db = db

    def list(
        self,
        sentiment: Optional[JournalSentiment] = None
    ) -> List[Journal]:
        """
        List journals with optional sentiment filtering.

        Args:
            sentiment: Filter by sentiment (optional)

        Returns:
            List of Journal objects
        """
        query = select(Journal)

        if sentiment:
            query = query.where(Journal.sentiment == sentiment)

        query = query.order_by(Journal.created_at.desc())

        return list(self.db.scalars(query).all())

    def get(self, journal_id: str) -> Optional[Journal]:
        """Get a single journal by ID."""
        return self.db.get(Journal, journal_id)

    def create(self, journal_data: JournalCreate) -> Journal:
        """
        Create a new journal entry.

        Note: Summary and sentiment are initially null.
        They will be populated by background AI processing.
        """
        journal = Journal(**journal_data.model_dump())
        self.db.add(journal)
        self.db.commit()
        self.db.refresh(journal)
        return journal

    def update(
        self,
        journal_id: str,
        journal_data: JournalUpdate
    ) -> Optional[Journal]:
        """Update a journal entry."""
        journal = self.get(journal_id)
        if not journal:
            return None

        update_data = journal_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(journal, field, value)

        self.db.commit()
        self.db.refresh(journal)
        return journal

    def update_journal_summary(
        self,
        journal_id: str,
        summary: str,
        sentiment: JournalSentiment
    ) -> Optional[Journal]:
        """
        Update journal with AI-generated summary and sentiment.

        Called by background tasks after AI processing.

        Args:
            journal_id: Journal UUID
            summary: AI-generated summary
            sentiment: AI-detected sentiment

        Returns:
            Updated Journal or None
        """
        journal = self.get(journal_id)
        if not journal:
            return None

        journal.summary = summary
        journal.sentiment = sentiment

        self.db.commit()
        self.db.refresh(journal)
        return journal

    def delete(self, journal_id: str) -> bool:
        """Delete a journal entry."""
        journal = self.get(journal_id)
        if not journal:
            return False

        self.db.delete(journal)
        self.db.commit()
        return True
```

---

## ClaudeService

**File:** `app/services/claude_service.py`

```python
from typing import List, Dict, Optional
import json

from anthropic import Anthropic

from app.config import settings


class ClaudeService:
    """Service for Claude AI text processing."""

    def __init__(self):
        self.client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = "claude-3-haiku-20240307"  # Fast, cost-effective

    @property
    def is_configured(self) -> bool:
        """Check if Claude API is configured."""
        return bool(settings.ANTHROPIC_API_KEY)

    def summarize_text(self, text: str, max_length: int = 100) -> str:
        """
        Generate a concise summary of text.

        Args:
            text: Text to summarize
            max_length: Maximum summary length in words

        Returns:
            Summary string
        """
        if not self.is_configured:
            return ""

        message = self.client.messages.create(
            model=self.model,
            max_tokens=200,
            messages=[
                {
                    "role": "user",
                    "content": f"""Summarize the following text in {max_length} words or less.
                    Be concise and capture the key points.

                    Text: {text}

                    Summary:"""
                }
            ]
        )

        return message.content[0].text.strip()

    def analyze_sentiment(self, text: str) -> str:
        """
        Analyze the sentiment of text.

        Args:
            text: Text to analyze

        Returns:
            Sentiment: 'positive', 'neutral', 'negative', or 'mixed'
        """
        if not self.is_configured:
            return "neutral"

        message = self.client.messages.create(
            model=self.model,
            max_tokens=50,
            messages=[
                {
                    "role": "user",
                    "content": f"""Analyze the sentiment of the following text.
                    Respond with exactly one word: positive, neutral, negative, or mixed.

                    Text: {text}

                    Sentiment:"""
                }
            ]
        )

        sentiment = message.content[0].text.strip().lower()

        # Validate response
        valid_sentiments = ["positive", "neutral", "negative", "mixed"]
        if sentiment not in valid_sentiments:
            return "neutral"

        return sentiment

    def extract_tasks(self, text: str) -> List[Dict]:
        """
        Extract actionable tasks from text.

        Args:
            text: Text to extract tasks from

        Returns:
            List of task dictionaries with title, priority, due_date
        """
        if not self.is_configured:
            return []

        message = self.client.messages.create(
            model=self.model,
            max_tokens=500,
            messages=[
                {
                    "role": "user",
                    "content": f"""Extract actionable tasks from the following text.
                    Return a JSON array with objects containing:
                    - title: task title
                    - priority: low, medium, high, or urgent
                    - due_date: if mentioned (YYYY-MM-DD format), otherwise null

                    Text: {text}

                    Return only valid JSON array:"""
                }
            ]
        )

        try:
            response_text = message.content[0].text.strip()
            tasks = json.loads(response_text)
            return tasks if isinstance(tasks, list) else []
        except json.JSONDecodeError:
            return []
```

### ClaudeService Status

| Method | Status | Description |
|--------|--------|-------------|
| `summarize_text()` | ✅ Implemented | Generate text summary |
| `analyze_sentiment()` | ✅ Implemented | Detect sentiment |
| `extract_tasks()` | ✅ Implemented | Extract tasks from text |
| API endpoint integration | ❌ Pending | Not wired to routes |
| Background processing | ❌ Pending | Celery tasks not defined |

---

## Service Patterns

### Error Handling

```python
def get(self, id: str) -> Optional[Entity]:
    """Returns None if not found, letting router handle 404."""
    return self.db.get(Entity, id)

# In router
entity = service.get(id)
if not entity:
    raise HTTPException(status_code=404, detail="Not found")
```

### Partial Updates

```python
def update(self, id: str, data: EntityUpdate) -> Optional[Entity]:
    # exclude_unset=True ignores fields not provided
    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(entity, field, value)
```

### Transaction Management

```python
def create(self, data: EntityCreate) -> Entity:
    entity = Entity(**data.model_dump())
    self.db.add(entity)
    self.db.commit()      # Commit transaction
    self.db.refresh(entity)  # Reload from DB
    return entity
```

---

## Related Documentation

- [Backend Overview](overview.md)
- [Models](models.md)
- [Routes](routes.md)
- [Claude AI Integration](/docs/integrations/claude-ai.md)
