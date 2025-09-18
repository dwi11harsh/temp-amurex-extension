import { AUTH_CONFIG } from '@/lib/auth-config';

class StorageService {
  constructor() {
    this.storage = chrome.storage.local;
  }

  /**
   * Store auth state
   */
  async setAuthState(authState) {
    try {
      await this.storage.set({
        [AUTH_CONFIG.STORAGE_KEYS.AUTH_STATE]: {
          ...authState,
          timestamp: Date.now(),
        },
      });
    } catch (error) {
      console.error('Error storing auth state:', error);
      throw error;
    }
  }

  /**
   * Get auth state
   */
  async getAuthState() {
    try {
      const result = await this.storage.get(
        AUTH_CONFIG.STORAGE_KEYS.AUTH_STATE
      );
      return result[AUTH_CONFIG.STORAGE_KEYS.AUTH_STATE] || null;
    } catch (error) {
      console.error('Error getting auth state:', error);
      return null;
    }
  }

  /**
   * Store user data
   */
  async setUserData(userData) {
    try {
      await this.storage.set({
        [AUTH_CONFIG.STORAGE_KEYS.USER_DATA]: {
          ...userData,
          timestamp: Date.now(),
        },
      });
    } catch (error) {
      console.error('Error storing user data:', error);
      throw error;
    }
  }

  /**
   * Get user data
   */
  async getUserData() {
    try {
      const result = await this.storage.get(AUTH_CONFIG.STORAGE_KEYS.USER_DATA);
      return result[AUTH_CONFIG.STORAGE_KEYS.USER_DATA] || null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  /**
   * Store last auth check timestamp
   */
  async setLastAuthCheck(timestamp = Date.now()) {
    try {
      await this.storage.set({
        [AUTH_CONFIG.STORAGE_KEYS.LAST_AUTH_CHECK]: timestamp,
      });
    } catch (error) {
      console.error('Error storing last auth check:', error);
      throw error;
    }
  }

  /**
   * Get last auth check timestamp
   */
  async getLastAuthCheck() {
    try {
      const result = await this.storage.get(
        AUTH_CONFIG.STORAGE_KEYS.LAST_AUTH_CHECK
      );
      return result[AUTH_CONFIG.STORAGE_KEYS.LAST_AUTH_CHECK] || null;
    } catch (error) {
      console.error('Error getting last auth check:', error);
      return null;
    }
  }

  /**
   * Store auth error
   */
  async addAuthError(error) {
    try {
      const errorData = {
        message: error.message || 'Unknown error',
        timestamp: Date.now(),
        stack: error.stack,
      };

      const result = await this.storage.get(
        AUTH_CONFIG.STORAGE_KEYS.AUTH_ERRORS
      );
      const errors = result[AUTH_CONFIG.STORAGE_KEYS.AUTH_ERRORS] || [];

      // Keep only last 10 errors
      const updatedErrors = [errorData, ...errors].slice(0, 10);

      await this.storage.set({
        [AUTH_CONFIG.STORAGE_KEYS.AUTH_ERRORS]: updatedErrors,
      });
    } catch (error) {
      console.error('Error storing auth error:', error);
    }
  }

  /**
   * Get auth errors
   */
  async getAuthErrors() {
    try {
      const result = await this.storage.get(
        AUTH_CONFIG.STORAGE_KEYS.AUTH_ERRORS
      );
      return result[AUTH_CONFIG.STORAGE_KEYS.AUTH_ERRORS] || [];
    } catch (error) {
      console.error('Error getting auth errors:', error);
      return [];
    }
  }

  /**
   * Clear all auth data
   */
  async clearAuthData() {
    try {
      await this.storage.remove([
        AUTH_CONFIG.STORAGE_KEYS.AUTH_STATE,
        AUTH_CONFIG.STORAGE_KEYS.USER_DATA,
        AUTH_CONFIG.STORAGE_KEYS.LAST_AUTH_CHECK,
        AUTH_CONFIG.STORAGE_KEYS.AUTH_ERRORS,
      ]);
    } catch (error) {
      console.error('Error clearing auth data:', error);
      throw error;
    }
  }

  /**
   * Clear auth errors
   */
  async clearAuthErrors() {
    try {
      await this.storage.remove(AUTH_CONFIG.STORAGE_KEYS.AUTH_ERRORS);
    } catch (error) {
      console.error('Error clearing auth errors:', error);
      throw error;
    }
  }

  /**
   * Get storage usage info
   */
  async getStorageInfo() {
    try {
      const result = await this.storage.get(null);
      const totalSize = JSON.stringify(result).length;

      return {
        totalSize,
        itemCount: Object.keys(result).length,
        authStateSize: result[AUTH_CONFIG.STORAGE_KEYS.AUTH_STATE]
          ? JSON.stringify(result[AUTH_CONFIG.STORAGE_KEYS.AUTH_STATE]).length
          : 0,
        userDataSize: result[AUTH_CONFIG.STORAGE_KEYS.USER_DATA]
          ? JSON.stringify(result[AUTH_CONFIG.STORAGE_KEYS.USER_DATA]).length
          : 0,
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return null;
    }
  }

  /**
   * Clean up old data
   */
  async cleanup() {
    try {
      const now = Date.now();
      const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days

      // Clean up old auth errors
      const errors = await this.getAuthErrors();
      const recentErrors = errors.filter(
        (error) => now - error.timestamp < maxAge
      );

      if (recentErrors.length !== errors.length) {
        await this.storage.set({
          [AUTH_CONFIG.STORAGE_KEYS.AUTH_ERRORS]: recentErrors,
        });
      }

      // Clean up old auth state if it's too old
      const authState = await this.getAuthState();
      if (authState && now - authState.timestamp > maxAge) {
        await this.clearAuthData();
      }
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }
}

// Create singleton instance
const storageService = new StorageService();

export default storageService;
