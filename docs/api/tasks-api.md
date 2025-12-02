# Tasks API Reference

> Complete API documentation for task management endpoints.

**Last Updated:** 2024-11-30
**Base Path:** `/api/v1/tasks`

---

## Overview

The Tasks API provides full CRUD operations for managing tasks with support for status tracking, priority levels, and due dates.

### Task Object

```typescript
interface Task {
  id: string;           // UUID
  title: string;        // Required, max 500 chars
  description: string | null;
  status: TaskStatus;   // 'todo' | 'in_progress' | 'completed' | 'cancelled'
  priority: TaskPriority; // 'low' | 'medium' | 'high' | 'urgent'
  due_date: string | null; // ISO 8601 datetime
  created_at: string;   // ISO 8601 datetime
  updated_at: string;   // ISO 8601 datetime
}
```

### Enums

**TaskStatus:**
| Value | Description |
|-------|-------------|
| `todo` | Task not started (default) |
| `in_progress` | Currently being worked on |
| `completed` | Task finished successfully |
| `cancelled` | Task abandoned |

**TaskPriority:**
| Value | Description |
|-------|-------------|
| `low` | Low priority |
| `medium` | Normal priority (default) |
| `high` | High priority |
| `urgent` | Critical, needs immediate attention |

---

## Endpoints

### List Tasks

```http
GET /api/v1/tasks/
```

Retrieve all tasks with optional status filtering.

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter by status |

#### Example Requests

**List all tasks:**
```bash
curl http://localhost:8000/api/v1/tasks/
```

**Filter by status:**
```bash
curl "http://localhost:8000/api/v1/tasks/?status=todo"
curl "http://localhost:8000/api/v1/tasks/?status=in_progress"
curl "http://localhost:8000/api/v1/tasks/?status=completed"
```

#### Response (200 OK)

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Complete project documentation",
    "description": "Write comprehensive API and architecture docs",
    "status": "in_progress",
    "priority": "high",
    "due_date": "2024-12-15T17:00:00Z",
    "created_at": "2024-11-30T10:00:00Z",
    "updated_at": "2024-11-30T14:30:00Z"
  },
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "title": "Review pull request",
    "description": null,
    "status": "todo",
    "priority": "medium",
    "due_date": null,
    "created_at": "2024-11-30T11:00:00Z",
    "updated_at": "2024-11-30T11:00:00Z"
  }
]
```

#### TypeScript Usage

```typescript
import { taskService } from '@/services';

// List all tasks
const tasks = await taskService.list();

// Filter by status
const todoTasks = await taskService.list('todo');
const inProgressTasks = await taskService.list('in_progress');
```

---

### Create Task

```http
POST /api/v1/tasks/
```

Create a new task.

#### Request Body

| Field | Type | Required | Default | Constraints |
|-------|------|----------|---------|-------------|
| `title` | string | **Yes** | - | Max 500 characters |
| `description` | string | No | null | No limit |
| `priority` | enum | No | `medium` | Valid priority value |
| `due_date` | datetime | No | null | ISO 8601 format |

#### Example Request

```bash
curl -X POST http://localhost:8000/api/v1/tasks/ \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement user authentication",
    "description": "Add Google OAuth2 login flow",
    "priority": "high",
    "due_date": "2024-12-20T17:00:00Z"
  }'
