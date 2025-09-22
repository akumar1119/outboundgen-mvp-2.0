// src/utils/structuredResearchPromptBuilder.js

/**
 * Structured research prompt builder for the new criteria format
 * Generates comprehensive research prompts based on the new multi-select criteria
 */

export function buildStructuredResearchPrompt({
  researchCriteria,
  personaCriteria,
  personalInfo,
  companyName = '',
  tone = 'Direct & Concise'
}) {
  const {
    researchGoals,
    researchDepth,
    dataSources,
    geographicScope,
    industryFocus,
    productSolution,
    targetPersonas,
    valueFocus,
    competitiveContext
  } = researchCriteria;

  const {
    targetRoles,
    decisionPriorities,
    valuePropositions
  } = personaCriteria;

  const {
    name,
    email,
    company,
    role
  } = personalInfo;

  // Build the structured prompt
  let prompt = `**RESEARCH PROMPT - STRUCTURED FORMAT**

**TARGET COMPANY:** ${companyName}

**RESEARCHER PROFILE:**
**Name:** ${name || 'Not specified'}
**Role:** ${role || 'Not specified'}
**Company:** ${company || 'Not specified'}

**TARGET PERSONA:**
**Target Roles:** ${formatSelectedItems(targetRoles)}
**Decision Priorities:** ${formatSelectedItems(decisionPriorities)}
**Value Propositions:** ${formatSelectedItems(valuePropositions)}

**RESEARCH OBJECTIVES:**

**1. RESEARCH GOALS:**
${formatSelectedItems(researchGoals)}
Focus on gathering essential information that will inform sales conversations and understanding of the prospect's business context.

**2. RESEARCH DEPTH:**
${formatSelectedItems(researchDepth)}
Determine the level of detail and thoroughness required for the research process.

**3. DATA SOURCES:**
${formatSelectedItems(dataSources)}
Identify specific sources and types of information to explore during research.

**4. GEOGRAPHIC SCOPE:**
${formatSelectedItems(geographicScope)}
Focus research on specific geographic regions or markets as relevant.

**5. INDUSTRY FOCUS:**
${formatSelectedItems(industryFocus)}
Concentrate research on specific industries or sectors to understand their priorities, initiatives, and challenges.

**6. PRODUCT/SOLUTION FOCUS:**
${productSolution && productSolution.length > 0 ? formatSelectedItems(productSolution) : 'Analyze relevant products and solutions'}
Focus on specific products, services, or solutions being offered.

**7. TARGET PERSONAS:**
${targetPersonas && targetPersonas.length > 0 ? formatSelectedItems(targetPersonas) : 'Analyze key decision-maker roles'}
Focus on specific target roles and decision-makers.

**8. VALUE FOCUS:**
${valueFocus && valueFocus.length > 0 ? formatSelectedItems(valueFocus) : 'Analyze primary value drivers'}
Focus on specific value propositions and benefits.

**9. COMPETITIVE CONTEXT:**
${competitiveContext && competitiveContext.length > 0 ? formatSelectedItems(competitiveContext) : 'Analyze competitive landscape'}
Focus on specific competitors and market context.

**RESEARCH METHODOLOGY:**

**Information Sources to Explore:**
- Company website, press releases, and investor relations
- Recent news articles and media coverage
- Social media presence and executive communications
- Industry reports and market analysis
- Financial reports and earnings calls (if public)
- Customer case studies and testimonials
- Product/service documentation
- Leadership team backgrounds and recent changes

**Analysis Framework:**
1. **Strategic Analysis:** Understand company strategy, market position, and growth objectives
2. **Operational Analysis:** Identify key business processes, technologies, and operational challenges
3. **Challenge Mapping:** Document specific business challenges and their potential impact
4. **Trigger Identification:** Look for recent events or changes that create engagement opportunities
5. **Value Alignment:** Assess how prospect priorities align with solution capabilities

**Quality Requirements:**
- Focus on recent developments (last 6-12 months unless historical context is critical)
- Prioritize information that enables personalized, relevant outreach
- Include specific examples, metrics, or quotes where available
- Identify decision-makers and their potential priorities
- Note any competitor mentions or alternative solutions being considered
- Highlight trends or patterns in the prospect's industry or business

**Output Format:**
Provide a comprehensive research summary that includes:
1. **Executive Summary:** Key findings and most relevant insights
2. **Business Context:** Company overview, strategic initiatives, and market position
3. **Challenges & Opportunities:** Documented challenges and potential engagement triggers
4. **Personalization Points:** Specific insights that can be used in outreach
5. **Recommendations:** Suggested approach for engagement based on research findings

**Tone & Style:** ${tone}

**Research Depth:** Comprehensive but focused on actionable insights for sales engagement
`;

  return prompt;
}

