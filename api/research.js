// api/research.js (updated with debugging logs and improved error handling)
import express from 'express';
import { readFileSync } from 'fs';
import { join } from 'path';
import { generateContentDirect } from './generate.js';
const router = express.Router();
console.log('Research router initialized');

// Load default model from configuration
const getDefaultModel = (type = 'research') => {
  try {
    const modelsPath = join(process.cwd(), 'public', 'models.json');
    const modelsData = readFileSync(modelsPath, 'utf8');
    const modelsConfig = JSON.parse(modelsData);

    // For consistency, always use the research model regardless of type
    // This ensures that the user's selected research model is used for all research operations
    return modelsConfig.defaults.research || 'openai/gpt-4o-mini:online';
  } catch (error) {
    console.error('Error loading default model:', error);
    // For consistency, always use the same fallback model for all research operations
    return 'openai/gpt-4o-mini:online';
  }
};

// Research endpoint - OPTIMIZED: Combined research + summary in single call
router.post('/', async (req, res) => {
  const endpointStartTime = performance.now();
  console.log('=== OPTIMIZED RESEARCH ENDPOINT DEBUG ===');
  console.log('Timestamp:', new Date().toISOString());
  console.log('Request body:', JSON.stringify(req.body, null, 2));

  try {
    const { companyName, criteria, persona, selectedModel, autoSummarize = true, isQuickResearch = false } = req.body;

    console.log(`🚀 Backend processing started for: ${companyName}`);
    console.log(`🎯 Selected model: ${selectedModel || 'default'}`);
    if (selectedModel?.includes('perplexity')) {
      console.log(`🌐 WEB SEARCH ENABLED - Perplexity Sonar detected`);
    }

    if (!companyName) {
      console.log('ERROR: Company name is missing');
      return res.status(400).json({
        error: 'Company name is required'
      });
    }

    console.log(`Performing optimized research for company: ${companyName}`);

    // Extract criteria from the new 4-field structure
    const { researchCriteria, personaCriteria, personalInfo } = criteria || {};

    // Build dynamic research prompt based on criteria - using new 4-field structure
    const targetRoles = personaCriteria?.targetRoles || [];
    const decisionPriorities = personaCriteria?.decisionPriorities || [];
    const valuePropositions = personaCriteria?.valuePropositions || [];

    // Map new 4-field structure to research prompt variables
    const productSolution = researchCriteria?.productSolution || [];
    const targetPersonas = researchCriteria?.targetPersonas || [];
    const valueFocus = researchCriteria?.valueFocus || [];
    const competitiveContext = researchCriteria?.competitiveContext || [];

    // SIMPLIFIED: Use user-controlled research depth selection
    const needsConciseResearch = isQuickResearch;

    // Web search is always enabled for all research types (quick and normal)
    const useWebSearch = true;

    let researchPrompt = needsConciseResearch
      ? buildConciseResearchPrompt(companyName, targetRoles, decisionPriorities, valuePropositions, productSolution, useWebSearch)
      : buildFullResearchPrompt(companyName, targetRoles, decisionPriorities, valuePropositions,
          productSolution, targetPersonas, valueFocus, competitiveContext, useWebSearch);

    console.log('Research prompt built successfully (optimized)');
    console.log('Prompt length:', researchPrompt.length);
    console.log('Using concise mode:', needsConciseResearch);
    console.log('Quick research flag:', isQuickResearch);

    // Generate research content using LLM (single API call)
    const openRouterStartTime = performance.now();
    console.log('📡 Generating research content via OpenRouter...');

    // Use the same default model for both quick and regular research for consistency
    const defaultModel = getDefaultModel('research');

    const finalModel = selectedModel || defaultModel;
    console.log(`🎯 Using ${isQuickResearch ? 'QUICK RESEARCH' : 'REGULAR RESEARCH'} model:`, finalModel);
    console.log(`🔧 Web search ${finalModel.includes('perplexity') ? 'ENABLED' : 'DISABLED'}`);

    const researchContent = await generateContentDirect(
      researchPrompt,
      finalModel,
      needsConciseResearch ? 1500 : 2500
    );

    const openRouterEndTime = performance.now();
    const openRouterDuration = openRouterEndTime - openRouterStartTime;

    console.log('✅ Research content generated successfully');
    console.log('📊 Content length:', researchContent.length);
    console.log(`⏱️  OpenRouter API call duration: ${openRouterDuration.toFixed(2)}ms`);
    console.log(`📈 Content generation rate: ${(researchContent.length / openRouterDuration * 1000).toFixed(2)} chars/sec`);

    // OPTIMIZATION: If auto-summarize is enabled and content is long, generate summary in same call
    let summary = null;
    if (autoSummarize && researchContent.length > 1500) {
      const summaryStartTime = performance.now();
      console.log('📝 Auto-generating summary...');
      summary = await generateSummaryFromContent(researchContent, companyName, 'medium', selectedModel);
      const summaryDuration = performance.now() - summaryStartTime;
      console.log(`⏱️  Summary generation duration: ${summaryDuration.toFixed(2)}ms`);
    }

    const endpointEndTime = performance.now();
    const totalEndpointDuration = endpointEndTime - endpointStartTime;

    console.log(`🎯 Backend endpoint completed in ${totalEndpointDuration.toFixed(2)}ms`);
    console.log(`⚡ Breakdown: OpenRouter(${openRouterDuration.toFixed(2)}ms) + Processing(${(totalEndpointDuration - openRouterDuration).toFixed(2)}ms)`);
    console.log(`📦 Response includes summary: ${!!summary}`);

    // Return optimized response with both raw content and optional summary
    res.json({
      success: true,
      data: {
        rawContent: researchContent,
        summary: summary,
        companyName: companyName,
        wasOptimized: true,
        autoSummarized: !!summary,
        timing: {
          totalEndpointTime: totalEndpointDuration,
          openRouterTime: openRouterDuration,
          processingTime: totalEndpointDuration - openRouterDuration
        }
      }
    });
  } catch (error) {
    const endpointEndTime = performance.now();
    const totalEndpointDuration = endpointEndTime - endpointStartTime;

    console.error('❌ Error in optimized research endpoint:', error);
    console.log(`⚠️  Endpoint failed after ${totalEndpointDuration.toFixed(2)}ms`);
    console.log(`⚠️  Model attempted: ${selectedModel || 'default'}`);

    res.status(500).json({
      error: 'Internal server error',
      details: error.message,
      timing: {
        totalEndpointTime: totalEndpointDuration,
        failedAt: 'unknown'
      }
    });
  }
});

