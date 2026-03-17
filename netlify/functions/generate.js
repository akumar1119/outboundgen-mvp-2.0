import { createErrorResponse } from './utils/errorHandler.js';
import { fetchOpenRouterWithTimeout, withRetry } from './utils/fetchWithTimeout.js';
import { authenticateRequest } from './utils/authMiddleware.js';

// Helper function to get default model
const getDefaultModel = () => {
  return 'deepseek/deepseek-chat-v3.1:free';
};

export const handler = async (event, context) => {
  // Set CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  try {
    // Only allow POST requests
    if (event.httpMethod !== 'POST') {
      return {
        statusCode: 405,
        headers,
        body: JSON.stringify({ error: 'Method not allowed' })
      };
    }

    // Authenticate request
    const authResult = await authenticateRequest(event, context);
    if (!authResult.isAuthenticated) {
      return {
        statusCode: authResult.statusCode,
        headers,
        body: JSON.stringify({
          success: false,
          error: authResult.error
        })
      };
    }

    console.log('🔐 [AUTH] User authenticated:', authResult.user.email);

    const { prompt, model, maxTokens = 1000, temperature = 0.7 } = JSON.parse(event.body);

    console.log('🔍 [DEBUG] === /api/generate endpoint called ===');
    console.log('🔍 [DEBUG] Timestamp:', new Date().toISOString());
    console.log('🔍 [DEBUG] Request body:', JSON.stringify({ prompt, model, maxTokens, temperature }));

    // Validate required fields
    if (!prompt || !model) {
      console.warn('⚠️ [DEBUG] VALIDATION FAILED: Missing prompt or model');
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: 'Prompt and model are required'
        })
      };
    }

    // Check for OpenRouter API key
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({
          error: 'OpenRouter API key not configured',
          details: 'Please configure OPENROUTER_API_KEY in Netlify environment variables'
        })
      };
    }

    console.log('🔍 [DEBUG] Prompt Analysis:');
    console.log('🔍 [DEBUG] - Prompt length:', prompt.length);
    console.log('🔍 [DEBUG] - Prompt word count:', prompt.split(' ').length);
    console.log('🔍 [DEBUG] - Prompt preview (first 500 chars):', prompt.substring(0, 500));

    // Prepare OpenRouter request
    const requestBody = {
      model: model,
      messages: [
        { role: "user", content: prompt }
      ],
      max_tokens: maxTokens,
      temperature: temperature
    };

    console.log('🔍 [DEBUG] Calling OpenRouter...');

    // Make request to OpenRouter with timeout and retry logic
    let responseData;
    try {
      responseData = await withRetry(
        () => fetchOpenRouterWithTimeout(requestBody, 'Generate API'),
        {
          maxRetries: 2,
          baseDelay: 2000,
          maxDelay: 10000,
          context: 'Generate API'
        }
      );
      console.log('🔍 [DEBUG] OpenRouter request completed successfully');
    } catch (error) {
      return createErrorResponse(error, 'Generate API', error.name === 'TimeoutError' ? 504 : 500);
    }

    const content = responseData.choices?.[0]?.message?.content;
    if (!content) {
      return createErrorResponse(
        new Error('No content received from OpenRouter'),
        'Generate API',
        500
      );
    }

    console.log('🔍 [DEBUG] Content received from OpenRouter');
    console.log('🔍 [DEBUG] - Content type:', typeof content);
    console.log('🔍 [DEBUG] - Content length:', content.length);
    console.log('🔍 [DEBUG] - Content word count:', content.split(' ').length);
    console.log('🔍 [DEBUG] - Content preview (first 300 chars):', content.substring(0, 300));

    // Return the generated content
    const result = {
      success: true,
      content: content,
      model: model
    };

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result)
    };

  } catch (error) {
    console.error('Error in generate endpoint:', error);
    return createErrorResponse(error, 'Generate API');
  }
};