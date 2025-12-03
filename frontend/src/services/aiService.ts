import api from "./api";
import type { Task, TaskPriority } from "./taskService";
import type { Journal } from "./journalService";

// =============================================================================
// AI Provider Types
// =============================================================================

export type AIProviderName = "openai" | "gemini" | "claude";

export interface AIProviderStatus {
  name: AIProviderName;
  configured: boolean;
  model: string | null;
  error: string | null;
}

export interface AIUsageStats {
  total_requests: number;
  total_tokens: number;
  requests_by_feature: Record<string, number>;
  tokens_by_feature: Record<string, number>;
}

export interface AIStatusResponse {
  default_provider: string;
  providers: AIProviderStatus[];
  usage_stats: AIUsageStats | null;
}

// =============================================================================
// Task Parsing Types
// =============================================================================

export interface ParseTaskRequest {
  text: string;
}

export interface ParsedTask {
  title: string;
  description: string | null;
  due_date: string | null;
  priority: "low" | "medium" | "high" | "urgent";
  confidence: number;
}

export interface BulkParseTaskRequest {
  text: string;
}

export interface BulkParsedTasks {
  tasks: ParsedTask[];
  total_found: number;
}

// =============================================================================
// Daily Plan Types
// =============================================================================

export interface TimeBlock {
  start_time: string;
  end_time: string;
  activity: string;
  task_id: number | null;
  energy_level: "high" | "medium" | "low";
}

export interface TaskPriorityItem {
  task_id: number;
  priority_order: number;
  reasoning: string;
}

export interface BreakSuggestion {
  time: string;
  duration_minutes: number;
  activity: string;
}

export interface DailyPlanPreferences {
  work_start_time?: string;
  work_end_time?: string;
  peak_energy_time?: string;
  preferred_break_duration?: number;
}

export interface DailyPlanRequest {
  plan_date: string;
  preferences?: DailyPlanPreferences | null;
}

