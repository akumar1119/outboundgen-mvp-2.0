export const handler = async (event, context) => {
  // Set CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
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
    // Only allow GET requests
    if (event.httpMethod !== 'GET') {
      return {
        statusCode: 405,
        headers,
        body: JSON.stringify({ error: 'Method not allowed' })
      };
    }

    // Check OpenRouter API key
    const apiKey = process.env.OPENROUTER_API_KEY;
    const jwtSecret = process.env.JWT_SECRET;
    const mongoUri = process.env.MONGODB_URI;

    const status = {
      openRouter: apiKey ? 'configured' : 'missing',
      jwtSecret: jwtSecret ? 'configured' : 'missing',
      mongoDb: mongoUri ? 'configured' : 'missing',
      timestamp: new Date().toISOString(),
      requestId: context.awsRequestId
    };

    // Check if all required configs are present
    const allConfigured = apiKey && jwtSecret && mongoUri;
    status.overall = allConfigured ? 'ready' : 'incomplete';

    // Validate API key format (basic check)
    if (apiKey) {
      if (apiKey.startsWith('sk-') || apiKey.startsWith('sk-or-')) {
        status.openRouterValid = true;
      } else {
        status.openRouterValid = false;
        status.openRouterMessage = 'API key format appears invalid';
      }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(status)
    };

  } catch (error) {
    console.error('Check API key error:', error);

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'Failed to check API configuration',
        details: error.message,
        timestamp: new Date().toISOString(),
        requestId: context.awsRequestId
      })
    };
  }
};