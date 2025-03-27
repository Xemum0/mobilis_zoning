import api from './api';

/**
 * Authentication service for user login, registration, and password reset
 */
const authService = {
  /**
   * Login a user with email and password
   * @param {string} email User's email
   * @param {string} password User's password
   * @returns {Promise<object>} Login response with token
   */
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Register a new user
   * @param {object} userData User data including name, email, password, etc.
   * @returns {Promise<object>} Registration response
   */
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Send a password reset request
   * @param {string} email User's email
   * @returns {Promise<object>} Password reset response
   */
  forgotPassword: async (email) => {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Reset password with token
   * @param {string} token Reset token
   * @param {string} password New password
   * @returns {Promise<object>} Password reset response
   */
  resetPassword: async (token, password) => {
    try {
      const response = await api.post('/auth/reset-password', { token, password });
      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get current user profile
   * @returns {Promise<object>} User profile data
   */
  getUserProfile: async () => {
    try {
      const response = await api.get('/auth/me');
      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update user profile
   * @param {object} profileData Updated profile data
   * @returns {Promise<object>} Updated user profile
   */
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Change user password
   * @param {string} currentPassword Current password
   * @param {string} newPassword New password
   * @returns {Promise<object>} Password change response
   */
  changePassword: async (currentPassword, newPassword) => {
    try {
      const response = await api.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Logout the current user
   * @returns {Promise<object>} Logout response
   */
  logout: async () => {
    try {
      const response = await api.post('/auth/logout');
      return response;
    } catch (error) {
      // Silent error for logout as we want to remove the token anyway
      console.error('Logout error:', error);
      // Return a mock successful response
      return { success: true };
    }
  },

  /**
   * Verify email address with verification token
   * @param {string} token Verification token
   * @returns {Promise<object>} Verification response
   */
  verifyEmail: async (token) => {
    try {
      const response = await api.post('/auth/verify-email', { token });
      return response;
    } catch (error) {
      throw error;
    }
  }
};

export default authService;