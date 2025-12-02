# LLM Task Manager Documentation

Welcome to the documentation for the AI-powered Task Manager project.

## Documentation Structure

```
docs/
├── architecture/       # System design and diagrams
│   ├── overview.md     # System architecture overview
│   ├── data-flow.md    # Data flow diagrams
│   ├── security.md     # Security architecture
│   └── components.md   # Component architecture
│
├── api/                # API documentation
│   ├── endpoints.md    # API endpoint reference
│   ├── authentication.md # Auth flow documentation
│   └── error-codes.md  # Error code reference
│
├── frontend/           # React frontend docs
│   ├── components.md   # Component library
│   ├── state-management.md # Zustand/React Query
│   └── routing.md      # Route documentation
│
├── backend/            # FastAPI backend docs
│   ├── models.md       # Database models
│   ├── services.md     # Service layer
│   └── tasks.md        # Celery tasks
│
├── integrations/       # External service docs
│   ├── google-oauth.md # Google OAuth2 setup
│   ├── google-calendar.md # Calendar API
│   ├── google-tasks.md # Tasks API
│   └── claude-ai.md    # Claude AI integration
│
├── guides/             # How-to guides
│   ├── setup.md        # Development setup
│   ├── development.md  # Development workflow
│   ├── deployment.md   # Deployment procedures
│   └── troubleshooting.md # Common issues
│
├── decision-records/   # Architecture decisions
│   ├── template.md     # ADR template
│   └── index.md        # ADR index
│
├── CHANGELOG.md        # Version changelog
└── GLOSSARY.md         # Project terminology
```

## Quick Links

### Getting Started
- [Development Setup](guides/setup.md) - Set up your development environment
- [Development Workflow](guides/development.md) - How to work on the project

### Architecture
- [System Overview](architecture/overview.md) - High-level architecture
- [Data Flow](architecture/data-flow.md) - How data moves through the system

### API Reference
- [API Endpoints](api/endpoints.md) - Complete API reference
- [Authentication](api/authentication.md) - How auth works

### Integrations
- [Google OAuth2](integrations/google-oauth.md) - Authentication setup
- [Claude AI](integrations/claude-ai.md) - AI features

## Documentation Agents

This documentation is maintained by the `docs-agent`. Use these commands:

| Command | Description |
|---------|-------------|
| `/docs:status` | View documentation coverage |
| `/docs:update` | Update docs for recent changes |
| `/docs:api` | Generate API documentation |
| `/docs:diagram` | Create architecture diagrams |
| `/docs:adr` | Create Architecture Decision Record |
| `/docs:changelog` | Update the changelog |

## Contributing to Documentation

1. Follow the existing structure and formatting
2. Use Mermaid for diagrams (renders on GitHub)
3. Keep examples up-to-date and tested
4. Update the changelog for significant changes
5. Create ADRs for architectural decisions

## Documentation Standards

- **Markdown**: All docs in GitHub-flavored Markdown
- **Diagrams**: Mermaid syntax (version-controllable)
- **Code Examples**: Include language identifiers
- **Links**: Use relative paths within docs
