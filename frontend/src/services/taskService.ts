import api from "./api";

export type TaskStatus = "todo" | "in_progress" | "completed" | "cancelled";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  due_date: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  created_at: string;
  updated_at: string;
}

export interface TaskCreate {
  title: string;
  description?: string | null;
  due_date?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
}

export interface TaskUpdate {
  title?: string;
  description?: string | null;
  due_date?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
}

export const taskService = {
  async list(status?: TaskStatus): Promise<Task[]> {
    const params = status ? { status } : {};
    const response = await api.get<Task[]>("/tasks/", { params });
    return response.data;
  },

  async get(id: number): Promise<Task> {
    const response = await api.get<Task>(`/tasks/${id}`);
    return response.data;
  },

  async create(task: TaskCreate): Promise<Task> {
    const response = await api.post<Task>("/tasks/", task);
    return response.data;
  },

  async update(id: number, task: TaskUpdate): Promise<Task> {
    const response = await api.put<Task>(`/tasks/${id}`, task);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },
};
