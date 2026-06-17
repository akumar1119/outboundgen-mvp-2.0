// api/_auth.js — JWT verification helper for Vercel serverless functions
import jwt from 'jsonwebtoken';

/**
 * Verify the Bearer token in the Authorization header.
 * Returns the decoded user payload on success, or null on failure.
 */
export const requireAuth = (req) => {
  const authHeader = req.headers?.authorization || req.headers?.Authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7);
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return null;
  }
};

/**
 * Express-style middleware helper that sends 401 if not authenticated.
 * Returns { authenticated: true, user } on success or { authenticated: false } on failure
 * (after writing the 401 response).
 */
export const enforceAuth = (req, res) => {
  const user = requireAuth(req);
  if (!user) {
    res.status(401).json({ success: false, error: 'Unauthorized' });
    return { authenticated: false };
  }
  return { authenticated: true, user };
};
