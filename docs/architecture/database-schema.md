# Database Schema Documentation

> PostgreSQL database design for the AI Task Manager.

**Last Updated:** 2024-11-30
**Database:** PostgreSQL 15
**ORM:** SQLAlchemy 2.0

---

## Entity Relationship Diagram

```mermaid
erDiagram
    TASKS {
        uuid id PK
        string title
        text description
        enum status
        enum priority
        timestamp due_date
        timestamp created_at
        timestamp updated_at
    }

    MEETINGS {
        uuid id PK
        string title
        timestamp datetime_start
        timestamp datetime_end
        string location
        text notes
        timestamp created_at
        timestamp updated_at
    }

    JOURNALS {
        uuid id PK
        text content
        text summary
        enum sentiment
        timestamp created_at
        timestamp updated_at
    }

    USERS {
        uuid id PK
        string email
        string name
        string google_id
        json google_tokens
        timestamp created_at
        timestamp updated_at
    }

    USERS ||--o{ TASKS : "owns"
    USERS ||--o{ MEETINGS : "owns"
    USERS ||--o{ JOURNALS : "owns"
```

> **Note:** The `USERS` table is planned but not yet implemented. Currently, all data is global (no user isolation).

---

## Table Definitions

### tasks

Primary table for task management.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PRIMARY KEY, DEFAULT uuid4() | Unique identifier |
| `title` | `VARCHAR(500)` | NOT NULL | Task title |
| `description` | `TEXT` | NULLABLE | Detailed description |
| `status` | `ENUM` | NOT NULL, DEFAULT 'todo' | Current status |
| `priority` | `ENUM` | NOT NULL, DEFAULT 'medium' | Priority level |
| `due_date` | `TIMESTAMP WITH TIME ZONE` | NULLABLE | Due date/time |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL, DEFAULT NOW() | Creation timestamp |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Status Enum Values:**
```sql
CREATE TYPE taskstatus AS ENUM ('todo', 'in_progress', 'completed', 'cancelled');
```

**Priority Enum Values:**
```sql
CREATE TYPE taskpriority AS ENUM ('low', 'medium', 'high', 'urgent');
```

**Indexes:**
- `PRIMARY KEY (id)`
- Index on `status` (for filtering)
- Index on `due_date` (for sorting/filtering)

**SQLAlchemy Model:**
```python
# backend/app/models/task.py
class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[str] = mapped_column(
        String, primary_key=True, default=lambda: str(uuid.uuid4())
    )
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[TaskStatus] = mapped_column(
        SQLAlchemyEnum(TaskStatus), default=TaskStatus.TODO
    )
    priority: Mapped[TaskPriority] = mapped_column(
        SQLAlchemyEnum(TaskPriority), default=TaskPriority.MEDIUM
    )
    due_date: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
```

---

### meetings

Calendar events and meetings.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PRIMARY KEY, DEFAULT uuid4() | Unique identifier |
| `title` | `VARCHAR(500)` | NOT NULL | Meeting title |
| `datetime_start` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | Start time |
| `datetime_end` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | End time |
| `location` | `VARCHAR(500)` | NULLABLE | Meeting location |
| `notes` | `TEXT` | NULLABLE | Meeting notes |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL, DEFAULT NOW() | Creation timestamp |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `PRIMARY KEY (id)`
- Index on `datetime_start` (for date range queries)

**SQLAlchemy Model:**
```python
# backend/app/models/meeting.py
class Meeting(Base):
    __tablename__ = "meetings"

    id: Mapped[str] = mapped_column(
        String, primary_key=True, default=lambda: str(uuid.uuid4())
    )
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    datetime_start: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    datetime_end: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    location: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
```

---

### journals

Daily journal entries with AI-generated summaries.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PRIMARY KEY, DEFAULT uuid4() | Unique identifier |
| `content` | `TEXT` | NOT NULL | Journal content |
| `summary` | `TEXT` | NULLABLE | AI-generated summary |
| `sentiment` | `ENUM` | NULLABLE | AI-detected sentiment |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL, DEFAULT NOW() | Creation timestamp |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Sentiment Enum Values:**
```sql
CREATE TYPE journalsentiment AS ENUM ('positive', 'neutral', 'negative', 'mixed');
```

**Indexes:**
- `PRIMARY KEY (id)`
- Index on `sentiment` (for filtering)
- Index on `created_at` (for chronological listing)

**SQLAlchemy Model:**
```python
# backend/app/models/journal.py
class Journal(Base):
    __tablename__ = "journals"

    id: Mapped[str] = mapped_column(
        String, primary_key=True, default=lambda: str(uuid.uuid4())
    )
    content: Mapped[str] = mapped_column(Text, nullable=False)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    sentiment: Mapped[Optional[JournalSentiment]] = mapped_column(
        SQLAlchemyEnum(JournalSentiment), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
```

---

## Planned Tables

