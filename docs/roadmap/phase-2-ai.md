# Phase 2: AI Integration

> Detailed implementation plan for AI features. ✅ **COMPLETED**

**Last Updated:** 2025-12-01
**Target Version:** v0.2.0
**Status:** ✅ Complete

---

## Overview

Integrate Claude AI to transform the task manager into an intelligent productivity assistant that understands user context, provides insights, and offers proactive suggestions.

---

## Current State

### Existing Implementation

```
backend/app/integrations/claude/
├── __init__.py          # Package exports
└── service.py           # ClaudeService class
```

**ClaudeService** current capabilities:
- Basic Anthropic client initialization
- Text summarization method
- Error handling for API failures

### Missing Components

- Natural language task parsing
- Journal analysis and insights
- Daily planning prompts
- Background processing
- Token usage tracking
- Prompt management system

---

## Feature Specifications

### 1. Smart Task Creation

**Description:** Create tasks from natural language input.

**User Flow:**
```
User Input: "Remind me to call mom tomorrow at 3pm, high priority"

System Parses:
- Title: "Call mom"
- Due Date: tomorrow
- Due Time: 3:00 PM
- Priority: high
```

**Technical Implementation:**

```python
# app/integrations/claude/prompts.py

TASK_EXTRACTION_PROMPT = """
Extract task details from the following natural language input.
Return a JSON object with these fields:
- title: string (the task description)
- due_date: string (ISO date if mentioned, null otherwise)
- due_time: string (HH:MM if mentioned, null otherwise)
- priority: string (low/medium/high, default medium)
- notes: string (any additional context)

Input: {user_input}

Respond ONLY with valid JSON.
"""
```

```python
# app/integrations/claude/service.py

async def parse_task_from_text(self, text: str) -> dict:
    """
    Parse natural language into task fields.

    Args:
        text: Natural language task description

    Returns:
        Dict with parsed task fields
    """
    response = await self.client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=256,
        messages=[{
            "role": "user",
            "content": TASK_EXTRACTION_PROMPT.format(user_input=text)
        }]
    )

    return json.loads(response.content[0].text)
```

**API Endpoint:**

```python
# app/routers/tasks.py

@router.post("/parse")
async def parse_task(
    request: TaskParseRequest,
    claude: ClaudeService = Depends(get_claude_service)
) -> TaskCreate:
    """Parse natural language into task structure."""
    parsed = await claude.parse_task_from_text(request.text)
    return TaskCreate(**parsed)
```

### 2. Journal Insights

**Description:** Analyze journal entries and provide meaningful insights.

**Features:**
- Mood trend analysis
- Recurring theme detection
- Actionable suggestions
- Weekly emotional summary

**Technical Implementation:**

```python
# app/integrations/claude/prompts.py

JOURNAL_INSIGHTS_PROMPT = """
Analyze these journal entries and provide insights:

{entries}

Provide analysis in JSON format:
{{
  "mood_trend": "improving/stable/declining",
  "recurring_themes": ["theme1", "theme2"],
  "positive_patterns": ["pattern1"],
  "areas_of_concern": ["concern1"],
  "suggestions": ["suggestion1", "suggestion2"],
  "summary": "Brief overall summary"
}}
"""
```

```python
# app/services/journal_service.py

async def get_insights(
    self,
    db: Session,
    start_date: date,
    end_date: date
) -> JournalInsights:
    """Get AI-powered insights for date range."""
    entries = self.list(db, start_date=start_date, end_date=end_date)

    # Format entries for analysis
    formatted = self._format_entries_for_analysis(entries)

    # Get AI analysis
    insights = await self.claude.analyze_journal(formatted)

    return JournalInsights(**insights)
```

**API Endpoint:**

```python
@router.get("/insights")
async def get_journal_insights(
    start_date: date,
    end_date: date,
    db: Session = Depends(get_db),
    claude: ClaudeService = Depends(get_claude_service)
) -> JournalInsights:
    """Get AI-powered insights for journal entries."""
    service = JournalService(db, claude)
    return await service.get_insights(db, start_date, end_date)
```

### 3. Daily Planning Assistant

**Description:** Generate personalized daily plans based on tasks, meetings, and patterns.

**Features:**
- Morning planning suggestions
- Time block recommendations
- Priority ordering
- Energy level considerations

**Technical Implementation:**

```python
# app/integrations/claude/prompts.py

DAILY_PLANNING_PROMPT = """
Create a daily plan for {date} based on:

Tasks:
{tasks}

Meetings:
{meetings}

User Preferences:
- Productive hours: {productive_hours}
- Focus block preference: {focus_preference}

Provide a structured plan with:
1. Priority ordering
2. Suggested time blocks
3. Break recommendations
4. Key focus areas
"""
```

