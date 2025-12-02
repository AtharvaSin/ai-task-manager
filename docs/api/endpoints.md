# API Endpoints Reference

> Complete reference for all API endpoints.

**Last Updated:** 2024-11-30
**Total Endpoints:** 18

---

## Health Endpoints

### GET /health

Basic health check to verify the API is running.

**Authentication:** None required

**Response (200 OK):**
```json
{
  "status": "healthy"
}
```

**cURL:**
```bash
curl http://localhost:8000/health
```

---

### GET /api/v1/health/db

Check database connectivity.

**Authentication:** None required

**Response (200 OK):**
```json
{
  "status": "healthy",
  "database": "connected"
}
```

**Response (503 Service Unavailable):**
```json
{
  "status": "unhealthy",
  "database": "disconnected",
  "error": "Connection refused"
}
```

---

### GET /api/v1/health/full

Full system health check including database and Redis.

**Authentication:** None required

**Response (200 OK):**
```json
{
  "status": "healthy",
  "database": "connected",
  "redis": "connected",
  "version": "0.1.0"
}
```

---

## Task Endpoints

See [Tasks API Reference](/docs/api/tasks-api.md) for detailed documentation.

### GET /api/v1/tasks/

List all tasks with optional filtering.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter by status: `todo`, `in_progress`, `completed`, `cancelled` |

