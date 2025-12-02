# API Overview

> REST API documentation for the AI Task Manager backend.

**Last Updated:** 2024-11-30
**API Version:** v1
**Base URL:** `http://localhost:8000`

---

## Quick Reference

| Resource | Endpoints | Status |
|----------|-----------|--------|
| [Tasks](/docs/api/tasks-api.md) | 5 endpoints | ✅ Complete |
| [Meetings](/docs/api/meetings-api.md) | 5 endpoints | ✅ Complete |
| [Journals](/docs/api/journals-api.md) | 5 endpoints | ✅ Complete |
| [Health](/docs/api/endpoints.md#health-endpoints) | 3 endpoints | ✅ Complete |

---

## Base URLs

| Environment | URL |
|-------------|-----|
| Development | `http://localhost:8000` |
| Production | `https://api.taskmanager.example.com` (planned) |

### API Versioning

All API endpoints are prefixed with `/api/v1/`:

```
http://localhost:8000/api/v1/tasks/
http://localhost:8000/api/v1/meetings/
http://localhost:8000/api/v1/journals/
```

---

## Authentication

### Current Status

> **Note:** Authentication is not yet implemented. All endpoints are currently public.

### Planned Authentication (Phase 2)

```http
Authorization: Bearer <jwt_token>
```

**Flow:**
1. User authenticates via Google OAuth2
2. Backend exchanges code for tokens
3. JWT issued to client
4. Client includes JWT in all requests

---

## Request Format

### Content Type

```http
Content-Type: application/json
```

All request bodies must be JSON.

### Common Headers

```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer <token>  # When auth is implemented
```

---

## Response Format

### Success Response (Single Resource)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Example Task",
  "status": "todo",
  "created_at": "2024-11-30T10:00:00Z",
  "updated_at": "2024-11-30T10:00:00Z"
}
```

### Success Response (Collection)

```json
[
  {
    "id": "uuid-1",
    "title": "Task 1",
    ...
  },
  {
    "id": "uuid-2",
    "title": "Task 2",
    ...
  }
]
```

### Timestamps

All timestamps are in ISO 8601 format with UTC timezone:

```
2024-11-30T10:00:00Z
```

---

## Error Handling

### Error Response Format

```json
{
  "detail": "Error message describing what went wrong"
}
```

### Validation Error Format (422)

```json
{
  "detail": [
    {
      "loc": ["body", "field_name"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

### HTTP Status Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| `200` | OK | Successful GET, PUT |
| `201` | Created | Successful POST |
| `204` | No Content | Successful DELETE |
| `400` | Bad Request | Invalid request format |
| `401` | Unauthorized | Missing/invalid auth (planned) |
| `403` | Forbidden | Insufficient permissions (planned) |
| `404` | Not Found | Resource doesn't exist |
| `422` | Unprocessable Entity | Validation error |
| `500` | Internal Server Error | Server error |

---

## Common Parameters

### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Resource identifier |

### Query Parameters

**Pagination (planned):**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | integer | 50 | Max items to return |
| `offset` | integer | 0 | Items to skip |

**Filtering:**
| Parameter | Resource | Description |
|-----------|----------|-------------|
| `status` | Tasks | Filter by status |
| `sentiment` | Journals | Filter by sentiment |
| `from_date` | Meetings | Start of date range |
| `to_date` | Meetings | End of date range |

---

## Enums

### Task Status

```typescript
type TaskStatus = "todo" | "in_progress" | "completed" | "cancelled";
```

### Task Priority

```typescript
type TaskPriority = "low" | "medium" | "high" | "urgent";
```

### Journal Sentiment

```typescript
type JournalSentiment = "positive" | "neutral" | "negative" | "mixed";
```

---

## Interactive Documentation

FastAPI provides automatic interactive documentation:

| Tool | URL | Description |
|------|-----|-------------|
| **Swagger UI** | `/docs` | Interactive API explorer |
| **ReDoc** | `/redoc` | Alternative documentation |
| **OpenAPI JSON** | `/openapi.json` | OpenAPI specification |

Access at: `http://localhost:8000/docs`

---

## Rate Limiting

### Current Status

No rate limiting implemented.

### Planned Limits

| Tier | Requests/Minute | Requests/Day |
|------|-----------------|--------------|
| Free | 60 | 1,000 |
| Pro | 300 | 10,000 |

---

## CORS Configuration

### Allowed Origins

```python
CORS_ORIGINS = [
    "http://localhost:5173",  # Vite dev server
    "http://localhost:3000",  # Alternative dev port
]
```

### Allowed Methods

```
GET, POST, PUT, DELETE, OPTIONS
```

### Allowed Headers

```
Content-Type, Authorization
```

---

## Example Requests

### cURL

```bash
# List all tasks
curl http://localhost:8000/api/v1/tasks/

# Create a task
curl -X POST http://localhost:8000/api/v1/tasks/ \
  -H "Content-Type: application/json" \
  -d '{"title": "New Task", "priority": "high"}'

# Update a task
curl -X PUT http://localhost:8000/api/v1/tasks/uuid-here \
  -H "Content-Type: application/json" \
  -d '{"status": "completed"}'

# Delete a task
curl -X DELETE http://localhost:8000/api/v1/tasks/uuid-here
```

### TypeScript (Axios)

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  headers: { 'Content-Type': 'application/json' }
});

// List tasks
const tasks = await api.get('/tasks/');

// Create task
const newTask = await api.post('/tasks/', {
  title: 'New Task',
  priority: 'high'
});

// Update task
await api.put(`/tasks/${taskId}`, { status: 'completed' });

// Delete task
await api.delete(`/tasks/${taskId}`);
```

### Python (httpx)

```python
import httpx

async with httpx.AsyncClient(base_url="http://localhost:8000/api/v1") as client:
    # List tasks
    response = await client.get("/tasks/")
    tasks = response.json()

    # Create task
    response = await client.post("/tasks/", json={
        "title": "New Task",
        "priority": "high"
    })
    new_task = response.json()
```

---

## API Endpoints Summary

### Health Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Basic health check |
| GET | `/api/v1/health/db` | Database connectivity |
| GET | `/api/v1/health/full` | Full system health |

### Task Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/tasks/` | List all tasks |
| POST | `/api/v1/tasks/` | Create task |
| GET | `/api/v1/tasks/{id}` | Get task |
| PUT | `/api/v1/tasks/{id}` | Update task |
| DELETE | `/api/v1/tasks/{id}` | Delete task |

### Meeting Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/meetings/` | List meetings |
| POST | `/api/v1/meetings/` | Create meeting |
| GET | `/api/v1/meetings/{id}` | Get meeting |
| PUT | `/api/v1/meetings/{id}` | Update meeting |
| DELETE | `/api/v1/meetings/{id}` | Delete meeting |

### Journal Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/journals/` | List journals |
| POST | `/api/v1/journals/` | Create journal |
| GET | `/api/v1/journals/{id}` | Get journal |
| PUT | `/api/v1/journals/{id}` | Update journal |
| DELETE | `/api/v1/journals/{id}` | Delete journal |

---

## Related Documentation

- [Task API Reference](/docs/api/tasks-api.md)
- [Meeting API Reference](/docs/api/meetings-api.md)
- [Journal API Reference](/docs/api/journals-api.md)
- [Error Codes](/docs/api/error-codes.md)
