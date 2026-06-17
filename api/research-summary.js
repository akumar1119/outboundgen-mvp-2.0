// api/research-summary.js — Vercel serverless function
// Ported from netlify/functions/research-summary.js with Vercel (req, res) signature.
// Routes through Z.ai via api/_llm.js.
import { generateContent } from './_llm.js';
import { enforceAuth } from './_auth.js';
import { setCorsHeaders, handlePreflight, sendError } from './_helpers.js';

function buildSummaryPrompt(tier, companyName, researchContent) {
  if (tier === 'full') {
    return `Create a comprehensive summary of the following company research for ${companyName}. This summary should be between 1500-2000 words and include all important details that would be relevant for personalized outreach. Include:
1. Complete company information (industry, size, business model, revenue)
2. Detailed challenges and pain points
3. Recent developments and news
4. Technology stack and integration issues
5. Key insights and opportunity areas
6. Decision maker context
Here's the research to summarize:
${researchContent}
Please provide a detailed, well-structured summary that maintains all critical information.`;
  }
  if (tier === 'medium') {
    return `Create a medium-length summary of the following company research for ${companyName}. This summary should be between 800-1200 words and focus on the most important details for personalized outreach. Include:
1. Key company information (industry, size, business model)
2. Main challenges and pain points
3. Important recent developments
4. Technology stack highlights
5. Key insights and opportunity areas
Here's the research to summarize:
${researchContent}
Please provide a concise but comprehensive summary that retains the most critical information.`;
  }
  if (tier === 'short') {
    return `Create a concise summary of the following company research for ${companyName}. This summary should be between 500-800 words and focus only on the most essential details for personalized outreach. Include:
1. Basic company information (industry, size)
2. Top challenges and pain points
3. Key recent developments
4. Primary technology stack issues
5. Most important opportunity areas
Here's the research to summarize:
${researchContent}
Please provide a very concise summary with only the most critical information.`;
  }
  return null;
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (handlePreflight(req, res)) return;

  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }

  const auth = enforceAuth(req, res);
  if (!auth.authenticated) return;
  console.log('🔐 [AUTH] User:', auth.user.email);

  try {
    const { researchContent, companyName, tier, selectedModel } = req.body || {};

    if (!researchContent || !companyName || !tier) {
      return sendError(res, 400, 'Research content, company name, and tier are required');
    }

    const summaryPrompt = buildSummaryPrompt(tier, companyName, researchContent);
    if (!summaryPrompt) {
      return sendError(res, 400, 'Invalid tier. Must be "full", "medium", or "short".');
    }

    const maxTokens = tier === 'full' ? 2500 : tier === 'medium' ? 1500 : 1000;
    const content = await generateContent(summaryPrompt, maxTokens, 0.7);

    return res.status(200).json({
      success: true,
      data: {
        tier,
        summary: content
      }
    });
  } catch (error) {
    console.error('Research-summary error:', error.message);
    if (error.message.includes('ZAI_API_KEY')) {
      return sendError(res, 500, 'Z.ai API key not configured');
    }
    if (error.message.includes('rate limit')) {
      return sendError(res, 429, error.message);
    }
    return sendError(res, 500, 'Summary generation failed', error.message);
  }
}
