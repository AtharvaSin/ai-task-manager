# Journals API Reference

> Complete API documentation for journal management with AI features.

**Last Updated:** 2024-11-30
**Base Path:** `/api/v1/journals`

---

## Overview

The Journals API provides full CRUD operations for managing daily journal entries. It supports AI-powered features including automatic summarization and sentiment analysis (when integrated with Claude AI).

### Journal Object

```typescript
interface Journal {
  id: string;               // UUID
  content: string;          // Required, journal text
  summary: string | null;   // AI-generated summary
  sentiment: JournalSentiment | null; // AI-detected sentiment
  created_at: string;       // ISO 8601 datetime
  updated_at: string;       // ISO 8601 datetime
}

type JournalSentiment = 'positive' | 'neutral' | 'negative' | 'mixed';
```

### AI Features Status

| Feature | Status | Description |
|---------|--------|-------------|
| Journal CRUD | ✅ Complete | Create, read, update, delete |
| AI Summarization | ⚠️ Partial | Service exists, not integrated |
| Sentiment Analysis | ⚠️ Partial | Service exists, not integrated |
| Task Extraction | ⚠️ Partial | Service exists, not integrated |

---

## Endpoints

### List Journals

```http
GET /api/v1/journals/
```

Retrieve all journal entries with optional sentiment filtering.

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `sentiment` | string | No | Filter by sentiment: `positive`, `neutral`, `negative`, `mixed` |

#### Example Requests

**List all journals:**
```bash
curl http://localhost:8000/api/v1/journals/
```

**Filter by sentiment:**
```bash
curl "http://localhost:8000/api/v1/journals/?sentiment=positive"
curl "http://localhost:8000/api/v1/journals/?sentiment=negative"
```

#### Response (200 OK)

```json
[
  {
    "id": "journal-uuid-001",
    "content": "Today was incredibly productive. I finished the API documentation and got great feedback from the team. The new architecture is working well and I feel confident about the project direction.",
    "summary": "Productive day completing API documentation with positive team feedback.",
    "sentiment": "positive",
    "created_at": "2024-11-30T18:00:00Z",
    "updated_at": "2024-11-30T18:30:00Z"
  },
  {
    "id": "journal-uuid-002",
    "content": "Mixed feelings about today's progress. Made good headway on the frontend but encountered some database issues that took hours to debug.",
    "summary": "Progress on frontend offset by time-consuming database debugging.",
    "sentiment": "mixed",
    "created_at": "2024-11-29T18:00:00Z",
    "updated_at": "2024-11-29T18:00:00Z"
  }
]
```

#### Journals Without AI Processing

When a journal hasn't been processed by AI yet:

```json
{
  "id": "journal-uuid-003",
  "content": "Just finished a long day of coding...",
  "summary": null,
  "sentiment": null,
  "created_at": "2024-11-30T20:00:00Z",
  "updated_at": "2024-11-30T20:00:00Z"
}
```

#### TypeScript Usage

```typescript
import { journalService } from '@/services';

// List all journals
const journals = await journalService.list();

// Filter by sentiment
const positiveEntries = await journalService.list('positive');

// Check for unprocessed journals
const unprocessed = journals.filter(j => j.summary === null);
```

---

### Create Journal

```http
POST /api/v1/journals/
```

Create a new journal entry.

#### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `content` | string | **Yes** | Journal entry text |

> **Note:** `summary` and `sentiment` are not accepted on create. They are populated by AI processing (when implemented).

#### Example Request

```bash
curl -X POST http://localhost:8000/api/v1/journals/ \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Today I made significant progress on the task manager project. Completed the API documentation and started working on the frontend components. The team standup went well - everyone is aligned on the sprint goals. Need to remember to follow up on the database migration issue tomorrow."
  }'
```

#### Response (201 Created)

```json
{
  "id": "new-journal-uuid",
  "content": "Today I made significant progress on the task manager project...",
  "summary": null,
  "sentiment": null,
  "created_at": "2024-11-30T21:00:00Z",
  "updated_at": "2024-11-30T21:00:00Z"
}
```

> **Note:** The journal is created immediately. AI processing for summary and sentiment will happen asynchronously when Celery integration is complete.

#### TypeScript Usage

```typescript
import { journalService } from '@/services';

const journal = await journalService.create({
  content: 'Today I made significant progress...'
});

console.log(journal.id);     // New UUID
console.log(journal.summary); // null (pending AI processing)
```

---

### Get Journal

```http
GET /api/v1/journals/{id}
```

Retrieve a single journal entry by ID.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Journal identifier |

#### Example Request

```bash
curl http://localhost:8000/api/v1/journals/journal-uuid-001
```

#### Response (200 OK)

```json
{
  "id": "journal-uuid-001",
  "content": "Today was incredibly productive...",
  "summary": "Productive day completing API documentation with positive team feedback.",
  "sentiment": "positive",
  "created_at": "2024-11-30T18:00:00Z",
  "updated_at": "2024-11-30T18:30:00Z"
}
```

#### Response (404 Not Found)

```json
{
  "detail": "Journal not found"
}
```

---

### Update Journal

```http
PUT /api/v1/journals/{id}
```

Update an existing journal entry. Supports partial updates.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Journal identifier |

#### Request Body

All fields are optional:

| Field | Type | Description |
|-------|------|-------------|
| `content` | string | Updated content |
| `summary` | string | AI-generated or manual summary |
| `sentiment` | enum | Sentiment value |

