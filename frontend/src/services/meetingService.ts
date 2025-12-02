import api from "./api";

export interface Meeting {
  id: number;
  title: string;
  datetime_start: string;
  datetime_end: string | null;
  location: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MeetingCreate {
  title: string;
  datetime_start: string;
  datetime_end?: string | null;
  location?: string | null;
  notes?: string | null;
}

export interface MeetingUpdate {
  title?: string;
  datetime_start?: string;
  datetime_end?: string | null;
  location?: string | null;
  notes?: string | null;
}

export const meetingService = {
  async list(fromDate?: string, toDate?: string): Promise<Meeting[]> {
    const params: Record<string, string> = {};
    if (fromDate) params.from_date = fromDate;
    if (toDate) params.to_date = toDate;
    const response = await api.get<Meeting[]>("/meetings/", { params });
    return response.data;
  },

  async get(id: number): Promise<Meeting> {
    const response = await api.get<Meeting>(`/meetings/${id}`);
    return response.data;
  },

  async create(meeting: MeetingCreate): Promise<Meeting> {
    const response = await api.post<Meeting>("/meetings/", meeting);
    return response.data;
  },

  async update(id: number, meeting: MeetingUpdate): Promise<Meeting> {
    const response = await api.put<Meeting>(`/meetings/${id}`, meeting);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/meetings/${id}`);
  },
};
