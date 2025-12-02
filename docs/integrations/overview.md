# Integrations Overview

> External service integrations for the AI Task Manager.

**Last Updated:** 2024-11-30

---

## Integration Status

| Integration | Purpose | Status | Priority |
|-------------|---------|--------|----------|
| [Claude AI](#claude-ai) | Text processing, summaries | ⚠️ Partial | High |
| [Google OAuth2](#google-oauth2) | User authentication | ❌ Planned | High |
| [Google Calendar](#google-calendar) | Calendar sync | ❌ Planned | Medium |
| [Google Tasks](#google-tasks) | Task sync | ❌ Planned | Medium |

---

## Integration Architecture

```mermaid
graph TB
    subgraph App["AI Task Manager"]
        A[FastAPI Backend]
        B[Celery Workers]
    end

    subgraph AI["AI Services"]
        C[Claude API]
    end

    subgraph Google["Google Cloud"]
        D[OAuth2]
        E[Calendar API]
        F[Tasks API]
    end

    A --> C
    B --> C
    A --> D
    D --> A
    A --> E
    A --> F

    style C fill:#d4a574
    style D fill:#4285f4,stroke-dasharray: 5 5
    style E fill:#4285f4,stroke-dasharray: 5 5
    style F fill:#4285f4,stroke-dasharray: 5 5
```

---

## Claude AI

### Current Status: Partial Implementation

**Implemented:**
- ClaudeService class with API client
- `summarize_text()` - Generate text summaries
- `analyze_sentiment()` - Detect sentiment
- `extract_tasks()` - Extract tasks from text

**Pending:**
- Integration with API endpoints
- Background processing via Celery
- Error handling and retries
- Rate limiting

### Use Cases

| Feature | Description | Status |
|---------|-------------|--------|
| Journal Summarization | Auto-summarize journal entries | Pending |
| Sentiment Analysis | Detect journal mood | Pending |
| Task Extraction | Find tasks in journal text | Pending |
| Smart Suggestions | AI productivity tips | Planned |

### Documentation

- [Claude AI Integration](claude-ai.md)

---

## Google OAuth2

### Current Status: Planned

**Purpose:**
- User authentication (SSO)
- Obtain API tokens for Calendar/Tasks
- User profile information

### Planned Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant G as Google

    U->>F: Click "Login with Google"
    F->>G: Redirect to OAuth consent
    G->>F: Authorization code
    F->>B: POST /auth/google
    B->>G: Exchange code for tokens
    G->>B: Access + Refresh tokens
    B->>B: Create/update user
    B->>B: Store tokens securely
    B->>F: JWT session token
    F->>U: Logged in
```

### Required Scopes

| Scope | Purpose |
|-------|---------|
| `openid` | User identity |
| `email` | User email |
| `profile` | User name/picture |
| `calendar.readonly` | Read calendar events |
| `calendar.events` | Create/edit events |
| `tasks.readonly` | Read tasks |
| `tasks` | Create/edit tasks |

### Documentation

- [Google OAuth2 Setup](google-oauth.md) (Placeholder)

---

## Google Calendar

### Current Status: Planned

**Purpose:**
- Sync meetings with Google Calendar
- Two-way synchronization
- Real-time updates

### Planned Features

| Feature | Description | Priority |
|---------|-------------|----------|
| Read Events | Fetch user's calendar events | High |
| Create Events | Push meetings to Google | High |
| Update Events | Sync changes both ways | Medium |
| Delete Events | Remove from Google | Medium |
| Real-time Sync | Webhook notifications | Low |

### API Endpoints (Planned)

```
GET  /api/v1/integrations/google/calendar/status
POST /api/v1/integrations/google/calendar/sync
GET  /api/v1/integrations/google/calendar/events
POST /api/v1/meetings/{id}/push-to-google
```

### Documentation

- [Google Calendar Integration](google-calendar.md) (Placeholder)

---

## Google Tasks

### Current Status: Planned

**Purpose:**
- Sync tasks with Google Tasks
- Two-way synchronization
- Cross-platform availability

### Planned Features

| Feature | Description | Priority |
|---------|-------------|----------|
| Read Tasks | Fetch user's Google tasks | High |
| Create Tasks | Push tasks to Google | High |
| Update Tasks | Sync status changes | Medium |
| Task Lists | Support multiple lists | Low |

### API Endpoints (Planned)

```
GET  /api/v1/integrations/google/tasks/status
POST /api/v1/integrations/google/tasks/sync
GET  /api/v1/integrations/google/tasks
POST /api/v1/tasks/{id}/push-to-google
```

### Documentation

- [Google Tasks Integration](google-tasks.md) (Placeholder)

---

## Implementation Roadmap

### Phase 1: AI Integration (Current)

1. Wire ClaudeService to journal endpoints
2. Implement background processing
3. Add error handling and retries
4. Test and optimize

### Phase 2: Authentication

1. Set up Google Cloud project
2. Implement OAuth2 flow
3. Create User model
4. Secure token storage
5. JWT session management

### Phase 3: Calendar Integration

1. Google Calendar API setup
2. Event reading/syncing
3. Meeting creation push
4. Conflict resolution

### Phase 4: Tasks Integration

1. Google Tasks API setup
2. Task syncing
3. Status synchronization
4. Two-way updates

---

## Security Considerations

### API Keys

- Never commit API keys to repository
- Use environment variables
- Rotate keys periodically

### OAuth Tokens

- Store refresh tokens encrypted
- Use short-lived access tokens
- Implement token refresh logic

### Data Privacy

- Request minimal scopes
- Clear data on user request
- Comply with GDPR/privacy laws

---

## Error Handling

### Common Patterns

```python
# Rate limiting
try:
    result = api_call()
except RateLimitError:
    # Exponential backoff
    await asyncio.sleep(2 ** retry_count)
    retry()

# Token expiration
except TokenExpiredError:
    # Refresh and retry
    new_token = refresh_token()
    retry_with_token(new_token)

# API errors
except APIError as e:
    logger.error(f"API error: {e}")
    # Graceful degradation
```

---

## Related Documentation

- [Claude AI Integration](claude-ai.md)
- [Google Calendar](google-calendar.md)
- [Google Tasks](google-tasks.md)
- [Roadmap: AI Features](/docs/roadmap/phase-2-ai.md)
- [Roadmap: Google Integration](/docs/roadmap/phase-3-google.md)