```

#### Response (201 Created)

```json
{
  "id": "770e8400-e29b-41d4-a716-446655440002",
  "title": "Implement user authentication",
  "description": "Add Google OAuth2 login flow",
  "status": "todo",
  "priority": "high",
  "due_date": "2024-12-20T17:00:00Z",
  "created_at": "2024-11-30T15:00:00Z",
  "updated_at": "2024-11-30T15:00:00Z"
}
```

#### Validation Errors (422)

**Missing title:**
```json
{
  "detail": [
    {
      "loc": ["body", "title"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

**Invalid priority:**
```json
{
  "detail": [
    {
      "loc": ["body", "priority"],
      "msg": "value is not a valid enumeration member",
      "type": "type_error.enum"
    }
  ]
}
```

#### TypeScript Usage

```typescript
import { taskService } from '@/services';

const newTask = await taskService.create({
  title: 'Implement user authentication',
  description: 'Add Google OAuth2 login flow',
  priority: 'high',
  due_date: '2024-12-20T17:00:00Z'
});
```

---

### Get Task

```http
GET /api/v1/tasks/{id}
```

Retrieve a single task by ID.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Task identifier |

#### Example Request

```bash
curl http://localhost:8000/api/v1/tasks/550e8400-e29b-41d4-a716-446655440000
```

#### Response (200 OK)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Complete project documentation",
  "description": "Write comprehensive API and architecture docs",
  "status": "in_progress",
  "priority": "high",
  "due_date": "2024-12-15T17:00:00Z",
  "created_at": "2024-11-30T10:00:00Z",
  "updated_at": "2024-11-30T14:30:00Z"
}
```

#### Response (404 Not Found)

```json
{
  "detail": "Task not found"
}
```

#### TypeScript Usage

```typescript
import { taskService } from '@/services';

const task = await taskService.get('550e8400-e29b-41d4-a716-446655440000');
```

---

### Update Task

```http
PUT /api/v1/tasks/{id}
```

Update an existing task. Supports partial updates - only include fields you want to change.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Task identifier |

#### Request Body

All fields are optional:

| Field | Type | Description |
|-------|------|-------------|
| `title` | string | New title |
| `description` | string | New description |
| `status` | enum | New status |
| `priority` | enum | New priority |
| `due_date` | datetime | New due date |

#### Example Requests

**Update status (mark as in progress):**
```bash
curl -X PUT http://localhost:8000/api/v1/tasks/550e8400-... \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

**Mark as completed:**
```bash
curl -X PUT http://localhost:8000/api/v1/tasks/550e8400-... \
  -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

**Update multiple fields:**
```bash
curl -X PUT http://localhost:8000/api/v1/tasks/550e8400-... \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated title",
    "priority": "urgent",
    "due_date": "2024-12-10T17:00:00Z"
  }'
```

#### Response (200 OK)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Updated title",
  "description": "Write comprehensive API and architecture docs",
  "status": "in_progress",
  "priority": "urgent",
  "due_date": "2024-12-10T17:00:00Z",
  "created_at": "2024-11-30T10:00:00Z",
  "updated_at": "2024-11-30T16:00:00Z"
}
```

#### TypeScript Usage

```typescript
import { taskService } from '@/services';

// Update status
await taskService.update('550e8400-...', { status: 'in_progress' });

// Update multiple fields
await taskService.update('550e8400-...', {
  title: 'Updated title',
  priority: 'urgent'
});
```

---

### Delete Task

```http
DELETE /api/v1/tasks/{id}
```

Permanently delete a task.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Task identifier |

#### Example Request

```bash
curl -X DELETE http://localhost:8000/api/v1/tasks/550e8400-e29b-41d4-a716-446655440000
```

#### Response (204 No Content)

Empty response on successful deletion.

#### Response (404 Not Found)

```json
{
  "detail": "Task not found"
}
```

#### TypeScript Usage

```typescript
import { taskService } from '@/services';

await taskService.delete('550e8400-e29b-41d4-a716-446655440000');
```

---

## Common Workflows

### Task Lifecycle

```mermaid
stateDiagram-v2
    [*] --> todo: Create Task
    todo --> in_progress: Start Working
    in_progress --> completed: Finish
    in_progress --> todo: Pause
    todo --> cancelled: Cancel
    in_progress --> cancelled: Cancel
    completed --> [*]
    cancelled --> [*]
```

### Creating and Completing a Task

```typescript
// 1. Create task
const task = await taskService.create({
  title: 'Review PR #123',
  priority: 'high'
});

// 2. Start working
await taskService.update(task.id, { status: 'in_progress' });

// 3. Complete
await taskService.update(task.id, { status: 'completed' });
```

### Filtering Tasks for Dashboard

```typescript
// Get counts for dashboard
const allTasks = await taskService.list();
const todoCount = allTasks.filter(t => t.status === 'todo').length;
const inProgressCount = allTasks.filter(t => t.status === 'in_progress').length;

// Or filter at API level
const todoTasks = await taskService.list('todo');
const inProgressTasks = await taskService.list('in_progress');
```

---

## Error Handling

| Status | Cause | Solution |
|--------|-------|----------|
| 400 | Invalid JSON | Check request body format |
| 404 | Task not found | Verify task ID exists |
| 422 | Validation error | Check required fields and enum values |
| 500 | Server error | Check server logs |

---

## Related Documentation

- [API Overview](/docs/api/overview.md)
- [Meetings API](/docs/api/meetings-api.md)
- [Journals API](/docs/api/journals-api.md)
- [Frontend Task Service](/docs/frontend/api-client.md)
