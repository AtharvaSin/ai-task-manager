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
};

export default aiService;
