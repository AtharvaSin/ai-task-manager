# Testing Guide

> Testing practices for the AI Task Manager.

**Last Updated:** 2024-11-30

---

## Testing Overview

| Area | Framework | Status |
|------|-----------|--------|
| Backend Unit Tests | pytest | ⚠️ Minimal |
| Backend Integration | pytest | ⚠️ Minimal |
| Frontend Unit Tests | Vitest | ❌ Not configured |
| E2E Tests | Playwright | ❌ Not configured |

---

## Backend Testing

### Setup

```bash
cd backend
source .venv/bin/activate
pip install -r requirements-dev.txt
```

### Run Tests

```bash
# All tests
pytest

# Verbose output
pytest -v

# With coverage
pytest --cov=app

# Specific file
pytest tests/test_main.py

# Match pattern
pytest -k "test_create"

# Stop on first failure
pytest -x
```

### Test Configuration

**pytest.ini:**
```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_functions = test_*
addopts = -v --tb=short
```

### Test Structure

```
backend/tests/
├── conftest.py          # Fixtures
├── test_main.py         # Health check tests
├── test_tasks.py        # Task endpoint tests (needed)
├── test_meetings.py     # Meeting endpoint tests (needed)
├── test_journals.py     # Journal endpoint tests (needed)
└── test_services.py     # Service layer tests (needed)
```

---

## Writing Backend Tests

### Fixtures

**conftest.py:**

```python
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base, get_db

# In-memory SQLite for tests
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(bind=engine)


@pytest.fixture(scope="function")
def db():
    """Create fresh database for each test."""
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db):
    """Test client with database override."""
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app)
    app.dependency_overrides.clear()
```

### Endpoint Tests

```python
# tests/test_tasks.py

def test_list_tasks_empty(client):
    """List returns empty array when no tasks."""
    response = client.get("/api/v1/tasks/")
    assert response.status_code == 200
    assert response.json() == []


def test_create_task(client):
    """Create task with valid data."""
    response = client.post(
        "/api/v1/tasks/",
        json={
            "title": "Test Task",
            "priority": "high"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Test Task"
    assert data["priority"] == "high"
    assert data["status"] == "todo"
    assert "id" in data


def test_create_task_missing_title(client):
    """Create task fails without title."""
    response = client.post(
        "/api/v1/tasks/",
        json={"priority": "high"}
    )
    assert response.status_code == 422


def test_get_task(client):
    """Get task by ID."""
    # Create first
    create_resp = client.post(
        "/api/v1/tasks/",
        json={"title": "Test Task"}
    )
    task_id = create_resp.json()["id"]

    # Get
    response = client.get(f"/api/v1/tasks/{task_id}")
    assert response.status_code == 200
    assert response.json()["title"] == "Test Task"


def test_get_task_not_found(client):
    """Get non-existent task returns 404."""
    response = client.get("/api/v1/tasks/non-existent-id")
    assert response.status_code == 404


def test_update_task(client):
    """Update task fields."""
    # Create
    create_resp = client.post(
        "/api/v1/tasks/",
        json={"title": "Original Title"}
    )
    task_id = create_resp.json()["id"]

    # Update
    response = client.put(
        f"/api/v1/tasks/{task_id}",
        json={"title": "Updated Title", "status": "in_progress"}
    )
    assert response.status_code == 200
    assert response.json()["title"] == "Updated Title"
    assert response.json()["status"] == "in_progress"


def test_delete_task(client):
    """Delete task."""
    # Create
    create_resp = client.post(
        "/api/v1/tasks/",
        json={"title": "To Delete"}
    )
    task_id = create_resp.json()["id"]

    # Delete
    response = client.delete(f"/api/v1/tasks/{task_id}")
    assert response.status_code == 204

    # Verify gone
    get_resp = client.get(f"/api/v1/tasks/{task_id}")
    assert get_resp.status_code == 404
```

### Service Tests

