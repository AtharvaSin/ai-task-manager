# Backend Models Documentation

> SQLAlchemy 2.0 models for the AI Task Manager database.

**Last Updated:** 2024-11-30

---

## Model Overview

| Model | Table | Description |
|-------|-------|-------------|
| [Task](#task-model) | `tasks` | Task management |
| [Meeting](#meeting-model) | `meetings` | Calendar events |
| [Journal](#journal-model) | `journals` | Journal entries |

---

## Task Model

**File:** `app/models/task.py`

```python
from enum import Enum
from datetime import datetime
from typing import Optional
import uuid

from sqlalchemy import String, Text, DateTime, Enum as SQLAlchemyEnum, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class TaskStatus(str, Enum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class TaskPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class Task(Base):
    """Task model for managing user tasks."""

    __tablename__ = "tasks"

    id: Mapped[str] = mapped_column(
        String,
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )
    title: Mapped[str] = mapped_column(
        String(500),
        nullable=False
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )
    status: Mapped[TaskStatus] = mapped_column(
        SQLAlchemyEnum(TaskStatus),
        default=TaskStatus.TODO,
        nullable=False
    )
    priority: Mapped[TaskPriority] = mapped_column(
        SQLAlchemyEnum(TaskPriority),
        default=TaskPriority.MEDIUM,
        nullable=False
    )
    due_date: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
```

### Task Fields

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | UUID string | No | auto-generated | Primary key |
| `title` | String(500) | No | - | Task title |
| `description` | Text | Yes | null | Detailed description |
| `status` | Enum | No | `todo` | Current status |
| `priority` | Enum | No | `medium` | Priority level |
| `due_date` | DateTime | Yes | null | Due date (TZ-aware) |
| `created_at` | DateTime | No | now() | Creation time |
| `updated_at` | DateTime | No | now() | Last update time |

### Status Transitions

```
┌──────┐      ┌─────────────┐      ┌───────────┐
│ todo │ ───► │ in_progress │ ───► │ completed │
└──────┘      └─────────────┘      └───────────┘
    │               │
    ▼               ▼
┌───────────┐ ◄─────┘
│ cancelled │
└───────────┘
```

---

## Meeting Model

**File:** `app/models/meeting.py`

```python
from datetime import datetime
from typing import Optional
import uuid

from sqlalchemy import String, Text, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Meeting(Base):
    """Meeting model for calendar events."""

    __tablename__ = "meetings"

    id: Mapped[str] = mapped_column(
        String,
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )
    title: Mapped[str] = mapped_column(
        String(500),
        nullable=False
    )
    datetime_start: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )
    datetime_end: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )
    location: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True
    )
    notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
```

### Meeting Fields

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | UUID string | No | auto-generated | Primary key |
| `title` | String(500) | No | - | Meeting title |
| `datetime_start` | DateTime | No | - | Start time (TZ-aware) |
| `datetime_end` | DateTime | No | - | End time (TZ-aware) |
| `location` | String(500) | Yes | null | Meeting location |
| `notes` | Text | Yes | null | Meeting notes |
| `created_at` | DateTime | No | now() | Creation time |
| `updated_at` | DateTime | No | now() | Last update time |

---

## Journal Model

**File:** `app/models/journal.py`

```python
from enum import Enum
from datetime import datetime
from typing import Optional
import uuid

from sqlalchemy import String, Text, DateTime, Enum as SQLAlchemyEnum, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class JournalSentiment(str, Enum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"
    MIXED = "mixed"


class Journal(Base):
    """Journal model for daily entries with AI summaries."""

    __tablename__ = "journals"

    id: Mapped[str] = mapped_column(
        String,
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )
    content: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )
    summary: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )
    sentiment: Mapped[Optional[JournalSentiment]] = mapped_column(
        SQLAlchemyEnum(JournalSentiment),
        nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
```

### Journal Fields

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | UUID string | No | auto-generated | Primary key |
| `content` | Text | No | - | Journal content |
| `summary` | Text | Yes | null | AI-generated summary |
| `sentiment` | Enum | Yes | null | AI-detected sentiment |
| `created_at` | DateTime | No | now() | Creation time |
| `updated_at` | DateTime | No | now() | Last update time |

---

## Enum Types

### TaskStatus

```python
class TaskStatus(str, Enum):
    TODO = "todo"           # Not started
    IN_PROGRESS = "in_progress"  # Currently working
    COMPLETED = "completed"      # Finished
    CANCELLED = "cancelled"      # Abandoned
```

### TaskPriority

```python
class TaskPriority(str, Enum):
    LOW = "low"       # Can wait
    MEDIUM = "medium" # Normal priority
    HIGH = "high"     # Important
    URGENT = "urgent" # Critical, immediate
```

### JournalSentiment

```python
class JournalSentiment(str, Enum):
    POSITIVE = "positive"  # Happy, optimistic
    NEUTRAL = "neutral"    # Factual, balanced
    NEGATIVE = "negative"  # Frustrated, sad
    MIXED = "mixed"        # Both positive and negative
```

---

## Common Patterns

### UUID Primary Keys

All models use UUID strings for primary keys:

```python
id: Mapped[str] = mapped_column(
    String,
    primary_key=True,
    default=lambda: str(uuid.uuid4())
)
```

Benefits:
- Globally unique across tables
- Safe for distributed systems
- No sequential enumeration

### Automatic Timestamps

```python
created_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True),
    server_default=func.now()  # Set by database on insert
)

updated_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True),
    server_default=func.now(),
    onupdate=func.now()  # Updated automatically
)
```

### Timezone-Aware Datetimes

```python
DateTime(timezone=True)  # Stores with timezone info
```

All timestamps are stored in UTC and include timezone information.

---

## Future Models (Planned)

### User Model

```python
class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True)
    name: Mapped[str] = mapped_column(String(255))
    google_id: Mapped[Optional[str]] = mapped_column(String(255), unique=True)
    google_tokens: Mapped[Optional[dict]] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    # Relationships
    tasks: Mapped[List["Task"]] = relationship(back_populates="user")
    meetings: Mapped[List["Meeting"]] = relationship(back_populates="user")
    journals: Mapped[List["Journal"]] = relationship(back_populates="user")
```

### Adding User Relationships

When User model is added, existing models will need:

```python
# In Task model
user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"))
user: Mapped["User"] = relationship(back_populates="tasks")
```

---

## Related Documentation

- [Database Schema](/docs/architecture/database-schema.md)
- [Backend Services](services.md)
- [API Reference](/docs/api/overview.md)
