/**
 * Google OAuth2 authentication service
 */

import api from "./api";

// Types
export interface GoogleAuthURLResponse {
  authorization_url: string;
  state: string;
}

export interface GoogleConnectionStatus {
  connected: boolean;
  email: string | null;
  sync_calendar_enabled: boolean;
  sync_tasks_enabled: boolean;
  selected_calendar_id: string | null;
  selected_tasklist_id: string | null;
  last_token_refresh: string | null;
}

// API Functions

/**
 * Get Google OAuth2 authorization URL
 */
export const getGoogleAuthUrl = async (): Promise<GoogleAuthURLResponse> => {
  const response = await api.get<GoogleAuthURLResponse>("/auth/google/authorize");
  return response.data;
};

/**
 * Get current Google connection status
 */
export const getGoogleConnectionStatus = async (): Promise<GoogleConnectionStatus> => {
  const response = await api.get<GoogleConnectionStatus>("/auth/google/status");
  return response.data;
};

/**
 * Disconnect Google account
 */
export const disconnectGoogle = async (): Promise<{ message: string }> => {
  const response = await api.post<{ message: string }>("/auth/google/disconnect");
  return response.data;
};

/**
 * Initiate Google OAuth flow by redirecting to Google
 */
export const initiateGoogleAuth = async (): Promise<void> => {
  const { authorization_url } = await getGoogleAuthUrl();
  window.location.href = authorization_url;
};

export default {
  getGoogleAuthUrl,
  getGoogleConnectionStatus,
  disconnectGoogle,
  initiateGoogleAuth,
};
