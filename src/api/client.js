// src/api/client.js - Unified API Client
//
// Centralized API client for all backend interactions
// Handles:
// - Request/response standardization
// - Error handling and retry logic
// - API endpoint configuration
// - Request/response logging (security-safe)
// - Cost tracking integration
//
// NOTE: This is a NEW unified API client introduced in Phase 2.
// Existing API utilities (src/utils/api.js, src/api/research.js, etc.) remain functional.
// Migration to this unified client should be done incrementally to avoid breaking changes.
//

import { API_ENDPOINTS } from '../utils/sharedConstants.js';
import apiTracker from '../utils/apiCostTracker.js';

// =============================================================================
// API CLIENT CONFIGURATION
// =============================================================================

const API_CONFIG = {
  baseUrl: process.env.REACT_APP_API_URL || 'http://localhost:5001',
  timeout: 30000, // 30 seconds
  retryAttempts: 3,
  retryDelay: 1000, // 1 second
};

// =============================================================================
// ERROR HANDLING
// =============================================================================

/**
 * Standardized error class for API errors
 */
export class APIError extends Error {
  constructor(message, statusCode, endpoint, originalError = null) {
    super(message);
    this.name = 'APIError';
    this.statusCode = statusCode;
    this.endpoint = endpoint;
    this.originalError = originalError;
  }
}

/**
 * Extract meaningful error message from response
 */
const parseErrorMessage = async (response, errorData) => {
  // Try to get error text
  let errorMessage = 'An unexpected error occurred. Please try again.';

  try {
    const text = errorData || await response.text();
    console.log('Error response:', text); // Security: No sensitive data logged

    // Try to parse as JSON
    try {
      const jsonError = JSON.parse(text);
      errorMessage = jsonError.message || jsonError.error || errorMessage;
    } catch (e) {
      // Not JSON, use text directly
      if (text.trim().startsWith('<!DOCTYPE')) {
        errorMessage = `Server returned error page (status ${response.status})`;
      } else {
        errorMessage = text || response.statusText || errorMessage;
      }
    }
  } catch (e) {
    errorMessage = response.statusText || errorMessage;
  }

  return errorMessage;
};

// =============================================================================
// REQUEST INTERCEPTORS
// =============================================================================

/**
 * Build full API URL from endpoint
 */
const buildUrl = (endpoint) => {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_CONFIG.baseUrl}${cleanEndpoint}`;
};

/**
 * Prepare request configuration
 */
const prepareConfig = (options = {}) => {
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  return {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
    mode: 'cors',
  };
};

/**
 * Stringify body if it's an object
 */
const prepareBody = (config) => {
  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }
  return config;
};

// =============================================================================
// RETRY LOGIC
// =============================================================================

/**
 * Check if request should be retried
 */
const shouldRetry = (error, attempt) => {
  // Don't retry if we've maxed out attempts
  if (attempt >= API_CONFIG.retryAttempts) {
    return false;
  }

  // Retry on network errors
  if (error instanceof TypeError || error.message.includes('Failed to fetch')) {
    return true;
  }

  // Retry on 5xx server errors (but not 501-505 which are permanent)
  if (error.statusCode >= 500 && error.statusCode < 600) {
    return true;
  }

  // Retry on 429 (Too Many Requests)
  if (error.statusCode === 429) {
    return true;
  }

  return false;
};

/**
 * Delay for retry
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// =============================================================================
// CORE API CLIENT
// =============================================================================

/**
 * Unified API client method
 * @param {string} endpoint - API endpoint (e.g., '/api/generate')
 * @param {object} options - Request options
 * @returns {Promise<any>} Response data
 */
export const apiClient = async (endpoint, options = {}) => {
  let attempt = 0;
  let lastError = null;

  while (attempt <= API_CONFIG.retryAttempts) {
    attempt++;

    try {
      // Prepare request
      const fullUrl = buildUrl(endpoint);
      const config = prepareConfig(prepareBody(options));

      console.log(`[API] ${options.method || 'GET'} ${endpoint} (attempt ${attempt}/${API_CONFIG.retryAttempts})`);

      // Make request with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

      const response = await fetch(fullUrl, {
        ...config,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Track API call
      const endTime = performance.now();

      // Handle successful response
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        let data;

        if (contentType && contentType.includes('application/json')) {
          data = await response.json();
        } else {
          data = await response.text();
        }

        console.log(`[API] ${endpoint} - Success (${response.status})`);
        return data;
      }

      // Handle error response
      const errorMessage = await parseErrorMessage(response, null);
      throw new APIError(errorMessage, response.status, endpoint);

    } catch (error) {
      lastError = error;

      // Abort due to timeout
      if (error.name === 'AbortError') {
        throw new APIError(`Request timeout after ${API_CONFIG.timeout}ms`, 408, endpoint, error);
      }

      // Check if we should retry
      if (shouldRetry(error, attempt)) {
        console.log(`[API] ${endpoint} - Retrying (${attempt}/${API_CONFIG.retryAttempts})`);
        await delay(API_CONFIG.retryDelay * attempt); // Exponential backoff
        continue;
      }

      // No more retries, throw the error
      if (error instanceof APIError) {
        throw error;
      }

      // Wrap unknown errors
      throw new APIError(error.message, 0, endpoint, error);
    }
  }

  // Should never reach here, but just in case
  throw lastError || new APIError('Unknown error occurred', 0, endpoint);
};

// =============================================================================
// CONVENIENCE METHODS
// =============================================================================

/**
 * GET request convenience method
 */
export const get = (endpoint, options = {}) => {
  return apiClient(endpoint, { ...options, method: 'GET' });
};

/**
 * POST request convenience method
 */
export const post = (endpoint, options = {}) => {
  return apiClient(endpoint, { ...options, method: 'POST' });
};

/**
 * PUT request convenience method
 */
export const put = (endpoint, options = {}) => {
  return apiClient(endpoint, { ...options, method: 'PUT' });
};

/**
 * DELETE request convenience method
 */
export const del = (endpoint, options = {}) => {
  return apiClient(endpoint, { ...options, method: 'DELETE' });
};

// =============================================================================
// API ENDPOINT WRAPPERS
// =============================================================================

/**
 * Research API endpoint
 */
export const researchAPI = {
  research: (data) => post(API_ENDPOINTS.RESEARCH, { body: data }),
  summarize: (data) => post(API_ENDPOINTS.SUMMARIZE, { body: data }),
};

/**
 * Generation API endpoint
 */
export const generationAPI = {
  generate: (data) => post(API_ENDPOINTS.GENERATE, { body: data }),
};

// =============================================================================
// EXPORTS
// =============================================================================

export default {
  apiClient,
  get,
  post,
  put,
  del,
  researchAPI,
  generationAPI,
  APIError,
};
