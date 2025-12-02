# Claude AI Integration

> AI-powered text processing with Anthropic's Claude API.

**Last Updated:** 2024-11-30
**Status:** Partial Implementation

---

## Overview

The AI Task Manager uses Claude AI for intelligent text processing:

- **Journal Summarization** - Auto-generate concise summaries
- **Sentiment Analysis** - Detect mood and emotional tone
- **Task Extraction** - Find actionable tasks in text
- **Smart Suggestions** - AI productivity coaching (planned)

---

## Current Implementation

### ClaudeService

**File:** `backend/app/services/claude_service.py`

```python
from anthropic import Anthropic
from app.config import settings

class ClaudeService:
    def __init__(self):
        self.client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = "claude-3-haiku-20240307"

    @property
    def is_configured(self) -> bool:
        return bool(settings.ANTHROPIC_API_KEY)

    def summarize_text(self, text: str, max_length: int = 100) -> str:
        """Generate concise summary."""
        pass

    def analyze_sentiment(self, text: str) -> str:
        """Detect sentiment: positive, neutral, negative, mixed."""
        pass

    def extract_tasks(self, text: str) -> List[Dict]:
        """Extract actionable tasks from text."""
        pass
```

### Implementation Status

| Method | Implemented | Integrated | Tested |
|--------|-------------|------------|--------|
| `summarize_text()` | ✅ | ❌ | ❌ |
| `analyze_sentiment()` | ✅ | ❌ | ❌ |
| `extract_tasks()` | ✅ | ❌ | ❌ |

---

## Configuration

### API Key Setup