> **Note:** While `summary` and `sentiment` can be set manually via update, they are typically populated by AI processing.

#### Example Requests

**Update content:**
```bash
curl -X PUT http://localhost:8000/api/v1/journals/journal-uuid-001 \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Updated journal content with additional reflections..."
  }'
```

**Set AI summary (internal use):**
```bash
curl -X PUT http://localhost:8000/api/v1/journals/journal-uuid-001 \
  -H "Content-Type: application/json" \
  -d '{
    "summary": "AI-generated summary of the journal entry.",
    "sentiment": "positive"
  }'
```

#### Response (200 OK)

```json
{
  "id": "journal-uuid-001",
  "content": "Updated journal content with additional reflections...",
  "summary": "AI-generated summary of the journal entry.",
  "sentiment": "positive",
  "created_at": "2024-11-30T18:00:00Z",
  "updated_at": "2024-11-30T22:00:00Z"
}
```

#### TypeScript Usage

```typescript
import { journalService } from '@/services';

// Update content
await journalService.update('journal-uuid-001', {
  content: 'Updated content...'
});
```

---

### Delete Journal

```http
DELETE /api/v1/journals/{id}
```

Permanently delete a journal entry.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID string | Journal identifier |

#### Example Request

```bash
curl -X DELETE http://localhost:8000/api/v1/journals/journal-uuid-001
```

#### Response (204 No Content)

Empty response on successful deletion.

---

## AI Integration (Planned)

### How AI Processing Will Work

```mermaid
sequenceDiagram
    participant U as User
    participant API as FastAPI
    participant DB as PostgreSQL
    participant Q as Celery Queue
    participant W as Celery Worker
    participant AI as Claude API

    U->>API: POST /journals/ (content)
    API->>DB: INSERT journal (summary=null)
    API->>Q: Queue process_journal(id)
    API-->>U: 201 Created (summary=null)

    Note over Q,AI: Background Processing
    Q->>W: Process journal
    W->>DB: GET journal content
    W->>AI: summarize_text(content)
    AI-->>W: Summary
    W->>AI: analyze_sentiment(content)
    AI-->>W: Sentiment
    W->>DB: UPDATE journal (summary, sentiment)

    Note over U: Later...
    U->>API: GET /journals/{id}
    API->>DB: SELECT journal
    API-->>U: Journal with summary
```

### Claude Service Methods

The `ClaudeService` (in `backend/app/services/claude_service.py`) provides:

```python
class ClaudeService:
    def summarize_text(self, text: str, max_length: int = 100) -> str:
        """Generate a concise summary of the journal entry."""

    def analyze_sentiment(self, text: str) -> str:
        """Analyze sentiment: positive, neutral, negative, or mixed."""

    def extract_tasks(self, text: str) -> list[dict]:
        """Extract actionable tasks from journal content."""
```

### Task Extraction Example

When fully integrated, AI can extract tasks from journal entries:

**Journal Content:**
```
Today was busy. Need to finish the API docs by Friday.
Also should schedule a meeting with the design team about the new UI.
Remember to review John's PR before EOD.
```

**Extracted Tasks:**
```json
[
  {
    "title": "Finish API documentation",
    "due_date": "2024-12-06",
    "priority": "high"
  },
  {
    "title": "Schedule meeting with design team",
    "priority": "medium"
  },
  {
    "title": "Review John's PR",
    "due_date": "2024-11-30",
    "priority": "high"
  }
]
```

---

## Common Workflows

### Daily Journaling

```typescript
// Create today's entry
const today = new Date().toISOString().split('T')[0];
const journal = await journalService.create({
  content: `Journal for ${today}: ...`
});

// Entry will be processed by AI in background
// Check later for summary
const processed = await journalService.get(journal.id);
if (processed.summary) {
  console.log('AI Summary:', processed.summary);
}
```

### Sentiment Dashboard

```typescript
// Get sentiment distribution
const all = await journalService.list();

const distribution = {
  positive: all.filter(j => j.sentiment === 'positive').length,
  neutral: all.filter(j => j.sentiment === 'neutral').length,
  negative: all.filter(j => j.sentiment === 'negative').length,
  mixed: all.filter(j => j.sentiment === 'mixed').length,
  unprocessed: all.filter(j => j.sentiment === null).length
};
```

### Finding Unprocessed Journals

```typescript
// For manual processing or retry
const unprocessed = (await journalService.list())
  .filter(j => j.summary === null);

console.log(`${unprocessed.length} journals pending AI processing`);
```

---

## Sentiment Values

| Value | Description | UI Color |
|-------|-------------|----------|
| `positive` | Optimistic, happy, productive tone | Green |
| `neutral` | Factual, balanced, neither positive nor negative | Gray |
| `negative` | Frustrated, disappointed, challenging | Red |
| `mixed` | Contains both positive and negative elements | Yellow |
| `null` | Not yet processed by AI | - |

---

## Error Handling

| Status | Cause | Solution |
|--------|-------|----------|
| 400 | Invalid JSON | Check request body format |
| 404 | Journal not found | Verify journal ID exists |
| 422 | Validation error | Ensure content is provided |
| 500 | Server error | Check server logs |

---

## Related Documentation

- [API Overview](/docs/api/overview.md)
- [Tasks API](/docs/api/tasks-api.md)
- [Claude AI Integration](/docs/integrations/claude-ai.md)
- [Roadmap: AI Features](/docs/roadmap/phase-2-ai.md)
