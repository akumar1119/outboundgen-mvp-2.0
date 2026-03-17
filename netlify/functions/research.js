import { createErrorResponse } from './utils/errorHandler.js';
import { fetchOpenRouterWithTimeout, withRetry } from './utils/fetchWithTimeout.js';
import { authenticateRequest } from './utils/authMiddleware.js';

// Helper function to get default model
const getDefaultModel = () => {
  return 'deepseek/deepseek-chat-v3.1:free';
};

// Helper function to build 4-field competitive research prompt
function build4FieldCompetitiveResearchPrompt(companyName, criteria, persona, personalInfo = null) {
  const {
    productSolution = '',
    targetPersonas = [],
    valueFocus = [],
    competitiveContext = []
  } = criteria;

  const {
    name = 'Sales Professional',
    role = 'Sales Representative',
    company = 'Your Company',
    email = 'your.email@company.com'
  } = personalInfo || persona;

  const targetPersonasText = targetPersonas.length > 0 ? targetPersonas.join(', ') : 'decision makers';
  const valueFocusText = valueFocus.length > 0 ? valueFocus.join(', ') : 'business value creation';
  const competitiveContextText = competitiveContext.length > 0 ? competitiveContext.join(', ') : 'industry competitors';

  return `You are a ${role} at ${company}. You specialize in account research and competitive analysis for identifying sales opportunities.

Research ${companyName} and provide comprehensive insights focused on ${productSolution || 'business solutions'}.

**RESEARCH CONTEXT:**
- **Product/Solution:** ${productSolution || 'Business solutions'}
- **Target Personas:** ${targetPersonasText}
- **Value Focus:** ${valueFocusText}
- **Competitive Context:** ${competitiveContextText}

**RESEARCH REQUIREMENTS:**
Provide your findings in the following EXACT format. Do not deviate from this structure:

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

// Helper function for Quick Research (500 words)
function build4FieldCompetitiveQuickResearchPrompt(companyName, criteria, persona, personalInfo = null) {
  const {
    productSolution = '',
    targetPersonas = [],
    valueFocus = [],
    competitiveContext = []
  } = criteria;

  const {
    name = 'Sales Professional',
    role = 'Sales Representative',
    company = 'Your Company',
    email = 'your.email@company.com'
  } = personalInfo || persona;

  const targetPersonasText = targetPersonas.length > 0 ? targetPersonas.join(', ') : 'decision makers';
  const valueFocusText = valueFocus.length > 0 ? valueFocus.join(', ') : 'business value creation';
  const competitiveContextText = competitiveContext.length > 0 ? competitiveContext.join(', ') : 'industry competitors';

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

export const handler = async (event, context) => {
  // Set CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  try {
    // Only allow POST requests
    if (event.httpMethod !== 'POST') {
      return {
        statusCode: 405,
        headers,
        body: JSON.stringify({ error: 'Method not allowed' })
      };
    }

    // Authenticate request
    const authResult = await authenticateRequest(event, context);
    if (!authResult.isAuthenticated) {
      return {
        statusCode: authResult.statusCode,
        headers,
        body: JSON.stringify({
          success: false,
          error: authResult.error
        })
      };
    }

    console.log('🔐 [AUTH] User authenticated:', authResult.user.email);

    const { companyName, criteria, persona, personalInfo, selectedModel, autoSummarize = true, isQuickResearch = false } = JSON.parse(event.body);

    // Validate required fields
    if (!companyName || !criteria || !persona) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: 'Missing required fields',
          details: 'companyName, criteria, and persona are required'
        })
      };
    }

    // Check for OpenRouter API key
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({
          error: 'OpenRouter API key not configured',
          details: 'Please configure OPENROUTER_API_KEY in Netlify environment variables'
        })
      };
    }

    console.log(`🎯 Research request for: ${companyName}`);
    console.log(`📊 Model: ${selectedModel || 'default'}`);
    console.log(`🔍 Quick research: ${isQuickResearch}`);

    // Build research prompt using user criteria
    const researchPrompt = isQuickResearch
      ? build4FieldCompetitiveQuickResearchPrompt(companyName, criteria, persona, personalInfo)
      : build4FieldCompetitiveResearchPrompt(companyName, criteria, persona, personalInfo);

    console.log('📝 Research prompt built successfully');
    console.log('Prompt length:', researchPrompt.length);

    // Prepare OpenRouter request
    const requestBody = {
      model: selectedModel || getDefaultModel(),
      messages: [
        { role: "user", content: researchPrompt }
      ],
      max_tokens: isQuickResearch ? 1500 : 2500,
      temperature: 0.7
    };

    // Make request to OpenRouter with timeout and retry logic
    let responseData;
    try {
      responseData = await withRetry(
        () => fetchOpenRouterWithTimeout(requestBody, 'Research API'),
        {
          maxRetries: 2,
          baseDelay: 2000,
          maxDelay: 10000,
          context: 'Research API'
        }
      );
    } catch (error) {
      return createErrorResponse(error, 'Research API', error.name === 'TimeoutError' ? 504 : 500);
    }

    const researchContent = responseData.choices?.[0]?.message?.content;
    if (!researchContent) {
      return createErrorResponse(
        new Error('No content received from OpenRouter'),
        'Research API',
        500
      );
    }

    console.log('Content length:', researchContent.length);
    console.log('Content preview:', researchContent.substring(0, 200) + '...');

    // Return the research content
    const result = {
      success: true,
      data: {
        rawContent: researchContent,
        companyName: companyName,
        wasOptimized: false,
        autoSummarized: autoSummarize
      }
    };

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result)
    };

  } catch (error) {
    console.error('Error in research endpoint:', error);
    return createErrorResponse(error, 'Research API');
  }
};