1. Get API key from [Anthropic Console](https://console.anthropic.com/)
2. Add to environment:

```bash
# backend/.env
ANTHROPIC_API_KEY=sk-ant-api03-...
```

### Model Selection

```python
# Current: Fast, cost-effective
self.model = "claude-3-haiku-20240307"

# Alternative: More capable
self.model = "claude-sonnet-4-20250514"
```

| Model | Speed | Cost | Use Case |
|-------|-------|------|----------|
| Haiku | Fast | Low | Simple summaries |
| Sonnet | Medium | Medium | Complex analysis |

---

## Features

### 1. Journal Summarization

**Purpose:** Generate concise summaries of journal entries.

**Implementation:**

```python
def summarize_text(self, text: str, max_length: int = 100) -> str:
    message = self.client.messages.create(
        model=self.model,
        max_tokens=200,
        messages=[{
            "role": "user",
            "content": f"""Summarize the following text in {max_length} words or less.
            Be concise and capture the key points.

            Text: {text}

            Summary:"""
        }]
    )
    return message.content[0].text.strip()
```

**Example:**

```python
# Input
content = """
Today was incredibly productive. I finished the API documentation
and got great feedback from the team. The new architecture is
working well and I feel confident about the project direction.
Had a good standup meeting where we aligned on sprint goals.
"""

# Output
summary = "Productive day completing API documentation with positive
team feedback and successful sprint alignment."
```

### 2. Sentiment Analysis

**Purpose:** Detect emotional tone of journal entries.

**Implementation:**

```python
def analyze_sentiment(self, text: str) -> str:
    message = self.client.messages.create(
        model=self.model,
        max_tokens=50,
        messages=[{
            "role": "user",
            "content": f"""Analyze the sentiment of the following text.
            Respond with exactly one word: positive, neutral, negative, or mixed.

            Text: {text}

            Sentiment:"""
        }]
    )
    sentiment = message.content[0].text.strip().lower()
    return sentiment if sentiment in ["positive", "neutral", "negative", "mixed"] else "neutral"
```

**Sentiment Values:**

| Value | Description | Example |
|-------|-------------|---------|
| `positive` | Happy, optimistic, successful | "Great day, finished everything!" |
| `neutral` | Factual, balanced | "Attended meetings, did tasks." |
| `negative` | Frustrated, disappointed | "Everything went wrong today." |
| `mixed` | Both positive and negative | "Good progress but hit blockers." |

### 3. Task Extraction

**Purpose:** Find actionable tasks mentioned in text.

**Implementation:**

```python
def extract_tasks(self, text: str) -> List[Dict]:
    message = self.client.messages.create(
        model=self.model,
        max_tokens=500,
        messages=[{
            "role": "user",
            "content": f"""Extract actionable tasks from the following text.
            Return a JSON array with objects containing:
            - title: task title
            - priority: low, medium, high, or urgent
            - due_date: if mentioned (YYYY-MM-DD format), otherwise null

            Text: {text}

            Return only valid JSON array:"""
        }]
    )
    return json.loads(message.content[0].text.strip())
```

**Example:**

```python
# Input
text = """
Need to finish the API docs by Friday.
Also should schedule a meeting with design team.
Remember to review John's PR before EOD.
"""

# Output
[
    {
        "title": "Finish API documentation",
        "priority": "high",
        "due_date": "2024-12-06"
    },
    {
        "title": "Schedule meeting with design team",
        "priority": "medium",
        "due_date": null
    },
    {
        "title": "Review John's PR",
        "priority": "high",
        "due_date": "2024-11-30"
    }
]
```

---

## Planned Integration

### API Endpoints

```python
# Trigger AI processing for journal
POST /api/v1/journals/{id}/process

# Get AI suggestions
GET /api/v1/ai/suggestions

# Extract tasks from text
POST /api/v1/ai/extract-tasks
```

### Background Processing

```python
# app/tasks/ai_tasks.py
from celery import shared_task
from app.services.claude_service import ClaudeService
from app.services.journal_service import JournalService

@shared_task
def process_journal(journal_id: str):
    """Background task to process journal with AI."""
    db = get_db_session()
    try:
        journal_service = JournalService(db)
        claude_service = ClaudeService()

        journal = journal_service.get(journal_id)
        if not journal:
            return

        # Generate summary
        summary = claude_service.summarize_text(journal.content)

        # Analyze sentiment
        sentiment = claude_service.analyze_sentiment(journal.content)

        # Update journal
        journal_service.update_journal_summary(
            journal_id,
            summary=summary,
            sentiment=sentiment
        )

        # Extract and create tasks
        tasks = claude_service.extract_tasks(journal.content)
        for task_data in tasks:
            # Create tasks automatically
            pass

    finally:
        db.close()
```

### Auto-Processing Flow

```mermaid
sequenceDiagram
    participant U as User
    participant A as API
    participant Q as Celery Queue
    participant W as Celery Worker
    participant AI as Claude API
    participant DB as Database

    U->>A: POST /journals/
    A->>DB: Create journal
    A->>Q: Queue process_journal(id)
    A-->>U: 201 Created

    Note over Q,AI: Background Processing
    Q->>W: Process task
    W->>DB: Get journal
    W->>AI: summarize_text()
    AI-->>W: Summary
    W->>AI: analyze_sentiment()
    AI-->>W: Sentiment
    W->>DB: Update journal
```

---

## Error Handling

### API Errors

```python
from anthropic import APIError, RateLimitError

try:
    result = self.client.messages.create(...)
except RateLimitError:
    # Wait and retry
    time.sleep(60)
    result = self.client.messages.create(...)
except APIError as e:
    logger.error(f"Claude API error: {e}")
    return None
```

### Graceful Degradation

```python
def summarize_text(self, text: str) -> str:
    if not self.is_configured:
        return ""  # Return empty if not configured

    try:
        # Call API
        return result
    except Exception:
        # Return empty on any error
        return ""
```

---

## Cost Optimization

### Token Usage

| Operation | Estimated Tokens | Cost (Haiku) |
|-----------|------------------|--------------|
| Summarize | ~300 | ~$0.0003 |
| Sentiment | ~100 | ~$0.0001 |
| Extract Tasks | ~400 | ~$0.0004 |

### Best Practices

1. **Use Haiku for simple tasks** - Faster and cheaper
2. **Cache results** - Don't reprocess unchanged content
3. **Batch operations** - Process multiple items together
4. **Limit content length** - Truncate very long entries

---

## Testing

### Unit Tests

```python
def test_summarize_text():
    service = ClaudeService()
    if not service.is_configured:
        pytest.skip("Claude API not configured")

    text = "Today was productive. Finished all tasks."
    summary = service.summarize_text(text)

    assert len(summary) > 0
    assert len(summary.split()) <= 100

def test_analyze_sentiment():
    service = ClaudeService()
    if not service.is_configured:
        pytest.skip("Claude API not configured")

    positive = service.analyze_sentiment("Great day!")
    assert positive == "positive"

    negative = service.analyze_sentiment("Everything went wrong.")
    assert negative == "negative"
```

### Mock for Testing

```python
from unittest.mock import Mock, patch

@patch('app.services.claude_service.Anthropic')
def test_summarize_with_mock(mock_anthropic):
    # Setup mock
    mock_client = Mock()
    mock_anthropic.return_value = mock_client
    mock_client.messages.create.return_value.content = [
        Mock(text="Summary text")
    ]

    service = ClaudeService()
    result = service.summarize_text("Test content")

    assert result == "Summary text"
```

---

## Related Documentation

- [Integrations Overview](overview.md)
- [Backend Services](/docs/backend/services.md)
- [Journals API](/docs/api/journals-api.md)
- [Roadmap: AI Features](/docs/roadmap/phase-2-ai.md)
