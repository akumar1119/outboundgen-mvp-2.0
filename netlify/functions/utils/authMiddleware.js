// Authentication middleware for Netlify functions
import jwt from 'jsonwebtoken';

export const authenticateRequest = async (event, context) => {
  try {
    // Get Authorization header
    const authHeader = event.headers['authorization'] || event.headers['Authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        isAuthenticated: false,
        error: 'Missing or invalid Authorization header',
        statusCode: 401
      };
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return {
        isAuthenticated: false,
        error: 'No token provided',
        statusCode: 401
      };
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if token is expired
    const now = Math.floor(Date.now() / 1000);
    if (decoded.exp && decoded.exp < now) {
      return {
        isAuthenticated: false,
        error: 'Token expired',
        statusCode: 401
      };
    }

    return {
      isAuthenticated: true,
      user: decoded,
      token: token
    };
  } catch (error) {
    console.error('Authentication error:', error);

    if (error.name === 'JsonWebTokenError') {
      return {
        isAuthenticated: false,
        error: 'Invalid token',
        statusCode: 401
      };
    }

    if (error.name === 'TokenExpiredError') {
      return {
        isAuthenticated: false,
        error: 'Token expired',
        statusCode: 401
      };
    }

    return {
      isAuthenticated: false,
      error: 'Authentication failed',
      statusCode: 500
    };
  }
};

export const createAuthResponse = (isAuthenticated, user = null, error = null, statusCode = 200) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (!isAuthenticated) {
    return {
      statusCode,
      headers,
      body: JSON.stringify({
        success: false,
        error: error || 'Authentication failed'
      })
    };
  }

  return {
    statusCode,
    headers,
    body: JSON.stringify({
      success: true,
      user: user
    })
  };
};