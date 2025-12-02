# AI Task Manager - Claude Code Configuration

## Project Overview
AI-powered task manager with React/TypeScript frontend, Python/FastAPI backend, PostgreSQL database, Redis cache, and Claude AI integration.

## Tech Stack
- **Frontend:** React 18 + TypeScript + Vite + shadcn/ui (Tailwind CSS)
- **Backend:** Python 3.11 + FastAPI + SQLAlchemy + Celery
- **Database:** PostgreSQL 15
- **Cache/Queue:** Redis 7
- **AI:** Anthropic Claude API

## Project Structure
```
├── backend/           # Python FastAPI backend
│   ├── app/          # Application code
│   │   ├── main.py   # FastAPI app entry point
│   │   ├── config.py # Settings management
│   │   ├── database.py
│   │   ├── models/   # SQLAlchemy models
│   │   ├── schemas/  # Pydantic schemas
│   │   ├── routers/  # API routes
│   │   └── services/ # Business logic
│   ├── tests/        # Pytest tests
│   └── alembic/      # Database migrations
├── frontend/          # React TypeScript frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/  # API clients
│   │   ├── hooks/
│   │   └── lib/       # Utilities
│   └── public/
└── docker-compose.yml # Local dev services
```

## Build Commands

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Docker Services
```bash
docker-compose up -d      # Start PostgreSQL and Redis
docker-compose down       # Stop services
docker-compose logs -f    # View logs
```

### Testing
```bash
# Backend tests
cd backend && pytest -v

# Frontend (if tests are set up)
cd frontend && npm test
```

### Database Migrations
```bash
cd backend
alembic revision --autogenerate -m "description"
alembic upgrade head
alembic downgrade -1
```

## Code Style Guidelines

### Python (Backend)
- Use Black for formatting
- Use Ruff for linting
- Type hints required for function parameters and returns
- Pydantic models for request/response validation
- Async functions for I/O operations

### TypeScript (Frontend)
- Use Prettier for formatting
- Use ESLint for linting
- Prefer functional components with hooks
- Use path aliases (@/) for imports
- shadcn/ui components for UI elements

## API Endpoints

### Health
- `GET /health` - Basic health check
- `GET /api/v1/health` - API v1 health check
- `GET /api/v1/health/db` - Database health check
- `GET /api/v1/health/full` - Full system health check

### Tasks
- `POST /api/v1/tasks/` - Create task
- `GET /api/v1/tasks/` - List tasks
- `GET /api/v1/tasks/{id}` - Get task
- `PUT /api/v1/tasks/{id}` - Update task
- `DELETE /api/v1/tasks/{id}` - Delete task

### Meetings
- `POST /api/v1/meetings/` - Create meeting
- `GET /api/v1/meetings/` - List meetings
- `GET /api/v1/meetings/{id}` - Get meeting
- `PUT /api/v1/meetings/{id}` - Update meeting
- `DELETE /api/v1/meetings/{id}` - Delete meeting

### Journals
- `POST /api/v1/journals/` - Create journal entry
- `GET /api/v1/journals/` - List journal entries
- `GET /api/v1/journals/{id}` - Get journal entry
- `PUT /api/v1/journals/{id}` - Update journal entry
- `DELETE /api/v1/journals/{id}` - Delete journal entry

## Environment Variables
See `.env.example` files in both `backend/` and `frontend/` directories.

## Key Ports
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- PostgreSQL: localhost:5433
- Redis: localhost:6379

## Development Notes
- Always run Docker services before starting the backend
- Backend auto-reloads on file changes (uvicorn --reload)
- Frontend has HMR via Vite
- Use the VS Code debugger for Python debugging (F5)
