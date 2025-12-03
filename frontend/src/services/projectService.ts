import api from "./api";
import type { Task } from "./taskService";

// =============================================================================
// Types
// =============================================================================

export type ProjectStatus = "ideation" | "planning" | "in_progress" | "on_hold" | "completed" | "archived";
export type MessageRole = "user" | "assistant" | "system";
export type ResearchType = "general" | "competitor" | "market" | "technical";
export type ResearchStatus = "draft" | "generating" | "completed" | "archived";

// Command types for chat commands
export type CommandType =
  | "add_task"
  | "add_meeting"
  | "add_journal"
  | "add_phase"
  | "update_phase"
  | "delete_phase"
  | "add_milestone"
  | "update_milestone"
  | "delete_milestone"
  | "reorder_phases"
  | "generate_research"
  | "query";

export type CommandStatus = "pending" | "confirmed" | "cancelled" | "executed" | "failed" | "expired";

export interface Project {
  id: number;
  user_id: string;
  name: string;
  description: string | null;
  goals: string | null;
  status: ProjectStatus;
  ai_context_summary: string | null;
  research_report: ResearchReport | null;
  color: string;
  icon: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectListItem {
  id: number;
  name: string;
  description: string | null;
  status: ProjectStatus;
  color: string;
  icon: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectCreate {
  name: string;
  description?: string | null;
  goals?: string | null;
  status?: ProjectStatus;
  color?: string;
  icon?: string;
}

export interface ProjectUpdate {
  name?: string;
  description?: string | null;
  goals?: string | null;
  status?: ProjectStatus;
  color?: string;
  icon?: string;
}

// Chat types
export interface ChatMessage {
  id: number;
  project_id: number;
  role: MessageRole;
  content: string;
  is_condensed: boolean;
  created_at: string;
}

export interface ChatResponse {
  user_message: ChatMessage;
  assistant_message: ChatMessage;
}

export interface ChatHistory {
  messages: ChatMessage[];
  condensed_count: number;
}

// Command Preview types
export interface TaskPreview {
  title: string;
  description?: string | null;
  due_date?: string | null;
  due_date_display?: string | null;
  priority: string;
  project_name: string;
}

export interface MeetingPreview {
  title: string;
  datetime_start: string;
  datetime_end?: string | null;
  datetime_display: string;
  location?: string | null;
  show_project_link_option: boolean;
}

export interface JournalPreview {
  content: string;
  detected_mood_score?: number | null;
  detected_mood_label?: string | null;
}

export interface PhasePreview {
  action: string;
  phase_name: string;
  description?: string | null;
  position_description?: string | null;
  current_phases: string[];
}

export interface MilestonePreview {
  action: string;
  phase_name: string;
  milestone_name: string;
  description?: string | null;
}

export interface ResearchPreview {
  research_type: string;
  research_type_display: string;
  focus_area?: string | null;
}

export type CommandPreviewData =
  | TaskPreview
  | MeetingPreview
  | JournalPreview
  | PhasePreview
  | MilestonePreview
  | ResearchPreview
  | Record<string, unknown>;

export interface ChatCommandResult {
  status: "pending" | "executed" | "no_command";
  command_id?: string | null;
  command_type?: CommandType | null;
  confidence?: number | null;
  preview_text?: string | null;
  preview_data?: CommandPreviewData | null;
}

export interface EnhancedChatResponse {
  user_message: ChatMessage;
  assistant_message: ChatMessage;
  command_result?: ChatCommandResult | null;
}

export interface CommandConfirmRequest {
  command_id: string;
  action: "confirm" | "edit" | "cancel";
  modifications?: Record<string, unknown> | null;
  link_to_project?: boolean | null;
}

export interface CommandConfirmResponse {
  success: boolean;
  command_type?: string | null;
  created_entity_id?: number | null;
  created_entity_type?: string | null;
  message: string;
  error?: string | null;
}

export interface PendingCommand {
  command_id: string;
  project_id: number;
  command_type: CommandType;
  status: CommandStatus;
  extracted_params: Record<string, unknown>;
  confidence: number;
  original_message: string;
  preview_text?: string | null;
  expires_at: string;
  created_at: string;
}

// Research types
export interface KeyConcept {
  term: string;
  explanation: string;
}

export interface Challenge {
  challenge: string;
  mitigation: string;
}

export interface Resource {
  type: string;
  description: string;
}

export interface ResearchReport {
  executive_summary: string;
  key_concepts: KeyConcept[];
  prerequisites: string[];
  related_topics: string[];
  challenges: Challenge[];
  resources: Resource[];
  success_metrics: string[];
}

export interface ResearchReportResponse {
  project_id: number;
  report: ResearchReport | null;
  generated_at: string | null;
}

// Research Artifact types (Multi-Report Support)
export interface RoadmapReference {
  phase_name: string;
  milestone_name: string | null;
  link_type: string;
  insights_used?: string[];
  created_at: string;
}

export interface ResearchArtifact {
  id: string;
  title: string;
  type: ResearchType;
  status: ResearchStatus;
  content: Record<string, unknown>;
  roadmap_references: RoadmapReference[];
  created_at: string;
  updated_at: string;
  version: number;
}

export interface ResearchArtifactCreate {
  title?: string | null;
  type?: ResearchType;
  focus_areas?: string[] | null;
}

export interface ResearchArtifactUpdate {
  title?: string | null;
  status?: ResearchStatus | null;
  content?: Record<string, unknown> | null;
}

export interface ResearchArtifactListResponse {
  artifacts: ResearchArtifact[];
  total: number;
}

export interface ResearchLinkRequest {
  phase_name: string;
  milestone_name?: string | null;
  link_type?: string;
  insights_used?: string[] | null;
}

// Phase Progress types
export interface PhaseProgress {
  total: number;
  completed: number;
  percentage: number;
}

export interface GroupedTasks {
  [phaseName: string]: {
    tasks: Task[];
    progress: PhaseProgress;
  };
}

// Roadmap types
export interface SuggestedTask {
  title: string;
  description: string | null;
  effort: "small" | "medium" | "large";
  priority: "low" | "medium" | "high" | "urgent";
}

export interface Milestone {
  name: string;
  description: string | null;
  suggested_tasks: SuggestedTask[];
  estimated_effort: "small" | "medium" | "large";
}

export interface Phase {
  name: string;
  description: string | null;
  order: number;
  milestones: Milestone[];
}

export interface Risk {
  risk: string;
  impact: "high" | "medium" | "low";
  mitigation: string;
}

export interface Dependency {
  from: string;
  to: string;
  reason: string;
}

export interface Roadmap {
  id: number;
  project_id: number;
  phases: Phase[];
  risks: Risk[];
  dependencies: Dependency[];
  recommendations: string | null;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface RoadmapUpdate {
  phases?: Phase[];
  risks?: Risk[];
  dependencies?: Dependency[];
  recommendations?: string | null;
}

// Task suggestion types
export interface TaskSuggestion {
  title: string;
  description: string | null;
  effort: string;
  priority: string;
  phase_name: string;
  milestone_name: string;
}

export interface TaskSuggestionResponse {
  suggestions: TaskSuggestion[];
  total_count: number;
}

export interface CreateTasksResponse {
  created_count: number;
  task_ids: number[];
}

// =============================================================================
// Service
// =============================================================================

export const projectService = {
  // Project CRUD
  async list(status?: ProjectStatus, includeArchived = false): Promise<ProjectListItem[]> {
    const params: Record<string, string | boolean> = {};
    if (status) params.status = status;
    if (includeArchived) params.include_archived = true;
    const response = await api.get<ProjectListItem[]>("/projects/", { params });
    return response.data;
  },

  async get(id: number): Promise<Project> {
    const response = await api.get<Project>(`/projects/${id}`);
    return response.data;
  },

  async create(project: ProjectCreate): Promise<Project> {
    const response = await api.post<Project>("/projects/", project);
    return response.data;
  },

  async update(id: number, project: ProjectUpdate): Promise<Project> {
    const response = await api.put<Project>(`/projects/${id}`, project);
    return response.data;
  },

  async delete(id: number, permanent = false): Promise<void> {
    await api.delete(`/projects/${id}`, { params: { permanent } });
  },

  // Chat
  async getChatHistory(projectId: number, includeCondensed = false): Promise<ChatHistory> {
    const params = includeCondensed ? { include_condensed: true } : {};
    const response = await api.get<ChatHistory>(`/projects/${projectId}/chat`, { params });
    return response.data;
  },

  async sendMessage(projectId: number, content: string): Promise<ChatResponse> {
    const response = await api.post<ChatResponse>(`/projects/${projectId}/chat`, { content });
    return response.data;
  },

  async condenseChatHistory(projectId: number): Promise<{ message: string; condensed_count: number }> {
    const response = await api.post<{ message: string; condensed_count: number }>(
      `/projects/${projectId}/chat/condense`
    );
    return response.data;
  },

  async clearChatHistory(projectId: number): Promise<void> {
    await api.delete(`/projects/${projectId}/chat`);
  },

  // Research
  async generateResearchReport(projectId: number): Promise<ResearchReportResponse> {
    const response = await api.post<ResearchReportResponse>(`/projects/${projectId}/research`);
    return response.data;
  },

  async getResearchReport(projectId: number): Promise<ResearchReportResponse> {
    const response = await api.get<ResearchReportResponse>(`/projects/${projectId}/research`);
    return response.data;
  },

  // Roadmap
  async generateRoadmap(projectId: number, regenerate = false): Promise<Roadmap> {
    const response = await api.post<Roadmap>(`/projects/${projectId}/roadmap`, { regenerate });
    return response.data;
  },

  async getRoadmap(projectId: number): Promise<Roadmap> {
    const response = await api.get<Roadmap>(`/projects/${projectId}/roadmap`);
    return response.data;
  },

  async updateRoadmap(projectId: number, update: RoadmapUpdate): Promise<Roadmap> {
    const response = await api.put<Roadmap>(`/projects/${projectId}/roadmap`, update);
    return response.data;
  },

  // Task suggestions
  async getTaskSuggestions(
    projectId: number,
    phaseName?: string,
    milestoneName?: string
  ): Promise<TaskSuggestionResponse> {
    const response = await api.post<TaskSuggestionResponse>(`/projects/${projectId}/suggest-tasks`, {
      phase_name: phaseName,
      milestone_name: milestoneName,
    });
    return response.data;
  },

  async createTasksFromSuggestions(
    projectId: number,
    tasks: TaskSuggestion[]
  ): Promise<CreateTasksResponse> {
    const response = await api.post<CreateTasksResponse>(`/projects/${projectId}/create-tasks`, {
      tasks,
    });
    return response.data;
  },

  async getProjectTasks(projectId: number, status?: string): Promise<Task[]> {
    const params = status ? { status } : {};
    const response = await api.get<Task[]>(`/projects/${projectId}/tasks`, { params });
    return response.data;
  },

  // Research Artifacts (Multi-Report Support)
  async listResearchArtifacts(
    projectId: number,
    typeFilter?: ResearchType,
    statusFilter?: ResearchStatus
  ): Promise<ResearchArtifactListResponse> {
    const params: Record<string, string> = {};
    if (typeFilter) params.type_filter = typeFilter;
    if (statusFilter) params.status_filter = statusFilter;
    const response = await api.get<ResearchArtifactListResponse>(
      `/projects/${projectId}/research/artifacts`,
      { params }
    );
    return response.data;
  },

  async getResearchArtifact(projectId: number, artifactId: string): Promise<ResearchArtifact> {
    const response = await api.get<ResearchArtifact>(
      `/projects/${projectId}/research/artifacts/${artifactId}`
    );
    return response.data;
  },

  async generateResearchArtifact(
    projectId: number,
    request: ResearchArtifactCreate = {}
  ): Promise<ResearchArtifact> {
    const response = await api.post<ResearchArtifact>(
      `/projects/${projectId}/research/artifacts`,
      request
    );
    return response.data;
  },

  async updateResearchArtifact(
    projectId: number,
    artifactId: string,
    update: ResearchArtifactUpdate
  ): Promise<ResearchArtifact> {
    const response = await api.put<ResearchArtifact>(
      `/projects/${projectId}/research/artifacts/${artifactId}`,
      update
    );
    return response.data;
  },

  async deleteResearchArtifact(projectId: number, artifactId: string): Promise<void> {
    await api.delete(`/projects/${projectId}/research/artifacts/${artifactId}`);
  },

  async linkResearchToRoadmap(
    projectId: number,
    artifactId: string,
    link: ResearchLinkRequest
  ): Promise<ResearchArtifact> {
    const response = await api.post<ResearchArtifact>(
      `/projects/${projectId}/research/artifacts/${artifactId}/link-to-roadmap`,
      link
    );
    return response.data;
  },

  // Grouped Tasks (by phase)
  async getProjectTasksGrouped(projectId: number): Promise<GroupedTasks> {
    const response = await api.get<GroupedTasks>(`/projects/${projectId}/tasks/grouped`);
    return response.data;
  },

  // Smart Chat (with command detection)
  async sendSmartMessage(projectId: number, content: string): Promise<EnhancedChatResponse> {
    const response = await api.post<EnhancedChatResponse>(`/projects/${projectId}/chat/smart`, {
      content,
    });
    return response.data;
  },

  // Command Confirmation
  async confirmCommand(
    projectId: number,
    request: CommandConfirmRequest
  ): Promise<CommandConfirmResponse> {
    const response = await api.post<CommandConfirmResponse>(
      `/projects/${projectId}/chat/confirm`,
      request
    );
    return response.data;
  },

  // Pending Commands
  async getPendingCommands(projectId: number): Promise<PendingCommand[]> {
    const response = await api.get<PendingCommand[]>(
      `/projects/${projectId}/chat/pending-commands`
    );
    return response.data;
  },
};
