// src/prompts/cadenceEmailPrompt.js
// 6-email cadence generation prompt with slip-by emails optimized for 4-field research criteria system
import { TONE_INSTRUCTIONS } from '../utils/sharedConstants.js';

/**
 * 6-email cadence generation prompt using the simplified 4-field research criteria system
 * Includes slip-by emails with optimized word counts
 * Enhanced with JSON output format and parameter standardization
 */
export const CADENCE_EMAIL_PROMPT = (companyResearch, prospectInfo, userPersona, tone, researchCriteria) => {
  // Extract only serializable data from userPersona
  const serializablePersona = {
    name: userPersona.name || '',
    role: userPersona.role || '',
    company: userPersona.company || ''
  };

  return `**TASK:** Generate a 6-email cold outreach cadence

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

**EMAIL-SPECIFIC REQUIREMENTS:**

**Email 1 (Initial Outreach)**:
- Under 150 words total
- **Exactly 3 paragraphs separated by double line breaks:**
  - **Paragraph 1**: Start with "Hi [Prospect Name]" and then 2-3 sentences establishing relevance using company-specific research details and showing you understand their business context
  - **Paragraph 2**: 2-3 sentences connecting their likely challenges to how you help similar companies, focusing on business outcomes without being product-pushy
  - **Paragraph 3**: 1-2 sentences with a simple, low-pressure call to action that feels consultative
- Sound human and outcome-focused
- Include a clear call-to-action
- Apply the same research analysis and personalization standards as detailed emails

**Email 2 (Just Slipped By)**:
- Under 40 words total
- Start with "Hi [Prospect Name]" and then a gentle nudge referencing Email 1
- Acknowledge they might have missed your first email
- Maintain the same tone and professionalism as detailed emails

**Email 3 (Social Proof / Case Study)**:
- Under 150 words total
- **Exactly 3 paragraphs separated by double line breaks:**
  - **Paragraph 1**: Start with "Hi [Prospect Name]" and then 2-3 sentences referencing your previous emails and establishing context for the case study
  - **Paragraph 2**: 2-3 sentences sharing a relevant success story or case study about companies like theirs
  - **Paragraph 3**: 1-2 sentences connecting the case study results to their specific situation with a clear meeting request
- Connect the case study to their specific situation
- Apply the same research analysis and value connection as detailed emails

**Email 4 (Value-Add / Insight)**:
- Under 150 words total
- **Exactly 3 paragraphs separated by double line breaks:**
  - **Paragraph 1**: Start with "Hi [Prospect Name]" and then 2-3 sentences with a helpful industry insight or trend relevant to their business
  - **Paragraph 2**: 2-3 sentences providing educational value or analysis that helps them in their role
  - **Paragraph 3**: 1-2 sentences offering additional resources or continued value without direct sales ask
- Provide value without asking for anything
- Use the same research depth and personalization as detailed emails

**Email 5 (Reminder / Slip-by #2)**:
- Under 40 words total
- Start with "Hi [Prospect Name]" and then another polite nudge with a fresh angle
- Brief and respectful
- Maintain consistent quality with other emails

**Email 6 (Breakup / Final Check-in)**:
- Under 40 words total
- Start with "Hi [Prospect Name]" and then a final check-in with a clear next step
- Graceful close that leaves door open
- Maintain the same professional tone as detailed emails

**CADENCE STRATEGY:**
- Spread over 3-4 weeks
- Mix of value-add and follow-up emails
- Progressive personalization
- Professional breakup email
- Each email builds on previous context

**OUTPUT FORMAT:**
Respond with ONLY a JSON array of 6 email objects. No additional text or explanation.
[
  {
    "subject": "Email 1 subject",
    "body": "Email 1 body content",
    "waitDays": 0
  },
  {
    "subject": "Email 2 subject",
    "body": "Email 2 body content",
    "waitDays": 3
  },
  {
    "subject": "Email 3 subject",
    "body": "Email 3 body content",
    "waitDays": 4
  },
  {
    "subject": "Email 4 subject",
    "body": "Email 4 body content",
    "waitDays": 4
  },
  {
    "subject": "Email 5 subject",
    "body": "Email 5 body content",
    "waitDays": 3
  },
  {
    "subject": "Email 6 subject",
    "body": "Email 6 body content",
    "waitDays": 4
  }
]`;
};

/**
 * Default export for convenience
 */
export default CADENCE_EMAIL_PROMPT;