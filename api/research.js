// api/research.js — Vercel serverless function
// Ported from netlify/functions/research.js with Vercel (req, res) signature.
// Routes through Z.ai via api/_llm.js.
import { generateContent } from './_llm.js';
import { enforceAuth } from './_auth.js';
import { setCorsHeaders, handlePreflight, sendError } from './_helpers.js';

// Full research prompt (800+ words)
function buildFullResearchPrompt(companyName, criteria, persona, personalInfo = null) {
  const {
    productSolution = '',
    targetPersonas = [],
    valueFocus = [],
    competitiveContext = []
  } = criteria || {};

  const {
    name = 'Sales Professional',
    role = 'Sales Representative',
    company = 'Your Company'
  } = personalInfo || persona || {};

  const targetPersonasText = targetPersonas.length ? targetPersonas.join(', ') : 'decision makers';
  const valueFocusText = valueFocus.length ? valueFocus.join(', ') : 'business value creation';
  const competitiveContextText = competitiveContext.length ? competitiveContext.join(', ') : 'industry competitors';

  return `You are a ${role} at ${company}. You specialize in account research and competitive analysis for identifying sales opportunities.

Research ${companyName} and provide comprehensive insights focused on ${productSolution || 'business solutions'}.

**RESEARCH CONTEXT:**
- **Product/Solution:** ${productSolution || 'Business solutions'}
- **Target Personas:** ${targetPersonasText}
- **Value Focus:** ${valueFocusText}
- **Competitive Context:** ${competitiveContextText}

**RESEARCH REQUIREMENTS:**
Provide your findings in the following format:

# ${companyName} - Company Research

## Company Overview
- **Business Type & Revenue Model:** [Provide specific details]
- **Headquarters:** [City, State/Country]
- **Employee Count:** [Number or range]
- **Annual Revenue:** [Amount or range]
- **Industry/Sub-sector:** [Specific industry details]
- **Business Model:** [B2B/B2C, customer base, market position]

## Current Business Challenges
- **Primary Challenge:** [Most significant business challenge]
- **Secondary Challenge:** [Second major challenge]
- **Operational Issues:** [Day-to-day operational problems]
- **Growth Limitations:** [Barriers to scaling or expansion]
- **Strategic Priorities:** [Key business objectives and initiatives]

## Technology & Operations
- **Current Tech Stack:** [Key systems and platforms]
- **Business Operations:** [How they deliver products/services]
- **Integration Needs:** [System connectivity requirements]
- **Digital Maturity:** [Level of technology adoption]
- **Automation Opportunities:** [Potential for process improvement]

## Market & Competitive Position
- **Market Position:** [Where they stand in their industry]
- **Key Competitors:** [Main competitors and alternatives]
- **Competitive Advantages:** [What makes them successful]
- **Market Challenges:** [Industry-specific pressures]
- **Growth Opportunities:** [Potential areas for expansion]

## Target Personas & Decision Making
- **Key Decision Makers:** [Roles and titles of key contacts]
- **Decision Process:** [How they make purchasing decisions]
- **Budget Considerations:** [Financial planning and priorities]
- **Timeline Factors:** [Seasonal or cyclical considerations]
- **Stakeholder Dynamics:** [Internal politics and influences]

## Value Opportunity Analysis
- **Problem Areas:** [Where ${productSolution || 'your solution'} could help]
- **Business Impact:** [Potential ROI and business value]
- **Competitive Differentiation:** [How ${company || 'your company'} compares]
- **Implementation Considerations:** [What would be needed to succeed]
- **Success Metrics:** [How they would measure success]

## Strategic Insights
- **Key Insights:** [Most important findings for sales outreach]
- **Timing Opportunities:** [When to approach them]
- **Relationship Pathways:** [How to connect and engage]
- **Potential Objections:** [Likely concerns and how to address]
- **Next Best Actions:** [Recommended sales approach]

IMPORTANT:
1. Provide accurate and up-to-date information
2. Focus on business challenges relevant to ${productSolution || 'business solutions'}
3. Be comprehensive but concise (aim for 800 words total)
4. If specific information is not available, write "Information not available"
5. Do not make up information
6. Maintain this exact formatting structure with all headers left-aligned`;
}