/**
 * Format selected items for prompt inclusion
 */
function formatSelectedItems(fieldData) {
  if (!fieldData || !Array.isArray(fieldData)) return 'Not specified';
  
  if (fieldData.length === 0) return 'Not specified';
  
  return fieldData.map(item => `- ${item}`).join('\n');
}

/**
 * Generate research prompt for persona-specific research
 */
export function buildPersonaResearchPrompt({
  userPersona,
  researchCriteria,
  targetRole
}) {
  const { name, role, company, decisionPriorities, valuePropositionAngle } = userPersona;
  
  return `**PERSONA-SPECIFIC RESEARCH PROMPT**

**RESEARCHER:** ${name || 'Not specified'} (${role || 'Not specified'} at ${company || 'Not specified'})

**TARGET PERSONA ROLE:** ${targetRole}

**DECISION PRIORITIES:** ${formatSelectedItems(decisionPriorities)}

**VALUE PROPOSITION:** ${valuePropositionAngle || 'Not specified'}

**RESEARCH FOCUS:**
Conduct targeted research to understand the priorities, challenges, and decision-making criteria for ${targetRole} roles in similar companies.

**KEY RESEARCH AREAS:**
1. **Role Responsibilities:** Typical responsibilities and scope of influence for ${targetRole}
2. **Decision-Making Authority:** Level of decision-making power and budget control
3. **Common Challenges:** Typical challenges faced by ${targetRole} in their industry
4. **Success Metrics:** How ${targetRole} is typically measured and evaluated
5. **Technology Stack:** Common tools and technologies used by ${targetRole}
6. **Industry Trends:** Current trends affecting ${targetRole} professionals
7. **Communication Preferences:** How ${targetRole} prefers to receive information and engage with vendors

**OUTPUT REQUIREMENTS:**
- Provide actionable insights for engaging ${targetRole} professionals
- Include specific examples, statistics, or industry benchmarks where available
- Focus on information that enables personalized, relevant outreach
- Identify potential pain points and challenges that your solution can address
- Note any industry-specific considerations or trends

**RESEARCH SOURCES:**
- Industry reports and analyst insights
- Professional networks and communities
- Job descriptions and requirements for similar roles
- Thought leadership content targeted at ${targetRole}
- Case studies and success stories featuring ${targetRole} professionals
`;
}

/**
 * Generate comprehensive research summary for content generation
 */
