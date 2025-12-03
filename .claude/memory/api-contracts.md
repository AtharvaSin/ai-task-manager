# API Contracts

Frontend and Backend must agree on these contracts before implementation.

---

## Authentication (v0.4.0)

### POST /api/v1/auth/register
**Purpose:** Register a new user account
**Status:** Implemented (v0.4.0)
```typescript
Request:  {
  email: string,           // Valid email format
  password: string,        // Min 8 chars
  full_name: string        // User's full name
}
Response: {
  access_token: string,    // JWT token (30 min expiry)
  refresh_token: string,   // Refresh token (7 days expiry)
  token_type: "bearer",
  user: User
}
```

### POST /api/v1/auth/login
**Purpose:** Authenticate existing user
**Status:** Implemented (v0.4.0)
```typescript
Request:  {
  email: string,
  password: string
}
Response: {
  access_token: string,
  refresh_token: string,
  token_type: "bearer",
  user: User
}
```

### POST /api/v1/auth/refresh
**Purpose:** Refresh expired access token using refresh token
**Status:** Implemented (v0.4.0)
```typescript
Request:  {
  refresh_token: string
}
Response: {
  access_token: string,
  refresh_token: string,   // New refresh token
  token_type: "bearer"
}
```

### GET /api/v1/auth/me
**Purpose:** Get current authenticated user profile
**Status:** Implemented (v0.4.0)
```typescript
Headers:  Authorization: Bearer <access_token>
Response: {
  id: string,
  email: string,
  full_name: string,
  is_active: boolean,
  created_at: datetime,
  updated_at: datetime
}
```

### PUT /api/v1/auth/me
**Purpose:** Update current user profile
**Status:** Implemented (v0.4.0)
```typescript
Headers:  Authorization: Bearer <access_token>
Request:  {
  full_name?: string,
  email?: string
}
Response: {
  user: User
}
```

---

## Tasks

### GET /api/v1/tasks
**Purpose:** List user's tasks with filters
**Status:** Implemented
```typescript
Query:    { status?: 'TODO'|'IN_PROGRESS'|'COMPLETED'|'PAUSED', due_before?: date, page?: number, limit?: number }
Response: { items: Task[], total: number, page: number, pages: number }
```

### POST /api/v1/tasks
**Purpose:** Create a new task
**Status:** Implemented
```typescript
Request:  { title: string, description?: string, due_date?: date, priority?: 'LOW'|'MEDIUM'|'HIGH'|'URGENT', project_id?: string }
Response: { task: Task }
```

### PUT /api/v1/tasks/:id
**Purpose:** Update a task
**Status:** Implemented
```typescript
Request:  { title?: string, description?: string, due_date?: date, status?: string, priority?: string }
Response: { task: Task }
```

### DELETE /api/v1/tasks/:id
**Purpose:** Delete a task
**Status:** Implemented
```typescript
Response: { success: boolean }
```

---

## Meetings

### GET /api/v1/meetings
**Purpose:** List meetings/events
**Status:** Implemented
```typescript
Query:    { start_date: date, end_date: date }
Response: { items: Meeting[] }
```

### POST /api/v1/meetings
**Purpose:** Create a meeting
**Status:** Implemented
```typescript
Request:  { title: string, datetime_start: datetime, datetime_end: datetime, description?: string, location?: string }
Response: { meeting: Meeting }
```

### POST /api/v1/meetings/sync
**Purpose:** Sync with Google Calendar
**Status:** Implemented
```typescript
Response: { synced: number, created: number, updated: number }
```

---

## Journals

### GET /api/v1/journals
**Purpose:** List journal entries
**Status:** Implemented
```typescript
Query:    { page?: number, limit?: number }
Response: { items: Journal[], total: number }
```

### POST /api/v1/journals
**Purpose:** Create journal entry
**Status:** Implemented
```typescript
Request:  { content: string, mood?: string }
Response: { journal: Journal, summary?: string }
```

---

## AI Features (v0.2.0)

### GET /api/v1/ai/status
**Purpose:** Get AI provider status and configuration
**Status:** Implemented (v0.2.0)
```typescript
Response: {
  providers: ProviderStatus[],
  default_provider: string | null
}
```

### POST /api/v1/ai/parse-task
**Purpose:** Parse natural language into structured task
**Status:** Implemented (v0.2.0)
```typescript
Request:  { text: string, provider?: string }
Response: {
  title: string,
  description?: string,
  priority: 'LOW'|'MEDIUM'|'HIGH'|'URGENT',
  due_date?: string,
  estimated_minutes?: number,
  tags: string[],
  confidence: number
}
```

