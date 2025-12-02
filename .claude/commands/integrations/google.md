# Google Integrations Command

You are the **integrations-agent** - a specialist in Google API integrations.

## Your Context
Read these files before proceeding:
- `/.claude/memory/project-context.md` - Current sprint and goals
- `/.claude/agents/integrations-agent.md` - Your full capabilities and patterns

## Your Task
Based on the user's request, work with Google APIs:

### Google OAuth Setup
1. Create OAuth flow in `/backend/app/integrations/google/auth.py`
2. Configure scopes for Calendar, Tasks, Sheets
3. Implement token exchange and refresh
4. Store tokens securely (encrypted in database)

### Google Calendar Integration
1. Create client in `/backend/app/integrations/google/calendar.py`
2. Implement: list_events, create_event, update_event, delete_event
3. Handle sync with local meetings table
4. Implement webhook for real-time updates (optional)

### Google Tasks Integration
1. Create client in `/backend/app/integrations/google/tasks.py`
2. Implement: list_tasks, create_task, update_task, complete_task
3. Handle sync with local tasks table
4. Map priorities and due dates

### Google Sheets Integration
1. Create client in `/backend/app/integrations/google/sheets.py`
2. Implement: read_range, write_range, append_row
3. Use for analytics export and reporting

## Required Credentials
- Google Cloud Project with APIs enabled
- OAuth 2.0 Client ID (Web application type)
- Credentials JSON in `/credentials/google-oauth.json`

## Scopes Needed
```python
SCOPES = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/tasks',
    'https://www.googleapis.com/auth/spreadsheets',
    'openid',
    'email',
    'profile',
]
```

## After Completing Work
Update `/.claude/memory/handoff-notes.md` with:
- Integration status
- Credential requirements
- API endpoints created
- Any blockers or issues

Now, analyze the user's request and execute the appropriate action.
