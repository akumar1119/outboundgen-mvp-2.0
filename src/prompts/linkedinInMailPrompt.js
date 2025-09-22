// src/prompts/linkedinInMailPrompt.js
// LinkedIn InMail generation prompt optimized for meeting booking and 4-field research criteria system
import { TONE_INSTRUCTIONS } from '../utils/sharedConstants.js';

/**
 * LinkedIn InMail generation prompt focused on securing meetings
 * Optimized for mobile and the simplified 4-field research criteria system
 * Enhanced with JSON output format
 */
export const LINKEDIN_INMAIL_PROMPT = (companyResearch, userPersona, researchCriteria, toneInstructions) => {
  // Extract only personal details from userPersona
  const personalInfo = {
    name: userPersona.name || '',
    role: userPersona.role || '',
    company: userPersona.company || ''
  };

  return `**TASK:** Generate a LinkedIn connection request message

**RESEARCH DATA:**
${companyResearch}

**PERSONA:**
- Name: ${personalInfo.name}
- Role: ${personalInfo.role}
- Company: ${personalInfo.company}

**RESEARCH CRITERIA:**
- Product Solution: ${researchCriteria.productSolution || 'Not specified'}
- Target Personas: ${researchCriteria.targetPersonas?.join(', ') || 'Not specified'}
- Value Focus: ${researchCriteria.valueFocus?.join(', ') || 'Not specified'}
- Competitive Context: ${researchCriteria.competitiveContext?.join(', ') || 'Not specified'}

**TONE:** ${toneInstructions}
${TONE_INSTRUCTIONS[toneInstructions] ? `\n${TONE_INSTRUCTIONS[toneInstructions]}` : ''}

**REQUIREMENTS:**
- **Keep message under 400 characters total**
- Focus on establishing common ground
- Include specific reference to their work/company
- Sound genuine and personalized
- No sales pitch in first message
- Position as industry peer
- Mobile-optimized paragraphs (max 2-3 sentences per paragraph)

**OUTPUT FORMAT:**
Respond with ONLY a JSON object with "subject" and "message" fields. No additional text or explanation.
{
  "subject": "LinkedIn connection request",
  "message": "Your personalized LinkedIn message here under 400 characters"
}`;
};

/**
 * Default export for convenience
 */
export default LINKEDIN_INMAIL_PROMPT;