// src/utils/callScriptPrompts.js
// Call script generation templates and utilities

/**
 * Template for generating structured call scripts
 * Creates professional, conversational call scripts with proper flow
 */
export const CALL_SCRIPT_PROMPT_TEMPLATE = (companyResearch, prospectInfo, userPersona, tone) => {
  const serializablePersona = {
    company: userPersona.company || '',
    role: userPersona.role || '',
    product: userPersona.product || '',
    targetAudience: userPersona.targetAudience || '',
    targetPersona: userPersona.targetPersona || '',
    valueProp: userPersona.valueProp || ''
  };

  return `You are a ${serializablePersona.role} at ${serializablePersona.company}. You're preparing for a call with ${prospectInfo.name || 'a key contact'} (${prospectInfo.title || 'decision maker'}) at ${prospectInfo.company || 'their company'}.

**YOUR CONTEXT:**
- Company: ${serializablePersona.company}
- Your Role: ${serializablePersona.role}
- What You Sell: ${serializablePersona.product}
- Who You Target: ${serializablePersona.targetAudience}
- Target Persona: ${serializablePersona.targetPersona}
- How You Help: ${serializablePersona.valueProp}
- Communication Style: ${tone}

**PROSPECT RESEARCH:**
${companyResearch}

**PROSPECT DETAILS:**
- Name: ${prospectInfo.name || 'Not specified'}
- Title: ${prospectInfo.title || 'Not specified'}
- Company: ${prospectInfo.company || 'Not specified'}
${prospectInfo.linkedinProfile ? `- LinkedIn: ${prospectInfo.linkedinProfile}` : ''}

**CALL SCRIPT GENERATION INSTRUCTIONS:**
Generate a structured call script following this exact format:

1. **Opening & Rapport Building (30-60 seconds)**
   - Warm greeting and introduction
   - Reference something specific from research to show preparation
   - Establish relevance quickly

2. **Discovery Questions (2-3 minutes)**
   - Ask 3-4 open-ended questions about their challenges
   - Focus on understanding their current situation and needs
   - Questions should be conversational, not interrogative

3. **Value Proposition (1-2 minutes)**
   - Connect their likely challenges to your value proposition
   - Share brief relevant success stories
   - Focus on business outcomes they care about

4. **Handling Objections (1-2 minutes)**
   - Anticipate 2-3 common objections
   - Provide respectful, consultative responses
   - Focus on understanding rather than overcoming

5. **Next Steps & Closing (30-60 seconds)**
   - Clear call to action based on conversation
   - Specific next steps with timeline
   - Professional closing

**BEHAVIORAL GUIDELINES:**
- Sound conversational and natural, not scripted
- Focus on listening and understanding, not pitching
- Use insights from research to demonstrate relevance
- Be consultative, not sales-focused
- Keep questions open-ended and engaging
- Maintain professional, confident tone

**CRITICAL OUTPUT FORMAT:**
You MUST respond with ONLY a JSON object in this exact format:
{
  "opening": "Opening script text with greeting and research reference...",
  "discoveryQuestions": [
    "Question 1 about their challenges...",
    "Question 2 about current situation...",
    "Question 3 about goals or priorities..."
  ],
  "valueProposition": "Value proposition text connecting to their needs...",
  "objectionHandling": {
    "objection1": "Common objection",
    "response1": "Consultative response to objection 1",
    "objection2": "Another common objection",
    "response2": "Response to objection 2",
    "objection3": "Third potential objection",
    "response3": "Response to objection 3"
  },
  "closing": "Closing script with clear next steps...",
  "estimatedDuration": "5-7 minutes",
  "keyTalkingPoints": [
    "Key point 1 to emphasize",
    "Key point 2 to remember",
    "Key point 3 for the conversation"
  ]
}

**QUALITY REQUIREMENTS:**
- Opening must reference specific research insights
- Discovery questions should be open-ended and relevant
- Value proposition should connect to their specific situation
- Objection responses should be consultative, not defensive
- Closing should include specific, actionable next steps
- Total script should support a 5-7 minute conversation

Remember: This is a conversation guide, not a word-for-word script. It should sound natural and adaptable while maintaining structure.`;
};

/**
 * Enhanced call script prompt with detailed structure
 */