```python
# app/services/planning_service.py

class PlanningService:
    def __init__(self, claude: ClaudeService):
        self.claude = claude

    async def generate_daily_plan(
        self,
        db: Session,
        target_date: date,
        user_preferences: UserPreferences
    ) -> DailyPlan:
        """Generate AI-powered daily plan."""
        # Gather context
        tasks = task_service.list(db, due_date=target_date)
        meetings = meeting_service.list(db, date=target_date)

        # Generate plan
        plan = await self.claude.create_daily_plan(
            tasks=tasks,
            meetings=meetings,
            preferences=user_preferences
        )

        return DailyPlan(**plan)
```

### 4. Weekly Summary Generation

**Description:** Generate comprehensive weekly productivity summaries.

**Features:**
- Task completion statistics
- Time allocation analysis
- Mood correlation with productivity
- Next week recommendations

**Technical Implementation:**

```python
# app/services/summary_service.py

class SummaryService:
    async def generate_weekly_summary(
        self,
        db: Session,
        week_start: date
    ) -> WeeklySummary:
        """Generate AI-powered weekly summary."""
        week_end = week_start + timedelta(days=6)

        # Gather data
        data = {
            "tasks": await self._get_task_stats(db, week_start, week_end),
            "meetings": await self._get_meeting_stats(db, week_start, week_end),
            "journal": await self._get_journal_stats(db, week_start, week_end)
        }

        # Generate summary
        summary = await self.claude.generate_summary(data)

        return WeeklySummary(**summary)
```

---

## Background Processing

### Celery Task Setup

```python
# app/tasks/ai_tasks.py

from celery import shared_task

@shared_task
def analyze_journal_entry(entry_id: str):
    """Background task to analyze new journal entry."""
    entry = journal_service.get(entry_id)
    insights = claude_service.quick_analyze(entry.content)

    # Store insights
    entry.ai_insights = insights
    db.commit()

@shared_task
def generate_morning_plan(user_id: str, date: str):
    """Background task to generate daily plan."""
    plan = planning_service.generate_daily_plan(
        user_id=user_id,
        target_date=date
    )

    # Store or notify
    notification_service.send(user_id, plan)
```

### Scheduled Tasks

```python
# app/celery_config.py

beat_schedule = {
    'morning-planning': {
        'task': 'app.tasks.ai_tasks.generate_morning_plans',
        'schedule': crontab(hour=6, minute=0),  # 6 AM daily
    },
    'weekly-summary': {
        'task': 'app.tasks.ai_tasks.generate_weekly_summaries',
        'schedule': crontab(day_of_week=0, hour=20),  # Sunday 8 PM
    },
}
```

---

## Token Management

### Usage Tracking

```python
# app/integrations/claude/usage.py

class TokenUsageTracker:
    def __init__(self, redis: Redis):
        self.redis = redis

    async def track_usage(
        self,
        user_id: str,
        tokens_used: int,
        feature: str
    ):
        """Track token usage per user."""
        key = f"tokens:{user_id}:{date.today()}"
        await self.redis.hincrby(key, feature, tokens_used)
        await self.redis.expire(key, 86400 * 30)  # 30 days

    async def get_usage(self, user_id: str) -> TokenUsage:
        """Get current usage stats."""
        key = f"tokens:{user_id}:{date.today()}"
        usage = await self.redis.hgetall(key)
        return TokenUsage(**usage)

    async def check_limit(self, user_id: str) -> bool:
        """Check if user is within limits."""
        usage = await self.get_usage(user_id)
        return usage.total < DAILY_TOKEN_LIMIT
```

### Rate Limiting

```python
# app/middleware/rate_limit.py

AI_RATE_LIMITS = {
    "task_parse": 50,      # 50 per hour
    "journal_insights": 10, # 10 per hour
    "daily_plan": 5,        # 5 per day
    "weekly_summary": 2,    # 2 per week
}
```

---

## Prompt Management

### Prompt Templates

```python
# app/integrations/claude/prompts.py

class PromptTemplate:
    def __init__(self, template: str, version: str):
        self.template = template
        self.version = version

    def render(self, **kwargs) -> str:
        return self.template.format(**kwargs)

# Versioned prompts for A/B testing
PROMPTS = {
    "task_extraction": PromptTemplate(
        template=TASK_EXTRACTION_PROMPT,
        version="1.0.0"
    ),
    "journal_insights": PromptTemplate(
        template=JOURNAL_INSIGHTS_PROMPT,
        version="1.0.0"
    ),
}
```

### Response Parsing

```python
# app/integrations/claude/parsers.py

def parse_json_response(response: str) -> dict:
    """Safely parse JSON from Claude response."""
    # Handle markdown code blocks
    if "```json" in response:
        response = response.split("```json")[1].split("```")[0]

    try:
        return json.loads(response.strip())
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse response: {response}")
        raise AIParsingError(f"Invalid JSON response: {e}")
```

---

## Error Handling

```python
# app/integrations/claude/exceptions.py

class AIError(Exception):
    """Base AI exception."""
    pass

class AIRateLimitError(AIError):
    """Rate limit exceeded."""
    pass

class AIParsingError(AIError):
    """Failed to parse AI response."""
    pass

class AIContextLengthError(AIError):
    """Input too long for model."""
    pass
