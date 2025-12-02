# Meetings API Reference

> Complete API documentation for meeting/calendar management endpoints.

**Last Updated:** 2024-11-30
**Base Path:** `/api/v1/meetings`

---

## Overview

The Meetings API provides full CRUD operations for managing calendar events and meetings with support for date/time scheduling, locations, and notes.

### Meeting Object

```typescript
interface Meeting {
  id: string;             // UUID
  title: string;          // Required, max 500 chars
  datetime_start: string; // Required, ISO 8601 datetime
  datetime_end: string;   // Required, ISO 8601 datetime
  location: string | null;
  notes: string | null;
  created_at: string;     // ISO 8601 datetime
  updated_at: string;     // ISO 8601 datetime
}
```

---

## Endpoints

### List Meetings

```http
GET /api/v1/meetings/
```

Retrieve all meetings with optional date range filtering.

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `from_date` | datetime | No | Start of date range (ISO 8601) |
| `to_date` | datetime | No | End of date range (ISO 8601) |

#### Example Requests

**List all meetings:**
```bash
curl http://localhost:8000/api/v1/meetings/
```

**Filter by date range:**
```bash
curl "http://localhost:8000/api/v1/meetings/?from_date=2024-12-01T00:00:00Z&to_date=2024-12-31T23:59:59Z"
```

**Get today's meetings:**
```bash
curl "http://localhost:8000/api/v1/meetings/?from_date=2024-11-30T00:00:00Z&to_date=2024-11-30T23:59:59Z"
```

#### Response (200 OK)

```json
[
  {
    "id": "meeting-uuid-001",
    "title": "Team Standup",
    "datetime_start": "2024-12-01T09:00:00Z",
    "datetime_end": "2024-12-01T09:30:00Z",
    "location": "Conference Room A",
    "notes": "Daily sync - discuss blockers and progress",
    "created_at": "2024-11-30T10:00:00Z",
    "updated_at": "2024-11-30T10:00:00Z"
  },
  {
    "id": "meeting-uuid-002",
    "title": "Sprint Planning",
    "datetime_start": "2024-12-02T14:00:00Z",
    "datetime_end": "2024-12-02T16:00:00Z",
    "location": "Main Conference Room",
    "notes": "Q1 planning session",
    "created_at": "2024-11-30T11:00:00Z",
    "updated_at": "2024-11-30T11:00:00Z"
  }
]
```

#### TypeScript Usage

```typescript
import { meetingService } from '@/services';

// List all meetings
const meetings = await meetingService.list();

// Filter by date range
const decemberMeetings = await meetingService.list(
  '2024-12-01T00:00:00Z',
  '2024-12-31T23:59:59Z'
);

// Get upcoming meetings (next 7 days)
const now = new Date();
const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
const upcoming = await meetingService.list(
  now.toISOString(),
  nextWeek.toISOString()
);
```

---

### Create Meeting

```http
POST /api/v1/meetings/
```

Create a new meeting.

#### Request Body

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `title` | string | **Yes** | Max 500 characters |
| `datetime_start` | datetime | **Yes** | ISO 8601 format |
| `datetime_end` | datetime | **Yes** | ISO 8601 format, must be after start |
| `location` | string | No | Max 500 characters |
| `notes` | string | No | No limit |

#### Example Request

```bash
curl -X POST http://localhost:8000/api/v1/meetings/ \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Project Review",
    "datetime_start": "2024-12-05T14:00:00Z",
    "datetime_end": "2024-12-05T15:00:00Z",
    "location": "Zoom - https://zoom.us/j/123456",
    "notes": "Review Q4 deliverables and discuss Q1 roadmap"
  }'
```

#### Response (201 Created)

```json
{
  "id": "new-meeting-uuid",
  "title": "Project Review",
  "datetime_start": "2024-12-05T14:00:00Z",
  "datetime_end": "2024-12-05T15:00:00Z",
  "location": "Zoom - https://zoom.us/j/123456",
  "notes": "Review Q4 deliverables and discuss Q1 roadmap",
  "created_at": "2024-11-30T15:00:00Z",
  "updated_at": "2024-11-30T15:00:00Z"
}
```

#### Validation Errors (422)

**Missing required fields:**
```json
{
  "detail": [
    {
      "loc": ["body", "title"],
      "msg": "field required",
      "type": "value_error.missing"
    },
    {
      "loc": ["body", "datetime_start"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

#### TypeScript Usage

```typescript
import { meetingService } from '@/services';

const meeting = await meetingService.create({
  title: 'Project Review',
  datetime_start: '2024-12-05T14:00:00Z',
  datetime_end: '2024-12-05T15:00:00Z',
  location: 'Zoom',
  notes: 'Review Q4 deliverables'
});
```

---

### Get Meeting

```http
GET /api/v1/meetings/{id}
```

Retrieve a single meeting by ID.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Meeting identifier |

#### Example Request

```bash
curl http://localhost:8000/api/v1/meetings/meeting-uuid-001
```

#### Response (200 OK)

```json
{
  "id": "meeting-uuid-001",
  "title": "Team Standup",
  "datetime_start": "2024-12-01T09:00:00Z",
  "datetime_end": "2024-12-01T09:30:00Z",
  "location": "Conference Room A",
  "notes": "Daily sync - discuss blockers and progress",
  "created_at": "2024-11-30T10:00:00Z",
  "updated_at": "2024-11-30T10:00:00Z"
}
```

#### Response (404 Not Found)

```json
{
  "detail": "Meeting not found"
}
```

---

### Update Meeting

```http
PUT /api/v1/meetings/{id}
```

Update an existing meeting. Supports partial updates.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Meeting identifier |

#### Request Body

All fields are optional:

| Field | Type | Description |
|-------|------|-------------|
| `title` | string | New title |
| `datetime_start` | datetime | New start time |
| `datetime_end` | datetime | New end time |
| `location` | string | New location |
| `notes` | string | New notes |

#### Example Requests

**Reschedule meeting:**
```bash
curl -X PUT http://localhost:8000/api/v1/meetings/meeting-uuid-001 \
  -H "Content-Type: application/json" \
  -d '{
    "datetime_start": "2024-12-01T10:00:00Z",
    "datetime_end": "2024-12-01T10:30:00Z"
  }'
