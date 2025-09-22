// src/utils/enhancedPromptBuilder.js
// Updated to support 4-field research criteria system and call script generation

import { buildStructuredResearchPrompt, buildDynamicResearchPrompt } from './structuredResearchPromptBuilder.js';

/**
 * Enhanced prompt builder for reason-guided regeneration
 * Creates targeted prompts based on user-selected regeneration reasons
 */

export function buildEnhancedRegenerationPrompt({
  type, // 'full', 'subject', 'body', 'linkedin', 'cadence'
  reason, // selected reason object
  originalContent, // content being regenerated
  context, // user persona, research, etc.
  cadenceContext, // for cadence emails
  tone = 'Direct & Concise',
  researchData = '',
  companyName = ''
}) {
  const {
    type: reasonType, // 'predefined', 'custom', 'painpoint'
    prompt: reasonPrompt,
    title: reasonTitle,
    description: reasonDescription,
    painPoint // for painpoint type
  } = reason;

  // Base prompt structure with existing context
  let basePrompt = buildBasePrompt({
    type,
    context,
    cadenceContext,
    tone,
    researchData,
    companyName
  });

  // Add regeneration goal section
  const regenerationGoal = buildRegenerationGoal({
    reasonType,
    reasonPrompt,
    reasonTitle,
    reasonDescription,
    painPoint,
    originalContent
  });

  // Add format requirements based on type
  const formatRequirements = buildFormatRequirements(type, tone);

  // Combine all sections
  const enhancedPrompt = `${basePrompt}

**REGENERATION GOAL:**
${regenerationGoal}

**FORMAT REQUIREMENTS:**
${formatRequirements}

**IMPORTANT INSTRUCTIONS:**
- Generate content that specifically addresses the regeneration goal
- Maintain all existing quality standards and personalization
- Keep the same core message and value proposition
- Only change what's necessary to achieve the stated goal
- Ensure the regenerated content feels fresh and valuable

${getQualityGuidelines()}`;

  return enhancedPrompt;
}

function buildBasePrompt({ context, cadenceContext, tone, researchData, companyName }) {
  const { userPersona, researchCriteria, personaCriteria, personalInfo } = context;

  // Check if using new 4-field format or legacy format
  const use4FieldFormat = researchCriteria && (
    researchCriteria.productSolution ||
    researchCriteria.targetPersonas ||
    researchCriteria.valueFocus ||
    researchCriteria.competitiveContext
  );

  let prompt = `**CONTEXT:**
**Company:** ${companyName}
**Research:** ${researchData}

**PERSONA:**
**Name:** ${personalInfo?.name || userPersona?.name || 'Not specified'}
**Role:** ${personalInfo?.role || userPersona?.role || 'Not specified'}
**Company:** ${personalInfo?.company || userPersona?.company || 'Not specified'}
**Email:** ${personalInfo?.email || 'Not specified'}
**Tone:** ${tone}

`;

  if (use4FieldFormat) {
    // Use new 4-field research criteria format
    prompt += `**4-FIELD RESEARCH CRITERIA:**
`;

    if (researchCriteria.productSolution) {
      prompt += `**Product/Solution:** ${Array.isArray(researchCriteria.productSolution) ? researchCriteria.productSolution.join(', ') : researchCriteria.productSolution}\n`;
    }
    if (researchCriteria.targetPersonas) {
      prompt += `**Target Personas:** ${Array.isArray(researchCriteria.targetPersonas) ? researchCriteria.targetPersonas.join(', ') : researchCriteria.targetPersonas}\n`;
    }
    if (researchCriteria.valueFocus) {
      prompt += `**Value Focus:** ${Array.isArray(researchCriteria.valueFocus) ? researchCriteria.valueFocus.join(', ') : researchCriteria.valueFocus}\n`;
    }
    if (researchCriteria.competitiveContext) {
      prompt += `**Competitive Context:** ${Array.isArray(researchCriteria.competitiveContext) ? researchCriteria.competitiveContext.join(', ') : researchCriteria.competitiveContext}\n`;
    }
  } else {
    // Use legacy format for backward compatibility
    prompt += `**LEGACY RESEARCH CRITERIA:**
`;

    if (researchCriteria) {
      if (researchCriteria.businessContext) {
        prompt += `**Business Context:** ${researchCriteria.businessContext}\n`;
      }
      if (researchCriteria.researchPriority) {
        prompt += `**Research Priority:** ${researchCriteria.researchPriority}\n`;
      }
      if (researchCriteria.solutionRelevance) {
        prompt += `**Solution Relevance:** ${researchCriteria.solutionRelevance}\n`;
      }
      if (researchCriteria.additionalContext) {
        prompt += `**Additional Context:** ${researchCriteria.additionalContext}\n`;
      }
    }
  }

  // Add cadence context if applicable
  if (cadenceContext) {
    prompt += `
**CADENCE CONTEXT:**
**Email Position:** ${cadenceContext.position} of ${cadenceContext.total}
**Sequence Goal:** ${cadenceContext.goal}
**Previous Content:** ${cadenceContext.previousContent || 'None'}
`;
  }

  return prompt;
}

