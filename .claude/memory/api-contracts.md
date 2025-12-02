# API Contracts

Frontend and Backend must agree on these contracts before implementation.

---

## Authentication (v0.4.0)

### POST /api/v1/auth/register
**Purpose:** Register a new user account
**Status:** ✅ Implemented (v0.4.0)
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
**Status:** ✅ Implemented (v0.4.0)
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
**Status:** ✅ Implemented (v0.4.0)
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
**Status:** ✅ Implemented (v0.4.0)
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
**Status:** ✅ Implemented (v0.4.0)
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

### Legacy Google Auth (Deferred)

### POST /api/auth/google
**Purpose:** Exchange Google OAuth code for app tokens
**Status:** Deferred (v0.5.0)
```
Request:  { code: string, redirect_uri: string }
Response: { access_token: string, refresh_token: string, user: User }
```

---

## Tasks

### GET /api/tasks
**Purpose:** List user's tasks with filters
**Status:** Proposed
```
Query:    { status?: 'pending'|'completed', due_before?: date, page?: number, limit?: number }
Response: { items: Task[], total: number, page: number, pages: number }
```

### POST /api/tasks
**Purpose:** Create a new task
**Status:** Proposed
```
Request:  { title: string, description?: string, due_date?: date, priority?: 'low'|'medium'|'high' }
Response: { task: Task }
```

### PUT /api/tasks/:id
**Purpose:** Update a task
**Status:** Proposed
```
Request:  { title?: string, description?: string, due_date?: date, status?: string, priority?: string }
Response: { task: Task }
```

### DELETE /api/tasks/:id
**Purpose:** Delete a task
**Status:** Proposed
```
Response: { success: boolean }
```

### POST /api/tasks/extract
**Purpose:** Extract tasks from natural language text using AI
**Status:** Proposed
```
Request:  { text: string }
Response: { tasks: ExtractedTask[] }
```

---

## Calendar/Meetings

### GET /api/meetings
**Purpose:** List meetings/events
**Status:** Proposed
```
Query:    { start_date: date, end_date: date }
Response: { items: Meeting[] }
```

### POST /api/meetings
**Purpose:** Create a meeting
**Status:** Proposed
```
Request:  { title: string, start_time: datetime, end_time: datetime, description?: string }
Response: { meeting: Meeting }
```

### POST /api/meetings/sync
**Purpose:** Sync with Google Calendar
**Status:** Proposed
```
Response: { synced: number, created: number, updated: number }
```

---

## Journal

### GET /api/journals
**Purpose:** List journal entries
**Status:** Proposed
```
Query:    { page?: number, limit?: number }
Response: { items: Journal[], total: number }
```

### POST /api/journals
**Purpose:** Create journal entry
**Status:** Proposed
```
Request:  { content: string, mood?: string }
Response: { journal: Journal, summary?: string }
```

---

## AI Features

### GET /api/ai/status
**Purpose:** Get AI provider status and configuration
**Status:** ✅ Implemented (v0.2.0)
```
Response: {
  providers: ProviderStatus[],
  default_provider: string | null
}
```

### POST /api/ai/parse-task
**Purpose:** Parse natural language into structured task
**Status:** ✅ Implemented (v0.2.0)
```
Request:  { text: string, provider?: string }
Response: {
  title: string,
  description?: string,
  priority: 'low'|'medium'|'high'|'urgent',
  due_date?: string,
  estimated_minutes?: number,
  tags: string[],
  confidence: number
}
```

### GET /api/ai/journal-insights
**Purpose:** Get AI-powered insights for journal entries
**Status:** ✅ Implemented (v0.2.0)
```
Query:    { start_date: date, end_date: date, provider?: string }
Response: {
  mood_trend: 'improving'|'stable'|'declining',
  dominant_mood: string,
  recurring_themes: string[],
  positive_patterns: string[],
  areas_of_concern: string[],
  suggestions: string[],
  summary: string
}
```

