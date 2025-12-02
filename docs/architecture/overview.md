# System Architecture Overview

> AI-powered Task Manager with React frontend, FastAPI backend, and intelligent productivity features.

**Last Updated:** 2024-11-30
**Status:** Foundation Phase Complete

---

## System Diagram

```mermaid
graph TB
    subgraph Client["Client Layer"]
        A[React 18 SPA<br/>Vite + TypeScript]
        B[React Query<br/>Server State Cache]
        C[Tailwind CSS<br/>+ shadcn/ui]
    end

    subgraph API["API Gateway"]
        D[FastAPI<br/>REST API v1]
        E[Pydantic<br/>Validation]
    end

    subgraph Services["Service Layer"]
        F[TaskService]
        G[MeetingService]
        H[JournalService]
        I[ClaudeService<br/>AI Integration]
    end

    subgraph Data["Data Layer"]
        J[(PostgreSQL 15<br/>Primary Database)]
        K[(Redis 7<br/>Cache & Queue)]
    end

    subgraph Workers["Background Processing"]
        L[Celery Workers<br/>Async Tasks]
    end

    subgraph External["External Services"]
        M[Claude API<br/>AI/LLM]
        N[Google Calendar<br/>Planned]
        O[Google Tasks<br/>Planned]
    end

    A --> B
    A --> C
    A -->|HTTPS/REST| D
    D --> E
    D --> F
    D --> G
    D --> H
    D --> I
    F --> J
    G --> J
    H --> J
    I --> M
    L --> K
    L --> J
    L --> M

    style A fill:#61dafb
    style D fill:#009688
    style J fill:#336791
    style M fill:#d4a574
    style N fill:#999,stroke-dasharray: 5 5
    style O fill:#999,stroke-dasharray: 5 5
```

---

## Architecture Layers

### 1. Client Layer (Frontend)

| Component | Technology | Purpose |
|-----------|------------|---------|
| **SPA Framework** | React 18 | Component-based UI |
| **Build Tool** | Vite 7.2 | Fast HMR, optimized builds |
| **Language** | TypeScript 5.9 | Type safety |
| **Styling** | Tailwind CSS 3.4 | Utility-first CSS |
| **Components** | shadcn/ui (Radix) | Accessible UI primitives |
| **Data Fetching** | React Query 5.90 | Server state management |
| **Routing** | React Router 7.9 | Client-side navigation |
| **HTTP Client** | Axios 1.13 | API communication |

**Key Characteristics:**
- Single Page Application (SPA) architecture
- Server state cached with React Query (1-minute stale time)
- Responsive design with mobile support
- Component-based with clear separation

### 2. API Layer (Backend)

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Framework** | FastAPI | Async Python web framework |
| **Runtime** | Python 3.11 | Backend runtime |
| **Validation** | Pydantic 2.x | Request/response schemas |
| **ORM** | SQLAlchemy 2.0 | Database abstraction |
| **Migrations** | Alembic | Schema versioning |
| **Task Queue** | Celery | Background processing |

**Key Characteristics:**
- RESTful API design with versioning (`/api/v1/`)
- Automatic OpenAPI documentation at `/docs`
- Dependency injection for services
- Layered architecture (routes → services → models)

### 3. Data Layer

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Primary DB** | PostgreSQL 15 | Relational data storage |
| **Cache/Broker** | Redis 7 | Caching, Celery broker |

**Key Characteristics:**
- PostgreSQL for ACID compliance and complex queries
- Redis for high-speed caching and message brokering
- Alembic migrations for schema versioning
- UUID primary keys for distributed safety

### 4. External Services

| Service | Status | Purpose |
|---------|--------|---------|
| **Claude API** | Partial | AI text processing, summaries |
| **Google Calendar** | Planned | Calendar synchronization |
| **Google Tasks** | Planned | Task synchronization |

---

## Component Communication

### Request Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Frontend
    participant A as FastAPI
    participant S as Service Layer
    participant D as PostgreSQL

    U->>F: User Action
    F->>F: Update UI (optimistic)
    F->>A: HTTP Request
    A->>A: Validate (Pydantic)
    A->>S: Business Logic
    S->>D: Database Query
    D-->>S: Result
    S-->>A: Processed Data
    A-->>F: JSON Response
    F->>F: Update Cache (React Query)
    F-->>U: UI Updated
