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

    const { researchContent, companyName, tier, selectedModel } = JSON.parse(event.body);

    console.log('=== /api/research/summary endpoint called ===');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Request body:', JSON.stringify({ researchContent: researchContent?.substring(0, 100) + '...', companyName, tier, selectedModel }));

    if (!researchContent || !companyName || !tier) {
      console.log('Missing required parameters');
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: 'Research content, company name, and tier are required'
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

    console.log(`Generating ${tier} summary for company: ${companyName}`);

    let summaryPrompt;
    let maxTokens;

    // Set prompt and token limit based on tier
    switch (tier) {
      case 'full':
        summaryPrompt = `Create a comprehensive summary of the following company research for ${companyName}. This summary should be between 1500-2000 words and include all important details that would be relevant for personalized outreach. Include:
1. Complete company information (industry, size, business model, revenue)
2. Detailed challenges and pain points
3. Recent developments and news
4. Technology stack and integration issues
5. Key insights and opportunity areas
6. Decision maker context
Here's the research to summarize:
${researchContent}
Please provide a detailed, well-structured summary that maintains all critical information.`;
        maxTokens = 2500;
        break;

      case 'medium':
        summaryPrompt = `Create a medium-length summary of the following company research for ${companyName}. This summary should be between 800-1200 words and focus on the most important details for personalized outreach. Include:
1. Key company information (industry, size, business model)
2. Main challenges and pain points
3. Important recent developments
4. Technology stack highlights
5. Key insights and opportunity areas
Here's the research to summarize:
${researchContent}
Please provide a concise but comprehensive summary that retains the most critical information.`;
        maxTokens = 1500;
        break;

      case 'short':
        summaryPrompt = `Create a concise summary of the following company research for ${companyName}. This summary should be between 500-800 words and focus only on the most essential details for personalized outreach. Include:
1. Basic company information (industry, size)
2. Top challenges and pain points
3. Key recent developments
4. Primary technology stack issues
5. Most important opportunity areas
Here's the research to summarize:
${researchContent}
Please provide a very concise summary with only the most critical information.`;
        maxTokens = 1000;
        break;

      default:
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({
            error: 'Invalid tier specified. Must be "full", "medium", or "short".'
          })
        };
    }

    console.log('Summary prompt built successfully');
    console.log('Prompt length:', summaryPrompt.length);

    // Prepare OpenRouter request
    const requestBody = {
      model: selectedModel || getDefaultModel(),
      messages: [
        { role: "user", content: summaryPrompt }
      ],
      max_tokens: maxTokens,
      temperature: 0.7
    };

    console.log('Generating summary content...');

    // Make request to OpenRouter with timeout and retry logic
    let responseData;
    try {
      responseData = await withRetry(
        () => fetchOpenRouterWithTimeout(requestBody, 'Research Summary API'),
        {
          maxRetries: 2,
          baseDelay: 2000,
          maxDelay: 10000,
          context: 'Research Summary API'
        }
      );
    } catch (error) {
      return createErrorResponse(error, 'Research Summary API', error.name === 'TimeoutError' ? 504 : 500);
    }

    const summary = responseData.choices?.[0]?.message?.content;
    if (!summary) {
      return createErrorResponse(
        new Error('No content received from OpenRouter'),
        'Research Summary API',
        500
      );
    }

    console.log('Summary content generated successfully');
    console.log('Summary length:', summary.length);
    console.log('Summary preview:', summary.substring(0, 200) + '...');

    // Return the summary
    const result = {
      success: true,
      data: {
        tier: tier,
        summary: summary
      }
    };

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result)
    };

  } catch (error) {
    console.error('Error in summary endpoint:', error);
    return createErrorResponse(error, 'Research Summary API');
  }
};