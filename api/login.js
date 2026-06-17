// api/login.js — Vercel serverless function
// Ported from netlify/functions/login.js with Vercel (req, res) signature.
// Verifies credentials against MongoDB and returns a JWT.
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getUsersCollection } from './_db.js';
import { setCorsHeaders, handlePreflight, sendError } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (handlePreflight(req, res)) return;

  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }

  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required');
    }

    const users = await getUsersCollection();
    const user = await users.findOne({ email });
    if (!user) {
      return sendError(res, 401, 'Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return sendError(res, 401, 'Invalid credentials');
    }

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    if (error.name === 'MongoServerSelectionError' || error.name === 'MongoNetworkError') {
      return sendError(res, 503, 'Database connection failed');
    }
    return sendError(res, 500, 'Internal server error');
  }
}