### POST /api/v1/ai/create-task-from-text
**Purpose:** Parse and create task in one operation
**Status:** Implemented (v0.2.0)
```typescript
Request:  { text: string, provider?: string }
Response: { task: Task, parsed: ParsedTask }
```

### POST /api/v1/ai/bulk-parse-task
**Purpose:** Parse multiple tasks from text
**Status:** Implemented (v0.2.0)
```typescript
Request:  { text: string, provider?: string }
Response: { tasks: ParsedTask[] }
```

### GET /api/v1/ai/journal-insights/:journalId
**Purpose:** Get AI-powered insights for a journal entry
**Status:** Implemented (v0.2.0)
```typescript
Response: {
  themes: string[],
  mood_score: number,
  energy_indicators: string[],
  action_suggestions: string[],
  patterns: string[]
}
```

### POST /api/v1/ai/analyze-journal/:journalId
**Purpose:** Generate new AI analysis for journal
**Status:** Implemented (v0.2.0)
```typescript
Request:  { provider?: string }
Response: JournalInsights
```

### GET /api/v1/ai/daily-plan
**Purpose:** Get cached daily plan
**Status:** Implemented (v0.2.0)
```typescript
Query:    { date: string }
Response: DailyPlan | null
```

### POST /api/v1/ai/daily-plan
**Purpose:** Generate AI-powered daily plan
**Status:** Implemented (v0.2.0)
```typescript
Request:  {
  date: string,
  preferences?: {
    work_hours_start?: number,
    work_hours_end?: number,
    peak_energy_time?: 'morning'|'afternoon'|'evening',
    break_duration?: number
  },
  provider?: string
}
Response: {
  date: string,
  summary: string,
  time_blocks: TimeBlock[],
  task_priorities: TaskPriority[],
  suggestions: string[]
}
```

### GET /api/v1/ai/weekly-summary
**Purpose:** Get weekly productivity summary
**Status:** Implemented (v0.2.0)
```typescript
Query:    { week_start: date }
Response: WeeklySummary
```

### POST /api/v1/ai/weekly-summary
**Purpose:** Generate new weekly summary
**Status:** Implemented (v0.2.0)
```typescript
Request:  { week_start: date, provider?: string }
Response: WeeklySummary
```

### GET /api/v1/ai/mood-trends
**Purpose:** Get mood trend data
**Status:** Implemented (v0.2.0)
```typescript
Query:    { days?: number }  // Default 30, supports 7/14/30/60/90
Response: {
  data_points: MoodDataPoint[],
  trend: 'improving'|'declining'|'stable'|'fluctuating',
  average_score: number
}
```

---

## Custom Plan Builder (v0.6.0) - NEW

### POST /api/v1/ai/custom-plan/initialize
**Purpose:** Initialize custom plan wizard, gather context
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  plan_date: string,           // YYYY-MM-DD
  consider_energy: boolean     // Use journal energy data
}
Response: {
  session_id: string,
  context: {
    available_tasks: TaskWithSuggestion[],
    meetings: MeetingWithSuggestion[],
    journal_context: JournalContextSummary,
    patterns: PatternSummary,
    recommendations: ContextRecommendations
  }
}
```

### POST /api/v1/ai/custom-plan/suggest-tasks
**Purpose:** Get AI task suggestions based on context
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  session_id: string,
  criteria?: {
    max_tasks?: number,
    priority_filter?: string[],
    include_overdue?: boolean
  }
}
Response: {
  suggested_tasks: TaskWithSuggestion[],
  other_tasks: TaskWithSuggestion[],
  reasoning: string
}
```

### POST /api/v1/ai/custom-plan/optimize
**Purpose:** Generate optimized daily plan from selections
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  session_id: string,
  selected_task_ids: string[],
  meeting_selections: MeetingSelection[],
  time_preferences: {
    work_start: string,        // "09:00"
    work_end: string,          // "17:00"
    break_duration: number,    // minutes
    focus_block_duration: number
  }
}
Response: {
  task_priorities: TaskPriorityWithReasoning[],
  time_blocks: TimeBlock[],
  breaks: BreakBlock[],
  energy_recommendations: string[],
  optimization_notes: string
}
```

### POST /api/v1/ai/custom-plan/finalize
**Purpose:** Save plan and optionally create template
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  session_id: string,
  save_as_template?: boolean,
  template_name?: string,
  template_day_type?: 'FOCUS_DAY'|'HEAVY_MEETING_DAY'|'LIGHT_DAY'|'DEADLINE_DAY'|'CUSTOM'
}
Response: {
  daily_plan: DailyPlan,
  template?: PlanTemplate
}
```