### users (Not Yet Implemented)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PRIMARY KEY | Unique identifier |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL | User email |
| `name` | `VARCHAR(255)` | NOT NULL | Display name |
| `google_id` | `VARCHAR(255)` | UNIQUE | Google OAuth ID |
| `google_tokens` | `JSONB` | NULLABLE | OAuth tokens (encrypted) |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | Registration time |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | Last update |

### user_settings (Planned)

| Column | Type | Description |
|--------|------|-------------|
| `user_id` | `UUID` | Foreign key to users |
| `theme` | `VARCHAR(50)` | UI theme preference |
| `timezone` | `VARCHAR(100)` | User timezone |
| `notifications` | `JSONB` | Notification preferences |

---

## Migrations

### Current Migration

**File:** `backend/alembic/versions/20251130_160045_722eade2e2de_create_initial_models.py`

```python
def upgrade() -> None:
    # Create enum types
    taskstatus = postgresql.ENUM('todo', 'in_progress', 'completed', 'cancelled',
                                  name='taskstatus')
    taskstatus.create(op.get_bind())

    taskpriority = postgresql.ENUM('low', 'medium', 'high', 'urgent',
                                    name='taskpriority')
    taskpriority.create(op.get_bind())

    journalsentiment = postgresql.ENUM('positive', 'neutral', 'negative', 'mixed',
                                        name='journalsentiment')
    journalsentiment.create(op.get_bind())

    # Create tasks table
    op.create_table('tasks', ...)

    # Create meetings table
    op.create_table('meetings', ...)

    # Create journals table
    op.create_table('journals', ...)

def downgrade() -> None:
    op.drop_table('journals')
    op.drop_table('meetings')
    op.drop_table('tasks')
    # Drop enum types...
```

### Running Migrations

```bash
# Apply all migrations
cd backend
alembic upgrade head

# Create new migration
alembic revision --autogenerate -m "description"

# Rollback one migration
alembic downgrade -1

# View current version
alembic current

# View migration history
alembic history
```

---

## Query Patterns

### Common Queries

**List tasks by status:**
```python
# Service layer
def list(self, status: Optional[TaskStatus] = None) -> List[Task]:
    query = select(Task)
    if status:
        query = query.where(Task.status == status)
    query = query.order_by(Task.created_at.desc())
    return list(self.db.scalars(query).all())
```

**Meetings in date range:**
```python
def list(self, from_date: Optional[datetime], to_date: Optional[datetime]):
    query = select(Meeting)
    if from_date:
        query = query.where(Meeting.datetime_start >= from_date)
    if to_date:
        query = query.where(Meeting.datetime_start <= to_date)
    query = query.order_by(Meeting.datetime_start.asc())
    return list(self.db.scalars(query).all())
```

**Journals by sentiment:**
```python
def list(self, sentiment: Optional[JournalSentiment] = None):
    query = select(Journal)
    if sentiment:
        query = query.where(Journal.sentiment == sentiment)
    query = query.order_by(Journal.created_at.desc())
    return list(self.db.scalars(query).all())
```

---

## Database Configuration

### Connection Settings

```python
# backend/app/config.py
class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg://taskuser:taskpass@localhost:5433/taskmanager"
```

### Environment Variables

```bash
# .env
DATABASE_URL=postgresql+psycopg://taskuser:taskpass@localhost:5433/taskmanager
```

### Docker Configuration

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: taskuser
      POSTGRES_PASSWORD: taskpass
      POSTGRES_DB: taskmanager
    ports:
      - "5433:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

---

## Data Integrity

### Constraints

| Table | Constraint | Type |
|-------|-----------|------|
| tasks | `id` | Primary Key |
| tasks | `title` | NOT NULL |
| tasks | `status` | NOT NULL, valid enum |
| tasks | `priority` | NOT NULL, valid enum |
| meetings | `id` | Primary Key |
| meetings | `title` | NOT NULL |
| meetings | `datetime_start` | NOT NULL |
| meetings | `datetime_end` | NOT NULL |
| journals | `id` | Primary Key |
| journals | `content` | NOT NULL |

### Future Constraints (With Users)

```sql
-- Foreign key constraints (planned)
ALTER TABLE tasks ADD CONSTRAINT fk_tasks_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE meetings ADD CONSTRAINT fk_meetings_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE journals ADD CONSTRAINT fk_journals_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
```

---

## Backup and Recovery

### Backup Commands

```bash
# Full database backup
pg_dump -h localhost -p 5433 -U taskuser -d taskmanager > backup.sql

# Compressed backup
pg_dump -h localhost -p 5433 -U taskuser -d taskmanager | gzip > backup.sql.gz

# Docker backup
docker exec postgres-container pg_dump -U taskuser taskmanager > backup.sql
```

### Restore Commands

```bash
# Restore from backup
psql -h localhost -p 5433 -U taskuser -d taskmanager < backup.sql

# Restore from compressed
gunzip -c backup.sql.gz | psql -h localhost -p 5433 -U taskuser -d taskmanager
```

---

## Related Documentation

- [System Architecture](overview.md)
- [Backend Models](/docs/backend/models.md)
- [API Endpoints](/docs/api/endpoints.md)
