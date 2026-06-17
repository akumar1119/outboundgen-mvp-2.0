// api/generate.js — Vercel serverless function
// Ported from netlify/functions/generate.js with Vercel (req, res) signature.
// Routes through Z.ai (Anthropic-compatible) via api/_llm.js.
import { generateContent } from './_llm.js';
import { enforceAuth } from './_auth.js';
import { setCorsHeaders, handlePreflight, sendError } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (handlePreflight(req, res)) return;

  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }

  // Require auth — returns 401 if missing/invalid
  const auth = enforceAuth(req, res);
  if (!auth.authenticated) return;
  console.log('🔐 [AUTH] User:', auth.user.email);

  try {
    const { prompt, model, maxTokens = 1000, temperature = 0.7 } = req.body || {};

    if (!prompt) {
      return sendError(res, 400, 'Prompt is required');
    }

    console.log('🔍 [/api/generate] prompt length:', prompt.length);

    // Z.ai gateway ignores `model` (uses ZAI_MODEL env var) — passing it for logging only
    const content = await generateContent(prompt, maxTokens, temperature);

    return res.status(200).json({
      success: true,
      content,
      model: model || process.env.ZAI_MODEL || 'glm-5-turbo'
    });
  } catch (error) {
    console.error('Generate error:', error.message);
    if (error.message.includes('ZAI_API_KEY')) {
      return sendError(res, 500, 'Z.ai API key not configured');
    }
    if (error.message.includes('rate limit')) {
      return sendError(res, 429, error.message);
    }
    return sendError(res, 500, 'Generation failed', error.message);
  }
}