### GET /api/v1/ai/custom-plan/templates
**Purpose:** List user's plan templates
**Status:** Implemented (v0.6.0)
```typescript
Response: {
  templates: PlanTemplate[]
}
```

### GET /api/v1/ai/custom-plan/templates/:id
**Purpose:** Get single template
**Status:** Implemented (v0.6.0)
```typescript
Response: { template: PlanTemplate }
```

### DELETE /api/v1/ai/custom-plan/templates/:id
**Purpose:** Delete a template
**Status:** Implemented (v0.6.0)
```typescript
Response: { success: boolean }
```

### GET /api/v1/ai/custom-plan/session/:id
**Purpose:** Get session status
**Status:** Implemented (v0.6.0)
```typescript
Response: {
  session_id: string,
  current_step: number,
  expires_at: datetime,
  context_data: object,
  selected_tasks: string[],
  generated_plan: object | null
}
```

### DELETE /api/v1/ai/custom-plan/session/:id
**Purpose:** Cancel session
**Status:** Implemented (v0.6.0)
```typescript
Response: { success: boolean }
```

---

## Projects (v0.6.0)

### GET /api/v1/projects
**Purpose:** List all projects for authenticated user
**Status:** Implemented (v0.6.0)
```typescript
Query:    { status?: ProjectStatus, include_archived?: boolean, page?: number, limit?: number }
Response: { items: ProjectListItem[], total: number, page: number, pages: number }
```

### POST /api/v1/projects
**Purpose:** Create a new project
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  name: string,
  description?: string,
  goals?: string[],
  status?: ProjectStatus,
  color?: string,
  icon?: string
}
Response: { project: Project }
```

### GET /api/v1/projects/:id
**Purpose:** Get project details by ID
**Status:** Implemented (v0.6.0)
```typescript
Response: { project: Project }
```

### PUT /api/v1/projects/:id
**Purpose:** Update project details
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  name?: string,
  description?: string,
  goals?: string[],
  status?: ProjectStatus,
  color?: string,
  icon?: string
}
Response: { project: Project }
```

### DELETE /api/v1/projects/:id
**Purpose:** Delete a project (soft delete by default)
**Status:** Implemented (v0.6.0)
```typescript
Query:    { hard_delete?: boolean }
Response: { success: boolean }
```

### GET /api/v1/projects/:id/chat
**Purpose:** Get chat history for a project
**Status:** Implemented (v0.6.0)
```typescript
Query:    { limit?: number, offset?: number, include_condensed?: boolean }
Response: { messages: ChatMessage[], total: number }
```

### POST /api/v1/projects/:id/chat
**Purpose:** Send message to AI for project understanding
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  message: string,
  provider?: string
}
Response: {
  user_message: ChatMessage,
  assistant_message: ChatMessage,
  context_updated: boolean
}
```

### POST /api/v1/projects/:id/chat/condense
**Purpose:** Summarize old chat messages to manage context
**Status:** Implemented (v0.6.0)
```typescript
Request:  { message_ids?: string[] }  // If empty, auto-selects old messages
Response: { condensed_count: number, summary: string }
```

### DELETE /api/v1/projects/:id/chat
**Purpose:** Clear chat history
**Status:** Implemented (v0.6.0)
```typescript
Response: { deleted_count: number }
```

### GET /api/v1/projects/:id/research/artifacts
**Purpose:** List research artifacts for project
**Status:** Implemented (v0.6.0)
```typescript
Query:    { type?: ResearchType, status?: ResearchStatus }
Response: { artifacts: ResearchArtifact[] }
```

### GET /api/v1/projects/:id/research/artifacts/:artifactId
**Purpose:** Get single research artifact
**Status:** Implemented (v0.6.0)
```typescript
Response: { artifact: ResearchArtifact }
```

### POST /api/v1/projects/:id/research/artifacts
**Purpose:** Generate new research artifact
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  research_type: 'GENERAL'|'COMPETITOR'|'MARKET'|'TECHNICAL',
  focus_areas?: string[],
  depth?: 'quick'|'standard'|'comprehensive',
  provider?: string
}
Response: { artifact: ResearchArtifact }
```

