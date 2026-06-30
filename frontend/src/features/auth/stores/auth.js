import { defineStore } from 'pinia';
import { authService } from '@/features/auth/services/auth.service.js';
import api from '@/core/api/client.js';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    accessToken: localStorage.getItem('accessToken') || null,
    refreshToken: localStorage.getItem('refreshToken') || null,
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.accessToken,
    isAdmin: (state) => state.user?.role === 'admin',
    userName: (state) => state.user?.name || 'Guest',
    userEmail: (state) => state.user?.email || '',
  },

  actions: {
    /**
     * Initialize store state, registering global listener for logout event
     */
    init() {
      // Listen to token refresh failures (which trigger logout event)
      window.addEventListener('auth-logout', () => {
        this.clearSession();
      });
    },

    /**
     * Log in a user.
     */
    async login(email, password) {
      this.loading = true;
      this.error = null;
      try {
        const data = await authService.login(email, password);
        
        this.accessToken = data.accessToken;
        this.refreshToken = data.refreshToken;
        this.user = data.user;

        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('user', JSON.stringify(data.user));

        // Set default Authorization header
        api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;

        return { success: true };
      } catch (err) {
        this.error = err.response?.data?.message || 'Login failed. Please try again.';
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },

    /**
     * Register a user.
     */
    async register(name, email, password, role) {
      this.loading = true;
      this.error = null;
      try {
        await authService.register(name, email, password, role);
        return { success: true };
      } catch (err) {
        this.error = err.response?.data?.message || 'Registration failed.';
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },

    /**
     * Log out current user.
     */
    async logout() {
      this.loading = true;
      try {
        if (this.refreshToken) {
          await authService.logout(this.refreshToken);
        }
      } catch (err) {
        console.error('Logout API error:', err);
      } finally {
        this.clearSession();
        this.loading = false;
      }
    },

    /**
     * Clear all session data from store and localStorage.
     */
    clearSession() {
      this.user = null;
      this.accessToken = null;
      this.refreshToken = null;
      this.error = null;
      
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');

      delete api.defaults.headers.common['Authorization'];
    },

    /**
     * Fetch user profile to ensure state synchronization.
     */
    async fetchProfile() {
      try {
        const response = await authService.getProfile();
        this.user = response.data;
        localStorage.setItem('user', JSON.stringify(response.data));
      } catch (err) {
        console.error('Fetch profile error:', err);
      }
    },

    /**
     * Update current user profile.
     */
    async updateProfile(profileData) {
      this.loading = true;
      this.error = null;
      try {
        const response = await authService.updateProfile(profileData);
        this.user = response.data;
        localStorage.setItem('user', JSON.stringify(response.data));
        return { success: true };
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to update profile.';
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },
  },
});
