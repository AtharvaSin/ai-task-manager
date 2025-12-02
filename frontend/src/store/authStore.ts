import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "../services/authService";
import { StorageService } from "../services/storageService";

/**
 * Auth store for managing authentication state
 * Persists tokens to localStorage for session management
 */

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  clearAuth: () => void;
  setUser: (user: User) => void;
  setAccessToken: (token: string) => void;
  setLoading: (loading: boolean) => void;
}

export type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      // Initial state
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: true,

      // Set complete auth state (login/register)
      setAuth: (user, accessToken, refreshToken) => {
        // Store tokens in localStorage for axios interceptor
        StorageService.setTokens(accessToken, refreshToken);

        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      // Clear auth state (logout)
      clearAuth: () => {
        // Remove tokens from localStorage
        StorageService.clearAuth();

        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      // Update user profile
      setUser: (user) => set({ user }),

      // Update access token (after refresh)
      setAccessToken: (token) => {
        StorageService.setAccessToken(token);
        set({ accessToken: token });
      },

      // Set loading state
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: "auth-store",
      // Only persist tokens and user, not loading state
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
