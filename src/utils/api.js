// src/utils/api.js (fully updated)
// Simple utility for making API calls with enhanced error handling
const apiCall = async (endpoint, options = {}) => {
  try {
    // Default options
    const defaultOptions = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    };
    // Merge with provided options
    const config = {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers,
      },
    };
    // Add CORS mode to handle potential CORS issues
    config.mode = 'cors';
    
    // Construct the full URL - UPDATED TO USE PORT 5001
    const fullUrl = `http://localhost:5001/api${endpoint}`;
    console.log(`Making API call to: ${fullUrl}`);
    console.log('Request config:', config);
    
    // Handle body serialization - only stringify objects, not already stringified data
    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }
    
    // Make the API call
    const response = await fetch(fullUrl, config);
    
    console.log(`Response status: ${response.status} ${response.statusText}`);
    console.log('Response headers:', response.headers);
    if (!response.ok) {
      // Try to parse error response
      let errorMessage = 'An unexpected error occurred. Please try again.';
      let errorData = null;
      
      try {
        errorData = await response.text();
        console.log('Error response text:', errorData);
        
        // Try to parse as JSON if possible
        try {
          const jsonError = JSON.parse(errorData);
          errorMessage = jsonError.message || errorMessage;
        } catch (e) {
          // Not JSON, use the text as is or status text
          if (errorData && errorData.trim().startsWith('<!DOCTYPE')) {
            // HTML response (likely an error page)
            errorMessage = `Server returned HTML error page (status ${response.status}). The API endpoint may not exist or the server may be misconfigured.`;
          } else {
            errorMessage = errorData || response.statusText || errorMessage;
          }
        }
      } catch (e) {
        // If error response is not readable, use status text
        errorMessage = response.statusText || errorMessage;
        console.error('Error reading response:', e);
      }
      
      // Create a more detailed error object
      const error = new Error(errorMessage);
      error.status = response.status;
      error.statusText = response.statusText;
      error.endpoint = endpoint;
      error.url = fullUrl;
      error.responseData = errorData;
      throw error;
    }
    // Parse and return the response
    const data = await response.json();
    console.log('API response data:', data);
    return data;
  } catch (error) {
    // Re-throw the error with additional context if needed
    console.error(`API call to ${endpoint} failed:`, error);
    console.error('Error details:', {
      message: error.message,
      status: error.status,
      statusText: error.statusText,
      endpoint: error.endpoint,
      url: error.url,
      responseData: error.responseData ? error.responseData.substring(0, 200) + '...' : null
    });
    
    // Provide more helpful error message for 404
    if (error.status === 404) {
      console.error(`
API Endpoint Not Found:
- URL: ${error.url}
- This typically means:
  1. The backend server is not running
  2. The backend server is running but doesn't have this endpoint
  3. There's a configuration issue in the backend
To resolve this issue:
1. Check if your backend server is running on port 5001
2. Verify that the backend has an endpoint for ${error.endpoint}
3. Check the backend server logs for more details
      `);
    }
    
    throw error;
  }
};
export default apiCall;