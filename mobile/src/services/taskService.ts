import { api } from './api';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: Task['status'];
  priority?: Task['priority'];
  due_date?: string;
}

export interface UpdateTaskInput extends Partial<CreateTaskInput> {}

export const taskService = {
  // Get all tasks
  async getTasks(): Promise<Task[]> {
    const response = await api.get('/tasks/');
    return response.data;
  },

  // Get single task
  async getTask(id: string): Promise<Task> {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  // Create task
  async createTask(data: CreateTaskInput): Promise<Task> {
    const response = await api.post('/tasks/', data);
    return response.data;
  },

  // Update task
  async updateTask(id: string, data: UpdateTaskInput): Promise<Task> {
    const response = await api.put(`/tasks/${id}`, data);
    return response.data;
  },

  // Delete task
  async deleteTask(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },

  // Complete task
  async completeTask(id: string): Promise<Task> {
    return taskService.updateTask(id, { status: 'completed' });
  },
};
