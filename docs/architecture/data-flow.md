# Data Flow Documentation

> How data moves through the AI Task Manager system.

**Last Updated:** 2024-11-30
**Status:** Current Implementation

---

## Overview

The AI Task Manager follows a unidirectional data flow pattern with React Query managing server state synchronization.

```mermaid
graph LR
    A[User Action] --> B[React Component]
    B --> C[React Query Mutation]
    C --> D[API Service]
    D --> E[FastAPI Endpoint]
    E --> F[Service Layer]
    F --> G[Database]
    G --> F
    F --> E
    E --> D
    D --> C
    C --> B
    B --> A
```

---

## Core Data Flows

### 1. Task Creation Flow

```mermaid
sequenceDiagram
    participant U as User
    participant UI as TasksPage
    participant RQ as React Query
    participant API as Axios Client
    participant FP as FastAPI
    participant TS as TaskService
    participant DB as PostgreSQL

    U->>UI: Click "Add Task"
    UI->>UI: Open TaskDialog
    U->>UI: Fill form & submit

    UI->>RQ: useMutation.mutate(taskData)
    RQ->>API: POST /api/v1/tasks/
    API->>FP: HTTP Request

    FP->>FP: Validate (TaskCreate schema)
    FP->>TS: task_service.create(task_data)
    TS->>DB: INSERT INTO tasks
    DB-->>TS: New task record
    TS-->>FP: Task object

    FP-->>API: 201 Created + JSON
    API-->>RQ: Response
    RQ->>RQ: Invalidate ['tasks'] query
    RQ->>API: GET /api/v1/tasks/ (refetch)
    API-->>RQ: Updated task list
    RQ-->>UI: New data
    UI-->>U: Task list updated
```

**Request Body:**
```json
{
  "title": "Complete documentation",
  "description": "Write API docs",
  "priority": "high",
  "due_date": "2024-12-15T17:00:00Z"
}
```

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Complete documentation",
  "description": "Write API docs",
  "status": "todo",
  "priority": "high",
  "due_date": "2024-12-15T17:00:00Z",
  "created_at": "2024-11-30T10:00:00Z",
  "updated_at": "2024-11-30T10:00:00Z"
}
```

---

### 2. Task Status Update Flow

```mermaid
sequenceDiagram
    participant U as User
    participant UI as TasksPage
    participant RQ as React Query
    participant API as Axios
    participant FP as FastAPI
    participant TS as TaskService
    participant DB as PostgreSQL

    U->>UI: Click "Start Working"
    UI->>RQ: updateMutation.mutate({id, status: 'in_progress'})

    RQ->>API: PUT /api/v1/tasks/{id}
    API->>FP: HTTP Request
    FP->>FP: Validate (TaskUpdate schema)
    FP->>TS: task_service.update(id, data)
    TS->>DB: UPDATE tasks SET status='in_progress'
    DB-->>TS: Updated record
    TS-->>FP: Task object
    FP-->>API: 200 OK + JSON

    API-->>RQ: Response
    RQ->>RQ: Invalidate ['tasks']
    RQ-->>UI: Refetched data
    UI-->>U: Status badge updated
```

**Status Transitions:**
```
todo → in_progress → completed
  ↓         ↓            ↓
cancelled cancelled  cancelled
```

---

### 3. Meeting List with Filtering

```mermaid
sequenceDiagram
    participant UI as CalendarPage
    participant RQ as React Query
    participant API as Axios
    participant FP as FastAPI
    participant MS as MeetingService
    participant DB as PostgreSQL

    UI->>RQ: useQuery(['meetings'])
    RQ->>API: GET /api/v1/meetings/?from_date=...&to_date=...
    API->>FP: HTTP Request

    FP->>MS: meeting_service.list(from_date, to_date)
    MS->>DB: SELECT * FROM meetings WHERE datetime_start BETWEEN...
    DB-->>MS: Meeting records
    MS-->>FP: List[Meeting]

    FP-->>API: 200 OK + JSON array
    API-->>RQ: Response
    RQ->>RQ: Cache data (1 min stale)
    RQ-->>UI: meetings array
    UI->>UI: Render meeting cards
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `from_date` | datetime | Filter start (optional) |
| `to_date` | datetime | Filter end (optional) |

---

### 4. Journal Entry with AI Summary (Planned)

```mermaid
sequenceDiagram
    participant U as User
    participant UI as JournalPage
    participant RQ as React Query
    participant API as Axios
    participant FP as FastAPI
    participant JS as JournalService
    participant DB as PostgreSQL
    participant CQ as Celery Queue
    participant CW as Celery Worker
    participant AI as Claude API

    U->>UI: Create journal entry
    UI->>RQ: createMutation.mutate(journalData)
    RQ->>API: POST /api/v1/journals/
    API->>FP: HTTP Request

    FP->>JS: journal_service.create(data)
    JS->>DB: INSERT INTO journals
    DB-->>JS: New journal (no summary yet)
    JS->>CQ: Queue summarize_journal_task(id)
    JS-->>FP: Journal object
    FP-->>API: 201 Created
    API-->>RQ: Response
    RQ-->>UI: Journal created

    Note over CQ,AI: Background Processing
    CQ->>CW: Process task
    CW->>AI: summarize_text(content)
    AI-->>CW: Summary + sentiment
    CW->>DB: UPDATE journals SET summary=..., sentiment=...

    Note over UI: Later...
    UI->>RQ: Refetch journals
    RQ->>API: GET /api/v1/journals/
    API-->>RQ: Journals with summaries
    RQ-->>UI: Display AI summaries
```

