import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/store/authStore";
import { StorageService } from "./storageService";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const API_V1_PREFIX = import.meta.env.VITE_API_V1_PREFIX || "/api/v1";

// Timeout configuration
const DEFAULT_TIMEOUT = 30000; // 30 seconds for regular requests
const AI_TIMEOUT = 120000; // 2 minutes for AI operations

// AI endpoints that require longer timeouts
const AI_ENDPOINTS = [
  "/projects/*/roadmap",
  "/projects/*/research",
  "/projects/*/chat",
  "/ai/",
  "/planner/",
  "/insights/",
];

// Helper to check if URL matches AI endpoints
const isAIEndpoint = (url: string): boolean => {
  return AI_ENDPOINTS.some((pattern) => {
    const regex = new RegExp(pattern.replace(/\*/g, "[^/]+"));
    return regex.test(url);
  });
};

// Helper to clear all auth state (localStorage + Zustand persisted store)
const clearAllAuthState = () => {
  StorageService.clearAuth();
  // Reset the store state directly
  useAuthStore.getState().clearAuth();
};

// Token expiry buffer (refresh 5 minutes before expiry)
const TOKEN_REFRESH_BUFFER_MS = 5 * 60 * 1000;

// Helper to check if token is about to expire
const isTokenExpiringSoon = (): boolean => {
  const tokenExpiry = StorageService.getTokenExpiry();
  if (!tokenExpiry) return false;
  return Date.now() >= tokenExpiry - TOKEN_REFRESH_BUFFER_MS;
};

// Create axios instance with default config
export const api = axios.create({
  baseURL: `${API_BASE_URL}${API_V1_PREFIX}`,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: DEFAULT_TIMEOUT,
});

// Track if we're currently refreshing to prevent multiple refresh calls
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Proactive token refresh function
const proactiveTokenRefresh = async (): Promise<string | null> => {
  if (isRefreshing) return null;

  const refreshToken = StorageService.getRefreshToken();
  if (!refreshToken) return null;

  isRefreshing = true;
  try {
    const response = await axios.post(
      `${API_BASE_URL}${API_V1_PREFIX}/auth/refresh`,
      { refresh_token: refreshToken },
      { headers: { "Content-Type": "application/json" } }
    );

    const { access_token, expires_in } = response.data;
    StorageService.setAccessToken(access_token);

    // Store token expiry time if provided
    if (expires_in) {
      StorageService.setTokenExpiry(Date.now() + expires_in * 1000);
    }

    api.defaults.headers.common.Authorization = `Bearer ${access_token}`;
    return access_token;
  } catch {
    return null;
  } finally {
    isRefreshing = false;
  }
};

// Request interceptor - Add auth token and dynamic timeout
api.interceptors.request.use(
  async (config) => {
    // Set dynamic timeout for AI endpoints
    if (config.url && isAIEndpoint(config.url)) {
      config.timeout = AI_TIMEOUT;
    }

    // Proactively refresh token if it's about to expire
    if (isTokenExpiringSoon() && !config.url?.includes("/auth/")) {
      await proactiveTokenRefresh();
    }

    // Add auth token if available
    const token = StorageService.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      // Don't retry auth endpoints
      if (
        originalRequest.url?.includes("/auth/login") ||
        originalRequest.url?.includes("/auth/register") ||
        originalRequest.url?.includes("/auth/refresh")
      ) {
        return Promise.reject(error);
      }

      // If already refreshing, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = StorageService.getRefreshToken();

      if (!refreshToken) {
        // No refresh token, clear all auth state and redirect to login
        clearAllAuthState();
        window.location.href = "/login";
        return Promise.reject(error);
      }

      try {
        // Attempt to refresh the token
        const response = await axios.post(
          `${API_BASE_URL}${API_V1_PREFIX}/auth/refresh`,
          { refresh_token: refreshToken },
          {
            headers: { "Content-Type": "application/json" },
          }
        );

        const { access_token } = response.data;

        // Update stored token
        StorageService.setAccessToken(access_token);

        // Update the authorization header
        api.defaults.headers.common.Authorization = `Bearer ${access_token}`;
        originalRequest.headers.Authorization = `Bearer ${access_token}`;

        // Process queued requests
        processQueue(null, access_token);

        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear all auth state and redirect to login
        processQueue(refreshError as AxiosError, null);
        clearAllAuthState();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Health check
export const checkHealth = async () => {
  const response = await api.get("/health");
  return response.data;
};

// Export types
export interface HealthResponse {
  status: string;
  timestamp: string;
  environment?: string;
  services?: Record<string, string>;
}

export default api;