### POST /api/ai/daily-plan
**Purpose:** Generate AI-powered daily plan
**Status:** ✅ Implemented (v0.2.0)
```
Request:  {
  date: string,
  energy_level?: 'low'|'medium'|'high',
  focus_hours_start?: number,
  focus_hours_end?: number,
  provider?: string
}
Response: {
  date: string,
  summary: string,
  time_blocks: TimeBlock[],
  priorities: string[],
  suggestions: string[]
}
```

### GET /api/ai/weekly-summary
**Purpose:** Generate weekly productivity summary
**Status:** ✅ Implemented (v0.2.0)
```
Query:    { week_start: date, provider?: string }
Response: {
  week_start: string,
  week_end: string,
  tasks_completed: number,
  tasks_created: number,
  completion_rate: number,
  most_productive_day: string,
  mood_summary: string,
  highlights: string[],
  areas_for_improvement: string[],
  suggestions_for_next_week: string[]
}
```

### Legacy Endpoints (Proposed - Not Implemented)

### POST /api/ai/summarize
**Purpose:** Summarize text content
**Status:** Proposed (deferred)
```
Request:  { text: string, type: 'meeting'|'journal'|'day' }
Response: { summary: string, key_points?: string[] }
```

### GET /api/ai/suggestions
**Purpose:** Get AI productivity suggestions
**Status:** Proposed (deferred)
```
Response: { suggestions: Suggestion[], focus_task?: Task }
```

### POST /api/ai/coach
**Purpose:** Get AI coaching advice
**Status:** Proposed (deferred)
```
Request:  { context: string }
Response: { advice: string, action_items?: string[] }
```

---

## Projects (v0.6.0)

### GET /api/v1/projects
**Purpose:** List all projects for authenticated user
**Status:** ✅ Implemented (v0.6.0)
```typescript
Query:    { status?: 'active'|'completed'|'on_hold', page?: number, limit?: number }
Response: { items: Project[], total: number, page: number, pages: number }
```

### POST /api/v1/projects
**Purpose:** Create a new project
**Status:** ✅ Implemented (v0.6.0)
```typescript
Request:  {
  name: string,
  description?: string,
  goals?: string[],
  status?: 'active'|'completed'|'on_hold',
  metadata?: object
}
Response: { project: Project }
```

### GET /api/v1/projects/{id}
**Purpose:** Get project details by ID
**Status:** ✅ Implemented (v0.6.0)
```typescript
Response: { project: Project }
```

### PUT /api/v1/projects/{id}
**Purpose:** Update project details
**Status:** ✅ Implemented (v0.6.0)
```typescript
Request:  {
  name?: string,
  description?: string,
  goals?: string[],
  status?: 'active'|'completed'|'on_hold',
  metadata?: object
}
Response: { project: Project }
```

### DELETE /api/v1/projects/{id}
**Purpose:** Delete a project and all related data
**Status:** ✅ Implemented (v0.6.0)
```typescript
Response: { success: boolean }
```

### POST /api/v1/projects/{id}/chat
**Purpose:** Send message to AI for project understanding and chat
**Status:** ✅ Implemented (v0.6.0)
```typescript
Request:  {
  message: string,
  provider?: string
}
Response: {
  message: string,
  role: 'user'|'assistant',
  ai_response: string,
  context_updated: boolean,
  suggestions?: string[]
}
```

### GET /api/v1/projects/{id}/chat
**Purpose:** Get chat history for a project
**Status:** ✅ Implemented (v0.6.0)
```typescript
Query:    { limit?: number, offset?: number }
Response: { messages: ProjectChatMessage[], total: number }
```

### POST /api/v1/projects/{id}/research
**Purpose:** Generate AI-powered research report for project
**Status:** ✅ Implemented (v0.6.0)
```typescript
Request:  {
  focus_areas?: string[],
  depth?: 'quick'|'standard'|'comprehensive',
  provider?: string
}
Response: {
  report: {
    title: string,
    summary: string,
    key_findings: string[],
    opportunities: string[],
    challenges: string[],
    recommendations: string[],
    resources: string[],
    generated_at: datetime
  }
}
```

