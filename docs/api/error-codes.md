# API Error Codes Reference

> Complete reference for API error responses and troubleshooting.

**Last Updated:** 2024-11-30

---

## HTTP Status Codes

### Success Codes

| Code | Name | Description | When Used |
|------|------|-------------|-----------|
| `200` | OK | Request succeeded | GET, PUT responses |
| `201` | Created | Resource created | POST responses |
| `204` | No Content | Success with no body | DELETE responses |

### Client Error Codes

| Code | Name | Description | Common Cause |
|------|------|-------------|--------------|
| `400` | Bad Request | Invalid request format | Malformed JSON |
| `401` | Unauthorized | Authentication required | Missing/invalid token |
| `403` | Forbidden | Permission denied | Insufficient privileges |
| `404` | Not Found | Resource doesn't exist | Invalid ID |
| `422` | Unprocessable Entity | Validation failed | Missing required fields |

### Server Error Codes

| Code | Name | Description | Action |
|------|------|-------------|--------|
| `500` | Internal Server Error | Server-side error | Check server logs |
| `502` | Bad Gateway | Upstream error | Check backend status |
| `503` | Service Unavailable | Service down | Check infrastructure |

---

## Error Response Formats

### Standard Error

```json
{
  "detail": "Human-readable error message"
}
```

### Validation Error (422)

```json
{
  "detail": [
    {
      "loc": ["body", "field_name"],
      "msg": "error description",
      "type": "error_type"
    }
  ]
}
```

**Fields:**
- `loc`: Location of error (e.g., `["body", "title"]` or `["query", "status"]`)
- `msg`: Human-readable message
- `type`: Error type identifier

---

## Common Errors by Endpoint

### Task Errors

#### Missing Title (422)

**Request:**
```json
POST /api/v1/tasks/
{
  "priority": "high"
}
```

**Response:**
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

**Solution:** Include `title` in request body.

---

#### Invalid Status (422)

**Request:**
```json
PUT /api/v1/tasks/{id}
{
  "status": "done"
}
```

**Response:**
```json
{
  "detail": [
    {
      "loc": ["body", "status"],
      "msg": "value is not a valid enumeration member; permitted: 'todo', 'in_progress', 'completed', 'cancelled'",
      "type": "type_error.enum"
    }
  ]
}
```

**Solution:** Use valid status value: `todo`, `in_progress`, `completed`, or `cancelled`.

---

#### Invalid Priority (422)

**Request:**
```json
POST /api/v1/tasks/
{
  "title": "Test",
  "priority": "critical"
}
```

**Response:**
```json
{
  "detail": [
    {
      "loc": ["body", "priority"],
      "msg": "value is not a valid enumeration member; permitted: 'low', 'medium', 'high', 'urgent'",
      "type": "type_error.enum"
    }
  ]
}
```

**Solution:** Use valid priority: `low`, `medium`, `high`, or `urgent`.

---

#### Task Not Found (404)

**Request:**
```
GET /api/v1/tasks/invalid-uuid-here
```

**Response:**
```json
{
  "detail": "Task not found"
}
```

**Solution:** Verify the task ID exists.

---

### Meeting Errors

#### Missing Required Fields (422)

**Request:**
```json
POST /api/v1/meetings/
{
  "title": "Meeting"
}
```

