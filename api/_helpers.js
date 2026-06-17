// api/_helpers.js — shared request/response helpers for Vercel functions

// Vercel parses JSON bodies automatically when Content-Type is application/json.
// This fallback handles edge cases where the body arrives as a string.
export const parseBody = (req) => {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body);
  } catch (e) {
    throw new Error('Invalid JSON in request body');
  }
};

// Standard CORS headers — open for the demo. Tighten to the Vercel URL later.
export const setCorsHeaders = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
};

// Handle OPTIONS preflight uniformly
export const handlePreflight = (req, res) => {
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res);
    res.status(200).end();
    return true;
  }
  return false;
};

// Centralized error response
export const sendError = (res, status, message, details = null) => {
  const body = { success: false, error: message };
  if (details) body.details = details;
  return res.status(status).json(body);
};
