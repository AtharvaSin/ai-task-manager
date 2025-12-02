# Technology Stack

> Complete technology stack documentation for the AI Task Manager.

**Last Updated:** 2024-11-30

---

## Stack Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  React 18 │ TypeScript │ Vite │ Tailwind │ React Query      │
├─────────────────────────────────────────────────────────────┤
│                        BACKEND                               │
│  FastAPI │ Python 3.11 │ Pydantic │ SQLAlchemy │ Celery     │
├─────────────────────────────────────────────────────────────┤
│                      DATA LAYER                              │
│  PostgreSQL 15 │ Redis 7 │ Alembic                          │
├─────────────────────────────────────────────────────────────┤
│                     INFRASTRUCTURE                           │
│  Docker │ Docker Compose │ Azure (planned)                   │
├─────────────────────────────────────────────────────────────┤
│                   EXTERNAL SERVICES                          │
│  Claude API │ Google APIs (planned)                          │
└─────────────────────────────────────────────────────────────┘
```

---

## Frontend Stack

### Core Framework

| Technology | Version | Purpose | Why Chosen |
|------------|---------|---------|------------|
| **React** | 18.x | UI Framework | Component model, large ecosystem, team expertise |
| **TypeScript** | 5.9 | Type Safety | Catch errors early, better IDE support |
| **Vite** | 7.2 | Build Tool | Fast HMR, optimized builds, modern ESM |

### State Management

| Technology | Version | Purpose | Why Chosen |
|------------|---------|---------|------------|
| **React Query** | 5.90 | Server State | Caching, background sync, optimistic updates |
| **Zustand** | 5.0 | Client State | Minimal boilerplate, TypeScript-first |

**Decision:** Separate server state (React Query) from client state (Zustand) per ADR-002.

### UI & Styling

| Technology | Version | Purpose | Why Chosen |
|------------|---------|---------|------------|
| **Tailwind CSS** | 3.4 | Utility CSS | Rapid styling, consistent design system |
| **shadcn/ui** | latest | Component Library | Accessible, customizable, Radix-based |
| **Radix UI** | various | Primitives | Unstyled, accessible components |
| **Lucide Icons** | 0.555 | Icons | Clean, consistent icon set |

### Routing & Forms

| Technology | Version | Purpose |
|------------|---------|---------|
| **React Router** | 7.9 | Client Routing |
| **React Hook Form** | 7.67 | Form Management |
| **Zod** | 4.1 | Schema Validation |

### HTTP Client

| Technology | Version | Purpose |
|------------|---------|---------|
| **Axios** | 1.13 | HTTP Requests |

**Configuration:**
```typescript
// 10 second timeout
// Auth token from localStorage
// Automatic 401 handling
```

---

## Backend Stack

### Core Framework

| Technology | Version | Purpose | Why Chosen |
|------------|---------|---------|------------|
| **FastAPI** | 0.115+ | Web Framework | Async, auto-docs, type hints, fast |
| **Python** | 3.11 | Runtime | Performance, modern features |
| **Uvicorn** | latest | ASGI Server | Production-ready, async |

**Key Features Used:**
- Dependency injection
- Automatic OpenAPI generation
- Pydantic integration
- Async/await support

### Data Validation

| Technology | Version | Purpose |
|------------|---------|---------|
| **Pydantic** | 2.x | Request/Response Schemas |
| **pydantic-settings** | 2.x | Configuration Management |

### Database

| Technology | Version | Purpose | Why Chosen |
|------------|---------|---------|------------|
| **SQLAlchemy** | 2.0 | ORM | Modern async, type hints (ADR-003) |
| **Alembic** | latest | Migrations | Industry standard, SQLAlchemy integration |
| **psycopg** | 3.x | PostgreSQL Driver | Async support, modern |

### Background Processing

| Technology | Version | Purpose |
|------------|---------|---------|
| **Celery** | 5.x | Task Queue |
| **Redis** | 7 | Message Broker |

**Status:** Configured but no tasks defined yet.

---

## Data Layer

### Primary Database

| Technology | Version | Purpose | Why Chosen |
|------------|---------|---------|------------|
| **PostgreSQL** | 15 | Relational DB | ACID, JSON support, reliability |

**Features Used:**
- ENUM types for status/priority
- UUID primary keys
- Timestamp with timezone
- Indexes for query optimization

### Caching & Messaging

| Technology | Version | Purpose |
|------------|---------|---------|
| **Redis** | 7 | Cache, Celery Broker |

---

## Infrastructure

### Containerization

| Technology | Purpose |
|------------|---------|
| **Docker** | Container runtime |
| **Docker Compose** | Multi-container orchestration |

**Current Containers:**
- PostgreSQL 15 (alpine)
- Redis 7 (alpine)
- Backend (planned)
- Frontend (planned)

### Deployment (Planned)

| Technology | Purpose |
|------------|---------|
| **Azure App Service** | Application hosting |
| **Azure DevOps** | CI/CD pipelines |
| **Azure PostgreSQL** | Managed database |

---

## External Services

### AI Integration

| Service | Purpose | Status |
|---------|---------|--------|
| **Claude API** | Text summarization, sentiment analysis | Partial |

**Planned Features:**
- Journal summarization
- Task extraction from text
- Smart suggestions

### Google Integration (Planned)

| Service | Purpose | Status |
|---------|---------|--------|
| **Google OAuth2** | Authentication | Planned |
| **Google Calendar API** | Calendar sync | Planned |
| **Google Tasks API** | Task sync | Planned |

---

## Development Tools

### Code Quality

| Tool | Purpose |
|------|---------|
| **ESLint** | JavaScript/TypeScript linting |
| **Prettier** | Code formatting |
| **Black** | Python formatting |
| **Ruff** | Python linting |

### Testing

| Tool | Purpose | Status |
|------|---------|--------|
| **pytest** | Python testing | Partial |
| **Vitest** | Frontend testing | Planned |

### Documentation

| Tool | Purpose |
|------|---------|
| **Markdown** | All documentation |
| **Mermaid** | Diagrams in docs |
| **OpenAPI/Swagger** | API documentation (auto-generated) |

---

## Version Compatibility Matrix

| Component | Minimum | Recommended | Maximum |
|-----------|---------|-------------|---------|
| Node.js | 18.x | 20.x | 22.x |
| Python | 3.10 | 3.11 | 3.12 |
| PostgreSQL | 14 | 15 | 16 |
| Redis | 6 | 7 | 7.x |
| Docker | 20.x | 24.x | latest |

---

## Dependency Files

### Frontend (`frontend/package.json`)

```json
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.0.0",
    "@tanstack/react-query": "^5.0.0",
    "axios": "^1.7.0",
    "zustand": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "lucide-react": "^0.400.0",
    "@radix-ui/react-*": "various",
    "react-hook-form": "^7.50.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "vite": "^6.0.0",
    "eslint": "^9.0.0"
  }
}
```

### Backend (`backend/requirements.txt`)

```text
fastapi>=0.115.0
uvicorn[standard]>=0.32.0
sqlalchemy>=2.0.0
alembic>=1.14.0
psycopg[binary]>=3.2.0
pydantic>=2.10.0
pydantic-settings>=2.6.0
redis>=5.2.0
celery>=5.4.0
anthropic>=0.40.0
python-dotenv>=1.0.0
```

---

## Architecture Decisions

Related ADRs that explain technology choices:

| ADR | Decision | Technologies Affected |
|-----|----------|----------------------|
| ADR-001 | Monorepo structure | Project organization |
| ADR-002 | React Query + Zustand | State management |
| ADR-003 | SQLAlchemy 2.0 | Database ORM |
| ADR-004 | Google OAuth2 | Authentication |

See [Decision Records](/docs/decision-records/index.md) for details.

---

## Future Considerations

### Potential Additions

| Technology | Purpose | When |
|------------|---------|------|
| **WebSockets** | Real-time updates | v1.0 |
| **Sentry** | Error monitoring | Production |
| **Prometheus** | Metrics | Production |
| **Grafana** | Dashboards | Production |

### Potential Upgrades

| Current | Upgrade To | Reason |
|---------|------------|--------|
| React 18 | React 19 | Server components (if needed) |
| Vite 6 | Vite 7 | Performance improvements |
| Python 3.11 | Python 3.12 | Performance, new features |

---

## Related Documentation

- [System Architecture](overview.md)
- [Development Setup](/docs/guides/setup.md)
- [Decision Records](/docs/decision-records/index.md)
