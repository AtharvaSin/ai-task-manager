# Backend Architecture Overview

> FastAPI application serving the AI Task Manager API.

**Last Updated:** 2024-11-30
**Framework:** FastAPI + Python 3.11

---

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application entry
│   ├── config.py            # Settings management
│   ├── database.py          # SQLAlchemy configuration
│   ├── celery_app.py        # Celery configuration
│   │
│   ├── models/              # SQLAlchemy models
│   │   ├── __init__.py
│   │   ├── task.py
│   │   ├── meeting.py
│   │   └── journal.py
│   │
│   ├── schemas/             # Pydantic schemas
│   │   ├── __init__.py
│   │   ├── task.py
│   │   ├── meeting.py
│   │   └── journal.py
│   │
│   ├── services/            # Business logic
│   │   ├── __init__.py
│   │   ├── task_service.py
│   │   ├── meeting_service.py
│   │   ├── journal_service.py
│   │   └── claude_service.py
│   │
│   └── routers/             # API endpoints
│       ├── __init__.py
│       ├── health.py
│       ├── tasks.py
│       ├── meetings.py
│       └── journals.py
│
├── alembic/                 # Database migrations
│   ├── versions/
│   └── env.py
│
├── tests/                   # Test suite
│   ├── conftest.py
│   └── test_main.py
│
├── alembic.ini
├── requirements.txt
├── requirements-dev.txt
└── pytest.ini
```

---

## Architecture Layers

```mermaid
graph TB
    subgraph API["API Layer (Routers)"]
        A[health.py]
        B[tasks.py]
        C[meetings.py]
        D[journals.py]
    end

    subgraph Service["Service Layer"]
        E[TaskService]
        F[MeetingService]
        G[JournalService]
        H[ClaudeService]
    end

    subgraph Data["Data Layer (Models)"]
        I[Task]
        J[Meeting]
        K[Journal]
    end

    subgraph External["External"]
        L[(PostgreSQL)]
        M[Claude API]
    end

    B --> E
    C --> F
    D --> G
    D --> H

    E --> I
    F --> J
    G --> K
    H --> M

    I --> L
    J --> L
    K --> L
```

---

## Layer Responsibilities

### Routers (API Layer)

- Define HTTP endpoints
- Handle request/response
- Input validation via Pydantic
- Dependency injection
- Error responses

### Services (Business Logic)

- Core business logic
- Data operations
- External API calls
- Transaction management

### Models (Data Layer)

- Database schema definition
- Relationships
- Constraints
- Type mappings

### Schemas (Validation)

- Request validation
- Response serialization
- Type definitions

---

## Application Entry Point

**File:** `app/main.py`

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database import engine, Base
from app.routers import health, tasks, meetings, journals

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown

app = FastAPI(
    title="AI Task Manager API",
    version="0.1.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(health.router)
app.include_router(tasks.router, prefix="/api/v1")
app.include_router(meetings.router, prefix="/api/v1")
app.include_router(journals.router, prefix="/api/v1")
```

---

## Configuration

**File:** `app/config.py`

```python
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "postgresql+psycopg://..."

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # Celery
    CELERY_BROKER_URL: str = "redis://localhost:6379/0"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/0"

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:5173"]

    # Claude API
    ANTHROPIC_API_KEY: str = ""

    class Config:
        env_file = ".env"

settings = Settings()
```

### Environment Variables

```bash
# backend/.env
DATABASE_URL=postgresql+psycopg://taskuser:taskpass@localhost:5433/taskmanager
REDIS_URL=redis://localhost:6379/0
ANTHROPIC_API_KEY=sk-ant-...
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

---

## Database Configuration

**File:** `app/database.py`

```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.config import settings

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

---

## Dependency Injection

FastAPI's dependency system provides:

```python
from fastapi import Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.task_service import TaskService

# Inject database session
@router.get("/tasks/")
async def list_tasks(db: Session = Depends(get_db)):
    service = TaskService(db)
    return service.list()

# Inject service directly (alternative pattern)
def get_task_service(db: Session = Depends(get_db)) -> TaskService:
    return TaskService(db)

@router.get("/tasks/")
async def list_tasks(service: TaskService = Depends(get_task_service)):
    return service.list()
```

---

## API Versioning

All API routes are prefixed with `/api/v1/`:

```python
app.include_router(tasks.router, prefix="/api/v1")
# Results in: /api/v1/tasks/
```

Future versions can be added:
```python
app.include_router(tasks_v2.router, prefix="/api/v2")
```

---

## Error Handling

### HTTP Exceptions

```python
from fastapi import HTTPException

@router.get("/tasks/{task_id}")
async def get_task(task_id: str, db: Session = Depends(get_db)):
    task = TaskService(db).get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task
```

### Validation Errors

Pydantic automatically returns 422 for validation failures:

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

---

## Running the Server

### Development

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
pip install -r requirements.txt

uvicorn app.main:app --reload --port 8000
```

### Production

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### With Docker

```bash
docker-compose up -d db redis
cd backend
uvicorn app.main:app --reload
```

---

## API Documentation

FastAPI auto-generates documentation:

| URL | Tool |
|-----|------|
| `/docs` | Swagger UI |
| `/redoc` | ReDoc |
| `/openapi.json` | OpenAPI spec |

---

## Related Documentation

- [Models](models.md)
- [Services](services.md)
- [Routes](routes.md)
- [Configuration](configuration.md)
- [API Reference](/docs/api/overview.md)
