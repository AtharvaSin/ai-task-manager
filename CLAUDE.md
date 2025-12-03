# Claude Code Configuration - LLM Task Manager

## Project Overview
AI-powered Task Manager with React frontend, FastAPI backend, Google integrations, and Claude AI features.

## 6-Agent Development Army

This project uses 6 specialized agents for development. Each agent has specific responsibilities and slash commands.

### Agents

| Agent | Focus | Command |
|-------|-------|---------|
| `frontend-agent` | React UI & Components | `/frontend:build` |
| `backend-agent` | FastAPI & Database | `/backend:build` |
| `integrations-agent` | Google & Claude APIs | `/integrations:google`, `/integrations:ai` |
| `devops-agent` | Docker & Azure | `/devops:docker`, `/devops:deploy` |
| `orchestrator-agent` | Coordination & Memory | `/orchestrator:status`, `/orchestrator:handoff`, `/orchestrator:decide` |
| `docs-agent` | Documentation & Knowledge | `/docs:status`, `/docs:update`, `/docs:api`, `/docs:diagram`, `/docs:adr`, `/docs:changelog` |

### Agent Files
Full agent definitions are in `/.claude/agents/`:
- `frontend-agent.md`
- `backend-agent.md`
- `integrations-agent.md`
- `devops-agent.md`
- `orchestrator-agent.md`
- `docs-agent.md`

## Memory System

The project uses file-based memory for context across sessions:

```
/.claude/memory/
  project-context.md   # Current sprint and project state
  decisions.md         # Architecture Decision Records
  api-contracts.md     # Frontend/Backend API agreements
  handoff-notes.md     # Agent-to-agent coordination
  docs-coverage.md     # Documentation coverage tracking
```

**Always read `project-context.md` first** to understand current state.

## Slash Commands

### Frontend (`/frontend:*`)
- `/frontend:build` - Create components, pages, or run build

### Backend (`/backend:*`)
- `/backend:build` - Create routes, models, or run migrations

### Integrations (`/integrations:*`)
- `/integrations:google` - Work with Google APIs (Calendar/Tasks/Sheets)
- `/integrations:ai` - Work with Claude AI features

### DevOps (`/devops:*`)
- `/devops:docker` - Build, test, or manage Docker containers
- `/devops:deploy` - Deploy to staging or manage Azure resources

### Orchestrator (`/orchestrator:*`)
- `/orchestrator:status` - Show project progress and active sprint
- `/orchestrator:handoff` - Coordinate work handoff between agents
- `/orchestrator:decide` - Record major architecture decision

### Documentation (`/docs:*`)
- `/docs:status` - Show documentation coverage and gaps
- `/docs:update` - Update documentation for recent changes
- `/docs:api` - Generate/update API documentation
- `/docs:diagram` - Create or update architecture diagrams (Mermaid)
- `/docs:adr` - Create or update Architecture Decision Record
- `/docs:changelog` - Update changelog with recent changes

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite for build
- Tailwind CSS
- React Query + Zustand
- React Router

### Backend
- FastAPI + Python 3.11
- SQLAlchemy 2.0
- Alembic migrations
- Celery + Redis
- PostgreSQL 15

### Integrations
- Google Calendar/Tasks/Sheets APIs
- Claude API (claude-3-sonnet-20240229)
- Google OAuth2

### Infrastructure
- Docker + Docker Compose
- Azure App Service
- Azure DevOps CI/CD

## Development Workflow

1. **Start Session:**
   - Run `/orchestrator:status` to see current state
   - Read memory files for context

2. **Work on Features:**
   - Use appropriate agent command for the work type
   - Follow patterns in agent definition files
   - Update memory files after completing work

3. **Handoffs:**
   - Use `/orchestrator:handoff` when passing work between agents
   - Document completed work and next steps

4. **Decisions:**
   - Use `/orchestrator:decide` for architectural choices
   - Document in decisions.md

## Code Standards

### General
- TypeScript for all frontend code
- Type hints for all Python code
- Tests for new features
- No hardcoded secrets

### Naming Conventions
- Components: PascalCase (`TaskList.tsx`)
- Hooks: camelCase with `use` prefix (`useTasks.ts`)
- Routes: kebab-case (`/api/tasks`)
- Models: PascalCase (`Task`)
- Tables: snake_case (`tasks`)

### File Organization
- Frontend components: `/frontend/src/components/`
- Backend routes: `/backend/app/api/routes/`
- Database models: `/backend/app/models/`
- AI prompts: `/backend/app/integrations/claude/prompts.py`

## Quick Start

```bash
# 1. Start development environment
docker-compose -f docker-compose.dev.yml up -d

# 2. Check project status
/orchestrator:status

# 3. Start building
/backend:build     # Backend work
/frontend:build    # Frontend work
```

## Important Notes

- **Read memory files** before starting work
- **Update handoff-notes.md** after completing tasks
- **Get approval** for database migrations and prod deployments
- **Document decisions** in decisions.md
- **Follow agent boundaries** - each agent owns specific directories
- Use files provided in app_features folder in the root directory to build context around the vision, purpose and approach of build the app in this project folder.