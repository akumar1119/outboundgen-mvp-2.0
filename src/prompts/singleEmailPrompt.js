// src/prompts/singleEmailPrompt.js
// Single email generation prompt optimized for 4-field research criteria system
import { TONE_INSTRUCTIONS } from '../utils/sharedConstants.js';

/**
 * Single email generation prompt using the simplified 4-field research criteria
 * Enhanced with JSON output format and parameter standardization
 */
export const SINGLE_EMAIL_PROMPT = (companyResearch, prospectInfo, userPersona, tone, researchCriteria) => {
  // === DEBUG: Tone Application Logging ===
  console.log('🔍 [DEBUG] Tone Application in singleEmailPrompt:');
  console.log('🔍 [DEBUG] - Input tone parameter:', tone);
  console.log('🔍 [DEBUG] - Available tone instructions:', Object.keys(TONE_INSTRUCTIONS));
  console.log('🔍 [DEBUG] - Tone instruction found:', !!TONE_INSTRUCTIONS[tone]);
  console.log('🔍 [DEBUG] - Tone instruction text:', TONE_INSTRUCTIONS[tone] || 'NO INSTRUCTION FOUND');
  console.log('🔍 [DEBUG] - Tone instruction length:', TONE_INSTRUCTIONS[tone] ? TONE_INSTRUCTIONS[tone].length : 0);

  // === DEBUG: Research Criteria Logging ===
  console.log('🔍 [DEBUG] Research Criteria Processing:');
  console.log('🔍 [DEBUG] - Product Solution:', researchCriteria.productSolution);
  console.log('🔍 [DEBUG] - Target Personas array:', researchCriteria.targetPersonas);
  console.log('🔍 [DEBUG] - Value Focus array:', researchCriteria.valueFocus);
  console.log('🔍 [DEBUG] - Competitive Context array:', researchCriteria.competitiveContext);
  console.log('🔍 [DEBUG] - Target Personas joined:', researchCriteria.targetPersonas?.join(', ') || 'Not specified');
  console.log('🔍 [DEBUG] - Value Focus joined:', researchCriteria.valueFocus?.join(', ') || 'Not specified');
  console.log('🔍 [DEBUG] - Competitive Context joined:', researchCriteria.competitiveContext?.join(', ') || 'Not specified');

  // Extract only serializable data from userPersona (personal details only)
  const serializablePersona = {
    name: userPersona.name || '',
    role: userPersona.role || '',
    company: userPersona.company || ''
  };

  const promptTemplate = `**TASK:** Generate a cold outreach email for a B2B sales professional

**RESEARCH DATA:**
${companyResearch}

**PERSONA:**
- Name: ${serializablePersona.name}
- Role: ${serializablePersona.role}
- Company: ${serializablePersona.company}
- Target Persona: ${prospectInfo.name || 'decision maker'} at ${prospectInfo.company || 'their company'}

**RESEARCH CRITERIA:**
- Product Solution: ${researchCriteria.productSolution || 'Not specified'}
- Target Personas: ${researchCriteria.targetPersonas?.join(', ') || 'Not specified'}
- Value Focus: ${researchCriteria.valueFocus?.join(', ') || 'Not specified'}
- Competitive Context: ${researchCriteria.competitiveContext?.join(', ') || 'Not specified'}

**TONE:** ${tone}
${TONE_INSTRUCTIONS[tone] ? `\n${TONE_INSTRUCTIONS[tone]}` : ''}

**EMAIL GENERATION INSTRUCTIONS:**
1. **Research Analysis**: First, identify 2-3 specific business challenges or opportunities from the research that relate to ${researchCriteria.productSolution}.
2. **Personalization**: Reference specific details about their company, industry, or role that show you've done your homework.
3. **Value Connection**: Connect their challenges to your ${researchCriteria.productSolution} without being product-pushy. Focus on business outcomes they care about.
4. **Tone & Style**: Write in ${tone} style. Sound like a knowledgeable professional, not a salesperson.

**REQUIREMENTS:**
- Write exactly 3 paragraphs separated by double line breaks
- Paragraph 1: 25-35 words opening that establishes relevance
- Paragraph 2: 45-60 words value proposition addressing pain points
- Paragraph 3: 20-30 words call-to-action mentioning Tuesday or Wednesday
- **Total word count: Under 150 words**
- Sound human, not AI-generated
- No marketing fluff or filler words
- Focus on business outcomes and value
- Position as consultant, not salesperson
- Be consultative, not sales-focused
- CRITICAL: No explanations, no formatting, no additional text beyond the JSON object

**CRITICAL OUTPUT INSTRUCTIONS:**
1. Respond with ONLY a valid JSON object. No additional text, no explanations, no markdown formatting.
2. Do not include phrases like "Here is your email", "Subject:", "Body:", or any explanatory text.
3. Do not use markdown formatting such as **bold**, *italic*, # headers, or code blocks.
4. Return ONLY the JSON object with exactly two fields: "subject" and "emailBody".
5. The subject should be 2-4 words, compelling and relevant.
6. The emailBody should contain exactly 3 paragraphs separated by double line breaks (\n\n).
7. Total word count must be under 150 words.
8. Do not include any signature, contact information, or postscripts.

**OUTPUT FORMAT:**
{
  "subject": "Your subject line here (2-4 words)",
  "emailBody": "Your email body here with exactly 3 paragraphs separated by double line breaks"
}

REMINDER: Your response must be valid JSON only. Any additional text, explanations, or formatting will cause parsing errors.`;

  return promptTemplate;
};


/**
 * Default export for convenience
 */
export default SINGLE_EMAIL_PROMPT;