### POST /api/v1/projects/{id}/roadmap
**Purpose:** Generate AI-powered execution roadmap with phases and milestones
**Status:** ✅ Implemented (v0.6.0)
```typescript
Request:  {
  timeframe_weeks?: number,
  focus?: 'speed'|'quality'|'balanced',
  constraints?: string[],
  provider?: string
}
Response: {
  roadmap: ProjectRoadmap
}
```

### GET /api/v1/projects/{id}/roadmap
**Purpose:** Get current roadmap for project
**Status:** ✅ Implemented (v0.6.0)
```typescript
Response: { roadmap: ProjectRoadmap | null }
```

### PUT /api/v1/projects/{id}/roadmap
**Purpose:** Update roadmap (user can edit AI-generated roadmap)
**Status:** ✅ Implemented (v0.6.0)
```typescript
Request:  {
  phases?: Phase[],
  milestones?: Milestone[],
  risks?: Risk[],
  success_metrics?: string[]
}
Response: { roadmap: ProjectRoadmap }
```

### POST /api/v1/projects/{id}/suggest-tasks
**Purpose:** Generate task suggestions from roadmap for scheduling
**Status:** ✅ Implemented (v0.6.0)
```typescript
Request:  {
  phase_number?: number,
  provider?: string
}
Response: {
  tasks: TaskSuggestion[]
}
```

---

## Type Definitions

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: datetime;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date?: date;
  google_task_id?: string;
  created_at: datetime;
  updated_at: datetime;
}

interface Meeting {
  id: string;
  title: string;
  description?: string;
  start_time: datetime;
  end_time: datetime;
  google_event_id?: string;
  summary?: string;
  created_at: datetime;
}

interface Journal {
  id: string;
  content: string;
  mood?: string;
  summary?: string;
  sentiment_score?: number;
  created_at: datetime;
}

interface Suggestion {
  type: 'focus' | 'schedule' | 'break' | 'coaching';
  message: string;
  priority: number;
  related_task_id?: string;
}

// v0.2.0 AI Types
interface ProviderStatus {
  name: string;
  configured: boolean;
  is_default: boolean;
}

interface ParsedTask {
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  estimated_minutes?: number;
  tags: string[];
  confidence: number;
}

interface JournalInsights {
  mood_trend: 'improving' | 'stable' | 'declining';
  dominant_mood: string;
  recurring_themes: string[];
  positive_patterns: string[];
  areas_of_concern: string[];
  suggestions: string[];
  summary: string;
}

interface TimeBlock {
  start_time: string;
  end_time: string;
  title: string;
  type: 'task' | 'meeting' | 'break' | 'focus';
  task_id?: string;
  meeting_id?: string;
}

interface DailyPlan {
  date: string;
  summary: string;
  time_blocks: TimeBlock[];
  priorities: string[];
  suggestions: string[];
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

// v0.6.0 Project Intelligence Types
interface Project {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  goals?: string[];
  status: 'active' | 'completed' | 'on_hold';
  ai_context?: object;
  metadata?: object;
  created_at: datetime;
  updated_at: datetime;
}

interface ProjectChatMessage {
  id: string;
  project_id: string;
  role: 'user' | 'assistant';
  message: string;
  ai_provider?: string;
  created_at: datetime;
}

interface Phase {
  number: number;
  name: string;
  description: string;
  duration_weeks: number;
  deliverables: string[];
  dependencies: number[];
}

interface Milestone {
  name: string;
  phase_number: number;
  description: string;
  target_date?: string;
  success_criteria: string[];
}

interface Risk {
  title: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  mitigation: string;
}

interface ProjectRoadmap {
  id: string;
  project_id: string;
  phases: Phase[];
  milestones: Milestone[];
  risks: Risk[];
  success_metrics: string[];
  estimated_duration_weeks: number;
  ai_provider?: string;
  created_at: datetime;
  updated_at: datetime;
}

interface ResearchReport {
  title: string;
  summary: string;
  key_findings: string[];
  opportunities: string[];
  challenges: string[];
  recommendations: string[];
  resources: string[];
  generated_at: datetime;
}

interface TaskSuggestion {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimated_hours: number;
  phase_number: number;
  dependencies?: string[];
  tags: string[];
}
```
