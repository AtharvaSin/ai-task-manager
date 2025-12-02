# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### In Progress (v0.6.0)
- Project Hub frontend UI (project list page)
- AI chat interface for projects
- Research report display component
- Roadmap timeline visualization
- Task suggestion interface
- Integration with task/meeting creation flows

### Planned (v0.7.0)
- Zephyr brand redesign (Electric Blue + Violet)
- Freemium pricing model
- Onboarding flow with AI demo
- Marketing landing page

### Planned (v0.8.0)
- Production deployment to Azure App Service
- Azure PostgreSQL and Redis managed services
- Rate limiting and security hardening
- Monitoring and observability

---

## [0.6.0] - 2025-12-02 (In Progress)

### Added

#### Project Intelligence Feature
- Project model with user-scoped data
- Project Hub backend API for CRUD operations
- AI chat system for project understanding and exploration
- Research report generation with configurable depth
- Roadmap generation with phases, milestones, and risk assessment
- Task suggestion generation from roadmap phases

#### Backend Project Services
- `backend/app/models/project.py` - Core project model with goals, status, AI context
- `backend/app/models/project_chat.py` - Chat message history storage
- `backend/app/models/project_roadmap.py` - Roadmap with phases and milestones
- `backend/app/schemas/project.py` - Project request/response schemas
- `backend/app/routers/projects.py` - RESTful project API endpoints
- `backend/app/services/project_service.py` - Business logic for projects
- Database migrations for project tables

#### API Endpoints
- `GET/POST /api/v1/projects` - List and create projects
- `GET/PUT/DELETE /api/v1/projects/{id}` - Project CRUD operations
- `POST /api/v1/projects/{id}/chat` - AI conversation endpoint
- `GET /api/v1/projects/{id}/chat` - Retrieve chat history
- `POST /api/v1/projects/{id}/research` - Generate research reports
- `POST /api/v1/projects/{id}/roadmap` - Generate execution roadmaps
- `GET/PUT /api/v1/projects/{id}/roadmap` - Retrieve/update roadmaps
- `POST /api/v1/projects/{id}/suggest-tasks` - Get task suggestions

#### Frontend (Pending)
- Project Hub UI implementation in progress
- Will include: list view, detail view, chat interface, roadmap visualization

### Architecture Decisions
- ADR-013: Project Intelligence Feature Architecture
- Reuses multi-provider AI architecture (ADR-005)
- On-demand processing for research/roadmap generation (ADR-006)

### Technical Notes
- Leverages existing multi-provider AI system
- All projects are user-scoped with authentication
- Research reports and roadmaps stored in project context
- Task suggestions bridge planning to execution

---

## [0.5.0] - 2025-12-01

### Added

#### Mobile Application (React Native + Expo)
- Expo project with TypeScript and file-based routing
- Theme system with light/dark mode support
- Dashboard with real-time API integration
- Task management with swipeable gestures
- Quick Add task bottom sheet
- Task and meeting detail screens with inline editing
- Authentication integration with JWT tokens
- Toast notifications for user feedback

#### Mobile Components
- Base UI components (Button, Card, TextInput, FAB, IconButton)
- Dashboard components (GreetingHeader, AIBriefingCard, QuickStatsRow)
- Task components (TaskListItem, SwipeableTaskItem, QuickAddSheet)
- Auth screens (Welcome, Login, Register)

#### Mobile Services
- API client with Axios and request/response interceptors
- Auth service with token management
- Task and meeting CRUD services
- Dashboard data service
- React Query hooks for data fetching

### Dependencies Added
- Expo SDK 54+
- React Native Reanimated 4.x
- React Native Gesture Handler 2.x
- TanStack Query 5.x
- Zustand 5.x
- @gorhom/bottom-sheet
- react-native-toast-message

---

## [0.4.0] - 2025-12-01

### Added

#### User Authentication System
- User registration with email and password
- User login with JWT token generation
- Password hashing with bcrypt (salt rounds)
- JWT access tokens (30 minute expiry)
- JWT refresh tokens (7 day expiry)
- Token refresh endpoint for seamless re-authentication
- User profile endpoint (GET /auth/me)
- User profile update endpoint (PUT /auth/me)

