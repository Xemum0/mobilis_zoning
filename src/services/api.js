/**
 * Base API service for making HTTP requests
 */
const api = {
  /**
   * Base URL for API requests
   */
  baseUrl: import.meta.env.VITE_API_URL || "",

  /**
   * Get auth token from local storage
   * @returns {string|null} Auth token
   */
  getToken() {
    return localStorage.getItem("token");
  },

  /**
   * Generate headers for API requests
   * @param {Object} customHeaders Custom headers to include
   * @returns {Object} Headers object
   */
  headers(customHeaders = {}) {
    const token = this.getToken();
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...customHeaders,
    };
  },

  /**
   * Handle API response
   * @param {Response} response Fetch response object
   * @returns {Promise<any>} Parsed response data
   */
  async handleResponse(response) {
    // Check for successful response
    if (!response.ok) {
      // Try to parse error response
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        // If response is not JSON, use status text
        throw new Error(response.statusText);
      }

      // Handle authentication errors
      if (response.status === 401) {
        // Clear token if unauthorized
        localStorage.removeItem("token");
      }

      // Throw error with message from API if available
      throw new Error(
        errorData.message || `Erreur ${response.status}: ${response.statusText}`
      );
    }

    // Check if response is empty
    if (response.status === 204) {
      return null;
    }

    // Parse response as JSON
    try {
      return await response.json();
    } catch (e) {
      // Return raw response if not JSON
      return response.text();
    }
  },

  /**
   * Make a GET request
   * @param {string} endpoint API endpoint
   * @param {Object} options Fetch options
   * @returns {Promise<any>} Response data
   */
  async get(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      method: "GET",
      headers: this.headers(options.headers),
      ...options,
    });
    return this.handleResponse(response);
  },

  /**
   * Make a POST request
   * @param {string} endpoint API endpoint
   * @param {Object} data Request body data
   * @param {Object} options Fetch options
   * @returns {Promise<any>} Response data
   */
  async post(endpoint, data, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      method: "POST",
      headers: this.headers(options.headers),
      body: JSON.stringify(data),
      ...options,
    });
    return this.handleResponse(response);
  },

  /**
   * Make a PUT request
   * @param {string} endpoint API endpoint
   * @param {Object} data Request body data
   * @param {Object} options Fetch options
   * @returns {Promise<any>} Response data
   */
  async put(endpoint, data, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      method: "PUT",
      headers: this.headers(options.headers),
      body: JSON.stringify(data),
      ...options,
    });
    return this.handleResponse(response);
  },

  /**
   * Make a DELETE request
   * @param {string} endpoint API endpoint
   * @param {Object} options Fetch options
   * @returns {Promise<any>} Response data
   */
  async delete(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      method: "DELETE",
      headers: this.headers(options.headers),
      ...options,
    });
    return this.handleResponse(response);
  },

  /**
   * Upload file(s) using FormData
   * @param {string} endpoint API endpoint
   * @param {FormData} formData FormData object with files
   * @param {Object} options Fetch options
   * @returns {Promise<any>} Response data
   */
  async upload(endpoint, formData, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    // Don't set Content-Type for file uploads, browser will set it with correct boundary
    const headers = this.headers({});
    delete headers["Content-Type"];

    const response = await fetch(url, {
      method: "POST",
      headers: {
        ...headers,
        ...options.headers,
      },
      body: formData,
      ...options,
    });
    return this.handleResponse(response);
  },

  /**
   * Download a file
   * @param {string} endpoint API endpoint
   * @param {Object} options Fetch options
   * @returns {Promise<Blob>} File blob
   */
  async download(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      method: "GET",
      headers: this.headers(options.headers),
      ...options,
    });

    if (!response.ok) {
      throw new Error(`Erreur ${response.status}: ${response.statusText}`);
    }

    return response.blob();
  },
};

export default api;