export interface DailyPlan {
  id: number;
  plan_date: string;
  plan_content: Record<string, unknown>;
  task_priorities: TaskPriorityItem[];
  time_blocks: TimeBlock[];
  energy_recommendations: string;
  focus_areas: string;
  breaks: BreakSuggestion[];
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Weekly Summary Types
// =============================================================================

export interface WeeklySummaryRequest {
  week_start: string;
}

export interface TasksAnalysis {
  completed: number;
  created: number;
  completion_rate: number;
  summary: string;
}

export interface TimeAnalysis {
  deep_work_hours: number;
  meetings_hours: number;
  summary: string;
}

export interface MoodAnalysis {
  average_score: number | null;
  trend: string;
  summary: string;
}

export interface WeeklySummary {
  id: number;
  week_start: string;
  week_end: string;
  tasks_completed: number;
  tasks_created: number;
  meetings_count: number;
  productivity_score: number | null;
  tasks_analysis: TasksAnalysis | string | null;
  time_analysis: TimeAnalysis | string | null;
  mood_analysis: MoodAnalysis | string | null;
  achievements: string[];
  improvements: string[];
  recommendations: string[];
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Journal Insight Types
// =============================================================================

export interface JournalAnalyzeRequest {
  include_context?: boolean;
  context_days?: number;
}

export interface JournalInsight {
  id: number;
  journal_id: number;
  themes: string[];
  mood_score: number | null;
  energy_indicators: string[];
  action_suggestions: string[];
  patterns_detected: string[];
  raw_analysis: Record<string, unknown>;
  created_at: string;
}

export interface MoodDataPoint {
  date: string;
  mood_score: number;
  journal_id: number;
}

export interface MoodTrendResponse {
  overall_trend: "improving" | "declining" | "stable" | "fluctuating";
  average_mood: number;
  highest_day: string | null;
  lowest_day: string | null;
  common_positive_themes: string[];
  common_negative_themes: string[];
  suggestions: string[];
  data_points: MoodDataPoint[];
}

// =============================================================================
// Custom Plan Builder Types
// =============================================================================

export interface CustomPlanTaskSuggestion {
  task_id: number;
  suggested: boolean;
  reasoning: string;
  suggested_time_slot: string;
  energy_match: string;
  priority_score: number;
}

export interface CustomPlanTaskWithSuggestion {
  task: Task;
  suggestion: CustomPlanTaskSuggestion;
}

export interface CustomPlanMeetingPrepSuggestion {
  suggested_prep_time: number;
  prep_reason: string | null;
}

export interface CustomPlanMeetingWithSuggestion {
  id: number;
  title: string;
  datetime_start: string;
  datetime_end: string | null;
  location: string | null;
  suggestion: CustomPlanMeetingPrepSuggestion;
}

export interface JournalContextSummary {
  recent_mood_average: number | null;
  energy_trend: string;
  detected_themes: string[];
  workload_recommendation: string;
}

export interface PatternSummary {
  typical_productive_hours: string[];
  average_tasks_per_day: number;
  completion_rate: number;
  success_patterns: string[];
}

export interface ContextRecommendations {
  recommended_task_count: number;
  energy_level_today: string;
  focus_areas: string[];
  warnings: string[];
}

export interface CustomPlanContext {
  session_id: string;
  plan_date: string;
  available_tasks: CustomPlanTaskWithSuggestion[];
  meetings: CustomPlanMeetingWithSuggestion[];
  journal_context: JournalContextSummary | null;
  patterns: PatternSummary | null;
  recommendations: ContextRecommendations;
}

export interface CustomPlanInitRequest {
  plan_date: string;
  consider_energy: boolean;
}

export interface TaskSuggestionRequest {
  session_id: string;
  plan_date: string;
  consider_energy: boolean;
}

export interface TaskSuggestionsResponse {
  session_id: string;
  suggested_tasks: CustomPlanTaskWithSuggestion[];
  other_tasks: CustomPlanTaskWithSuggestion[];
  workload_assessment: string;
  energy_recommendation: string | null;
}

export interface MeetingSelection {
  meeting_id: number;
  include_prep: boolean;
  prep_minutes: number;
}

export interface PlanOptimizeRequest {
  session_id: string;
  plan_date: string;
  selected_task_ids: number[];
  selected_meetings: MeetingSelection[];
  time_blocks?: TimeBlockPreference[];
  preferences?: DailyPlanPreferences;
}

export interface TimeBlockPreference {
  start: string;
  end: string;
  activity: string;
  task_ids: number[];
  energy_level: string;
}

export interface OptimizedTaskPriority {
  task_id: number;
  priority_order: number;
  reasoning: string;
}

export interface OptimizedTimeBlock {
  start: string;
  end: string;
  activity: string;
  task_ids: number[];
  energy_level: string;
  is_break: boolean;
  is_meeting: boolean;
}

export interface OptimizedBreak {
  time: string;
  duration_minutes: number;
  activity: string;
}

export interface OptimizedPlanResponse {
  session_id: string;
  plan_date: string;
  task_priorities: OptimizedTaskPriority[];
  time_blocks: OptimizedTimeBlock[];
  energy_recommendations: string;
  focus_areas: string[];
  breaks: OptimizedBreak[];
  optimization_notes: string[];
}

export type DayType =
  | "focus_day"
  | "heavy_meeting_day"
  | "light_day"
  | "deadline_day"
  | "custom";

export interface FinalizePlanRequest {
  session_id: string;
  plan_date: string;
  final_plan: Record<string, unknown>;
  save_as_template: boolean;
  template_name?: string;
  template_day_type?: DayType;
}

export interface FinalizePlanResponse {
  plan_id: number;
  plan_date: string;
  template_id: number | null;
  template_name: string | null;
  success: boolean;
}

export interface PlanTemplate {
  id: number;
  name: string;
  description: string | null;
  day_type: DayType;
  template_data: Record<string, unknown>;
  preferences: Record<string, unknown> | null;
  times_used: number;
  last_used_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TemplateListResponse {
  templates: PlanTemplate[];
  total: number;
}

// =============================================================================
// AI Service
// =============================================================================

export const aiService = {
  // ---------------------------------------------------------------------------
  // Status & Providers
  // ---------------------------------------------------------------------------

  async getStatus(): Promise<AIStatusResponse> {
    const response = await api.get<AIStatusResponse>("/ai/status");
    return response.data;
  },

  async listProviders(): Promise<AIProviderStatus[]> {
    const response = await api.get<AIProviderStatus[]>("/ai/providers");
    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Task Parsing
  // ---------------------------------------------------------------------------

  async parseTask(text: string): Promise<ParsedTask> {
    const response = await api.post<ParsedTask>("/ai/parse-task", { text });
    return response.data;
  },

  async parseTasksBulk(text: string): Promise<BulkParsedTasks> {
    const response = await api.post<BulkParsedTasks>("/ai/parse-tasks-bulk", {
      text,
    });
    return response.data;
  },

  async createTaskFromText(text: string): Promise<Task> {
    const response = await api.post<Task>("/tasks/from-text", { text });
    return response.data;
  },

  async createTasksFromTextBulk(text: string): Promise<Task[]> {
    const response = await api.post<Task[]>("/tasks/from-text/bulk", { text });
    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Daily Planning
  // ---------------------------------------------------------------------------

  async generateDailyPlan(
    planDate: string,
    preferences?: DailyPlanPreferences
  ): Promise<DailyPlan> {
    const request: DailyPlanRequest = {
      plan_date: planDate,
      preferences: preferences || null,
    };
    const response = await api.post<DailyPlan>("/ai/daily-plan", request);
    return response.data;
  },

  async getDailyPlan(planDate: string): Promise<DailyPlan> {
    const response = await api.get<DailyPlan>(`/ai/daily-plan/${planDate}`);
    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Weekly Summary
  // ---------------------------------------------------------------------------

  async generateWeeklySummary(weekStart: string): Promise<WeeklySummary> {
    const response = await api.post<WeeklySummary>("/ai/weekly-summary", {
      week_start: weekStart,
    });
    return response.data;
  },

  async getWeeklySummary(weekStart: string): Promise<WeeklySummary> {
    const response = await api.get<WeeklySummary>(
      `/ai/weekly-summary/${weekStart}`
    );
    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Journal Analysis
  // ---------------------------------------------------------------------------

  async analyzeJournal(
    journalId: number,
    options?: JournalAnalyzeRequest
  ): Promise<JournalInsight> {
    const response = await api.post<JournalInsight>(
      `/journals/${journalId}/analyze`,
      options || {}
    );
    return response.data;
  },

  async getJournalInsights(journalId: number): Promise<JournalInsight> {
    const response = await api.get<JournalInsight>(
      `/journals/${journalId}/insights`
    );
    return response.data;
  },

  async summarizeJournal(journalId: number): Promise<Journal> {
    const response = await api.post<Journal>(`/journals/${journalId}/summarize`);
    return response.data;
  },

  async getMoodTrends(days: number = 30): Promise<MoodTrendResponse> {
    const response = await api.get<MoodTrendResponse>("/journals/insights/trends", {
      params: { days },
    });
    return response.data;
  },

  // ---------------------------------------------------------------------------
  // Custom Plan Builder
  // ---------------------------------------------------------------------------

  async initializeCustomPlan(
    planDate: string,
    considerEnergy: boolean = false
  ): Promise<CustomPlanContext> {
    const request: CustomPlanInitRequest = {
      plan_date: planDate,
      consider_energy: considerEnergy,
    };
    const response = await api.post<CustomPlanContext>(
      "/ai/custom-plan/initialize",
      request
    );
    return response.data;
  },

  async getTaskSuggestions(
    request: TaskSuggestionRequest
  ): Promise<TaskSuggestionsResponse> {
    const response = await api.post<TaskSuggestionsResponse>(
      "/ai/custom-plan/suggest-tasks",
      request
    );
    return response.data;
  },

  async optimizePlan(
    request: PlanOptimizeRequest
  ): Promise<OptimizedPlanResponse> {
    const response = await api.post<OptimizedPlanResponse>(
      "/ai/custom-plan/optimize",
      request
    );
    return response.data;
  },

  async finalizePlan(
    request: FinalizePlanRequest
  ): Promise<FinalizePlanResponse> {
    const response = await api.post<FinalizePlanResponse>(
      "/ai/custom-plan/finalize",
      request
    );
    return response.data;
  },

  async getCustomPlanSession(sessionId: string): Promise<CustomPlanContext> {
    const response = await api.get<CustomPlanContext>(
      `/ai/custom-plan/session/${sessionId}`
    );
    return response.data;
  },

  async deleteCustomPlanSession(sessionId: string): Promise<void> {
    await api.delete(`/ai/custom-plan/session/${sessionId}`);
  },

  async getPlanTemplates(dayType?: DayType): Promise<TemplateListResponse> {
    const response = await api.get<TemplateListResponse>(
      "/ai/custom-plan/templates",
      {
        params: dayType ? { day_type: dayType } : undefined,
      }
    );
    return response.data;
  },

  async deletePlanTemplate(templateId: number): Promise<void> {
    await api.delete(`/ai/custom-plan/templates/${templateId}`);
  },
};

export default aiService;
