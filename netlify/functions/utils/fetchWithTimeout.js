// Timeout-aware fetch utility for Netlify functions
import { createErrorResponse } from './errorHandler.js';

/**
 * Make a fetch request with timeout handling
 * @param {string} url - The URL to fetch
 * @param {Object} options - Fetch options
 * @param {number} timeoutMs - Timeout in milliseconds (default: 85000ms - slightly less than Netlify's 90s limit)
 * @returns {Promise<Response>} - Fetch response
 */
export const fetchWithTimeout = async (url, options = {}, timeoutMs = 85000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      const timeoutError = new Error(`Request timeout after ${timeoutMs}ms`);
      timeoutError.name = 'TimeoutError';
      timeoutError.code = 'ETIMEDOUT';
      throw timeoutError;
    }

    throw error;
  }
};

/**
 * Make a request to OpenRouter API with timeout and retry logic
 * @param {Object} requestBody - The request body for OpenRouter
 * @param {string} context - Context for error logging
 * @returns {Promise<Object>} - OpenRouter response
 */
export const fetchOpenRouterWithTimeout = async (requestBody, context = 'OpenRouter API') => {
  const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('OpenRouter API key not configured');
  }

  try {
    console.log(`🚀 [${context}] Starting request with timeout protection...`);
    console.log(`🚀 [${context}] Model: ${requestBody.model}`);
    console.log(`🚀 [${context}] Max tokens: ${requestBody.max_tokens}`);

    const response = await fetchWithTimeout(
      OPENROUTER_API_URL,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': process.env.APP_URL || 'https://your-app-url.netlify.app',
          'X-Title': process.env.APP_NAME || 'Outboundgen'
        },
        body: JSON.stringify(requestBody)
      },
      85000 // 85 seconds timeout (slightly less than Netlify's 90s limit)
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error(`❌ [${context}] API error:`, errorData);
      throw new Error(`OpenRouter API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const responseData = await response.json();
    console.log(`✅ [${context}] Request completed successfully`);

    return responseData;
  } catch (error) {
    console.error(`❌ [${context}] Request failed:`, error.message);
    throw error;
  }
};

/**
 * Retry a function with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {Object} options - Retry options
 * @returns {Promise<any>} - Function result
 */
export const withRetry = async (fn, options = {}) => {
  const {
    maxRetries = 2,
    baseDelay = 1000,
    maxDelay = 10000,
    context = 'Retry operation'
  } = options;

  let lastError;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt > maxRetries) {
        console.error(`❌ [${context}] All ${maxRetries} retries exhausted`);
        throw error;
      }

      const delay = Math.min(baseDelay * Math.pow(2, attempt - 1), maxDelay);
      console.warn(`⚠️ [${context}] Attempt ${attempt} failed, retrying in ${delay}ms...`, error.message);

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
};