**Response:**
```json
{
  "detail": [
    {
      "loc": ["body", "datetime_start"],
      "msg": "field required",
      "type": "value_error.missing"
    },
    {
      "loc": ["body", "datetime_end"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

**Solution:** Include `datetime_start` and `datetime_end`.

---

#### Invalid Date Format (422)

**Request:**
```json
POST /api/v1/meetings/
{
  "title": "Meeting",
  "datetime_start": "Dec 1, 2024",
  "datetime_end": "Dec 1, 2024 1pm"
}
```

**Response:**
```json
{
  "detail": [
    {
      "loc": ["body", "datetime_start"],
      "msg": "invalid datetime format",
      "type": "value_error.datetime"
    }
  ]
}
```

**Solution:** Use ISO 8601 format: `2024-12-01T13:00:00Z`

---

### Journal Errors

#### Missing Content (422)

**Request:**
```json
POST /api/v1/journals/
{}
```

**Response:**
```json
{
  "detail": [
    {
      "loc": ["body", "content"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

**Solution:** Include `content` field.

---

#### Invalid Sentiment (422)

**Request:**
```json
PUT /api/v1/journals/{id}
{
  "sentiment": "happy"
}
```

**Response:**
```json
{
  "detail": [
    {
      "loc": ["body", "sentiment"],
      "msg": "value is not a valid enumeration member; permitted: 'positive', 'neutral', 'negative', 'mixed'",
      "type": "type_error.enum"
    }
  ]
}
```

**Solution:** Use valid sentiment: `positive`, `neutral`, `negative`, or `mixed`.

---

## General Errors

### Invalid JSON (400)

**Request:**
```
POST /api/v1/tasks/
Content-Type: application/json

{title: "Missing quotes"}
```

**Response:**
```json
{
  "detail": "JSON decode error"
}
```

**Solution:** Ensure valid JSON syntax.

---

### Wrong Content-Type (422)

**Request:**
```
POST /api/v1/tasks/
Content-Type: text/plain

title=Test
```

**Response:**
```json
{
  "detail": [
    {
      "loc": ["body"],
      "msg": "value is not a valid dict",
      "type": "type_error.dict"
    }
  ]
}
```

**Solution:** Use `Content-Type: application/json`.

---

### Database Connection Error (503)

**Response:**
```json
{
  "detail": "Database connection failed"
}
```

**Solution:**
1. Check PostgreSQL is running
2. Verify DATABASE_URL in environment
3. Check database credentials

---

## Troubleshooting Guide

### Step 1: Check Status Code

| Range | Meaning | Action |
|-------|---------|--------|
| 2xx | Success | All good |
| 4xx | Client error | Fix your request |
| 5xx | Server error | Check server logs |

### Step 2: Read Error Detail

The `detail` field explains what went wrong:

```json
{"detail": "Task not found"}  // Resource doesn't exist
{"detail": [...]}             // Validation errors (array)
```

### Step 3: Check Location

For validation errors, `loc` tells you where:

```json
{"loc": ["body", "title"]}    // Request body, title field
{"loc": ["path", "id"]}       // URL path, id parameter
{"loc": ["query", "status"]}  // Query parameter, status
```

### Step 4: Fix and Retry

Based on the error type, fix your request:

| Type | Solution |
|------|----------|
| `value_error.missing` | Add the required field |
| `type_error.enum` | Use a valid enum value |
| `type_error.datetime` | Use ISO 8601 format |
| `type_error.uuid` | Use valid UUID format |

---

## Error Handling in Code

### TypeScript/Axios

```typescript
import axios, { AxiosError } from 'axios';

try {
  await api.post('/tasks/', { priority: 'high' }); // Missing title
} catch (error) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const detail = error.response?.data?.detail;

    if (status === 422 && Array.isArray(detail)) {
      // Validation errors
      detail.forEach(err => {
        console.log(`${err.loc.join('.')}: ${err.msg}`);
      });
    } else if (status === 404) {
      console.log('Resource not found');
    } else {
      console.log('Error:', detail);
    }
  }
}
```

### Python/httpx

```python
import httpx

try:
    response = await client.post("/tasks/", json={"priority": "high"})
    response.raise_for_status()
except httpx.HTTPStatusError as e:
    if e.response.status_code == 422:
        errors = e.response.json()["detail"]
        for err in errors:
            print(f"{'.'.join(err['loc'])}: {err['msg']}")
    elif e.response.status_code == 404:
        print("Resource not found")
    else:
        print(f"Error: {e.response.json()['detail']}")
```

---

## Related Documentation

- [API Overview](/docs/api/overview.md)
- [Tasks API](/docs/api/tasks-api.md)
- [Meetings API](/docs/api/meetings-api.md)
- [Journals API](/docs/api/journals-api.md)
