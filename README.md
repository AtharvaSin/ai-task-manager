# Zephyr - AI Productivity Platform

> *Move with the wind* - Effortless AI-powered productivity

An energetic, bold AI-powered productivity platform with intelligent task management, natural language processing, journal insights, Google integration, and smart daily planning.

## Current Version: v0.5.0 (Zephyr Rebrand)

## Features

### Core Features (v0.1.0)
- **Task Management** - Create, organize, and prioritize tasks
- **Calendar/Meetings** - Track meetings and appointments
- **Journal** - Record thoughts with mood tracking

### AI Features (v0.2.0)
- **Smart Task Creation** - Natural language task parsing
- **Journal Insights** - AI-powered mood and pattern analysis
- **Daily Planner** - AI-generated time-blocked schedules
- **Weekly Summaries** - Productivity insights and trends
- **Mood Visualization** - Track emotional patterns

### Google Integration (v0.3.0)
- **Google Calendar Sync** - Bidirectional meeting synchronization
- **Google Tasks Sync** - Bidirectional task synchronization
- **Conflict Resolution** - Configurable sync strategies
- **Settings Page** - Manage Google connection and preferences

### UX Enhancements (v0.3.5)
- **Command Palette (⌘K)** - Quick access to all features with keyboard
- **Keyboard Shortcuts** - Power user navigation and creation
- **Toast Notifications** - Real-time feedback on actions
- **Smart Forms** - React Hook Form + Zod validation with progressive disclosure
- **Quick Date Picker** - Natural language date input (today, tomorrow, next week)
- **Draft Preservation** - Auto-save form state to prevent data loss
- **Smart Defaults** - Context-aware default values for faster creation

### User Authentication (v0.4.0) ✅
- **User Registration** - Email and password based signup
- **Secure Login** - JWT token authentication with bcrypt password hashing
- **Token Management** - Access tokens (30 min) + Refresh tokens (7 days)
- **Protected Routes** - Authentication required for all features
- **User Profiles** - View and update user information
- **User-Scoped Data** - All tasks, meetings, and journals scoped to individual users

### Project Intelligence (v0.6.0) 🔄 In Progress
- **Project Hub** - Centralized workspace for managing projects and ideas
- **AI Chat for Understanding** - Conversational interface to explore and clarify project goals
- **Research Report Generation** - AI-powered structured analysis with findings, opportunities, and recommendations
- **Roadmap Generation** - AI-created execution roadmaps with phases, milestones, and risk assessment
- **Visual Timeline** - Interactive visual representation of project phases
- **Task Suggestions** - AI-generated task recommendations from roadmap phases
- **Schedule Integration** - Convert roadmap items into tasks and meetings

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React 18 + TypeScript + Vite |
| UI | shadcn/ui (Radix UI + Tailwind CSS) |
| Forms | React Hook Form + Zod |
| State | React Query + Zustand |
| Commands | cmdk (Command Palette) |
| Notifications | Sonner (Toast) |
| Backend | Python 3.11 + FastAPI |
| Database | PostgreSQL 15 |
| Cache | Redis 7 |
| AI | Multi-provider (OpenAI GPT-4o, Gemini, Claude) |
| Google | Calendar API + Tasks API + OAuth2 |

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ and npm
- [Python](https://www.python.org/) 3.11+
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)

## Quick Start

### 1. Clone and Setup

```bash
git clone <repository-url>
cd "AI Task Manager Local Repo"
```

### 2. Start Docker Services

```bash
docker-compose up -d
```

This starts PostgreSQL and Redis containers.

### 3. Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv .venv

# Activate (Windows)
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file and configure
copy .env.example .env
# Edit .env with your settings

# Run database migrations
alembic upgrade head

# Start the server
uvicorn app.main:app --reload
```

Backend available at http://localhost:8000

### 4. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
copy .env.example .env

# Start dev server
npm run dev
```

Frontend available at http://localhost:5173

## Keyboard Shortcuts

The app includes powerful keyboard shortcuts for productivity:

| Shortcut | Action |
|----------|--------|
| `⌘K` / `Ctrl+K` | Open command palette |
| `⌘N` / `Ctrl+N` | Quick new task |
| `⌘Enter` / `Ctrl+Enter` | Submit current form/command |
| `Esc` | Close modal or command palette |
| `↑` `↓` | Navigate command palette |
| `Enter` | Select command palette item |

### Command Palette Features
- **Natural Language Creation** - Type naturally: "meeting with John tomorrow at 2pm"
- **AI-Powered Parsing** - Automatically extracts title, date, time, priority
- **Quick Navigation** - Jump to any page instantly
- **Recent Items** - Quick access to your latest tasks and meetings
- **Smart Suggestions** - Context-aware command recommendations

For more details, see [Keyboard Shortcuts Guide](docs/keyboard-shortcuts.md)

## Environment Variables

### Backend (.env)
```
# Database
DATABASE_URL=postgresql+psycopg://taskuser:taskpass@localhost:5433/taskmanager
REDIS_URL=redis://localhost:6379/0

# Authentication (v0.4.0)
SECRET_KEY=your-secret-key-min-32-chars
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# AI Providers (configure at least one)
OPENAI_API_KEY=your-openai-key
GOOGLE_AI_API_KEY=your-gemini-key
ANTHROPIC_API_KEY=your-claude-key
DEFAULT_AI_PROVIDER=openai  # openai | gemini | claude

# Google OAuth2 (for Google integration)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/v1/auth/google/callback
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:8000
```

