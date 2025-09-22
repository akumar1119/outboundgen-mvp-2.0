// src/prompts/callScriptPrompt.js
// Natural language call script generation prompt optimized for 4-field research criteria system

/**
 * Complete call script generation prompt using natural language format
 * Optimized for the simplified 4-field research criteria system
 * Enhanced with JSON output format
 */
export const CALL_SCRIPT_PROMPT = (companyResearch, userPersona, researchCriteria, toneInstructions) => {
  // Extract only personal details from userPersona
  const personalInfo = {
    name: userPersona.name || '',
    role: userPersona.role || '',
    company: userPersona.company || ''
  };

  return `**TASK:** Generate a cold call script structure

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
- Opening: 20-30 second introduction
- Value proposition: 30-45 second pitch
- Questions: 2-3 open-ended discovery questions
- Handling objections: 2-3 common objection responses
- Close: Clear next step suggestion
- Total script under 2 minutes

**CRITICAL OUTPUT INSTRUCTIONS:**
1. Respond with ONLY a valid JSON object. No additional text, no explanations, no markdown formatting.
2. Do not include phrases like "Here is your call script", "Opening:", or any explanatory text.
3. Do not use markdown formatting such as **bold**, *italic*, # headers, or code blocks.
4. Return ONLY the JSON object with the specified fields.
5. Each field should contain clean, actionable content without formatting.

**OUTPUT FORMAT:**
{
  "opening": "Your opening statement here",
  "valueProp": "Your value proposition here",
  "questions": ["Question 1", "Question 2", "Question 3"],
  "objectionHandlers": ["Objection 1 response", "Objection 2 response"],
  "close": "Your closing statement here"
}

REMINDER: Your response must be valid JSON only. Any additional text or formatting will cause parsing errors.`;
};

// Enhanced tone instructions system
const TONE_INSTRUCTIONS = {
  "Direct & Concise": "Keep sentences short. Use active voice. No unnecessary adjectives. Maximum 100 words total.",
  "Consultative / Value-Driven": "Position as advisor but be brief. Use 'I've noticed' efficiently. Stay under 115 words.",
  "Curious / Question-Based": "Lead with research-based questions. Keep intrigue high but concise.",
  "Social Proof / Case Study": "Reference similar companies briefly. Focus on outcomes, not features.",
  "Industry-Specific Insights": "Use industry terminology naturally. Reference sector challenges specifically.",
  "Problem-Agitation": "Highlight pain points directly. Create urgency without being pushy.",
  "Warm Introduction": "Reference mutual connections or common interests. Stay professional but friendly."
};

/**
 * Default export for convenience
 */
export default CALL_SCRIPT_PROMPT;