#### Backend Authentication
- `backend/app/models/user.py` - User model with password hashing
- `backend/app/schemas/auth.py` - Authentication request/response schemas
- `backend/app/routers/auth.py` - Authentication endpoints
- `backend/app/core/security.py` - JWT token utilities and password hashing
- `backend/app/core/deps.py` - Authentication dependencies for protected routes
- Database migration for users table

#### Frontend Authentication
- `frontend/src/contexts/AuthContext.tsx` - Global authentication state
- `frontend/src/pages/LoginPage.tsx` - User login form with validation
- `frontend/src/pages/RegisterPage.tsx` - User registration form with validation
- `frontend/src/components/ProtectedRoute.tsx` - Route protection wrapper
- `frontend/src/services/authService.ts` - Auth API client
- `frontend/src/types/auth.ts` - TypeScript type definitions
- Token storage in localStorage
- Automatic redirect to login for unauthenticated users

### Changed
- All entities (tasks, meetings, journals) will be scoped to users (migration pending)
- Authentication now required for all protected routes
- API routes updated to /api/v1 pattern

### Technical Notes
- ADR-012: JWT Authentication with Refresh Tokens decision recorded
- Stateless authentication for horizontal scalability
- Token storage uses localStorage (XSS considerations documented)
- Database schema updates required for user relationships

---

## [0.3.5] - 2025-12-01

### Added

#### Command Palette
- Global command palette with Cmd+K/Ctrl+K shortcut
- Natural language input for task/meeting creation
- AI-powered parsing integration
- Quick navigation to all pages
- Recent items display
- Fuzzy search with cmdk library

#### Form Enhancements
- React Hook Form integration for all forms
- Zod schema validation (tasks, meetings, journals)
- Progressive disclosure pattern for optional fields
- Smart defaults (tasks: today/medium priority, meetings: next hour/30min)
- Draft preservation with localStorage auto-save
- Quick date picker with natural language support

#### User Feedback
- Toast notifications with Sonner library
- Real-time feedback for all actions
- Error handling with user-friendly messages
- Success confirmations

#### Developer Experience
- Global keyboard shortcuts system (useKeyboardShortcuts hook)
- Modal state management with Zustand
- Comprehensive keyboard shortcuts documentation

### Dependencies Added
- `cmdk` ^1.1.1 - Command palette
- `sonner` ^2.0.7 - Toast notifications
- `@hookform/resolvers` ^5.2.2 - Zod + React Hook Form integration
- `react-hook-form` ^7.67.0 - Form state management
- `zod` ^4.1.13 - Schema validation

### Architecture Decisions
- ADR-007: Command Palette Architecture
- ADR-008: Form Validation Strategy (React Hook Form + Zod)
- ADR-009: Toast Notifications (Sonner)
- ADR-010: Smart Defaults for Forms
- ADR-011: Progressive Disclosure in Forms

---

## [0.3.0] - 2025-12-01

### Added

#### Google Calendar Integration
- OAuth2 authentication flow for Google services
- Bidirectional calendar event synchronization
- Calendar selection and configuration
- Conflict detection and resolution
- Meeting creation from Google Calendar events

#### Google Tasks Integration
- Bidirectional task synchronization with Google Tasks
- Task list management
- Due date synchronization
- Completion status sync
- Subtask support

#### Backend Integration Services
- `backend/app/integrations/google/auth.py` - OAuth2 service
- `backend/app/integrations/google/calendar.py` - Calendar API client
- `backend/app/integrations/google/tasks.py` - Tasks API client
- `backend/app/integrations/google/sync.py` - Bidirectional sync engine
- `backend/app/integrations/google/mappers.py` - Data transformation utilities
- `backend/app/models/google_credential.py` - OAuth credentials storage
- `backend/app/models/sync_state.py` - Sync state tracking
- `backend/app/schemas/google.py` - Google API schemas
- API endpoints for Google auth and sync operations

#### Frontend Integration UI
- `frontend/src/services/googleAuthService.ts` - Google auth API client
- `frontend/src/services/syncService.ts` - Sync API client
- Google Connect/Disconnect button component
- Sync status badge and indicators
- Settings page with Google integration configuration
- Sync configuration options

