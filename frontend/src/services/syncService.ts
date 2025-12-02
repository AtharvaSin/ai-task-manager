/**
 * Google synchronization service
 */

import api from "./api";

// Types
export interface SyncResult {
  success: boolean;
  created_local: number;
  created_google: number;
  updated_local: number;
  updated_google: number;
  deleted_local: number;
  deleted_google: number;
  conflicts: number;
  errors: string[];
}

export interface FullSyncResponse {
  calendar: SyncResult;
  tasks: SyncResult;
}

export interface SyncStatus {
  connected: boolean;
  email: string | null;
  calendar_sync_enabled: boolean;
  tasks_sync_enabled: boolean;
  last_calendar_sync: string | null;
  last_tasks_sync: string | null;
  pending_changes: number;
}

export interface SyncLogEntry {
  id: number;
  type: string;
  direction: string;
  started_at: string;
  completed_at: string | null;
  success: boolean;
  total_changes: number;
  errors_count: number;
  error_message: string | null;
}

export interface SyncSettings {
  sync_calendar_enabled?: boolean;
  sync_tasks_enabled?: boolean;
  selected_calendar_id?: string;
  selected_tasklist_id?: string;
  conflict_strategy?: "newest_wins" | "local_wins" | "google_wins" | "manual";
}

export interface GoogleCalendar {
  id: string;
  summary: string;
  description: string | null;
  primary: boolean;
  background_color: string | null;
  access_role: string | null;
}

export interface GoogleTaskList {
  id: string;
  title: string;
  updated: string | null;
}

// API Functions

/**
 * Trigger calendar synchronization
 */
export const syncCalendar = async (): Promise<SyncResult> => {
  const response = await api.post<SyncResult>("/sync/calendar");
  return response.data;
};

/**
 * Trigger tasks synchronization
 */
export const syncTasks = async (): Promise<SyncResult> => {
  const response = await api.post<SyncResult>("/sync/tasks");
  return response.data;
};

/**
 * Trigger full synchronization (calendar + tasks)
 */
export const syncAll = async (): Promise<FullSyncResponse> => {
  const response = await api.post<FullSyncResponse>("/sync/all");
  return response.data;
};

/**
 * Get current sync status
 */
export const getSyncStatus = async (): Promise<SyncStatus> => {
  const response = await api.get<SyncStatus>("/sync/status");
  return response.data;
};

/**
 * Get sync history
 */
export const getSyncHistory = async (limit: number = 10): Promise<{ entries: SyncLogEntry[] }> => {
  const response = await api.get<{ entries: SyncLogEntry[] }>("/sync/history", {
    params: { limit },
  });
  return response.data;
};

/**
 * Update sync settings
 */
export const updateSyncSettings = async (settings: SyncSettings): Promise<{ message: string }> => {
  const response = await api.put<{ message: string }>("/sync/settings", settings);
  return response.data;
};

/**
 * List available Google Calendars
 */
export const listGoogleCalendars = async (): Promise<{ calendars: GoogleCalendar[] }> => {
  const response = await api.get<{ calendars: GoogleCalendar[] }>("/sync/calendars");
  return response.data;
};

/**
 * List available Google Task Lists
 */
export const listGoogleTaskLists = async (): Promise<{ task_lists: GoogleTaskList[] }> => {
  const response = await api.get<{ task_lists: GoogleTaskList[] }>("/sync/tasklists");
  return response.data;
};

export default {
  syncCalendar,
  syncTasks,
  syncAll,
  getSyncStatus,
  getSyncHistory,
  updateSyncSettings,
  listGoogleCalendars,
  listGoogleTaskLists,
};
