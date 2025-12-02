/**
 * Centralized storage service for managing localStorage operations.
 *
 * This service provides a single point of access for all localStorage operations,
 * making it easier to:
 * - Track where storage is accessed
 * - Add logging or debugging
 * - Switch storage mechanisms if needed
 * - Mock storage in tests
 */

// Storage keys used throughout the application
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  TOKEN_EXPIRY: 'token_expiry',
  AUTH_STORE: 'auth-store',
} as const;

type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

/**
 * Storage service for managing localStorage operations.
 */
export const StorageService = {
  // ============================================================================
  // Generic Operations
  // ============================================================================

  /**
   * Get an item from localStorage.
   */
  getItem(key: StorageKey): string | null {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error(`Failed to get item from storage: ${key}`, error);
      return null;
    }
  },

  /**
   * Set an item in localStorage.
   */
  setItem(key: StorageKey, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.error(`Failed to set item in storage: ${key}`, error);
    }
  },

  /**
   * Remove an item from localStorage.
   */
  removeItem(key: StorageKey): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Failed to remove item from storage: ${key}`, error);
    }
  },

  // ============================================================================
  // Auth Token Operations
  // ============================================================================

  /**
   * Get the access token.
   */
  getAccessToken(): string | null {
    return this.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  },

  /**
   * Set the access token.
   */
  setAccessToken(token: string): void {
    this.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
  },

  /**
   * Get the refresh token.
   */
  getRefreshToken(): string | null {
    return this.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  },

  /**
   * Set the refresh token.
   */
  setRefreshToken(token: string): void {
    this.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
  },

  /**
   * Set both access and refresh tokens at once.
   */
  setTokens(accessToken: string, refreshToken: string): void {
    this.setAccessToken(accessToken);
    this.setRefreshToken(refreshToken);
  },

  /**
   * Get the token expiry timestamp.
   */
  getTokenExpiry(): number | null {
    const expiry = this.getItem(STORAGE_KEYS.TOKEN_EXPIRY);
    return expiry ? parseInt(expiry, 10) : null;
  },

  /**
   * Set the token expiry timestamp.
   */
  setTokenExpiry(timestamp: number): void {
    this.setItem(STORAGE_KEYS.TOKEN_EXPIRY, timestamp.toString());
  },

  /**
   * Clear all auth-related storage (tokens and auth store).
   */
  clearAuth(): void {
    this.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    this.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    this.removeItem(STORAGE_KEYS.TOKEN_EXPIRY);
    this.removeItem(STORAGE_KEYS.AUTH_STORE);
  },

  /**
   * Check if user has tokens stored (may or may not be valid).
   */
  hasTokens(): boolean {
    return this.getAccessToken() !== null && this.getRefreshToken() !== null;
  },
};

export default StorageService;
