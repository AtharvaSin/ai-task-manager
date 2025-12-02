import api from "./api";
import type { Task } from "./taskService";

// =============================================================================
// Types
// =============================================================================

export type ProjectStatus = "ideation" | "planning" | "in_progress" | "on_hold" | "completed" | "archived";
export type MessageRole = "user" | "assistant" | "system";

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
};