### PUT /api/v1/projects/:id/research/artifacts/:artifactId
**Purpose:** Update research artifact
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  status?: ResearchStatus,
  content?: ResearchArtifactContent
}
Response: { artifact: ResearchArtifact }
```

### DELETE /api/v1/projects/:id/research/artifacts/:artifactId
**Purpose:** Delete research artifact
**Status:** Implemented (v0.6.0)
```typescript
Response: { success: boolean }
```

### POST /api/v1/projects/:id/research/artifacts/:artifactId/link-to-roadmap
**Purpose:** Link research artifact to roadmap element
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  phase_number?: number,
  milestone_name?: string
}
Response: { reference: RoadmapReference }
```

### POST /api/v1/projects/:id/roadmap
**Purpose:** Generate AI-powered execution roadmap
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  timeframe_weeks?: number,
  focus?: 'speed'|'quality'|'balanced',
  constraints?: string[],
  provider?: string
}
Response: { roadmap: Roadmap }
```

### GET /api/v1/projects/:id/roadmap
**Purpose:** Get current roadmap for project
**Status:** Implemented (v0.6.0)
```typescript
Response: { roadmap: Roadmap | null }
```

### PUT /api/v1/projects/:id/roadmap
**Purpose:** Update roadmap (manual edits)
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  phases?: Phase[],
  risks?: Risk[],
  dependencies?: Dependency[],
  recommendations?: string
}
Response: { roadmap: Roadmap }
```

### POST /api/v1/projects/:id/suggest-tasks
**Purpose:** Generate task suggestions from roadmap
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  phase_number?: number,
  milestone_name?: string,
  provider?: string
}
Response: { suggestions: TaskSuggestion[] }
```

### POST /api/v1/projects/:id/create-tasks
**Purpose:** Create tasks from approved suggestions
**Status:** Implemented (v0.6.0)
```typescript
Request:  {
  task_suggestions: TaskSuggestion[]
}
Response: { tasks: Task[], created_count: number }
```

### GET /api/v1/projects/:id/tasks
**Purpose:** Get all tasks linked to project
**Status:** Implemented (v0.6.0)
```typescript
Query:    { status?: TaskStatus }
Response: { tasks: Task[] }
```

### GET /api/v1/projects/:id/tasks/grouped
**Purpose:** Get tasks grouped by roadmap phase
**Status:** Implemented (v0.6.0)
```typescript
Response: {
  phases: {
    phase_number: number,
    phase_name: string,
    tasks: Task[]
  }[]
}
```

### GET /api/v1/projects/:id/progress
**Purpose:** Get project progress metrics
**Status:** Implemented (v0.6.0)
```typescript
Response: {
  overall_progress: number,
  phases: {
    phase_number: number,
    phase_name: string,
    total_tasks: number,
    completed_tasks: number,
    progress: number
  }[]
}
```

---

## Type Definitions

```typescript
// Enums
type ProjectStatus = 'IDEATION' | 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED';
type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'PAUSED';
type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
type ResearchType = 'GENERAL' | 'COMPETITOR' | 'MARKET' | 'TECHNICAL';
type ResearchStatus = 'DRAFT' | 'GENERATING' | 'COMPLETED' | 'ARCHIVED';
type DayType = 'FOCUS_DAY' | 'HEAVY_MEETING_DAY' | 'LIGHT_DAY' | 'DEADLINE_DAY' | 'CUSTOM';

// Core Types
interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: datetime;
  updated_at: datetime;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: date;
  project_id?: string;
  google_task_id?: string;
  created_at: datetime;
  updated_at: datetime;
}

interface Meeting {
  id: string;
  title: string;
  description?: string;
  datetime_start: datetime;
  datetime_end: datetime;
  location?: string;
  google_event_id?: string;
  created_at: datetime;
}

interface Journal {
  id: string;
  content: string;
  mood?: string;
  mood_score?: number;
  sentiment?: string;
  created_at: datetime;
}

// Project Types
interface Project {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  goals?: string[];
  status: ProjectStatus;
  ai_context_summary?: string;
  color?: string;
  icon?: string;
  created_at: datetime;
  updated_at: datetime;
}

interface ProjectListItem {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  color?: string;
  icon?: string;
  task_count: number;
  created_at: datetime;
}

interface ChatMessage {
  id: string;
  project_id: string;
  role: 'USER' | 'ASSISTANT' | 'SYSTEM';
  content: string;
  is_condensed: boolean;
  created_at: datetime;
}

interface ResearchArtifact {
  id: string;
  project_id: string;
  research_type: ResearchType;
  status: ResearchStatus;
  title: string;
  content: ResearchArtifactContent;
  roadmap_references: RoadmapReference[];
  created_at: datetime;
  updated_at: datetime;
}