```

### Data Flow Patterns

1. **Read Operations:**
   - React Query fetches from API
   - Data cached for 1 minute (stale time)
   - Background refetch on window focus

2. **Write Operations:**
   - Optimistic updates in UI
   - Mutation sent to API
   - Cache invalidated on success
   - Rollback on failure

3. **Background Tasks (Planned):**
   - Celery workers process async jobs
   - Redis as message broker
   - Results stored in PostgreSQL

---

## Directory Structure

```
AI Task Manager Local Repo/
├── frontend/                    # React Application
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API client layer
│   │   └── lib/                # Utilities
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                     # FastAPI Application
│   ├── app/
│   │   ├── models/             # SQLAlchemy models
│   │   ├── schemas/            # Pydantic schemas
│   │   ├── services/           # Business logic
│   │   ├── routers/            # API endpoints
│   │   ├── main.py             # App entry point
│   │   ├── config.py           # Settings
│   │   └── database.py         # DB connection
│   ├── alembic/                # Migrations
│   ├── tests/                  # Test suite
│   └── requirements.txt
│
├── docs/                        # Documentation
├── .claude/                     # Agent configurations
│   ├── agents/                 # Agent definitions
│   ├── commands/               # Slash commands
│   └── memory/                 # Project context
│
├── docker-compose.yml          # Production containers
└── docker-compose.dev.yml      # Development containers
```

---

## Security Architecture

### Current Implementation

| Layer | Security Measure | Status |
|-------|-----------------|--------|
| **Transport** | HTTPS (production) | Planned |
| **CORS** | Configured origins | ✅ Implemented |
| **Validation** | Pydantic schemas | ✅ Implemented |
| **SQL Injection** | SQLAlchemy ORM | ✅ Protected |

### Planned Security

| Feature | Description | Status |
|---------|-------------|--------|
| **Authentication** | JWT via Google OAuth2 | Planned |
| **Authorization** | Role-based access | Planned |
| **Rate Limiting** | API throttling | Planned |
| **Secrets Management** | Environment variables | ✅ Configured |

---

## Scalability Considerations

### Horizontal Scaling

```mermaid
graph LR
    LB[Load Balancer] --> A1[API Instance 1]
    LB --> A2[API Instance 2]
    LB --> A3[API Instance N]

    A1 --> DB[(PostgreSQL)]
    A2 --> DB
    A3 --> DB

    A1 --> R[(Redis)]
    A2 --> R
    A3 --> R
```

**Current Design Supports:**
- Stateless API servers (no session storage)
- Shared PostgreSQL database
- Shared Redis for caching
- Celery workers can scale independently

### Performance Optimizations

| Optimization | Implementation |
|--------------|----------------|
| Database indexing | Indexes on primary keys |
| Query pagination | Limit/offset support |
| Response caching | React Query (client-side) |
| Async operations | FastAPI async/await |
| Background processing | Celery (planned) |

---

## Technology Decisions

Key architectural decisions are documented as ADRs:

| ADR | Decision | Rationale |
|-----|----------|-----------|
| ADR-001 | Monorepo structure | Atomic commits, shared tooling |
| ADR-002 | React Query + Zustand | Server/client state separation |
| ADR-003 | SQLAlchemy 2.0 | Async support, mature ORM |
| ADR-004 | Google OAuth2 | SSO, API token access |

See [Decision Records](/docs/decision-records/index.md) for full details.

---

## Implementation Status

| Component | Status | Notes |
|-----------|--------|-------|
| React Frontend | ✅ Complete | 4 pages, full CRUD UI |
| FastAPI Backend | ✅ Complete | 12 endpoints |
| PostgreSQL | ✅ Complete | 3 tables |
| Redis | ✅ Configured | Docker ready |
| Celery | ⚠️ Configured | No tasks defined |
| Claude AI | ⚠️ Partial | Service exists, not integrated |
| Google APIs | ❌ Planned | Not started |
| Authentication | ❌ Planned | Not started |

---

## Related Documentation

- [Data Flow Diagrams](data-flow.md)
- [Database Schema](database-schema.md)
- [Technology Stack Details](technology-stack.md)
- [API Reference](/docs/api/overview.md)