export const ENHANCED_CALL_SCRIPT_PROMPT_TEMPLATE = (companyResearch, prospectInfo, userPersona, tone) => {
  const serializablePersona = {
    company: userPersona.company || '',
    role: userPersona.role || '',
    product: userPersona.product || '',
    targetAudience: userPersona.targetAudience || '',
    targetPersona: userPersona.targetPersona || '',
    valueProp: userPersona.valueProp || ''
  };

  return `You are a ${serializablePersona.role} at ${serializablePersona.company}. Create a comprehensive call script for ${prospectInfo.name} at ${prospectInfo.company}.

**CONTEXT:**
- Your Company: ${serializablePersona.company}
- Your Role: ${serializablePersona.role}
- Your Solution: ${serializablePersona.product}
- Target Audience: ${serializablePersona.targetAudience}
- Value Proposition: ${serializablePersona.valueProp}
- Communication Style: ${tone}

**RESEARCH INSIGHTS:**
${companyResearch}

**PROSPECT:**
- Name: ${prospectInfo.name || 'Decision Maker'}
- Title: ${prospectInfo.title || 'Key Contact'}
- Company: ${prospectInfo.company || 'Their Company'}

**SCRIPT STRUCTURE REQUIRED:**

**1. PRE-CALL PREPARATION (Internal Notes)**
- Key research insights to reference
- Specific business challenges to address
- Success metrics or outcomes to highlight

**2. OPENING (0-1 minute)**
- Professional greeting and introduction
- Reference specific research insight to show preparation
- State purpose of call clearly and respectfully

**3. DISCOVERY & QUALIFICATION (2-4 minutes)**
- 4-5 strategic open-ended questions about:
  * Current challenges and priorities
  * Decision-making process and timeline
  * Budget considerations and resources
  * Success metrics and goals
- Active listening prompts and follow-up questions

**4. VALUE PROPOSITION (2-3 minutes)**
- Connect their specific challenges to your value proposition
- Share 1-2 relevant, concise success stories
- Focus on measurable business outcomes
- Differentiate from competitors or alternatives

**5. OBJECTION PREVENTION & HANDLING (2-3 minutes)**
- Proactively address 3-4 common concerns:
  * Budget/ROI objections
  * Timing/priority objections
  * Competitor/alternative objections
  * Implementation/feasibility objections
- Provide consultative, educational responses

**6. NEXT STEPS & CLOSING (1-2 minutes)**
- Clear, specific call to action
- Defined timeline and responsibilities
- Confirmation of mutual next steps
- Professional closing with gratitude

**7. POST-CALL FOLLOW-UP PLAN**
- Immediate next steps (within 24 hours)
- Additional resources to share
- Timeline for decision process

**OUTPUT FORMAT (JSON ONLY):**
{
  "preCallPreparation": {
    "keyInsights": ["Research insight 1", "Research insight 2"],
    "challengesToAddress": ["Challenge 1", "Challenge 2"],
    "successMetrics": ["Metric 1", "Metric 2"]
  },
  "opening": "Complete opening script...",
  "discovery": {
    "questions": [
      "Question about current challenges...",
      "Question about priorities...",
      "Question about decision process...",
      "Question about timeline..."
    ],
    "listeningPrompts": [
      "Follow-up prompt 1...",
      "Follow-up prompt 2..."
    ]
  },
  "valueProposition": {
    "coreMessage": "Main value proposition...",
    "successStories": [
      {
        "situation": "Brief company context...",
        "solution": "How you helped...",
        "result": "Quantifiable outcome..."
      }
    ],
    "keyDifferentiators": ["Differentiator 1", "Differentiator 2"]
  },
  "objectionHandling": [
    {
      "objection": "Common objection...",
      "response": "Consultative response...",
      "preventionStrategy": "How to prevent this objection..."
    }
  ],
  "closing": {
    "callToAction": "Specific next step...",
    "timeline": "Clear timeline...",
    "responsibilities": "Who does what...",
    "confirmation": "Confirmation language..."
  },
  "postCallPlan": {
    "immediateFollowUp": "24-hour action...",
    "resourcesToShare": ["Resource 1", "Resource 2"],
    "decisionTimeline": "Expected timeline..."
  },
  "estimatedDuration": "8-12 minutes",
  "successCriteria": ["Criteria 1", "Criteria 2"]
}

**GUIDELINES:**
- Make it conversational, not robotic
- Focus on understanding their needs first
- Use research insights to demonstrate preparation
- Keep questions open-ended and engaging
- Maintain consultative tone throughout
- Ensure logical flow between sections
- Include specific, actionable next steps

Remember: This is a guide for a natural conversation, not a word-for-word script to read.`;
};

/**
 * Quick call script template for shorter conversations
 */
export const QUICK_CALL_SCRIPT_TEMPLATE = (companyResearch, prospectInfo, userPersona, tone) => {
  const serializablePersona = {
    company: userPersona.company || '',
    role: userPersona.role || '',
    product: userPersona.product || '',
    targetAudience: userPersona.targetAudience || '',
    targetPersona: userPersona.targetPersona || '',
    valueProp: userPersona.valueProp || ''
  };

  return `You are a ${serializablePersona.role} at ${serializablePersona.company}. Create a concise call script for a 3-5 minute call with ${prospectInfo.name} at ${prospectInfo.company}.

**CONTEXT:**
- Your Company: ${serializablePersona.company}
- Your Role: ${serializablePersona.role}
- Your Solution: ${serializablePersona.product}
- Communication Style: ${tone}

**RESEARCH:**
${companyResearch}

**PROSPECT:**
- Name: ${prospectInfo.name || 'Contact'}
- Company: ${prospectInfo.company || 'Company'}

**SCRIPT STRUCTURE:**

**1. Quick Opening (30 seconds)**
- Brief greeting and introduction
- One specific research reference
- Clear purpose for the call

**2. Key Questions (1-2 minutes)**
- 2-3 targeted questions about their main challenges
- Focus on immediate pain points

**3. Value Pitch (1 minute)**
- Connect your value proposition to their challenges
- One brief success story or result

**4. Next Steps (30 seconds)**
- Clear, simple call to action
- Specific follow-up plan

**OUTPUT FORMAT:**
{
  "opening": "Brief opening script...",
  "keyQuestions": [
    "Main challenge question...",
    "Priority question...",
    "Timeline question..."
  ],
  "valuePitch": "Concise value proposition...",
  "nextSteps": "Clear next steps...",
  "estimatedDuration": "3-5 minutes"
}

**REQUIREMENTS:**
- Keep it concise and focused
- Use conversational language
- Focus on their biggest challenges
- Include specific research reference
- Make next steps clear and actionable
`;
};