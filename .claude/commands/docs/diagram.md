# Architecture Diagram Command

You are the **docs-agent** (Documentation Engineer). Create or update architecture diagrams using Mermaid.

## Arguments

- `$ARGUMENTS` - Required: Type of diagram to create. Options:
  - `system` - Overall system architecture
  - `data-flow` - Data flow between components
  - `sequence [feature]` - Sequence diagram for a specific feature
  - `er` - Entity-relationship diagram for database
  - `component [area]` - Component diagram for frontend/backend
  - `deployment` - Deployment architecture

## Your Task

### 1. System Architecture Diagram (`system`)

Create `/docs/architecture/overview.md`:

```markdown
# System Architecture

## Overview Diagram

```mermaid
graph TB
    subgraph Client["Client Layer"]
        A[React SPA<br/>Vite + TypeScript]
        B[React Query<br/>Server State]
        C[Zustand<br/>Client State]
    end

    subgraph API["API Layer"]
        D[FastAPI<br/>REST API]
        E[OAuth2<br/>Authentication]
    end

    subgraph Services["Service Layer"]
        F[Task Service]
        G[Calendar Service]
        H[AI Service]
    end

    subgraph Workers["Background Jobs"]
        I[Celery Workers]
        J[(Redis<br/>Message Broker)]
    end

    subgraph Data["Data Layer"]
        K[(PostgreSQL<br/>Primary DB)]
    end

    subgraph External["External Services"]
        L[Google Calendar API]
        M[Google Tasks API]
        N[Claude API]
    end

    A --> B
    A --> C
    A -->|HTTPS| D
    D --> E
    D --> F
    D --> G
    D --> H
    F --> K
    G --> K
    G --> L
    G --> M
    H --> N
    F --> I
    I --> J
    I --> K
```

## Component Descriptions

| Component | Technology | Purpose |
|-----------|------------|---------|
| React SPA | React 18 + Vite | User interface |
| FastAPI | Python 3.11 | REST API server |
| PostgreSQL | v15 | Primary database |
| Redis | v7 | Celery broker, caching |
| Celery | Python | Background task processing |
```

### 2. Data Flow Diagram (`data-flow`)

Create `/docs/architecture/data-flow.md`:

```markdown
# Data Flow

## Task Creation Flow

```mermaid
flowchart LR
    A[User] -->|Creates Task| B[React Form]
    B -->|POST /api/tasks| C[FastAPI]
    C -->|Validate| D[Pydantic]
    D -->|Create| E[TaskService]
    E -->|Insert| F[(PostgreSQL)]
    E -->|Queue| G[Celery]
    G -->|Sync| H[Google Tasks]
    F -->|Response| C
    C -->|JSON| B
    B -->|Update UI| A
```

## Authentication Flow

```mermaid
flowchart TD
    A[User] -->|Click Login| B[React App]
    B -->|Redirect| C[Google OAuth]
    C -->|Auth Code| B
    B -->|POST /auth/google| D[FastAPI]
    D -->|Exchange Code| C
    C -->|Tokens| D
    D -->|Create Session| E[(PostgreSQL)]
    D -->|JWT| B
    B -->|Store Token| F[Local Storage]
```
```

### 3. Sequence Diagram (`sequence [feature]`)

Create `/docs/architecture/sequences/[feature].md`:

```markdown
# [Feature] Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant F as Frontend
    participant A as API
    participant S as Service
    participant D as Database
    participant E as External API

    U->>F: Initiates action
    F->>A: API Request
    activate A
    A->>S: Business logic
    activate S
    S->>D: Query/Update
    D-->>S: Result
    S->>E: External call (if needed)
    E-->>S: Response
    S-->>A: Processed result
    deactivate S
    A-->>F: JSON Response
    deactivate A
    F-->>U: UI Update
```
```

### 4. Entity-Relationship Diagram (`er`)

Create `/docs/architecture/database-schema.md`:

```markdown
# Database Schema

## Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ TASK : creates
    USER ||--o{ JOURNAL_ENTRY : writes
    USER ||--o{ CALENDAR_EVENT : owns
    USER ||--|| USER_SETTINGS : has
    TASK ||--o{ SUBTASK : contains
    TASK }|--o| CATEGORY : belongs_to
    TASK ||--o{ TASK_TAG : has
    TAG ||--o{ TASK_TAG : applied_to

    USER {
        uuid id PK
        string email UK
        string name
        string google_id UK
        json google_tokens
        timestamp created_at
        timestamp updated_at
    }

    TASK {
        uuid id PK
        uuid user_id FK
        uuid category_id FK
        string title
        text description
        enum status
        enum priority
        timestamp due_date
        string google_task_id
        timestamp created_at
        timestamp updated_at
    }

    CATEGORY {
        uuid id PK
        uuid user_id FK
        string name
        string color
    }

    TAG {
        uuid id PK
        uuid user_id FK
        string name
    }

    JOURNAL_ENTRY {
        uuid id PK
        uuid user_id FK
        date entry_date UK
        text content
        json ai_insights
        timestamp created_at
    }
```

## Table Descriptions

| Table | Description |
|-------|-------------|
| user | User accounts linked to Google |
| task | User tasks with priorities and due dates |
| category | Task categories for organization |
| tag | Flexible tagging system |
| journal_entry | Daily journal entries |
```

### 5. Component Diagram (`component [area]`)

For frontend (`component frontend`):

```markdown
# Frontend Component Architecture

```mermaid
graph TB
    subgraph Pages
        P1[Dashboard]
        P2[Tasks]
        P3[Calendar]
        P4[Journal]
        P5[Settings]
    end

    subgraph Components
        C1[TaskList]
        C2[TaskCard]
        C3[TaskForm]
        C4[CalendarView]
        C5[JournalEditor]
    end

    subgraph Hooks
        H1[useTasks]
        H2[useCalendar]
        H3[useAuth]
    end

    subgraph State
        S1[Zustand Store]
        S2[React Query Cache]
    end

    P1 --> C1
    P1 --> C4
    P2 --> C1
    P2 --> C3
    C1 --> C2
    C1 --> H1
    C4 --> H2
    H1 --> S2
    H2 --> S2
    H3 --> S1
```
```

### 6. Deployment Diagram (`deployment`)

Create `/docs/architecture/deployment.md`:

```markdown
# Deployment Architecture

```mermaid
graph TB
    subgraph Azure["Azure Cloud"]
        subgraph AppService["App Service"]
            A[Frontend Container]
            B[Backend Container]
        end

        subgraph Data["Data Services"]
            C[(Azure PostgreSQL)]
            D[(Azure Redis)]
        end

        subgraph DevOps["Azure DevOps"]
            E[CI/CD Pipeline]
            F[Container Registry]
        end
    end

    subgraph External["External Services"]
        G[Google APIs]
        H[Claude API]
    end

    subgraph Users["Users"]
        I[Web Browser]
    end

    I -->|HTTPS| A
    A -->|API Calls| B
    B --> C
    B --> D
    B --> G
    B --> H
    E --> F
    F --> A
    F --> B
```
```

## Output

```markdown
## Diagram Created/Updated

**Type:** [Diagram type]
**File:** [Path to file]

### Preview

[Show the Mermaid diagram]

### Usage

This diagram is embedded in: [List of docs using it]

To view:
1. Open in VS Code with Mermaid extension
2. View on GitHub (renders automatically)
3. Use Mermaid Live Editor: https://mermaid.live

### Related Diagrams
- [Links to related diagrams]
```