function buildRegenerationGoal({ reasonType, reasonPrompt, reasonTitle, reasonDescription, painPoint }) {
  let goal = '';

  switch (reasonType) {
    case 'predefined':
      goal = `${reasonTitle}: ${reasonDescription}

**SPECIFIC INSTRUCTIONS:**
${reasonPrompt}`;
      break;

    case 'custom':
      goal = `Custom Instructions: ${reasonPrompt}

**USER REQUEST:**
The user has provided specific instructions for how they want the content changed. Follow these instructions precisely while maintaining the core message and quality standards.`;
      break;

    case 'painpoint':
      goal = `Focus on Pain Point: ${painPoint.title}

**PAIN POINT DETAILS:**
- **Challenge:** ${painPoint.description}
- **Business Impact:** ${painPoint.impact || 'Not specified'}

**INSTRUCTIONS:**
Reframe the content to specifically address this business challenge. Show how the value proposition helps with this particular pain point while still covering the core value proposition.`;
      break;

    default:
      goal = 'Generate improved content that addresses the user\'s regeneration needs.';
  }

  return goal;
}

function buildFormatRequirements(type, tone = 'Direct & Concise') {
  switch (type) {
    case 'subject':
      return `- Create a compelling email subject line
- Keep it under 50 characters
- Make it curiosity-driven or benefit-focused
- Avoid spam trigger words`;

    case 'body':
      return `- Write a complete email body
- Keep it under 150 words
- Include personalization based on research
- Have a clear call-to-action
- Use the specified tone: ${tone}`;

    case 'linkedin':
      return `- Write a LinkedIn message
- Keep it conversational and professional
- Include relevant research insights
- Have a clear next step
- Maintain professional networking tone`;

    case 'cadence':
      return `- Write a cadence email
- Match the position in the sequence
- Consider previous emails in the sequence
- Maintain consistent voice and progression
- Include appropriate call-to-action for this stage`;

    case 'callScript':
      return `- Generate a complete call script
- Use natural language format (=== SECTION HEADERS ===)
- Include opening, discovery questions, value proposition
- Add objection handling and closing sections
- Focus on consultative approach, not sales pitch
- Use specified tone: ${tone}`;

    case 'full':
    default:
      return `- Generate both subject and email body
- Ensure subject and body work together
- Keep total content under 200 words
- Include all necessary personalization
- Have clear value proposition and next steps`;

  }
}

function getQualityGuidelines() {
  return `
**QUALITY GUIDELINES:**
- Be specific and concrete, not vague
- Use research insights to personalize
- Focus on the prospect's needs, not your value proposition
- Include relevant social proof if applicable
- Maintain professional yet approachable tone
- Ensure every sentence adds value
- Avoid generic statements and fluff
- Check for grammar and spelling errors`;
}

/**
 * Enhanced prompt for initial content generation with pain point extraction
 */
export function buildInitialGenerationPrompt({
  type,
  context,
  researchData,
  companyName,
  tone = 'Direct & Concise',
  includePainPoints = true
}) {
  const basePrompt = buildBasePrompt({
    type,
    context,
    tone,
    researchData,
    companyName
  });

  const formatRequirements = buildFormatRequirements(type, tone);
  const qualityGuidelines = getQualityGuidelines();

  let fullPrompt = `${basePrompt}

**TASK:**
Generate ${type === 'full' ? 'a complete email with subject and body' : type === 'cadence' ? 'a cadence email sequence' : type === 'callScript' ? 'a complete call script' : `an email ${type}`}.

**FORMAT REQUIREMENTS:**
${formatRequirements}

${qualityGuidelines}`;

  // Add pain point extraction if requested
  if (includePainPoints && (type === 'full' || type === 'cadence' || type === 'callScript')) {
    fullPrompt += `

**ADDITIONAL TASK - PAIN POINT EXTRACTION:**
After generating the content, extract 3-5 distinct business challenges or pain points from the research data.

**PAIN POINT FORMAT:**
Respond with the generated content first, followed by a JSON array containing the extracted pain points.

**RESPONSE STRUCTURE:**
[Generated Content]

{"painPoints": [
  {"title": "Clear pain point title", "description": "Brief description of the challenge", "impact": "Business impact of this challenge"},
  ...
]}

**PAIN POINT EXTRACTION GUIDELINES:**
- Extract real business challenges from the research
- Focus on problems that your value proposition can address
- Make titles concise and descriptive (under 10 words)
- Descriptions should be 1-2 sentences maximum
- Impact should explain the business consequence
- Ensure pain points are distinct and valuable`;
  }

  return fullPrompt;
}

/**
 * Parse content and pain points from AI response
 */
export function parseContentAndPainPoints(response) {
  try {
    // Try to find JSON in the response
    const jsonMatch = response.match(/\{"painPoints":\s*\[[\s\S]*?\]\}/);
    
    if (jsonMatch) {
      const jsonString = jsonMatch[0];
      const parsed = JSON.parse(jsonString);
      
      // Extract content (everything before the JSON)
      const content = response.substring(0, response.indexOf(jsonString)).trim();
      
      return {
        content: content,
        painPoints: parsed.painPoints || []
      };
    } else {
      // No JSON found, return entire response as content
      return {
        content: response,
        painPoints: []
      };
    }
  } catch (error) {
    console.error('Error parsing content and pain points:', error);
    return {
      content: response,
      painPoints: []
    };
  }
}

