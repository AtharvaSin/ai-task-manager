# Architecture Decision Records Index

This document tracks all Architecture Decision Records (ADRs) for the LLM Task Manager project.

## What are ADRs?

Architecture Decision Records capture important architectural decisions along with their context and consequences. They help future developers understand why certain decisions were made.

## Decision Log

| ADR | Title | Status | Date |
|-----|-------|--------|------|
| [ADR-001](#adr-001) | Monorepo Structure | Accepted | 2024-11-30 |
| [ADR-002](#adr-002) | State Management (React Query + Zustand) | Accepted | 2024-11-30 |
| [ADR-003](#adr-003) | Database ORM (SQLAlchemy) | Accepted | 2024-11-30 |
| [ADR-004](#adr-004) | Authentication (Google OAuth2) | Accepted | 2024-11-30 |

## Decisions by Category

### Project Structure
- [ADR-001](#adr-001): Monorepo Structure

### Frontend Architecture
- [ADR-002](#adr-002): State Management

### Backend Architecture
- [ADR-003](#adr-003): Database ORM

### Security & Authentication
- [ADR-004](#adr-004): Google OAuth2 Primary Auth

## Full Decision Records

Full ADR details are maintained in `/.claude/memory/decisions.md`.

### ADR-001: Monorepo Structure
**Status:** Accepted | **Date:** 2024-11-30

**Decision:** Use monorepo with `/frontend` and `/backend` directories

**Rationale:** Simpler CI/CD, shared tooling, atomic commits across stack

---

### ADR-002: State Management - React Query + Zustand
**Status:** Accepted | **Date:** 2024-11-30

**Decision:** Use React Query for server state, Zustand for client UI state

**Rationale:** Clean separation of server vs client state, minimal boilerplate

---

### ADR-003: Database ORM - SQLAlchemy
**Status:** Accepted | **Date:** 2024-11-30

**Decision:** Use SQLAlchemy 2.0 with Alembic for migrations

**Rationale:** Industry standard, excellent async support, mature tooling

---

### ADR-004: Authentication - Google OAuth2 Primary
**Status:** Accepted | **Date:** 2024-11-30

**Decision:** Use Google OAuth2 as primary auth, enabling API access

**Rationale:** Single sign-on, automatic Google API tokens, no password management

---

## Creating New ADRs

Use the documentation agent to create new ADRs:

```
/docs:adr new [Title of Decision]
```

Or use the template: [ADR Template](template.md)

## Status Definitions

| Status | Description |
|--------|-------------|
| **Proposed** | Under discussion, not yet decided |
| **Accepted** | Decision made, being or has been implemented |
| **Deprecated** | No longer recommended but not yet replaced |
| **Superseded** | Replaced by a newer decision (link to replacement) |