// Helper function to build concise research prompt
const buildConciseResearchPrompt = (companyName, targetRoles, decisionPriorities, valuePropositions, productSolution, useWebSearch = true) => {
  const webSearchInstructions = useWebSearch ? `

## WEB SEARCH REQUIREMENTS
- Use web search capabilities to find CURRENT information about ${companyName}
- Focus on RECENT developments (last 6-12 months)
- Search for latest news, funding rounds, leadership changes, product launches
- Verify employee counts and revenue figures with current data
- Look for recent press releases, quarterly reports, or industry analyses
- Ensure all information is UP-TO-DATE and not based on outdated knowledge` : '';

  return `You are a senior Business Analyst conducting B2B research for ${companyName}.

Target persona: ${targetRoles.join(', ')}
Their priorities: ${decisionPriorities.join(', ')}
Value proposition: ${valuePropositions.join(', ')}
Product/Service: ${productSolution.join(', ')}${webSearchInstructions}

Provide CONCISE research in this format:

# ${companyName} - B2B Research Summary

## Company Overview
- **Business**: [Type & model]
- **Scale**: [Employees, revenue]
- **Industry**: [Specific sector]

## Key Insights
- [3-4 critical bullets, 15-20 words each]

## Solution Focus
- **Product/Service**: ${productSolution.join(', ') || 'Analyze relevant solutions'}
- **Target Personas**: ${targetRoles.join(', ')}

## Value Proposition
- **Value Focus**: ${decisionPriorities.join(', ')}
- **Benefits**: [Key benefits provided]

## Competitive Context
- **Market Position**: [Company's position in market]
- **Key Competitors**: [Main competitors and alternatives]

## Decision-Maker Insights
- **Target**: ${targetRoles.join(', ')}
- **Priorities**: ${decisionPriorities.join(', ')}

Keep response under 500 words. Focus only on most critical B2B insights for personalized outreach.

${useWebSearch ? 'IMPORTANT: Use web search to ensure all information is current and up-to-date. Do not rely on training data cutoff.' : ''}`;
};