// Quick research prompt (500 words)
function buildQuickResearchPrompt(companyName, criteria, persona, personalInfo = null) {
  const {
    productSolution = '',
    targetPersonas = [],
    valueFocus = [],
    competitiveContext = []
  } = criteria || {};

  const {
    role = 'Sales Representative',
    company = 'Your Company'
  } = personalInfo || persona || {};

  const targetPersonasText = targetPersonas.length ? targetPersonas.join(', ') : 'decision makers';
  const valueFocusText = valueFocus.length ? valueFocus.join(', ') : 'business value creation';
  const competitiveContextText = competitiveContext.length ? competitiveContext.join(', ') : 'industry competitors';

  return `You are a ${role} at ${company}. Conduct focused research on ${companyName} to identify sales opportunities for ${productSolution || 'business solutions'}.

**QUICK RESEARCH CONTEXT:**
- **Product/Solution:** ${productSolution || 'Business solutions'}
- **Target Personas:** ${targetPersonasText}
- **Value Focus:** ${valueFocusText}
- **Competitive Context:** ${competitiveContextText}

**REQUIREMENTS:**
Provide concise findings focusing on the most relevant information for sales outreach. Keep response under 500 words.

# ${companyName} - Quick Research Summary

## Company Snapshot
- **Business:** [Core business and revenue model]
- **Size:** [Employees and revenue range]
- **Industry:** [Primary industry and market position]
- **Location:** [Headquarters and key operations]

## Key Challenges
- **Primary Challenge:** [Biggest business problem]
- **Operational Issues:** [Day-to-day problems]
- **Growth Barriers:** [What's holding them back]

## Technology & Operations
- **Current Systems:** [Key technologies in use]
- **Business Operations:** [How they operate]
- **Integration Needs:** [System connectivity]

## Sales Opportunity
- **Problem Fit:** [How ${productSolution || 'your solution'} addresses their challenges]
- **Value Proposition:** [Specific benefits you can provide]
- **Competitive Edge:** [Your advantage over alternatives]
- **Decision Context:** [How they make buying decisions]

## Next Steps
- **Key Contacts:** [Who to target]
- **Timing:** [When to approach]
- **Approach Strategy:** [How to engage]
- **Success Metrics:** [How they'll measure value]

GUIDELINES:
1. Focus on most relevant information for sales outreach
2. Directly relate findings to ${productSolution || 'your solution'}
3. Be concise and actionable (aim for 500 words)
4. Highlight the most relevant information, don't miss key opportunities
5. Use "Information not available" for missing data
6. Keep formatting clean and consistent`;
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
    const {
      companyName,
      criteria,
      persona,
      personalInfo,
      autoSummarize = true,
      isQuickResearch = false
    } = req.body || {};

    if (!companyName || !criteria || !persona) {
      return sendError(res, 400, 'Missing required fields', 'companyName, criteria, and persona are required');
    }

    console.log(`🎯 Research request for: ${companyName} (quick=${isQuickResearch})`);

    const prompt = isQuickResearch
      ? buildQuickResearchPrompt(companyName, criteria, persona, personalInfo)
      : buildFullResearchPrompt(companyName, criteria, persona, personalInfo);

    const maxTokens = isQuickResearch ? 1500 : 2500;
    const content = await generateContent(prompt, maxTokens, 0.7);

    return res.status(200).json({
      success: true,
      data: {
        rawContent: content,
        companyName,
        wasOptimized: false,
        autoSummarized: autoSummarize
      }
    });
  } catch (error) {
    console.error('Research error:', error.message);
    if (error.message.includes('ZAI_API_KEY')) {
      return sendError(res, 500, 'Z.ai API key not configured');
    }
    if (error.message.includes('rate limit')) {
      return sendError(res, 429, error.message);
    }
    return sendError(res, 500, 'Research failed', error.message);
  }
}
