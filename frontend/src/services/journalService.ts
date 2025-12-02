import api from "./api";

export type Sentiment = "positive" | "neutral" | "negative" | "mixed";

export interface Journal {
  id: number;
  content: string;
  summary: string | null;
  sentiment: Sentiment | null;
  manual_mood_emoji: string | null;
  manual_mood_score: number | null;
  created_at: string;
  updated_at: string;
}

export interface JournalCreate {
  content: string;
  manual_mood_emoji: string;
  manual_mood_score: number;
}

export interface JournalUpdate {
  content?: string;
  manual_mood_emoji?: string | null;
  manual_mood_score?: number | null;
}

export const journalService = {
  async list(sentiment?: Sentiment): Promise<Journal[]> {
    const params = sentiment ? { sentiment } : {};
    const response = await api.get<Journal[]>("/journals/", { params });
    return response.data;
  },

  async get(id: number): Promise<Journal> {
    const response = await api.get<Journal>(`/journals/${id}`);
    return response.data;
  },

  async create(journal: JournalCreate): Promise<Journal> {
    const response = await api.post<Journal>("/journals/", journal);
    return response.data;
  },

  async update(id: number, journal: JournalUpdate): Promise<Journal> {
    const response = await api.put<Journal>(`/journals/${id}`, journal);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/journals/${id}`);
  },
};
