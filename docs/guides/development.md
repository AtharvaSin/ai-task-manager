# Development Workflow Guide

> How to work on the AI Task Manager project.

**Last Updated:** 2024-11-30

---

## Development Flow

```mermaid
graph LR
    A[Read Context] --> B[Choose Agent]
    B --> C[Implement]
    C --> D[Test]
    D --> E[Update Docs]
    E --> F[Handoff]
```

---

## Before Starting

### 1. Check Project Status

```bash
# Using orchestrator agent
/orchestrator:status
```

Or read memory files:
- `/.claude/memory/project-context.md` - Current sprint
- `/.claude/memory/handoff-notes.md` - Pending work
- `/.claude/memory/decisions.md` - Architecture decisions

### 2. Understand the Task

- What needs to be done?
- Which areas are affected?
- Are there dependencies?
- Which agent should handle this?

---

## Agent-Based Development

### Choose the Right Agent

| Task Type | Agent | Command |
|-----------|-------|---------|
| React UI | frontend-agent | `/frontend:build` |
| API endpoints | backend-agent | `/backend:build` |
| Google/Claude APIs | integrations-agent | `/integrations:*` |
| Docker/Azure | devops-agent | `/devops:*` |
| Documentation | docs-agent | `/docs:*` |
| Coordination | orchestrator-agent | `/orchestrator:*` |

### Agent Boundaries

Each agent owns specific directories:

```
frontend-agent    → /frontend/src/
backend-agent     → /backend/app/
integrations-agent → /backend/app/integrations/
devops-agent      → /docker-*, CI/CD configs
docs-agent        → /docs/
orchestrator-agent → /.claude/, /docs/
```

---

## Implementation Workflow

### Backend Development

```bash
# 1. Start services
docker-compose up -d

# 2. Activate environment
cd backend
source .venv/bin/activate

# 3. Make changes
# Edit files in app/

# 4. Run server (auto-reload)
uvicorn app.main:app --reload

# 5. Test endpoints
curl http://localhost:8000/api/v1/...

# 6. Run tests
pytest
```

### Frontend Development

```bash
# 1. Start dev server
cd frontend
npm run dev

# 2. Make changes
# Edit files in src/

# 3. View at http://localhost:5173

# 4. Type check
npm run typecheck

# 5. Lint
npm run lint
```

### Database Changes

```bash
# 1. Modify models
# Edit backend/app/models/

# 2. Generate migration
alembic revision --autogenerate -m "add field to task"

# 3. Review migration
# Check alembic/versions/

# 4. Apply migration
alembic upgrade head

# 5. Test
pytest
```

---

## Code Standards

### Python (Backend)

```python
# Type hints required
def create_task(task_data: TaskCreate) -> Task:
    pass

# Docstrings for public functions
def list_tasks(status: Optional[TaskStatus] = None) -> List[Task]:
    """
    List all tasks with optional filtering.

    Args:
        status: Filter by task status

    Returns:
        List of Task objects
    """
    pass
```

### TypeScript (Frontend)

```typescript
// Explicit types
interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

// Functional components with types
export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  // ...
}
```

### Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| React Component | PascalCase | `TaskCard.tsx` |
| React Hook | camelCase + use | `useTasks.ts` |
| Python Module | snake_case | `task_service.py` |
| Python Class | PascalCase | `TaskService` |
| API Route | kebab-case | `/api/v1/tasks` |
| Database Table | snake_case | `tasks` |

---

## Testing

### Run Tests

```bash
# Backend
cd backend
pytest                    # All tests
pytest -v                 # Verbose
pytest tests/test_main.py # Specific file
pytest -k "test_create"   # Match pattern

# Frontend (when configured)
cd frontend
npm test
```

### Write Tests

```python
# Backend test example
def test_create_task(client, db):
    response = client.post(
        "/api/v1/tasks/",
        json={"title": "Test Task"}
    )
    assert response.status_code == 201
    assert response.json()["title"] == "Test Task"
```

---

## Documentation Updates

After making changes, update documentation:

```bash
# Check documentation status
/docs:status

# Update API docs
/docs:api

# Update architecture diagrams
/docs:diagram system

# Update changelog
/docs:changelog
```

---

## Handoff Protocol

When finishing work:

1. **Update handoff notes:**
   ```bash
   /orchestrator:handoff
   ```

2. **Include:**
   - What was completed
   - Any issues encountered
   - What's next
   - Any blockers

3. **Update project context:**
   - Sprint progress
   - Active agent status

---

## Common Tasks

### Add New API Endpoint

1. Create/update model (`app/models/`)
2. Create/update schema (`app/schemas/`)
3. Create/update service (`app/services/`)
4. Create/update router (`app/routers/`)
5. Add tests (`tests/`)
6. Update API documentation

### Add New React Page

1. Create page component (`src/pages/`)
2. Add route to `App.tsx`
3. Add navigation link to `Layout.tsx`
4. Create service functions if needed
5. Update documentation

### Add New UI Component

1. Create component (`src/components/`)
2. Use shadcn/ui patterns
3. Add proper TypeScript types
4. Test in multiple contexts

---

## Debugging

### Backend

```python
# Add logging
import logging
logger = logging.getLogger(__name__)

logger.debug("Debug message")
logger.info("Info message")
logger.error("Error message")
```

### Frontend

```typescript
// Console debugging
console.log('Data:', data);

// React Query DevTools
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
<ReactQueryDevtools initialIsOpen={false} />
```

### API Testing

```bash
# Use curl
curl -X POST http://localhost:8000/api/v1/tasks/ \
  -H "Content-Type: application/json" \
  -d '{"title": "Test"}'

# Use httpie
http POST localhost:8000/api/v1/tasks/ title=Test

# Use Swagger UI
# Open http://localhost:8000/docs
```

---

## Performance Tips

### Backend

- Use pagination for list endpoints
- Add database indexes for filtered fields
- Use select_related for joins
- Profile slow queries

### Frontend

- Use React Query for caching
- Implement pagination
- Lazy load components
- Optimize images

---

## Related Documentation

- [Setup Guide](setup.md)
- [Testing Guide](testing.md)
- [Contributing](contributing.md)
- [API Reference](/docs/api/overview.md)
