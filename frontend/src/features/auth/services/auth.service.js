import api from '@/core/api/client.js';

export const authService = {
  /**
   * Log in user with email and password.
   */
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  /**
   * Register a new user account.
   */
  async register(name, email, password, role) {
    const response = await api.post('/auth/register', { name, email, password, role });
    return response.data;
  },

  /**
   * Log out user and clear tokens.
   */
  async logout(refreshToken) {
    const response = await api.post('/auth/logout', { refreshToken });
    return response.data;
  },

  /**
   * Fetch current user's profile.
   */
  async getProfile() {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  /**
   * Update current user's profile.
   */
  async updateProfile(data) {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  // ==========================================
  // Admin User Management Operations
  // ==========================================

  /**
   * [ADMIN] Get list of all users.
   */
  async adminGetUsers() {
    const response = await api.get('/users');
    return response.data;
  },

  /**
   * [ADMIN] Get user details by ID.
   */
  async adminGetUserById(id) {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  /**
   * [ADMIN] Create a new user with role.
   */
  async adminCreateUser(data) {
    const response = await api.post('/users', data);
    return response.data;
  },

  /**
   * [ADMIN] Update user details.
   */
  async adminUpdateUser(id, data) {
    const response = await api.put(`/users/${id}`, data);
    return response.data;
  },

  /**
   * [ADMIN] Delete a user.
   */
  async adminDeleteUser(id) {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  /**
   * [ADMIN] Get list of all audit logs.
   */
  async adminGetAuditLogs() {
    const response = await api.get('/audit-logs');
    return response.data;
  },
};
