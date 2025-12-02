import { api } from './api';

export interface DashboardStats {
  pending_tasks: number;
  due_today: number;
  meetings_today: number;
  weekly_completion: number;
}

export interface AIBriefing {
  summary: string;
  focus_time_start?: string;
  focus_time_end?: string;
  top_priorities: string[];
}

export interface DashboardData {
  stats: DashboardStats;
  ai_briefing: AIBriefing;
  upcoming_tasks: Array<{
    id: string;
    title: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    due_date: string | null;
  }>;
  todays_meetings: Array<{
    id: string;
    title: string;
    datetime_start: string;
    datetime_end: string;
  }>;
}

export const dashboardService = {
  // Get dashboard data
  async getDashboardData(): Promise<DashboardData> {
    const response = await api.get('/dashboard/');
    return response.data;
  },

  // Get AI briefing
  async getAIBriefing(): Promise<AIBriefing> {
    const response = await api.get('/ai/daily-briefing');
    return response.data;
  },

  // Get stats only
  async getStats(): Promise<DashboardStats> {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },
};