**Journal with AI Summary:**
```json
{
  "id": "journal-uuid",
  "content": "Today was productive. Finished the API documentation...",
  "summary": "Productive day focused on documentation completion.",
  "sentiment": "positive",
  "created_at": "2024-11-30T18:00:00Z"
}
```

---

### 5. Dashboard Aggregation Flow

```mermaid
sequenceDiagram
    participant UI as DashboardPage
    participant RQ as React Query
    participant API as Axios

    UI->>RQ: useQuery(['tasks'])
    UI->>RQ: useQuery(['meetings'])
    UI->>RQ: useQuery(['journals'])

    par Parallel Requests
        RQ->>API: GET /api/v1/tasks/
        RQ->>API: GET /api/v1/meetings/
        RQ->>API: GET /api/v1/journals/
    end

    API-->>RQ: Tasks response
    API-->>RQ: Meetings response
    API-->>RQ: Journals response

    RQ-->>UI: All data available
    UI->>UI: Calculate metrics
    UI->>UI: Filter recent items
    UI->>UI: Render dashboard
```

**Dashboard Metrics Calculated:**
- Pending tasks count (status = 'todo')
- In-progress tasks count
- Upcoming meetings (next 7 days)
- Journals without summaries

---

## State Management

### React Query Cache Structure

```typescript
// Query Keys
['tasks']                    // All tasks
['tasks', { status }]        // Filtered tasks
['tasks', id]                // Single task

['meetings']                 // All meetings
['meetings', { from, to }]   // Date-filtered
['meetings', id]             // Single meeting

['journals']                 // All journals
['journals', { sentiment }]  // Filtered by sentiment
['journals', id]             // Single journal
```

### Cache Invalidation Rules

| Action | Invalidated Queries |
|--------|---------------------|
| Create task | `['tasks']` |
| Update task | `['tasks']`, `['tasks', id]` |
| Delete task | `['tasks']` |
| Create meeting | `['meetings']` |
| Update meeting | `['meetings']`, `['meetings', id]` |
| Delete meeting | `['meetings']` |
| Create journal | `['journals']` |
| Update journal | `['journals']`, `['journals', id]` |
| Delete journal | `['journals']` |

---

## API Request/Response Patterns

### Standard Success Response

```typescript
// Single resource
{
  "id": "uuid",
  "field1": "value",
  "created_at": "2024-11-30T10:00:00Z",
  "updated_at": "2024-11-30T10:00:00Z"
}

// Collection
[
  { "id": "uuid1", ... },
  { "id": "uuid2", ... }
]
```

### Error Response Pattern

```typescript
// Validation Error (422)
{
  "detail": [
    {
      "loc": ["body", "title"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}

// Not Found (404)
{
  "detail": "Task not found"
}

// Server Error (500)
{
  "detail": "Internal server error"
}
```

---

## Data Transformation

### Frontend → Backend

```typescript
// React form data
{
  title: "My Task",
  dueDate: new Date("2024-12-15"),  // JavaScript Date
  priority: "high"
}

// Transformed for API
{
  title: "My Task",
  due_date: "2024-12-15T00:00:00Z",  // ISO string
  priority: "high"
}
```

### Backend → Frontend

```python
# SQLAlchemy model
Task(
    id=UUID("..."),
    title="My Task",
    due_date=datetime(2024, 12, 15, tzinfo=UTC),
    created_at=datetime(...)
)

# Pydantic serialization → JSON
{
    "id": "550e8400-...",
    "title": "My Task",
    "due_date": "2024-12-15T00:00:00Z",
    "created_at": "2024-11-30T10:00:00Z"
}
```

---

## Error Handling Flow

```mermaid
sequenceDiagram
    participant UI as Component
    participant RQ as React Query
    participant API as Axios
    participant FP as FastAPI

    UI->>RQ: mutation.mutate(data)
    RQ->>API: POST request
    API->>FP: HTTP Request

    alt Validation Error
        FP-->>API: 422 Unprocessable Entity
        API-->>RQ: Error response
        RQ-->>UI: onError callback
        UI->>UI: Show validation errors
    else Not Found
        FP-->>API: 404 Not Found
        API-->>RQ: Error response
        RQ-->>UI: onError callback
        UI->>UI: Show "not found" message
    else Server Error
        FP-->>API: 500 Internal Error
        API-->>RQ: Error response
        RQ->>RQ: Retry (3 attempts)
        RQ-->>UI: Final error state
        UI->>UI: Show error message
    end
```

---

## Related Documentation

- [System Architecture](overview.md)
- [API Endpoints](/docs/api/endpoints.md)
- [Database Schema](database-schema.md)
- [Frontend State Management](/docs/frontend/state-management.md)