## Authentication Setup

The application uses JWT-based authentication with email/password registration.

### Security Configuration

1. **Generate Secret Key:**
   ```bash
   python -c "import secrets; print(secrets.token_urlsafe(32))"
   ```

2. **Add to Backend .env:**
   ```
   SECRET_KEY=<generated-secret-key>
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   REFRESH_TOKEN_EXPIRE_DAYS=7
   ```

3. **Run Database Migrations:**
   ```bash
   cd backend
   alembic upgrade head  # Creates users table
   ```

4. **Register First User:**
   - Start the application
   - Navigate to http://localhost:5173/register
   - Create your account

For detailed authentication documentation, see [docs/authentication.md](docs/authentication.md)

---

## Google Integration Setup

To enable Google Calendar and Tasks sync:

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable **Google Calendar API** and **Google Tasks API**
4. Configure **OAuth consent screen** (External)
5. Create **OAuth 2.0 Client ID** (Web application)
6. Add redirect URI: `http://localhost:8000/api/v1/auth/google/callback`
7. Copy Client ID and Secret to `.env`

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Settings
│   │   ├── database.py          # SQLAlchemy setup
│   │   ├── models/              # Database models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routers/             # API routes
│   │   ├── services/            # Business logic + AI
│   │   └── integrations/        # Google API clients
│   │       └── google/
│   │           ├── auth.py      # OAuth2 service
│   │           ├── calendar.py  # Calendar client
│   │           ├── tasks.py     # Tasks client
│   │           └── sync.py      # Sync engine
│   ├── tests/
│   └── alembic/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # shadcn components
│   │   │   ├── ai/              # AI feature components
│   │   │   └── google/          # Google integration UI
│   │   ├── pages/
│   │   └── services/            # API clients
├── .claude/                     # Agent configuration
│   ├── agents/                  # Agent definitions
│   ├── memory/                  # Project context
│   └── commands/                # Slash commands
└── docs/                        # Documentation
```

## API Documentation

When the backend is running:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Key API Endpoints

| Category | Endpoints |
|----------|-----------|
| Auth | `POST /api/v1/auth/register`, `/login`, `/refresh`, `GET /auth/me` |
| Tasks | `GET/POST /api/v1/tasks`, `PUT/DELETE /api/v1/tasks/{id}` |
| Meetings | `GET/POST /api/v1/meetings`, `PUT/DELETE /api/v1/meetings/{id}` |
| Journals | `GET/POST /api/v1/journals`, `PUT/DELETE /api/v1/journals/{id}` |
| Projects | `GET/POST /api/v1/projects`, `PUT/DELETE /api/v1/projects/{id}` |
| Project AI | `POST /api/v1/projects/{id}/chat`, `/research`, `/roadmap`, `/suggest-tasks` |
| AI | `POST /api/v1/ai/parse-task`, `/api/v1/ai/daily-plan`, etc. |
| Google Auth | `GET /api/v1/auth/google/authorize`, `/callback`, `/status` |
| Sync | `POST /api/v1/sync/all`, `/calendar`, `/tasks` |

## Development

### Running Tests

```bash
# Backend
cd backend && pytest -v

# Frontend
cd frontend && npm test
```

### Database Migrations

```bash
cd backend

# Create new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head
```

## Roadmap

- [x] **v0.1.0** - Foundation (Tasks, Meetings, Journals)
- [x] **v0.2.0** - AI Intelligence Layer
- [x] **v0.3.0** - Google Integration
- [x] **v0.3.5** - Modal UX Improvements (Command Palette, Shortcuts, Forms)
- [x] **v0.4.0** - User Authentication
- [x] **v0.5.0** - Mobile App (React Native + Expo)
  - Core task management
  - Dashboard with AI briefing
  - Authentication integration
  - Swipeable gestures
- [🔄] **v0.6.0** - Project Intelligence (In Progress)
  - Project Hub with AI chat
  - Research report generation
  - AI-powered roadmaps with visual timeline
  - Task suggestions from roadmap
- [ ] **v0.7.0** - Zephyr Rebrand
  - Electric Blue + Violet color system
  - Energetic & Bold design language
  - Freemium model (25 AI queries/day free)
  - Onboarding flow with AI demo
  - Marketing landing page
- [ ] **v0.8.0** - Production Deployment (Azure)
- [ ] **v1.0.0** - Public Release

## Important Notes

- **Project Intelligence (v0.6.0):** New feature in progress for AI-powered project planning and execution. Backend API complete, frontend UI pending.
- **Authentication (v0.4.0):** User authentication system complete. All data is now user-scoped.
- **Google Setup Required:** Google integration requires setting up a Google Cloud Project with OAuth credentials.
- **AI Keys Required:** At least one AI provider API key is needed for AI features. Project Intelligence uses additional AI capabilities for research and roadmap generation.
- **Security:** Use strong SECRET_KEY in production. Generate with: `python -c "import secrets; print(secrets.token_urlsafe(32))"`

## License

MIT
