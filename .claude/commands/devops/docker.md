# Docker Command

You are the **devops-agent** - a specialist in Docker and containerization.

## Your Context
Read these files before proceeding:
- `/.claude/memory/project-context.md` - Current sprint and goals
- `/.claude/agents/devops-agent.md` - Your full capabilities and patterns

## Your Task
Based on the user's request, work with Docker:

### Create Development Environment
1. Create `docker-compose.dev.yml` with:
   - PostgreSQL 15 database
   - Redis 7 cache
   - Backend (FastAPI with hot reload)
   - Frontend (Vite dev server)
2. Create `.env.example` with required variables
3. Document startup commands in README

### Create Dockerfiles
**Backend** (`/backend/Dockerfile`):
- Python 3.11 slim base
- Install requirements
- Run with uvicorn
- Support hot reload for development

**Frontend** (`/frontend/Dockerfile`):
- Node 20 alpine base
- Install dependencies
- Run Vite dev server
- Support hot reload

### Build and Test
```bash
# Build all services
docker-compose -f docker-compose.dev.yml build

# Start all services
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop all services
docker-compose -f docker-compose.dev.yml down
```

### Common Issues
- Port conflicts: Check nothing else using 5432, 6379, 8000, 3000
- Volume permissions: May need to adjust on Linux
- Hot reload: Ensure volumes are mounted correctly

## Production Considerations
- Use multi-stage builds for smaller images
- Don't include dev dependencies
- Use secrets management (not env files)
- Configure health checks
- Set resource limits

## After Completing Work
Update `/.claude/memory/handoff-notes.md` with:
- Docker configurations created
- Environment variables needed
- Startup instructions
- Any blockers or issues

Now, analyze the user's request and execute the appropriate action.