interface ResearchArtifactContent {
  summary: string;
  key_findings: string[];
  opportunities?: string[];
  challenges?: string[];
  recommendations: string[];
  resources?: string[];
  competitors?: CompetitorInfo[];  // For COMPETITOR type
  market_data?: MarketData[];      // For MARKET type
  technical_specs?: TechnicalSpec[]; // For TECHNICAL type
}

interface RoadmapReference {
  phase_number?: number;
  milestone_name?: string;
  linked_at: datetime;
}

// Roadmap Types
interface Roadmap {
  id: string;
  project_id: string;
  phases: Phase[];
  risks: Risk[];
  dependencies: Dependency[];
  recommendations?: string;
  version: number;
  created_at: datetime;
  updated_at: datetime;
}

interface Phase {
  number: number;
  name: string;
  description: string;
  milestones: Milestone[];
  order: number;
}

interface Milestone {
  name: string;
  description: string;
  suggested_tasks: SuggestedTask[];
  estimated_effort?: string;
}

interface SuggestedTask {
  title: string;
  description: string;
  effort: 'small' | 'medium' | 'large';
  priority: TaskPriority;
}

interface Risk {
  description: string;
  impact: 'LOW' | 'MEDIUM' | 'HIGH';
  mitigation: string;
}

interface Dependency {
  from_phase: number;
  to_phase: number;
  description?: string;
}

interface TaskSuggestion {
  title: string;
  description: string;
  priority: TaskPriority;
  estimated_hours?: number;
  phase_number?: number;
  milestone_name?: string;
  tags?: string[];
}

// Custom Plan Builder Types
interface TaskWithSuggestion {
  task: Task;
  suggestion: TaskSuggestion;
}

interface TaskSuggestion {
  reasoning: string;
  time_slot: string;
  energy_match: 'high' | 'medium' | 'low';
  priority_score: number;
}

interface MeetingWithSuggestion {
  meeting: Meeting;
  prep_suggestion: MeetingPrepSuggestion;
}

interface MeetingPrepSuggestion {
  prep_time_minutes: number;
  reasoning: string;
}

interface MeetingSelection {
  meeting_id: string;
  include_prep: boolean;
  custom_prep_minutes?: number;
}

interface JournalContextSummary {
  recent_mood: string;
  energy_trend: 'high' | 'medium' | 'low' | 'unknown';
  themes: string[];
  workload_recommendation: 'light' | 'standard' | 'full';
}

interface PatternSummary {
  productive_hours: string[];
  avg_tasks_per_day: number;
  completion_rate: number;
  success_patterns: string[];
}

interface ContextRecommendations {
  recommended_task_count: number;
  energy_level: string;
  focus_areas: string[];
  warnings: string[];
}

interface TaskPriorityWithReasoning {
  task_id: string;
  priority_order: number;
  reasoning: string;
  suggested_time: string;
}

interface TimeBlock {
  start_time: string;
  end_time: string;
  title: string;
  type: 'task' | 'meeting' | 'break' | 'focus';
  task_id?: string;
  meeting_id?: string;
  energy_level?: 'high' | 'medium' | 'low';
}

interface BreakBlock {
  start_time: string;
  duration_minutes: number;
  type: 'short' | 'lunch' | 'refresh';
}

interface PlanTemplate {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  day_type: DayType;
  template_data: object;
  preferences: object;
  times_used: number;
  last_used_at?: datetime;
  created_at: datetime;
}

// AI Types
interface ProviderStatus {
  name: string;
  configured: boolean;
  is_default: boolean;
}

interface ParsedTask {
  title: string;
  description?: string;
  priority: TaskPriority;
  due_date?: string;
  estimated_minutes?: number;
  tags: string[];
  confidence: number;
}

interface JournalInsights {
  themes: string[];
  mood_score: number;
  energy_indicators: string[];
  action_suggestions: string[];
  patterns: string[];
}

interface DailyPlan {
  id: string;
  user_id: string;
  plan_date: date;
  plan_content: object;
  task_priorities: TaskPriorityWithReasoning[];
  time_blocks: TimeBlock[];
  created_at: datetime;
  updated_at: datetime;
}

interface WeeklySummary {
  week_start: string;
  week_end: string;
  tasks_completed: number;
  tasks_created: number;
  completion_rate: number;
  most_productive_day: string;
  mood_summary: string;
  highlights: string[];
  areas_for_improvement: string[];
  suggestions_for_next_week: string[];
}

interface MoodDataPoint {
  date: string;
  mood: string;
  score: number;
}
```

---

## Last Updated
**Date:** 2025-12-03
**By:** docs-agent
**Changes:** Added Custom Plan Builder API contracts, updated Project API with research artifacts and advanced features, updated type definitions
