# Architecture Decision Records

## ADR-001: Monorepo Structure
**Date:** 2024-11-30
**Status:** Accepted
**Context:** Need to manage frontend and backend in a single repository for easier development
**Decision:** Use monorepo with `/frontend` and `/backend` directories
**Consequences:** Simpler CI/CD, shared tooling, atomic commits across stack

## ADR-002: State Management - React Query + Zustand
**Date:** 2024-11-30
**Status:** Accepted
**Context:** Need client-side state management for tasks, calendar, and UI state
**Decision:** Use React Query for server state, Zustand for client UI state
**Consequences:** Clean separation of server vs client state, minimal boilerplate

## ADR-003: Database ORM - SQLAlchemy
**Date:** 2024-11-30
**Status:** Accepted
**Context:** Need Python ORM for PostgreSQL with migration support
**Decision:** Use SQLAlchemy 2.0 with Alembic for migrations
**Consequences:** Industry standard, excellent async support, mature tooling

## ADR-004: Authentication - Google OAuth2 Primary
**Date:** 2024-11-30
**Status:** Accepted
**Context:** Need authentication that integrates with Google Calendar/Tasks
**Decision:** Use Google OAuth2 as primary auth, enabling API access
**Consequences:** Single sign-on, automatic Google API tokens, no password management

## ADR-005: Multi-Provider AI Architecture
**Date:** 2025-12-01
**Status:** Accepted
**Context:** Need AI integration for smart features (task parsing, journal insights, planning) with flexibility to switch providers based on cost/performance
**Decision:** Implement abstract base class pattern with factory for provider selection. Support OpenAI GPT-4o (primary), Google Gemini, and Anthropic Claude.
**Consequences:**
- Easy to add new providers by extending BaseAIProvider
- Can switch providers via configuration without code changes
- On-demand processing (no Celery) reduces infrastructure complexity
- API keys managed via environment variables per provider
- Consistent interface across all AI features

## ADR-006: On-Demand AI Processing vs Background Tasks
**Date:** 2025-12-01
**Status:** Accepted
**Context:** Original plan called for Celery background tasks for AI processing. Evaluated trade-offs between async background processing and synchronous on-demand calls.
**Decision:** Use on-demand processing for all AI features instead of Celery background tasks
**Consequences:**
- Simpler architecture without Celery worker management
- Immediate user feedback on AI operations
- No Redis dependency for task queue (Redis still available for caching)
- Potential for timeout issues on complex operations (mitigated by model selection)
- May need to revisit for high-volume scenarios

## ADR-007: Command Palette Architecture
**Date:** 2025-12-01
**Status:** Accepted
**Context:** Need unified interface for quick actions, navigation, and AI-powered creation. Users expect modern productivity apps to have command palette (popularized by VS Code, Raycast, Linear).
**Decision:** Implement command palette using cmdk library with global keyboard shortcuts (Cmd+K/Ctrl+K)
**Consequences:**
- Single entry point for all common actions (reduces cognitive load)
- Natural language input integrated with AI parsing
- Consistent keyboard-first UX across the app
- cmdk provides accessibility and fuzzy search out-of-box
- Requires global keyboard event listener (minimal performance impact)
- Must handle focus management carefully to avoid conflicts with input fields

## ADR-008: Form Validation Strategy - React Hook Form + Zod
**Date:** 2025-12-01
**Status:** Accepted
**Context:** Need robust form validation for tasks, meetings, and journals. Previous implementation used uncontrolled forms with manual validation. Required type-safe validation that prevents invalid data from reaching the API.
**Decision:** Use React Hook Form for form state + Zod for schema validation via @hookform/resolvers
**Consequences:**
- Type-safe validation with TypeScript inference from Zod schemas
- Reduced re-renders compared to controlled forms
- Consistent error messages across all forms
- Form state auto-persisted to localStorage (draft preservation)
- Schemas can be reused for both frontend and backend validation
- Slightly larger bundle size (~15KB for both libraries)
- Learning curve for developers unfamiliar with Zod syntax

