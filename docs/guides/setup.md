# Development Setup Guide

> Set up your local development environment for the AI Task Manager.

**Last Updated:** 2024-11-30

---

## Prerequisites

### Required Software

| Software | Version | Download |
|----------|---------|----------|
| Node.js | 18+ (20 recommended) | [nodejs.org](https://nodejs.org/) |
| Python | 3.11+ | [python.org](https://www.python.org/) |
| Docker | 20+ | [docker.com](https://www.docker.com/) |
| Git | 2.30+ | [git-scm.com](https://git-scm.com/) |

### Verify Installation

```bash
node --version   # v20.x.x
npm --version    # 10.x.x
python --version # 3.11.x
docker --version # 24.x.x
git --version    # 2.x.x
```

---

## Quick Start

### 1. Clone Repository

```bash
git clone <repository-url>
cd "AI Task Manager Local Repo"
```

### 2. Start Database Services

```bash
docker-compose up -d
```

This starts:
- PostgreSQL on port 5433
- Redis on port 6379

### 3. Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Run database migrations
alembic upgrade head

# Start backend server
uvicorn app.main:app --reload --port 8000
```

### 4. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

### 5. Access Application

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

---

## Detailed Setup

### Docker Services

**docker-compose.yml** provides:

```yaml
services:
  db:
    image: postgres:15-alpine
    ports:
      - "5433:5432"
    environment:
      POSTGRES_USER: taskuser
      POSTGRES_PASSWORD: taskpass
      POSTGRES_DB: taskmanager

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

**Commands:**

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes (reset data)
docker-compose down -v
```

### Backend Configuration

**backend/.env**:

```bash
# Database
DATABASE_URL=postgresql+psycopg://taskuser:taskpass@localhost:5433/taskmanager

# Redis
REDIS_URL=redis://localhost:6379/0

# Claude AI (optional)
ANTHROPIC_API_KEY=

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

### Frontend Configuration

**frontend/.env**:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

---

## Database Setup

### Run Migrations

```bash
cd backend
alembic upgrade head
```

### Create New Migration

```bash
alembic revision --autogenerate -m "description of changes"
```

### Rollback Migration

```bash
alembic downgrade -1
```

### Reset Database

```bash
# Drop and recreate
docker-compose down -v
docker-compose up -d

# Re-run migrations
alembic upgrade head
```

---

## IDE Setup

### VS Code (Recommended)

**Extensions:**
- Python (Microsoft)
- Pylance
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- Thunder Client (API testing)

**Workspace Settings** (`.vscode/settings.json`):

```json
{
  "python.defaultInterpreterPath": "${workspaceFolder}/backend/.venv/bin/python",
  "python.formatting.provider": "black",
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[python]": {
    "editor.defaultFormatter": "ms-python.black-formatter"
  }
}
```

---

## Running Services

### All Services (Recommended)

Open 3 terminals:

**Terminal 1 - Docker:**
```bash
docker-compose up
```

**Terminal 2 - Backend:**
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

### Backend Only

```bash
docker-compose up -d db redis
cd backend
uvicorn app.main:app --reload
```

### Frontend Only

```bash
cd frontend
npm run dev
```

---

## Verify Setup

### Health Checks

```bash
# Backend health
curl http://localhost:8000/health

# Database health
curl http://localhost:8000/api/v1/health/db

# Full system health
curl http://localhost:8000/api/v1/health/full
```

### Test API

```bash
# List tasks
curl http://localhost:8000/api/v1/tasks/

# Create task
curl -X POST http://localhost:8000/api/v1/tasks/ \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Task"}'
```

### Run Tests

```bash
# Backend tests
cd backend
pytest

# Frontend (when configured)
cd frontend
npm test
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port
# Windows:
netstat -ano | findstr :8000
# macOS/Linux:
lsof -i :8000

# Kill process
# Windows:
taskkill /PID <pid> /F
# macOS/Linux:
kill -9 <pid>
```

### Database Connection Failed

1. Check Docker is running:
   ```bash
   docker ps
   ```

2. Verify database container:
   ```bash
   docker-compose logs db
   ```

3. Test connection:
   ```bash
   docker exec -it <container> psql -U taskuser -d taskmanager
   ```

### Python Virtual Environment Issues

```bash
# Recreate virtual environment
cd backend
rm -rf .venv
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Node Modules Issues

```bash
# Reinstall node modules
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Migration Errors

```bash
# Reset and re-run
docker-compose down -v
docker-compose up -d
cd backend
alembic upgrade head
```

---

## Optional Setup

### Claude AI Integration

1. Get API key from [Anthropic Console](https://console.anthropic.com/)
2. Add to `backend/.env`:
   ```bash
   ANTHROPIC_API_KEY=sk-ant-api03-...
   ```

### Celery Worker (Background Tasks)

```bash
cd backend
celery -A app.celery_app worker --loglevel=info
```

---

## Next Steps

- Read [Development Workflow](development.md)
- Explore [API Documentation](/docs/api/overview.md)
- Understand [Architecture](/docs/architecture/overview.md)

---

## Related Documentation

- [Development Workflow](development.md)
- [Testing Guide](testing.md)
- [Backend Configuration](/docs/backend/configuration.md)