### Technical Implementation
- Google Cloud Project setup required
- OAuth2 consent screen configuration
- Token refresh handling
- Conflict resolution strategies
- Sync state tracking in database

---

## [0.2.0] - 2025-12-01

### Added

#### Multi-Provider AI Architecture
- Abstract base class for AI providers enabling extensible AI integration
- OpenAI GPT-4o provider implementation (primary)
- Google Gemini provider implementation
- Anthropic Claude provider implementation
- Factory pattern for dynamic provider selection
- Prompt management system with structured templates

#### Backend AI Features
- `POST /api/ai/parse-task` - Smart task creation from natural language
- `GET /api/ai/journal-insights` - AI-powered journal analysis
- `POST /api/ai/daily-plan` - Personalized daily planning
- `GET /api/ai/weekly-summary` - Weekly productivity summaries
- `GET /api/ai/status` - AI provider status and configuration
- Token usage tracking with AIUsage model
- DailyPlan, WeeklySummary, JournalInsight database models

#### Frontend AI Components
- SmartTaskInput - Natural language task input with AI parsing
- JournalInsightsPanel - Journal analysis display with mood/themes
- TimeBlockDisplay - Visual schedule time block representation
- DailyPlanCard - Daily planning display component
- WeeklySummaryCard - Weekly insights visualization
- MoodTrendChart - Mood trend line chart with SVG rendering

#### New Pages
- PlannerPage - AI-powered daily planning interface
- InsightsPage - Weekly summaries and mood trend analysis

#### Dashboard Enhancements
- AI Features quick action card
- AI Status indicator with provider information
- Quick navigation to AI-powered features

#### UI Components (shadcn/ui)
- Button, Input, Textarea components
- Card, Badge, Label components
- Select, Dialog, Tabs components

### Changed
- Updated navigation to include Planner and Insights
- Dashboard now displays AI feature status
- Layout footer updated to v0.2.0

### Technical Notes
- On-demand AI processing (no Celery background tasks)
- API keys to be configured during deployment
- TypeScript interfaces matching backend Pydantic schemas

---

## [0.1.0] - 2024-11-30

### Added

#### Task Management
- Create, read, update, delete tasks
- Task status tracking (todo, in_progress, completed)
- Priority levels (low, medium, high, urgent)
- Due date assignment
- Task listing with status filtering

#### Meeting Management
- Create, read, update, delete meetings
- Meeting scheduling with start/end times
- Meeting location support
- Date-range filtering
- Calendar view display

#### Journal System
- Create, read, update, delete entries
- Date-based organization
- Mood tracking (happy, neutral, sad, anxious, calm, etc.)
- Entry categorization

#### Infrastructure
- FastAPI backend with async support
- PostgreSQL database with SQLAlchemy 2.0
- Alembic database migrations
- React 18 frontend with TypeScript
- Vite build system
- Tailwind CSS styling
- shadcn/ui component library foundation
- React Query for server state management
- Docker Compose development environment
- Health check endpoints

### Documentation
- CLAUDE.md project configuration
- 6-agent development system
- Memory-based context system
- Architecture Decision Records

---

## Upcoming

### v0.5.0 - Production Deployment
- [ ] Azure App Service deployment
- [ ] Azure PostgreSQL and Redis managed services
- [ ] SSL/TLS certificates
- [ ] Rate limiting and security hardening
- [ ] Monitoring and observability
- [ ] Error tracking (Sentry)

### v1.0.0 - Public Release
- [ ] Email verification
- [ ] Onboarding flow
- [ ] User preferences and settings
- [ ] Recurring tasks
- [ ] Notification system
- [ ] Mobile responsive design enhancements

---

## Release Process

When preparing a release:

1. Move items from `[Unreleased]` to new version section
2. Update version numbers in:
   - `frontend/package.json`
   - `backend/pyproject.toml` (if using)
3. Create git tag: `git tag v1.0.0`
4. Push with tags: `git push origin main --tags`

Use `/docs:changelog 1.0.0` to automate this process.
