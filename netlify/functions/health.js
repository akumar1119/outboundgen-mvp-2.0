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

    // Health check response
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'outboundgen-api',
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'production',
      uptime: process.uptime(),
      requestId: context.awsRequestId
    };

    // Check database connectivity if MongoDB URI is available
    if (process.env.MONGODB_URI) {
      try {
        const { MongoClient } = await import('mongodb');
        const client = new MongoClient(process.env.MONGODB_URI, {
          maxPoolSize: 1,
          serverSelectionTimeoutMS: 2000
        });

        await client.connect();
        await client.db('admin').command({ ping: 1 });
        await client.close();

        healthStatus.database = 'connected';
      } catch (dbError) {
        healthStatus.database = 'disconnected';
        healthStatus.databaseError = dbError.message;
      }
    } else {
      healthStatus.database = 'not_configured';
    }

    // Check OpenRouter API key if available
    if (process.env.OPENROUTER_API_KEY) {
      healthStatus.openRouter = 'configured';
    } else {
      healthStatus.openRouter = 'not_configured';
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(healthStatus)
    };

  } catch (error) {
    console.error('Health check error:', error);

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        status: 'unhealthy',
        error: 'Health check failed',
        details: error.message,
        timestamp: new Date().toISOString(),
        requestId: context.awsRequestId
      })
    };
  }
};