```

```python
# app/integrations/claude/service.py

async def _call_with_retry(
    self,
    prompt: str,
    max_retries: int = 3
) -> str:
    """Call Claude API with retry logic."""
    for attempt in range(max_retries):
        try:
            response = await self.client.messages.create(...)
            return response.content[0].text
        except RateLimitError:
            if attempt == max_retries - 1:
                raise AIRateLimitError("Rate limit exceeded")
            await asyncio.sleep(2 ** attempt)
        except APIError as e:
            logger.error(f"Claude API error: {e}")
            raise AIError(str(e))
```

---

## Frontend Integration

### AI Feature Components

```typescript
// src/components/ai/TaskParseInput.tsx

export function TaskParseInput({ onTaskCreated }: Props) {
  const [input, setInput] = useState('');
  const parseMutation = useMutation({
    mutationFn: (text: string) => taskService.parseFromText(text),
    onSuccess: (task) => {
      onTaskCreated(task);
      setInput('');
    }
  });

  return (
    <div className="flex gap-2">
      <Input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Add task in natural language..."
      />
      <Button
        onClick={() => parseMutation.mutate(input)}
        disabled={parseMutation.isPending}
      >
        {parseMutation.isPending ? <Spinner /> : <Sparkles />}
      </Button>
    </div>
  );
}
```

```typescript
// src/components/ai/JournalInsights.tsx

export function JournalInsights({ dateRange }: Props) {
  const { data: insights, isLoading } = useQuery({
    queryKey: ['journal-insights', dateRange],
    queryFn: () => journalService.getInsights(dateRange)
  });

  if (isLoading) return <InsightsSkeleton />;

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Insights</CardTitle>
      </CardHeader>
      <CardContent>
        <MoodTrend trend={insights.mood_trend} />
        <ThemeCloud themes={insights.recurring_themes} />
        <SuggestionsList suggestions={insights.suggestions} />
      </CardContent>
    </Card>
  );
}
```

---

## Testing Strategy

### Unit Tests

```python
# tests/test_claude_service.py

@pytest.fixture
def mock_claude():
    with patch('anthropic.Anthropic') as mock:
        yield mock

def test_parse_task_from_text(mock_claude):
    mock_claude.messages.create.return_value.content = [
        Mock(text='{"title": "Call mom", "priority": "high"}')
    ]

    service = ClaudeService()
    result = await service.parse_task_from_text("Call mom, high priority")

    assert result["title"] == "Call mom"
    assert result["priority"] == "high"
```

### Integration Tests

```python
# tests/integration/test_ai_features.py

@pytest.mark.integration
def test_smart_task_creation(client, db):
    response = client.post(
        "/api/v1/tasks/parse",
        json={"text": "Buy groceries tomorrow"}
    )

    assert response.status_code == 200
    data = response.json()
    assert "title" in data
    assert "due_date" in data
```

---

## Implementation Checklist ✅ COMPLETE

### Sprint 1: Backend Foundation ✅
- [x] Create multi-provider AI service architecture
- [x] Abstract base class for AI providers
- [x] OpenAI GPT-4o provider implementation
- [x] Google Gemini provider implementation
- [x] Anthropic Claude provider implementation
- [x] Factory pattern for provider selection
- [x] Prompt management system with templates

### Sprint 2: Backend Features ✅
- [x] Smart task parsing endpoint (`POST /api/ai/parse-task`)
- [x] Journal insights endpoint (`GET /api/ai/journal-insights`)
- [x] Daily planning endpoint (`POST /api/ai/daily-plan`)
- [x] Weekly summary endpoint (`GET /api/ai/weekly-summary`)
- [x] AI status endpoint (`GET /api/ai/status`)
- [x] Token usage tracking models
- [x] Database models (AIUsage, DailyPlan, WeeklySummary, JournalInsight)

### Sprint 3: Frontend AI Service ✅
- [x] TypeScript AI service with comprehensive interfaces
- [x] API client methods for all AI endpoints
- [x] Service exports integration

### Sprint 4: Frontend UI Components ✅
- [x] SmartTaskInput component with natural language processing
- [x] JournalInsightsPanel component with analysis display
- [x] TimeBlockDisplay component for schedule visualization
- [x] DailyPlanCard component for daily planning
- [x] WeeklySummaryCard component for weekly insights
- [x] MoodTrendChart component for mood visualization
- [x] PlannerPage with AI-powered daily planning
- [x] InsightsPage with weekly summaries and mood trends
- [x] Dashboard integration with AI status and quick actions
- [x] Navigation updates for new pages

### Implementation Notes
- **Architecture Change:** Implemented on-demand processing instead of Celery background tasks
- **Provider Strategy:** OpenAI GPT-4o as primary, with Gemini and Claude as alternatives
- **API Configuration:** Keys to be configured during final deployment review

---

## Related Documentation

- [Feature Roadmap](features.md)
- [Claude Integration](/docs/integrations/claude-ai.md)
- [Backend Services](/docs/backend/services.md)