// Helper function to build full research prompt
const buildFullResearchPrompt = (companyName, targetRoles, decisionPriorities, valuePropositions, productSolution, targetPersonas, valueFocus, competitiveContext, useWebSearch = true) => {
  const webSearchInstructions = useWebSearch ? `

## WEB SEARCH REQUIREMENTS
- Use web search capabilities to find CURRENT information about ${companyName}
- Focus on RECENT developments (last 6-12 months)
- Search for latest news, funding rounds, leadership changes, product launches
- Verify employee counts and revenue figures with current data
- Look for recent press releases, quarterly reports, or industry analyses
- Ensure all information is UP-TO-DATE and not based on outdated knowledge
- Search for company website, LinkedIn profile, and recent news articles
- Check for recent mergers, acquisitions, or strategic partnerships` : '';

  return `You are a senior Business Analyst and Market Researcher supporting B2B sales professionals. You specialize in deep account research for companies, identifying opportunities for personalized outreach.

Your audience includes the following target persona(s): ${targetRoles.join(', ')}
Their decision priorities are: ${decisionPriorities.join(', ')}
The value proposition angle to emphasize is: ${valuePropositions.join(', ')}
Product/Service focus: ${productSolution.join(', ')}${webSearchInstructions}

Research ${companyName} and provide your findings in the following EXACT format. Do not deviate from this structure:

# ${companyName} - Company Research

## Company Overview
- **Business Type & Revenue Model**: [1 concise sentence]
- **Headquarters**: [City, State, Country]
- **Employee Count**: [Number or range]
- **Annual Revenue**: [Amount or range]
- **Industry/Sub-sector**: [Specific industry]
- **Market Position**: [Brief position description]

## Product/Solution Analysis
${productSolution && productSolution.length > 0 ?
`Product/Service: ${productSolution.join(', ')}` :
'Analyze relevant products and services'}
- **Primary Offering**: [Main product or service]
- **Key Features**: [Important capabilities]
- **Value Proposition**: [Core value provided]

## Target Personas
${targetPersonas && targetPersonas.length > 0 ?
`Target Roles: ${targetPersonas.join(', ')}` :
'Analyze key decision-maker roles'}
- **Primary Decision-Makers**: [Key roles and responsibilities]
- **Influencers**: [Secondary roles in decision process]
- **User Profiles**: [End-user characteristics]

## Value Focus Analysis
${valueFocus && valueFocus.length > 0 ?
`Value Areas: ${valueFocus.join(', ')}` :
'Analyze primary value drivers'}
- **Cost Impact**: [Financial implications]
- **Efficiency Gains**: [Process improvements]
- **Revenue Impact**: [Growth opportunities]
- **Risk Mitigation**: [Risk reduction areas]

## Competitive Context
${competitiveContext && competitiveContext.length > 0 ?
`Competitive Landscape: ${competitiveContext.join(', ')}` :
'Analyze competitive environment'}
- **Key Competitors**: [Main competitors in space]
- **Market Position**: [Relative to competitors]
- **Alternatives**: [Other solutions customers consider]
- **Differentiation**: [Unique selling propositions]

## Decision-Maker Insights
- **Target Persona**: ${targetRoles.join(', ')}
- **Priorities**: ${decisionPriorities.join(', ')}
- **Potential Motivations**: [1-2 concise sentences]
- **Potential Objections**: [1-2 concise sentences]

## Research Notes
- **Key Insights**: [2-3 concise bullets, 15-25 words each]
- **Opportunity Areas**: [2-3 concise bullets, 15-25 words each]
- **Engagement Strategy**: [1-2 concise sentences]

IMPORTANT INSTRUCTIONS:
1. Provide accurate, up-to-date information based on real research
2. Focus specifically on the areas indicated in the input fields above
3. LENGTH CONTROL:
   - Each bullet point must be 1-2 concise sentences maximum
   - Each section should have no more than 3-5 bullet points
   - Total response should not exceed 800 words
   - Focus only on the most critical information that directly relates to the input criteria
4. PRIORITIZATION:
   - Only include information that directly relates to the specified product solution, target personas, value focus, and competitive context
   - For each section, rank information by importance and include only the top 3-5 items
   - Omit general information that doesn't specifically address the input criteria
   - When multiple data points exist, choose the most recent or most relevant
5. FORMATTING RULES:
   - Use telegraphic style (remove unnecessary words)
   - Each bullet point should be concise to the point, without fluff
   - Avoid adjectives and adverbs that don't add factual information
   - Use abbreviations where appropriate (e.g., "Q1" instead of "first quarter")
   - Combine related points into single bullets when possible
6. Do not make up information, speculate, or fabricate details
7. Maintain this exact formatting structure with all headers left-aligned and consistent spacing
8. Emphasize information relevant to the target persona and their priorities
9. Highlight any triggers or developments that create engagement opportunities
10. Focus on value alignment as specified in the input criteria
${useWebSearch ? '11. CRITICAL: Use web search capabilities to ensure ALL information is current and up-to-date. Do not rely on training data cutoff.' : ''}`;
};