```python
# tests/test_services.py

from app.services.task_service import TaskService
from app.schemas.task import TaskCreate


def test_task_service_create(db):
    """TaskService creates task correctly."""
    service = TaskService(db)
    task_data = TaskCreate(title="Service Test", priority="high")

    task = service.create(task_data)

    assert task.title == "Service Test"
    assert task.priority.value == "high"
    assert task.id is not None


def test_task_service_list_with_filter(db):
    """TaskService filters by status."""
    service = TaskService(db)

    # Create tasks with different statuses
    service.create(TaskCreate(title="Todo Task"))
    completed_task = service.create(TaskCreate(title="Done Task"))
    service.update(completed_task.id, TaskUpdate(status="completed"))

    # Filter
    todo_tasks = service.list(status=TaskStatus.TODO)
    completed_tasks = service.list(status=TaskStatus.COMPLETED)

    assert len(todo_tasks) == 1
    assert len(completed_tasks) == 1
```

---

## Frontend Testing (Planned)

### Setup (Vitest)

```bash
cd frontend
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

**vite.config.ts:**
```typescript
export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
```

### Component Tests

```typescript
// src/components/__tests__/TaskCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskCard } from '../TaskCard';

const mockTask = {
  id: '1',
  title: 'Test Task',
  status: 'todo',
  priority: 'high',
  created_at: '2024-11-30T10:00:00Z',
  updated_at: '2024-11-30T10:00:00Z',
};

describe('TaskCard', () => {
  it('renders task title', () => {
    render(
      <TaskCard
        task={mockTask}
        onEdit={() => {}}
        onDelete={() => {}}
      />
    );

    expect(screen.getByText('Test Task')).toBeInTheDocument();
  });

  it('calls onEdit when edit clicked', () => {
    const onEdit = vi.fn();
    render(
      <TaskCard
        task={mockTask}
        onEdit={onEdit}
        onDelete={() => {}}
      />
    );

    fireEvent.click(screen.getByText('Edit'));
    expect(onEdit).toHaveBeenCalledWith(mockTask);
  });
});
```

### Hook Tests

```typescript
// src/hooks/__tests__/useTasks.test.tsx
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTasks } from '../useTasks';

const wrapper = ({ children }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

describe('useTasks', () => {
  it('fetches tasks', async () => {
    const { result } = renderHook(() => useTasks(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});
```

---

## Test Coverage

### Generate Coverage Report

```bash
# Backend
pytest --cov=app --cov-report=html
open htmlcov/index.html

# Frontend (when configured)
npm test -- --coverage
```

### Coverage Goals

| Area | Target | Current |
|------|--------|---------|
| Backend Routes | 80% | ~10% |
| Backend Services | 90% | ~5% |
| Frontend Components | 70% | 0% |
| Integration Tests | 60% | ~5% |

---

## Testing Best Practices

### Do

- Write tests before fixing bugs
- Test edge cases and errors
- Use descriptive test names
- Keep tests independent
- Mock external services

### Don't

- Test implementation details
- Write brittle tests
- Skip error cases
- Leave commented tests
- Ignore flaky tests

---

## Mocking

### Backend Mocking

```python
from unittest.mock import Mock, patch

@patch('app.services.claude_service.Anthropic')
def test_summarize_with_mock(mock_anthropic):
    mock_client = Mock()
    mock_anthropic.return_value = mock_client
    mock_client.messages.create.return_value.content = [
        Mock(text="Summary")
    ]

    service = ClaudeService()
    result = service.summarize_text("Test")

    assert result == "Summary"
```

### Frontend Mocking

```typescript
import { vi } from 'vitest';
import { taskService } from '@/services';

vi.mock('@/services', () => ({
  taskService: {
    list: vi.fn().mockResolvedValue([
      { id: '1', title: 'Mock Task' }
    ])
  }
}));
```

---

## Related Documentation

- [Development Workflow](development.md)
- [API Reference](/docs/api/overview.md)
- [Backend Services](/docs/backend/services.md)