**Response (200 OK):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Complete documentation",
    "description": "Write API docs for the project",
    "status": "in_progress",
    "priority": "high",
    "due_date": "2024-12-15T17:00:00Z",
    "created_at": "2024-11-30T10:00:00Z",
    "updated_at": "2024-11-30T14:30:00Z"
  }
]
```

---

### POST /api/v1/tasks/

Create a new task.

**Request Body:**
```json
{
  "title": "Task title",
  "description": "Optional description",
  "priority": "high",
  "due_date": "2024-12-15T17:00:00Z"
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `title` | string | Yes | - | Task title (max 500 chars) |
| `description` | string | No | null | Detailed description |
| `priority` | enum | No | `medium` | `low`, `medium`, `high`, `urgent` |
| `due_date` | datetime | No | null | ISO 8601 format |

**Response (201 Created):**
```json
{
  "id": "new-uuid",
  "title": "Task title",
  "description": "Optional description",
  "status": "todo",
  "priority": "high",
  "due_date": "2024-12-15T17:00:00Z",
  "created_at": "2024-11-30T10:00:00Z",
  "updated_at": "2024-11-30T10:00:00Z"
}
```

---

### GET /api/v1/tasks/{id}

Get a single task by ID.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Task identifier |

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Complete documentation",
  ...
}
```

**Response (404 Not Found):**
```json
{
  "detail": "Task not found"
}
```

---

### PUT /api/v1/tasks/{id}

Update an existing task. Supports partial updates.

**Request Body (all fields optional):**
```json
{
  "title": "Updated title",
  "status": "completed",
  "priority": "low"
}
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Updated title",
  "status": "completed",
  "priority": "low",
  "updated_at": "2024-11-30T15:00:00Z",
  ...
}
```

---

### DELETE /api/v1/tasks/{id}

Delete a task.

**Response (204 No Content):** Empty response on success.

**Response (404 Not Found):**
```json
{
  "detail": "Task not found"
}
```

---

## Meeting Endpoints

See [Meetings API Reference](/docs/api/meetings-api.md) for detailed documentation.

### GET /api/v1/meetings/

List all meetings with optional date filtering.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `from_date` | datetime | No | Start of date range |
| `to_date` | datetime | No | End of date range |

**Response (200 OK):**
```json
[
  {
    "id": "meeting-uuid",
    "title": "Team Standup",
    "datetime_start": "2024-12-01T09:00:00Z",
    "datetime_end": "2024-12-01T09:30:00Z",
    "location": "Conference Room A",
    "notes": "Weekly sync meeting",
    "created_at": "2024-11-30T10:00:00Z",
    "updated_at": "2024-11-30T10:00:00Z"
  }
]
```

---

### POST /api/v1/meetings/

Create a new meeting.

**Request Body:**
```json
{
  "title": "Meeting title",
  "datetime_start": "2024-12-01T09:00:00Z",
  "datetime_end": "2024-12-01T10:00:00Z",
  "location": "Conference Room A",
  "notes": "Agenda items..."
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Meeting title |
| `datetime_start` | datetime | Yes | Start time (ISO 8601) |
| `datetime_end` | datetime | Yes | End time (ISO 8601) |
| `location` | string | No | Meeting location |
| `notes` | string | No | Meeting notes |

**Response (201 Created):** Returns created meeting.

---

### GET /api/v1/meetings/{id}

Get a single meeting by ID.

---

### PUT /api/v1/meetings/{id}

Update an existing meeting.

---

### DELETE /api/v1/meetings/{id}

Delete a meeting.

---

## Journal Endpoints

See [Journals API Reference](/docs/api/journals-api.md) for detailed documentation.

### GET /api/v1/journals/

List all journal entries with optional filtering.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `sentiment` | string | No | Filter by sentiment: `positive`, `neutral`, `negative`, `mixed` |

**Response (200 OK):**
```json
[
  {
    "id": "journal-uuid",
    "content": "Today was a productive day...",
    "summary": "Productive day with focus on documentation.",
    "sentiment": "positive",
    "created_at": "2024-11-30T18:00:00Z",
    "updated_at": "2024-11-30T18:00:00Z"
  }
]
```

---

### POST /api/v1/journals/

Create a new journal entry.

**Request Body:**
```json
{
  "content": "Journal entry content..."
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `content` | string | Yes | Journal content |

**Response (201 Created):**
```json
{
  "id": "new-uuid",
  "content": "Journal entry content...",
  "summary": null,
  "sentiment": null,
  "created_at": "2024-11-30T18:00:00Z",
  "updated_at": "2024-11-30T18:00:00Z"
}
```

> **Note:** `summary` and `sentiment` are null initially. These are populated by the AI processing service (when implemented).

---

### GET /api/v1/journals/{id}

Get a single journal entry by ID.

---

### PUT /api/v1/journals/{id}

Update a journal entry.

**Request Body (all fields optional):**
```json
{
  "content": "Updated content...",
  "summary": "AI-generated summary",
  "sentiment": "positive"
}
```

---

### DELETE /api/v1/journals/{id}

Delete a journal entry.

---

## Endpoint Summary Table

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/health` | Basic health | No |
| GET | `/api/v1/health/db` | DB health | No |
| GET | `/api/v1/health/full` | Full health | No |
| GET | `/api/v1/tasks/` | List tasks | Planned |
| POST | `/api/v1/tasks/` | Create task | Planned |
| GET | `/api/v1/tasks/{id}` | Get task | Planned |
| PUT | `/api/v1/tasks/{id}` | Update task | Planned |
| DELETE | `/api/v1/tasks/{id}` | Delete task | Planned |
| GET | `/api/v1/meetings/` | List meetings | Planned |
| POST | `/api/v1/meetings/` | Create meeting | Planned |
| GET | `/api/v1/meetings/{id}` | Get meeting | Planned |
| PUT | `/api/v1/meetings/{id}` | Update meeting | Planned |
| DELETE | `/api/v1/meetings/{id}` | Delete meeting | Planned |
| GET | `/api/v1/journals/` | List journals | Planned |
| POST | `/api/v1/journals/` | Create journal | Planned |
| GET | `/api/v1/journals/{id}` | Get journal | Planned |
| PUT | `/api/v1/journals/{id}` | Update journal | Planned |
| DELETE | `/api/v1/journals/{id}` | Delete journal | Planned |

---

## Related Documentation

- [API Overview](/docs/api/overview.md)
- [Error Codes](/docs/api/error-codes.md)
- [Tasks API](/docs/api/tasks-api.md)
- [Meetings API](/docs/api/meetings-api.md)
- [Journals API](/docs/api/journals-api.md)
