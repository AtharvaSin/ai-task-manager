# Backend Configuration Documentation

> Environment and settings management for the AI Task Manager.

**Last Updated:** 2024-11-30

---

## Configuration Architecture

```
Environment Variables (.env)
         │
         ▼
    pydantic-settings
         │
         ▼
   Settings Class (config.py)
         │
         ▼
   Application Components
```

---

## Settings Class

**File:** `app/config.py`

```python
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Database
    DATABASE_URL: str = "postgresql+psycopg://taskuser:taskpass@localhost:5433/taskmanager"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # Celery
    CELERY_BROKER_URL: str = "redis://localhost:6379/0"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/0"

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]

    # Claude AI
    ANTHROPIC_API_KEY: str = ""

    # Application
    DEBUG: bool = False
    LOG_LEVEL: str = "INFO"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


# Global settings instance
settings = Settings()
```

---

## Environment Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql+psycopg://user:pass@host:port/db` |

### Optional Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `REDIS_URL` | `redis://localhost:6379/0` | Redis connection string |
| `CELERY_BROKER_URL` | Same as REDIS_URL | Celery message broker |
| `CELERY_RESULT_BACKEND` | Same as REDIS_URL | Celery result backend |
| `CORS_ORIGINS` | `["http://localhost:5173"]` | Allowed CORS origins |
| `ANTHROPIC_API_KEY` | `""` | Claude API key |
| `DEBUG` | `false` | Enable debug mode |
| `LOG_LEVEL` | `INFO` | Logging level |

---

## Environment File

**File:** `backend/.env.example`

```bash
# Database
DATABASE_URL=postgresql+psycopg://taskuser:taskpass@localhost:5433/taskmanager

# Redis
REDIS_URL=redis://localhost:6379/0

# Celery (uses Redis)
CELERY_BROKER_URL=redis://localhost:6379/0
CELERY_RESULT_BACKEND=redis://localhost:6379/0

# CORS (comma-separated for multiple origins)
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# Claude AI
ANTHROPIC_API_KEY=sk-ant-api03-...

# Application
DEBUG=false
LOG_LEVEL=INFO
```

### Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your values
```

---

## Database Configuration

### Connection String Format

```
postgresql+psycopg://username:password@host:port/database
```

| Component | Description |
|-----------|-------------|
| `postgresql+psycopg` | Dialect + async driver |
| `username` | Database user |
| `password` | User password |
| `host` | Database host |
| `port` | Database port (default: 5432) |
| `database` | Database name |

### Docker Database

When using Docker Compose:

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: taskuser
      POSTGRES_PASSWORD: taskpass
      POSTGRES_DB: taskmanager
    ports:
      - "5433:5432"  # Host:Container
```

```bash
DATABASE_URL=postgresql+psycopg://taskuser:taskpass@localhost:5433/taskmanager
```

---

## Redis Configuration

### Connection String Format

```
redis://[:password@]host:port/db
```

| Component | Description |
|-----------|-------------|
| `password` | Optional password |
| `host` | Redis host |
| `port` | Redis port (default: 6379) |
| `db` | Database number (0-15) |

### Examples

```bash
# Local Redis
REDIS_URL=redis://localhost:6379/0

# With password
REDIS_URL=redis://:mypassword@localhost:6379/0

# Remote Redis
REDIS_URL=redis://redis.example.com:6379/0
```

---

## CORS Configuration

### Single Origin

```bash
CORS_ORIGINS=http://localhost:5173
```

### Multiple Origins

```bash
CORS_ORIGINS=http://localhost:5173,http://localhost:3000,https://app.example.com
```

### In Code

```python
from app.config import settings

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Claude API Configuration

### Getting API Key

1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Create an API key
3. Add to `.env`:

```bash
ANTHROPIC_API_KEY=sk-ant-api03-...
```

### Checking Configuration

```python
from app.services.claude_service import ClaudeService

service = ClaudeService()
if service.is_configured:
    print("Claude API is configured")
else:
    print("Missing ANTHROPIC_API_KEY")
```

---

## Celery Configuration

**File:** `app/celery_app.py`

```python
from celery import Celery
from app.config import settings

celery_app = Celery(
    "worker",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

# Auto-discover tasks
celery_app.autodiscover_tasks(["app.tasks"])
```

### Running Celery Worker

```bash
cd backend
celery -A app.celery_app worker --loglevel=info
```

---

## Accessing Settings

### In Application Code

```python
from app.config import settings

# Use settings
db_url = settings.DATABASE_URL
debug = settings.DEBUG
```

### In Tests

```python
# Override settings for tests
import os
os.environ["DATABASE_URL"] = "sqlite:///:memory:"

from app.config import Settings
test_settings = Settings()
```

---

## Environment-Specific Configs

### Development

```bash
# .env.development
DATABASE_URL=postgresql+psycopg://taskuser:taskpass@localhost:5433/taskmanager
DEBUG=true
LOG_LEVEL=DEBUG
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

### Production

```bash
# .env.production
DATABASE_URL=postgresql+psycopg://produser:securepass@db.example.com:5432/taskmanager
DEBUG=false
LOG_LEVEL=WARNING
CORS_ORIGINS=https://app.example.com
ANTHROPIC_API_KEY=sk-ant-...
```

### Testing

```bash
# .env.test
DATABASE_URL=sqlite:///:memory:
DEBUG=true
LOG_LEVEL=DEBUG
```

---

## Security Best Practices

### Never Commit Secrets

```gitignore
# .gitignore
.env
.env.*
!.env.example
```

### Use Strong Passwords

```bash
# Generate random password
openssl rand -base64 32
```

### Validate Required Settings

```python
class Settings(BaseSettings):
    DATABASE_URL: str  # No default = required

    @validator("DATABASE_URL")
    def validate_database_url(cls, v):
        if not v.startswith("postgresql"):
            raise ValueError("Only PostgreSQL is supported")
        return v
```

---

## Related Documentation

- [Backend Overview](overview.md)
- [Development Setup](/docs/guides/setup.md)
- [Deployment Guide](/docs/guides/deployment.md)
