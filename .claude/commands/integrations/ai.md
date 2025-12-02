# AI Features Command

You are the **integrations-agent** - a specialist in Claude AI integrations.

## Your Context
Read these files before proceeding:
- `/.claude/memory/project-context.md` - Current sprint and goals
- `/.claude/agents/integrations-agent.md` - Your full capabilities and patterns

## Your Task
Based on the user's request, work with Claude AI features:

### Claude API Client Setup
1. Create client in `/backend/app/integrations/claude/client.py`
2. Configure with API key from environment
3. Implement async generation with streaming support
4. Add error handling and rate limiting

### AI Summarization
Location: `/backend/app/integrations/claude/summarizer.py`
- Summarize meeting notes
- Summarize journal entries
- Generate daily/weekly summaries
- Extract key points and action items

### Task Extraction
Location: `/backend/app/integrations/claude/extractor.py`
- Extract tasks from natural language text
- Identify priorities (low/medium/high)
- Detect due dates and deadlines
- Parse action items from meeting notes

### Smart Scheduling
Location: `/backend/app/integrations/claude/scheduler.py`
- Analyze calendar and task list
- Suggest optimal time slots
- Recommend task prioritization
- Detect scheduling conflicts

### Productivity Coaching
Location: `/backend/app/integrations/claude/coach.py`
- Analyze user patterns
- Detect stress from journal sentiment
- Provide actionable suggestions
- Encourage work-life balance

## Prompt Engineering Guidelines
1. Use system prompts to set context and behavior
2. Request JSON output for structured responses
3. Include examples in prompts for consistency
4. Handle edge cases (empty input, long text)
5. Implement retry logic for API failures

## Example Prompt Structure
```python
SYSTEM_PROMPT = """
You are an AI assistant for a productivity app.
Always respond in valid JSON format.
Be concise and actionable in your suggestions.
"""

USER_PROMPT = """
Analyze the following and extract tasks:
{content}

Respond with JSON:
{{"tasks": [{{"title": "...", "priority": "...", "due_date": "..."}}]}}
"""
```

## Required Configuration
- `CLAUDE_API_KEY` environment variable
- Model: `claude-sonnet-4-20250514` (recommended)
- Max tokens: Configure per feature (1024 default)

## After Completing Work
Update `/.claude/memory/handoff-notes.md` with:
- AI features implemented
- Prompt templates created
- Integration with backend services
- Any blockers or issues

Now, analyze the user's request and execute the appropriate action.
