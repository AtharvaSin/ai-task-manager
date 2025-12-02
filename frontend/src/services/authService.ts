import { api } from "./api";
import { StorageService } from "./storageService";

/**
 * Auth API Service
 * Handles user authentication operations
 */

export interface User {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface RefreshTokenResponse {
  access_token: string;
  token_type: string;
}

export interface UpdateMeRequest {
  email?: string;
  full_name?: string;
  password?: string;
}

// Register new user - creates account, then logs in to get tokens
export const register = async (data: RegisterRequest): Promise<AuthResponse> => {
  // First, register the user (returns user without tokens)
  await api.post<User>("/auth/register", data);

  // Then login to get tokens
  return login({ email: data.email, password: data.password });
};

// Login user - returns tokens, then fetches user profile
export const login = async (data: LoginRequest): Promise<AuthResponse> => {
  // First, get the tokens
  const tokenResponse = await api.post<TokenResponse>("/auth/login", data);

  // Store tokens temporarily to make the getMe request work
  StorageService.setTokens(tokenResponse.data.access_token, tokenResponse.data.refresh_token);

  // Fetch user profile
  const user = await getMe();

  return {
    ...tokenResponse.data,
    user,
  };
};

// Refresh access token
export const refreshToken = async (refreshToken: string): Promise<RefreshTokenResponse> => {
  const response = await api.post<RefreshTokenResponse>("/auth/refresh", {
    refresh_token: refreshToken,
  });
  return response.data;
};

// Get current user profile
export const getMe = async (): Promise<User> => {
  const response = await api.get<User>("/auth/me");
  return response.data;
};

// Update current user profile
export const updateMe = async (data: UpdateMeRequest): Promise<User> => {
  const response = await api.put<User>("/auth/me", data);
  return response.data;
};

// Logout (client-side token clearing)
export const logout = (): void => {
  StorageService.clearAuth();
};

export default {
  register,
  login,
  refreshToken,
  getMe,
  updateMe,
  logout,
};