// Helper function to generate summary from content
const generateSummaryFromContent = async (content, companyName, tier, selectedModel) => {
  const summaryGenerationStart = performance.now();
  console.log(`📝 Generating ${tier} summary for ${companyName}`);

  let summaryPrompt;
  let maxTokens;

  switch (tier) {
    case 'medium':
      summaryPrompt = `Create a concise B2B personalization-focused summary with these key elements:

## Company Profile
- **Name**: [Exact company name]
- **Industry**: [Specific industry/sub-industry]
- **Scale**: [Employee count and revenue range]

## Recent Developments
- **Primary Trigger**: [Most significant recent business event]
- **Secondary Triggers**: [1-2 additional developments]

## Business Challenges
- **Challenge 1**: [Most pressing business challenge]
- **Challenge 2**: [Secondary business challenge]

## Value Alignment
- **Alignment Points**: [Key areas where value could address needs]
- **Opportunity Areas**: [Potential engagement opportunities]

## Decision-Maker Insights
- **Target Personas**: [Key decision-maker roles]
- **Priorities**: [What matters most to decision-makers]

Extract only these B2B personalization-critical elements from the research:
${content}`;
      maxTokens = 1500;
      break;

    default:
      summaryPrompt = `Extract essential B2B elements:

## Company Profile
- **Name**: ${companyName}
- **Industry**: [Specific industry]
- **Scale**: [Employee count range]

## Key Developments
- **Primary Trigger**: [Most significant recent business event]

## Challenges
- **Main Challenge**: [Most pressing business challenge]

From this research:
${content}`;
      maxTokens = 1000;
  }

  const defaultModel = getDefaultModel('research');
  const summaryModel = selectedModel || defaultModel;

  console.log(`📡 Summary generation using model: ${summaryModel}`);

  const summaryResult = await generateContentDirect(
    summaryPrompt,
    summaryModel,
    maxTokens
  );

  const summaryGenerationEnd = performance.now();
  const summaryDuration = summaryGenerationEnd - summaryGenerationStart;

  console.log(`✅ ${tier} summary generated in ${summaryDuration.toFixed(2)}ms`);
  console.log(`📊 Summary length: ${summaryResult.length} chars`);

  return summaryResult;
};