export function buildContentGenerationPrompt({
  researchData,
  userPersona,
  companyName,
  tone = 'Direct & Concise',
  contentType = 'email'
}) {
  return `**CONTENT GENERATION PROMPT**

**RESEARCH DATA:**
${researchData}

**SENDER PROFILE:**
**Name:** ${userPersona.name || 'Not specified'}
**Role:** ${userPersona.role || 'Not specified'}
**Company:** ${userPersona.company || 'Not specified'}

**TARGET COMPANY:** ${companyName}

**COMMUNICATION STYLE:** ${tone}

**CONTENT TYPE:** ${contentType}

**TASK:**
Generate personalized ${contentType} content that leverages the research insights above to create a compelling, relevant message for the target company.

**KEY REQUIREMENTS:**
1. **Personalization:** Incorporate specific research insights to demonstrate understanding of the prospect's business
2. **Value Proposition:** Clearly articulate how your solution addresses their specific challenges or opportunities
3. **Relevance:** Ensure content is highly relevant to the prospect's industry, role, and business context
4. **Call to Action:** Include a clear, appropriate next step
5. **Professional Tone:** Maintain ${tone} communication style throughout

**CONTENT STRUCTURE:**
1. **Opening:** Personalized greeting that references specific research
2. **Context:** Demonstrate understanding of their business situation
3. **Value Proposition:** Connect their challenges to your solution
4. **Social Proof:** Include relevant examples or success stories if applicable
5. **Call to Action:** Clear, specific next step
6. **Professional Closing:** Appropriate sign-off

**QUALITY STANDARDS:**
- Be specific and concrete, avoid generic statements
- Focus on the prospect's needs, not your product features
- Use research insights to personalize every section
- Maintain professional yet approachable tone
- Keep content concise and impactful
- Ensure every sentence adds value
`;
}

/**
 * Generate dynamic research prompt based on selected criteria
 * Creates personalized prompts that adapt to the specific selections
 */
