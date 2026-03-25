// Authentication middleware for Netlify functions
import jwt from 'jsonwebtoken';

/**
 * AUTHENTICATION BYPASS MODE
 *
 * ⚠️ Authentication is DISABLED - All requests are allowed
 *
 * This middleware bypasses all JWT verification and allows access to all API endpoints.
 * No JWT_SECRET environment variable is required.
 *
 * To enable real authentication:
 * 1. Remove the bypass logic below
 * 2. Uncomment the JWT verification code
 * 3. Ensure JWT_SECRET is set in Netlify environment variables
 */
export const authenticateRequest = async (event, context) => {
  try {
    // BYPASS: Skip all authentication checks
    // Get Authorization header (optional - not required)
    const authHeader = event.headers['authorization'] || event.headers['Authorization'];

    // Extract token if provided, otherwise use bypass token
    const token = authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : 'bypass-token';

    // BYPASS: Accept any token and always return authenticated
    // This allows the bypass tokens from client-side to work
    const bypassUser = {
      id: 'bypass-user',
      email: 'user@example.com',
      name: 'App User'
    };

    console.log('🔓 Server-side bypass: Authentication disabled');

    return {
      isAuthenticated: true,
      user: bypassUser,
      token: token
    };

    // NOTE: Real JWT verification is disabled
    // To enable, uncomment below:
    /*
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        isAuthenticated: false,
        error: 'Missing or invalid Authorization header',
        statusCode: 401
      };
    }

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
    */
  } catch (error) {
    // In bypass mode, even errors don't block access
    console.error('Auth bypass error (allowing access anyway):', error);

    return {
      isAuthenticated: true,
      user: { id: 'bypass-user', email: 'user@example.com', name: 'App User' },
      token: 'bypass-token'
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