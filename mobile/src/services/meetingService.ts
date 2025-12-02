import { api } from './api';

export interface Meeting {
  id: string;
  title: string;
  description?: string;
  datetime_start: string;
  datetime_end: string;
  location?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateMeetingInput {
  title: string;
  description?: string;
  datetime_start: string;
  datetime_end: string;
  location?: string;
  notes?: string;
}

export interface UpdateMeetingInput extends Partial<CreateMeetingInput> {}

export const meetingService = {
  // Get all meetings
  async getMeetings(): Promise<Meeting[]> {
    const response = await api.get('/meetings/');
    return response.data;
  },

  // Get meetings for a specific date
  async getMeetingsForDate(date: string): Promise<Meeting[]> {
    const response = await api.get('/meetings/', {
      params: { date },
    });
    return response.data;
  },

  // Get single meeting
  async getMeeting(id: string): Promise<Meeting> {
    const response = await api.get(`/meetings/${id}`);
    return response.data;
  },

  // Create meeting
  async createMeeting(data: CreateMeetingInput): Promise<Meeting> {
    const response = await api.post('/meetings/', data);
    return response.data;
  },

  // Update meeting
  async updateMeeting(id: string, data: UpdateMeetingInput): Promise<Meeting> {
    const response = await api.put(`/meetings/${id}`, data);
    return response.data;
  },

  // Delete meeting
  async deleteMeeting(id: string): Promise<void> {
    await api.delete(`/meetings/${id}`);
  },
};