```

**Update location:**
```bash
curl -X PUT http://localhost:8000/api/v1/meetings/meeting-uuid-001 \
  -H "Content-Type: application/json" \
  -d '{"location": "Conference Room B"}'
```

**Add notes:**
```bash
curl -X PUT http://localhost:8000/api/v1/meetings/meeting-uuid-001 \
  -H "Content-Type: application/json" \
  -d '{"notes": "Updated agenda: 1. Status update 2. Blockers 3. Next steps"}'
```

#### Response (200 OK)

```json
{
  "id": "meeting-uuid-001",
  "title": "Team Standup",
  "datetime_start": "2024-12-01T10:00:00Z",
  "datetime_end": "2024-12-01T10:30:00Z",
  "location": "Conference Room B",
  "notes": "Updated agenda: 1. Status update 2. Blockers 3. Next steps",
  "created_at": "2024-11-30T10:00:00Z",
  "updated_at": "2024-11-30T16:00:00Z"
}
```

#### TypeScript Usage

```typescript
import { meetingService } from '@/services';

// Reschedule
await meetingService.update('meeting-uuid-001', {
  datetime_start: '2024-12-01T10:00:00Z',
  datetime_end: '2024-12-01T10:30:00Z'
});

// Update location
await meetingService.update('meeting-uuid-001', {
  location: 'Conference Room B'
});
```

---

### Delete Meeting

```http
DELETE /api/v1/meetings/{id}
```

Permanently delete a meeting.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Meeting identifier |

#### Example Request

```bash
curl -X DELETE http://localhost:8000/api/v1/meetings/meeting-uuid-001
```

#### Response (204 No Content)

Empty response on successful deletion.

#### Response (404 Not Found)

```json
{
  "detail": "Meeting not found"
}
```

---

## Common Workflows

### Creating Recurring Meetings

> **Note:** Recurring meetings are not yet supported. Each occurrence must be created separately.

```typescript
// Create daily standup for a week
const baseTime = new Date('2024-12-02T09:00:00Z');
for (let i = 0; i < 5; i++) {
  const start = new Date(baseTime.getTime() + i * 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 30 * 60 * 1000);

  await meetingService.create({
    title: 'Daily Standup',
    datetime_start: start.toISOString(),
    datetime_end: end.toISOString(),
    location: 'Conference Room A'
  });
}
```

### Getting Upcoming Meetings for Dashboard

```typescript
const now = new Date();
const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

const upcomingMeetings = await meetingService.list(
  now.toISOString(),
  weekFromNow.toISOString()
);

// Sort by start time
upcomingMeetings.sort((a, b) =>
  new Date(a.datetime_start).getTime() - new Date(b.datetime_start).getTime()
);

// Take next 5
const nextFive = upcomingMeetings.slice(0, 5);
```

### Checking for Conflicts

```typescript
async function hasConflict(start: string, end: string): Promise<boolean> {
  const meetings = await meetingService.list(start, end);
  return meetings.length > 0;
}

// Before creating
const startTime = '2024-12-05T14:00:00Z';
const endTime = '2024-12-05T15:00:00Z';

if (await hasConflict(startTime, endTime)) {
  console.log('Time slot has existing meetings');
}
```

---

## Date/Time Handling

### Timezone Considerations

- All times are stored and returned in UTC (Z suffix)
- Frontend should convert to user's local timezone for display
- Backend uses timezone-aware datetime fields

### Date Formatting

```typescript
// Display in user's timezone
const meeting = await meetingService.get('uuid');
const startLocal = new Date(meeting.datetime_start).toLocaleString();

// Format for display
const formatMeetingTime = (start: string, end: string) => {
  const startDate = new Date(start);
  const endDate = new Date(end);

  const dateStr = startDate.toLocaleDateString();
  const startTime = startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const endTime = endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return `${dateStr} ${startTime} - ${endTime}`;
};
```

---

## Future: Google Calendar Integration

When Google Calendar integration is implemented:

```typescript
// Planned API
POST /api/v1/meetings/sync
GET /api/v1/meetings/google/events
POST /api/v1/meetings/{id}/push-to-google
```

See [Google Calendar Integration](/docs/integrations/google-calendar.md) for roadmap.

---

## Error Handling

| Status | Cause | Solution |
|--------|-------|----------|
| 400 | Invalid JSON | Check request body format |
| 404 | Meeting not found | Verify meeting ID exists |
| 422 | Validation error | Check required fields and date format |
| 500 | Server error | Check server logs |

---

## Related Documentation

- [API Overview](/docs/api/overview.md)
- [Tasks API](/docs/api/tasks-api.md)
- [Journals API](/docs/api/journals-api.md)
- [Google Calendar Integration](/docs/integrations/google-calendar.md)
