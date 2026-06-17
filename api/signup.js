// api/signup.js — Vercel serverless function
// Ported from netlify/functions/signup.js with Vercel (req, res) signature.
// Creates a new user in MongoDB and returns a JWT.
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
    const { name, email, password, role, company } = req.body || {};

    if (!name || !email || !password) {
      return sendError(res, 400, 'Name, email, and password are required');
    }

    const users = await getUsersCollection();

    const existing = await users.findOne({ email });
    if (existing) {
      return sendError(res, 400, 'User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = {
      name,
      email,
      password: hashedPassword,
      role: role || 'user',
      company: company || '',
      createdAt: new Date()
    };

    const result = await users.insertOne(newUser);

    const token = jwt.sign(
      { userId: result.insertedId.toString(), email: newUser.email, name: newUser.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      message: 'User created successfully',
      token,
      user: {
        id: result.insertedId,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        company: newUser.company
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    if (error.name === 'MongoServerSelectionError' || error.name === 'MongoNetworkError') {
      return sendError(res, 503, 'Database connection failed');
    }
    return sendError(res, 500, 'Internal server error');
  }
}
