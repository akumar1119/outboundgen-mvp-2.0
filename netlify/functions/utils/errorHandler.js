// Standardized error response utility for Netlify functions

export const createErrorResponse = (error, context, statusCode = 500) => {
  console.error(`Error in ${context}:`, error);

  // Handle specific error types
  if (error.name === 'MongoNetworkError' || error.name === 'MongoTimeoutError') {
    return {
      statusCode: 503,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        error: 'Database connection failed',
        details: 'Unable to connect to the database. Please try again later.',
        context,
        timestamp: new Date().toISOString()
      })
    };
  }

  // Handle timeout errors
  if (error.name === 'TimeoutError' || error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
    return {
      statusCode: 504,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        error: 'Request timeout',
        details: 'The request took too long to process. Please try again with a simpler request or check back later.',
        context,
        suggestion: 'Try reducing the research scope or using a faster AI model',
        timestamp: new Date().toISOString()
      })
    };
  }

  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return {
      statusCode: 401,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        error: 'Authentication error',
        details: error.message,
        context,
        timestamp: new Date().toISOString()
      })
    };
  }

  if (error.name === 'ValidationError') {
    return {
      statusCode: 400,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        error: 'Validation error',
        details: error.message,
        context,
        timestamp: new Date().toISOString()
      })
    };
  }

  // Generic error response
  return {
    statusCode,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : 'An unexpected error occurred',
      context,
      timestamp: new Date().toISOString()
    })
  };
};

export const createSuccessResponse = (data, message = 'Success') => {
  return {
    statusCode: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    })
  };
};