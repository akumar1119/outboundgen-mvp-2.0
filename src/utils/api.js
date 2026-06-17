// src/utils/api.js
// Frontend API wrapper for the Outboundgen backend (Vercel serverless functions).
// Uses relative URLs so the same code works in dev (CRA proxy) and production (Vercel same-origin).
// Auto-attaches JWT from localStorage for authenticated endpoints.
const apiCall = async (endpoint, options = {}) => {
  try {
    const defaultOptions = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    // Merge with provided options
    const config = {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers
      }
    };

    // Attach JWT if available (skip for /api/login and /api/signup which are public)
    const token = localStorage.getItem('outboundgen_token');
    if (token && !endpoint.includes('/login') && !endpoint.includes('/signup')) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // Relative URL — works on Vercel (same-origin) and dev (CRA proxy or direct)
    // Avoid double-prefixing when endpoint already starts with /api
    const path = endpoint.startsWith('/api') ? endpoint : `/api${endpoint}`;
    const fullUrl = path;
    console.log(`Making API call to: ${fullUrl}`);

    // Serialize body if it's an object
    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    const response = await fetch(fullUrl, config);

    if (!response.ok) {
      let errorMessage = 'An unexpected error occurred. Please try again.';
      let errorData = null;

      try {
        errorData = await response.text();
        try {
          const jsonError = JSON.parse(errorData);
          errorMessage = jsonError.error || jsonError.message || errorMessage;
        } catch (e) {
          if (errorData && errorData.trim().startsWith('<!DOCTYPE')) {
            errorMessage = `Server returned HTML error page (status ${response.status}). The API endpoint may not exist or the server may be misconfigured.`;
          } else {
            errorMessage = errorData || response.statusText || errorMessage;
          }
        }
      } catch (e) {
        errorMessage = response.statusText || errorMessage;
      }

      const error = new Error(errorMessage);
      error.status = response.status;
      error.statusText = response.statusText;
      error.endpoint = endpoint;
      error.url = fullUrl;
      error.responseData = errorData;
      throw error;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`API call to ${endpoint} failed:`, error.message);
    throw error;
  }
};

export default apiCall;