// NEW: Endpoint for generating summaries on-demand
router.post('/summary', async (req, res) => {
  console.log('=== SUMMARY ENDPOINT DEBUG ===');
  console.log('Timestamp:', new Date().toISOString());
  console.log('Request body:', JSON.stringify(req.body, null, 2));
  
  try {
    const { researchContent, companyName, tier, selectedModel } = req.body;
    
    if (!researchContent || !companyName || !tier) {
      console.log('ERROR: Missing required parameters');
      return res.status(400).json({
        error: 'Research content, company name, and tier are required'
      });
    }
    
    console.log(`Generating ${tier} summary for company: ${companyName}`);
    console.log('Research content length:', researchContent.length);
    console.log('Research content preview:', researchContent.substring(0, 200) + '...');
    
    let summaryPrompt;
    let maxTokens;
    
    // Set prompt and token limit based on tier - UPDATED with sales-agnostic, criteria-driven prompts
    switch (tier) {
      case 'full':
        summaryPrompt = `Create a comprehensive B2B research summary optimized for personalized outreach. Extract and synthesize these key elements:

## Company Profile
- **Name**: [Exact company name]
- **Industry**: [Specific industry/sub-industry]
- **Scale**: [Employee count, annual revenue, market position]
- **Business Model**: [How they create value and generate revenue]

## Recent Developments & Triggers
- **Primary Trigger**: [Most significant recent business event or change]
- **Secondary Triggers**: [2-3 additional relevant developments]
- **Timeline**: [When these events occurred]

## Business Challenges
- **Challenge 1**: [Most pressing operational or strategic challenge]
- **Challenge 2**: [Secondary business challenge]
- **Challenge 3**: [Tertiary challenge related to growth or efficiency]

## Business Areas Focus
- **Key Areas**: [Major business areas and their priorities]
- **Operational Context**: [Primary business systems and processes]
- **Integration Points**: [Key business connections and dependencies]

## Value Alignment Analysis
- **Alignment Points**: [How value might address their challenges]
- **Opportunity Areas**: [Potential engagement opportunities]
- **Strategic Fit**: [Alignment with business objectives]

## Decision-Maker Insights
- **Target Personas**: [Key decision-maker roles and priorities]
- **Motivations**: [What drives their decisions]
- **Potential Objections**: [Likely concerns or resistance]

Format this as a clean, structured summary without implementation details. Focus exclusively on factual B2B elements that enable personalized outreach based on the research criteria provided.

Here's the research to summarize:
${researchContent}`;
        maxTokens = 2500;
        break;
        
      case 'medium':
        summaryPrompt = `Create a concise B2B personalization-focused summary with these key elements:

## Company Profile
- **Name**: [Exact company name]
- **Industry**: [Specific industry/sub-industry]
- **Scale**: [Employee count and revenue range]

## Recent Developments
- **Primary Trigger**: [Most significant recent business event]
- **Secondary Triggers**: [1-2 additional developments]

## Business Challenges
- **Challenge 1**: [Most pressing business challenge]
- **Challenge 2**: [Secondary business challenge]

## Value Alignment
- **Alignment Points**: [Key areas where value could address needs]
- **Opportunity Areas**: [Potential engagement opportunities]

## Decision-Maker Insights
- **Target Personas**: [Key decision-maker roles]
- **Priorities**: [What matters most to decision-makers]

Extract only these B2B personalization-critical elements from the research:
${researchContent}`;
        maxTokens = 1500;
        break;
        
      case 'short':
        summaryPrompt = `Extract only these essential B2B personalization elements:

## Company Profile
- **Name**: [Exact company name]
- **Industry**: [Specific industry]
- **Scale**: [Employee count range]

## Recent Developments
- **Primary Trigger**: [Most significant recent business event]

## Business Challenges
- **Challenge 1**: [Most pressing business challenge]

## Decision-Maker Insights
- **Target Personas**: [Key decision-maker roles]
- **Priorities**: [What matters most to decision-makers]

From this research data:
${researchContent}`;
        maxTokens = 1000;
        break;
        
      default:
        console.log('ERROR: Invalid tier specified:', tier);
        return res.status(400).json({
          error: 'Invalid tier specified. Must be "full", "medium", or "short".'
        });
    }
    
    console.log(`Using ${tier} prompt with ${maxTokens} max tokens`);
    console.log('Prompt preview:', summaryPrompt.substring(0, 200) + '...');
    
    // Generate the summary
    console.log('Generating summary...');
    const defaultModel = getDefaultModel('research');
    const summary = await generateContentDirect(
      summaryPrompt,
      selectedModel || defaultModel,
      maxTokens
    );
    
    console.log(`${tier} summary generated successfully`);
    console.log('Summary length:', summary.length);
    console.log('=== FULL SUMMARY CONTENT ===');
    console.log(summary);
    console.log('=== END SUMMARY CONTENT ===');
    
    // Return the summary
    res.json({
      success: true,
      data: {
        tier: tier,
        summary: summary
      }
    });
    
  } catch (error) {
    console.error('Error in summary endpoint:', error);
    
    // Check if it's a rate limit error
    if (error.message.includes('rate limit') || error.message.includes('429')) {
      return res.status(429).json({
        error: 'Rate limit exceeded. Please try again later.',
        details: error.message
      });
    }
    
    // Check if it's an API key error
    if (error.message.includes('API key') || error.message.includes('401')) {
      return res.status(401).json({
        error: 'API key error. Please check your OpenRouter API key configuration.',
        details: error.message
      });
    }
    
    // Check if it's a network error
    if (error.message.includes('network') || error.message.includes('fetch')) {
      return res.status(503).json({
        error: 'Network error. Please check your internet connection.',
        details: error.message
      });
    }
    
    // Default server error
    res.status(500).json({
      error: 'Internal server error',
      details: error.message
    });
  }
});

console.log('Research router setup complete');
export default router;