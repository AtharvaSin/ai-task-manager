# Glossary

Technical terms and project-specific terminology used in this documentation.

## Project Terms

### Agent
A specialized Claude Code configuration that handles specific aspects of development. Each agent has defined responsibilities, owned directories, and slash commands.

### ADR (Architecture Decision Record)
A document that captures an important architectural decision along with its context and consequences. Stored in `/.claude/memory/decisions.md`.

### Handoff
The process of transitioning work from one agent to another, documented in `/.claude/memory/handoff-notes.md`.

### Memory System
File-based context storage in `/.claude/memory/` that maintains project state, decisions, and coordination notes across sessions.

### Sprint
A development iteration with specific goals, tracked in `project-context.md`.

## Technical Terms

### API Contract
An agreement between frontend and backend about request/response formats, documented in `/.claude/memory/api-contracts.md`.

### Celery
Python distributed task queue used for background job processing (sync tasks, AI processing).

### FastAPI
Python web framework for building APIs, chosen for its async support and automatic OpenAPI documentation.

### JWT (JSON Web Token)
Token format used for authentication, issued after Google OAuth2 login.

### Mermaid
A markdown-based diagramming tool that renders diagrams from text. Used for all architecture diagrams.

### OAuth2
Authorization framework used for Google authentication and API access.

### OpenAPI (Swagger)
Specification format for REST APIs. FastAPI auto-generates this at `/docs`.

### Pydantic
Python library for data validation using type annotations. Used for request/response schemas.

### React Query
Library for managing server state in React applications. Handles caching, refetching, and synchronization.

### SQLAlchemy
Python ORM (Object-Relational Mapper) for database interactions.

### Zustand
Lightweight state management library for React. Used for client-side UI state.

## Architecture Patterns

### Monorepo
Single repository containing multiple projects (frontend + backend). Enables atomic commits across the full stack.

### Service Layer
Backend pattern where business logic is separated from API routes into dedicated service classes.

### Server State vs Client State
- **Server State**: Data from the backend (managed by React Query)
- **Client State**: UI state like modals, themes (managed by Zustand)

## Google Integration Terms

### Google Calendar API
API for reading and writing Google Calendar events.

### Google Tasks API
API for managing tasks in Google Tasks.

### OAuth2 Scopes
Permissions requested during Google login (calendar.readonly, tasks, etc.).

### Refresh Token
Long-lived token used to obtain new access tokens without re-authentication.

## Development Terms

### Alembic
Database migration tool for SQLAlchemy. Manages schema changes.

### Docker Compose
Tool for defining and running multi-container Docker applications.

### Vite
Frontend build tool and dev server. Faster than webpack.

### Tailwind CSS
Utility-first CSS framework used for styling.

## Slash Command Reference

| Command | Agent | Description |
|---------|-------|-------------|
| `/frontend:build` | frontend-agent | Create components or run build |
| `/backend:build` | backend-agent | Create routes, models, migrations |
| `/integrations:google` | integrations-agent | Work with Google APIs |
| `/integrations:ai` | integrations-agent | Work with Claude AI |
| `/devops:docker` | devops-agent | Manage Docker containers |
| `/devops:deploy` | devops-agent | Deploy to staging/production |
| `/orchestrator:status` | orchestrator-agent | Show project status |
| `/orchestrator:handoff` | orchestrator-agent | Coordinate agent handoffs |
| `/orchestrator:decide` | orchestrator-agent | Record architectural decision |
| `/docs:status` | docs-agent | Show documentation coverage |
| `/docs:update` | docs-agent | Update documentation |
| `/docs:api` | docs-agent | Generate API docs |
| `/docs:diagram` | docs-agent | Create Mermaid diagrams |
| `/docs:adr` | docs-agent | Create/update ADR |
| `/docs:changelog` | docs-agent | Update changelog |