export function buildDynamicResearchPrompt({
  researchCriteria,
  personaCriteria,
  personalInfo,
  companyName = '',
  tone = 'Direct & Concise'
}) {
  const {
    researchGoals,
    researchDepth,
    dataSources,
    geographicScope,
    industryFocus
  } = researchCriteria;

  const {
    targetRoles,
    decisionPriorities,
    valuePropositions
  } = personaCriteria;

  const {
    name,
    role,
    company
  } = personalInfo;

  // Dynamic prompt generation based on selections
  let prompt = `**DYNAMIC RESEARCH PROMPT**

**TARGET COMPANY:** ${companyName}

**RESEARCHER PROFILE:**
**Name:** ${name || 'Not specified'}
**Role:** ${role || 'Not specified'}
**Company:** ${company || 'Not specified'}

**RESEARCH CONFIGURATION:**
**Research Goals:** ${formatSelectedItems(researchGoals)}
**Research Depth:** ${formatSelectedItems(researchDepth)}
**Data Sources:** ${formatSelectedItems(dataSources)}
**Geographic Scope:** ${formatSelectedItems(geographicScope)}
**Industry Focus:** ${formatSelectedItems(industryFocus)}

**TARGET PERSONA:**
**Target Roles:** ${formatSelectedItems(targetRoles)}
**Decision Priorities:** ${formatSelectedItems(decisionPriorities)}
**Value Propositions:** ${formatSelectedItems(valuePropositions)}

**DYNAMIC RESEARCH STRATEGY:**
`;

  // Add dynamic research focus based on research goals
  if (researchGoals && researchGoals.length > 0) {
    prompt += `\n**RESEARCH FOCUS AREAS:**\n`;
    researchGoals.forEach(goal => {
      switch (goal) {
        case 'company_overview':
          prompt += `- Focus on company structure, business model, and market position\n`;
          break;
        case 'financial_performance':
          prompt += `- Analyze financial health, revenue trends, and growth metrics\n`;
          break;
        case 'market_position':
          prompt += `- Evaluate competitive landscape and market share\n`;
          break;
        case 'technology_stack':
          prompt += `- Investigate current technologies and digital capabilities\n`;
          break;
        case 'recent_developments':
          prompt += `- Track recent news, partnerships, and strategic changes\n`;
          break;
        case 'leadership_team':
          prompt += `- Research key executives and decision-makers\n`;
          break;
        case 'challenges_opportunities':
          prompt += `- Identify business challenges and growth opportunities\n`;
          break;
        default:
          prompt += `- Research ${goal.replace(/_/g, ' ')}\n`;
      }
    });
  }

  // Add depth-specific instructions
  if (researchDepth && researchDepth.length > 0) {
    prompt += `\n**RESEARCH DEPTH REQUIREMENTS:**\n`;
    researchDepth.forEach(depth => {
      switch (depth) {
        case 'basic_overview':
          prompt += `- Provide high-level overview and key facts\n`;
          break;
        case 'detailed_analysis':
          prompt += `- Include detailed analysis with supporting data\n`;
          break;
        case 'comprehensive_deep_dive':
          prompt += `- Conduct thorough investigation with multiple sources\n`;
          break;
        case 'strategic_insights':
          prompt += `- Focus on strategic implications and business impact\n`;
          break;
        default:
          prompt += `- Apply ${depth.replace(/_/g, ' ')} level of research\n`;
      }
    });
  }

  // Add industry-specific guidance
  if (industryFocus && industryFocus.length > 0) {
    prompt += `\n**INDUSTRY-SPECIFIC FOCUS:**\n`;
    industryFocus.forEach(industry => {
      switch (industry) {
        case 'technology':
          prompt += `- Focus on tech stack, innovation, and digital transformation\n`;
          break;
        case 'healthcare':
          prompt += `- Emphasize compliance, patient care, and regulatory aspects\n`;
          break;
        case 'finance':
          prompt += `- Prioritize financial metrics, risk management, and regulations\n`;
          break;
        case 'manufacturing':
          prompt += `- Focus on supply chain, production efficiency, and automation\n`;
          break;
        case 'retail':
          prompt += `- Emphasize customer experience, omnichannel, and logistics\n`;
          break;
        default:
          prompt += `- Consider ${industry.replace(/_/g, ' ')} industry specifics\n`;
      }
    });
  }

  // Add persona-specific research guidance
  if (targetRoles && targetRoles.length > 0) {
    prompt += `\n**PERSONA-SPECIFIC RESEARCH:**\n`;
    targetRoles.forEach(role => {
      switch (role) {
        case 'c-level':
          prompt += `- Research strategic priorities and executive-level challenges\n`;
          break;
        case 'vp-director':
          prompt += `- Focus on departmental objectives and operational challenges\n`;
          break;
        case 'manager':
          prompt += `- Emphasize tactical challenges and team-level pain points\n`;
          break;
        case 'individual-contributor':
          prompt += `- Focus on day-to-day challenges and workflow inefficiencies\n`;
          break;
        default:
          prompt += `- Research ${role.replace(/_/g, ' ')} specific concerns\n`;
      }
    });
  }

  // Add decision priority alignment
  if (decisionPriorities && decisionPriorities.length > 0) {
    prompt += `\n**DECISION PRIORITY ALIGNMENT:**\n`;
    decisionPriorities.forEach(priority => {
      switch (priority) {
        case 'cost-savings':
          prompt += `- Look for cost optimization opportunities and ROI potential\n`;
          break;
        case 'revenue-growth':
          prompt += `- Focus on growth initiatives and revenue expansion\n`;
          break;
        case 'risk-mitigation':
          prompt += `- Identify risk factors and mitigation strategies\n`;
          break;
        case 'operational-efficiency':
          prompt += `- Emphasize process optimization and productivity\n`;
          break;
        default:
          prompt += `- Consider ${priority.replace(/_/g, ' ')} priorities\n`;
      }
    });
  }

  prompt += `

**QUALITY REQUIREMENTS:**
- Provide specific, actionable insights for sales engagement
- Include recent developments (last 6-12 months)
- Focus on information that enables personalized outreach
- Include metrics, examples, or quotes where available
- Identify specific pain points that your solution can address
- Note any competitor mentions or alternative solutions

**OUTPUT FORMAT:**
Provide a comprehensive research summary with:
1. **Executive Summary:** Key findings and insights
2. **Business Context:** Company overview and strategic initiatives
3. **Pain Points & Challenges:** Specific business challenges
4. **Personalization Insights:** Research-backed personalization points
5. **Engagement Strategy:** Recommended approach based on research

**Tone & Style:** ${tone}

**Research Depth:** Adaptive based on selected criteria and requirements
`;

  return prompt;
}