## ADR-009: Toast Notifications - Sonner
**Date:** 2025-12-01
**Status:** Accepted
**Context:** Need non-intrusive feedback for user actions (create, update, delete, errors). Previous approach had no visual feedback beyond modal closes.
**Decision:** Use Sonner library for toast notifications
**Consequences:**
- Beautiful, accessible toast notifications with minimal setup
- Auto-dismiss with configurable duration
- Stack management for multiple toasts
- Promise-based API for async operations
- Consistent with modern app UX patterns
- Small bundle size (~3KB)
- Requires global provider component

## ADR-010: Smart Defaults for Forms
**Date:** 2025-12-01
**Status:** Accepted
**Context:** Users repeatedly enter common values (today's date, medium priority, 30-minute meetings). This creates friction and slows down task/meeting creation.
**Decision:** Implement context-aware smart defaults:
- Tasks: Due date = today, Priority = medium
- Meetings: Start time = next hour, Duration = 30 min
- All forms: Auto-save drafts to localStorage
**Consequences:**
- Faster creation workflows (fewer fields to fill)
- Reduced cognitive load on users
- Better UX for power users who create many items
- Must be careful not to surprise users with unexpected defaults
- Defaults should be configurable in future settings
- Draft auto-save prevents accidental data loss

## ADR-011: Progressive Disclosure in Forms
**Date:** 2025-12-01
**Status:** Accepted
**Context:** Task and meeting forms have many optional fields (description, location, notes, tags). Showing all fields upfront is overwhelming.
**Decision:** Use progressive disclosure pattern - show essential fields first, reveal optional fields on demand
**Consequences:**
- Cleaner, less overwhelming UI
- Faster creation for simple items (just title + submit)
- Advanced users can access full feature set when needed
- Consistent with modern form UX (Gmail compose, Linear tasks)
- Must maintain clear affordance for hidden fields
- State management slightly more complex (track expanded state)

## ADR-012: JWT Authentication with Refresh Tokens
**Date:** 2025-12-01
**Status:** Accepted
**Context:** Need secure user authentication for multi-user support. Application currently uses DEFAULT_USER_ID which is not suitable for production. Requirement to scope all data (tasks, meetings, journals, Google credentials) to individual users.
**Decision:** Implement JWT-based authentication with access/refresh token pattern:
- Access tokens: Short-lived (30 minutes), used for API authentication
- Refresh tokens: Long-lived (7 days), used to obtain new access tokens
- Password hashing: bcrypt with salt rounds for secure storage
- Token storage: localStorage (frontend), no server-side session storage
**Rationale:**
- Stateless authentication scales horizontally without session store
- Industry standard pattern (OAuth2-inspired)
- Refresh tokens provide better UX (less frequent re-authentication)
- bcrypt is industry standard for password hashing with built-in salting
**Consequences:**
- Backend must validate JWT on every protected endpoint
- Token refresh logic required on frontend (401 handling)
- Logout requires token blacklisting or relying on expiry
- All existing models need user_id foreign key relationship
- Database migration required to add users table and user relationships
- Security considerations: XSS attacks can steal tokens from localStorage
- Alternative considered: HttpOnly cookies (better security, more complex CORS)

## ADR-013: Project Intelligence Feature Architecture
**Date:** 2025-12-02
**Status:** Accepted
**Context:** Users need help working on complex projects and ideas beyond simple task management. Current system focuses on tasks, meetings, and journals but lacks a structured way to develop and execute on larger initiatives. Users need:
1. A way to build understanding of their project through AI conversation
2. Structured research and analysis for decision-making
3. AI-generated roadmaps with phases, milestones, and risks
4. Ability to convert roadmap items into actionable tasks and meetings

**Decision:** Implement Project Intelligence feature with three core capabilities:

1. **AI Chat for Understanding**
   - Conversational interface to explore project ideas
   - AI helps ask clarifying questions and build context
   - Chat history stored in database (ProjectChatMessage model)
   - Project context accumulates in ai_context field

2. **Research Report Generation**
   - AI generates structured research reports on demand
   - Configurable depth (quick/standard/comprehensive)
   - Focus areas can be specified
   - Reports include: findings, opportunities, challenges, recommendations, resources

3. **Roadmap Generation & Management**
   - AI generates execution roadmaps with phases and milestones
   - Visual timeline representation of project lifecycle
   - Risk assessment included
   - User can edit AI-generated roadmaps
   - Task suggestions can be generated from roadmap phases
   - Tasks/meetings can be scheduled from suggestions

**Database Models:**
- `Project`: Core entity with name, description, goals, status, ai_context
- `ProjectChatMessage`: Chat history for AI conversations
- `ProjectRoadmap`: Phases, milestones, risks, success metrics

**API Endpoints:**
- `/api/v1/projects` - CRUD operations
- `/api/v1/projects/{id}/chat` - Chat with AI about project
- `/api/v1/projects/{id}/research` - Generate research reports
- `/api/v1/projects/{id}/roadmap` - Generate and manage roadmaps
- `/api/v1/projects/{id}/suggest-tasks` - Task suggestions from roadmap

**Consequences:**
- **Positive:**
  - Structured approach to working on complex projects
  - AI helps users think through projects systematically
  - Roadmaps provide clarity and direction
  - Bridge between high-level planning and daily task execution
  - Research reports help with decision-making
  - Visual timelines improve project understanding

- **Negative:**
  - Additional database tables and complexity
  - Higher AI API costs for research/roadmap generation
  - Need sophisticated prompting for quality outputs
  - Roadmap editing UI will be complex to build
  - Timeline visualization requires frontend charting library

- **Risks:**
  - AI-generated roadmaps may not always be practical
  - Users might over-rely on AI suggestions
  - Large projects could generate very long roadmaps
  - Need to prevent AI context from growing too large

- **Mitigations:**
  - Allow user editing of all AI-generated content
  - Provide templates and examples for common project types
  - Implement pagination for long roadmaps
  - Periodic context summarization to manage size
  - Clear disclaimers about AI-generated content

**Alternatives Considered:**
1. **Simple project folders** - Too basic, doesn't leverage AI capabilities
2. **Integration with existing PM tools** - Added complexity, loses control
3. **Templates-only approach** - Less flexible, no personalization

**Related Decisions:**
- ADR-005: Multi-Provider AI Architecture (reused for project AI features)
- ADR-006: On-Demand AI Processing (applied to research/roadmap generation)

---

## ADR-014: Custom Plan Builder Architecture
**Date:** 2025-12-03
**Status:** Accepted
**Context:** Users need more control over their daily planning beyond the quick AI-generated plans. The existing daily plan generation creates a complete plan automatically, but users want to:
1. Select which tasks to include in their day
2. Configure meeting preparation time
3. Get AI suggestions while maintaining control
4. Save successful plan patterns as reusable templates
5. Consider their energy levels from journal entries

**Decision:** Implement Custom Plan Builder as a 5-step interactive wizard with session-based state management:

1. **Step 1: Context Analysis**
   - Gather available tasks (TODO, IN_PROGRESS status)
   - Get meetings for the selected date
   - Extract journal context (mood, energy, themes)
   - Analyze historical patterns (productive hours, completion rates)
   - Generate AI recommendations

2. **Step 2: Task Selection**
   - Display AI-suggested tasks with reasoning
   - Allow user to select/deselect tasks
   - Show energy match indicators
   - Provide task count recommendations

3. **Step 3: Meeting & Schedule Configuration**
   - Configure meeting prep time for each meeting
   - Set work hours and break preferences
   - Define focus block durations

4. **Step 4: Plan Optimization**
   - AI generates optimized schedule
   - Task prioritization with reasoning
   - Time block allocation
   - Break scheduling
   - Energy-aware recommendations

5. **Step 5: Review & Save**
   - Review final plan
   - Option to save as template
   - Template categorization by day type

**Technical Implementation:**
- **Backend:**
  - `CustomPlanSession` model for wizard state (24-hour expiry)
  - `PlanTemplate` model for reusable templates
  - Session-based API endpoints for stateful wizard flow
  - AI prompts for task suggestions and plan optimization

- **Frontend:**
  - `CustomPlanDrawer` as main wizard container (Sheet component)
  - Step components for each wizard phase
  - `customPlanStore` (Zustand with persistence)
  - `useCustomPlanBuilder` hook for wizard management

**Consequences:**
- **Positive:**
  - Users have full control over daily planning
  - AI suggestions guide without forcing decisions
  - Templates reduce repetitive planning
  - Energy-aware planning promotes sustainable productivity
  - Session state survives page refreshes (24-hour expiry)
  - Better UX than single-shot plan generation

- **Negative:**
  - More complex than quick generation
  - Requires multiple API calls (one per step)
  - Session cleanup needed for expired sessions
  - Template management adds database overhead

- **Trade-offs:**
  - Chose session-based over client-only state for cross-device support
  - 24-hour expiry balances UX with resource usage
  - 5 steps provides granularity without overwhelming users

**Related Decisions:**
- ADR-006: On-Demand AI Processing (applied to wizard steps)
- ADR-013: Project Intelligence Feature Architecture (similar AI chat patterns)

---

## ADR-015: Global AI Loading System
**Date:** 2025-12-03
**Status:** Accepted
**Context:** The application has multiple AI operations scattered across different pages and components. Users had no visibility into when AI operations were running, leading to confusion about app responsiveness. Different components implemented loading states independently, resulting in inconsistent UX.

**Decision:** Implement a centralized Global AI Loading System with:

1. **AILoadingIndicator Component**
   - Floating badge in bottom-left corner
   - Shows current AI operation with descriptive message
   - Displays count when multiple operations queued
   - Smooth fade-in/fade-out animations
   - Auto-dismisses on operation completion

2. **aiLoadingStore (Zustand)**
   - Tracks active AI operations with unique IDs
   - Operation types: parse-task, create-task, generate-plan, analyze-journal, generate-research, generate-roadmap, etc.
   - Message mapping for user-friendly descriptions
   - Selector hooks for fine-grained state access

3. **useAIOperation Hook**
   - Wraps React Query mutations
   - Automatically registers operation on start
   - Automatically deregisters on completion/error
   - Provides operation tracking with custom messages

**Technical Implementation:**
```typescript
// Usage example
const mutation = useAIOperation(
  useMutation({...}),
  'generate-plan',
  'Generating your daily plan...'
);
```

**Consequences:**
- **Positive:**
  - Consistent loading UX across entire app
  - Users always know when AI is working
  - Queue visualization for concurrent operations
  - Easy to add tracking to any AI operation
  - Zero prop drilling (global store)
  - Minimal code changes to existing components

- **Negative:**
  - Global state requires careful cleanup
  - Potential for orphaned operations if errors not handled
  - Additional component always rendered (minimal performance impact)

- **Mitigations:**
  - Hook handles cleanup automatically
  - Store provides manual cleanup methods
  - Indicator only renders when operations active

**Related Decisions:**
- ADR-002: State Management - React Query + Zustand (reused patterns)

---

## Template for New Decisions

```markdown
## ADR-XXX: [Title]
**Date:** YYYY-MM-DD
**Status:** Proposed | Accepted | Deprecated | Superseded
**Context:** [Why is this decision needed?]
**Decision:** [What was decided?]
**Consequences:** [What are the results?]
```
