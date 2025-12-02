import { createContext, useContext, useEffect, ReactNode } from "react";
import { useAuthStore } from "@/store/authStore";
import * as authService from "@/services/authService";
import type { LoginRequest, RegisterRequest } from "@/services/authService";
import { StorageService } from "@/services/storageService";
import { getErrorMessage } from "@/types/errors";
import { toast } from "sonner";

/**
 * Auth Context for app-wide authentication state
 * Provides login, register, logout functions
 * Automatically loads and validates session on mount
 */

interface AuthContextValue {
  user: authService.User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { user, isAuthenticated, isLoading, setAuth, clearAuth, setUser, setLoading } =
    useAuthStore();

  // Initialize auth state on mount
  useEffect(() => {
    const initAuth = async () => {
      // If no tokens, user is not authenticated
      if (!StorageService.hasTokens()) {
        setLoading(false);
        return;
      }

      try {
        // Validate token and fetch user profile
        const user = await authService.getMe();
        setUser(user);
        setLoading(false);
      } catch (error) {
        // Token invalid or expired, clear auth
        console.error("Failed to validate session:", error);
        clearAuth();
      }
    };

    initAuth();
  }, [setUser, clearAuth, setLoading]);

  const login = async (data: LoginRequest) => {
    try {
      const response = await authService.login(data);
      setAuth(response.user, response.access_token, response.refresh_token);
      toast.success(`Welcome back, ${response.user.full_name}!`);
    } catch (error: unknown) {
      const message = getErrorMessage(error, "Login failed. Please check your credentials.");
      toast.error(message);
      throw error;
    }
  };

  const register = async (data: RegisterRequest) => {
    try {
      const response = await authService.register(data);
      // Auto-login after successful registration
      setAuth(response.user, response.access_token, response.refresh_token);
      toast.success(`Welcome, ${response.user.full_name}! Your account has been created.`);
    } catch (error: unknown) {
      const message = getErrorMessage(error, "Registration failed. Please try again.");
      toast.error(message);
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    clearAuth();
    toast.success("Logged out successfully");
  };

  const refreshUser = async () => {
    try {
      const user = await authService.getMe();
      setUser(user);
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  };

  const value: AuthContextValue = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
