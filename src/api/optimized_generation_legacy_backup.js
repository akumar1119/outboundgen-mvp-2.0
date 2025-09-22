// src/api/optimized_generation.js (complete file with simplified research criteria and Phase 3 optimizations)
import apiCall from '../utils/api.js';
import apiTracker from '../utils/apiCostTracker.js';
import { processResearchData } from '../utils/hybridProcessor.js';
import {
  stripMetaSentences,
  getFallbackContent,
  generateSimpleSubject,
  generateSimpleLinkedIn
} from '../utils/contentUtils.js';
import {
  CALL_SCRIPT_PROMPT_TEMPLATE,
  ENHANCED_CALL_SCRIPT_PROMPT_TEMPLATE
} from '../utils/callScriptPrompts.js';
import {
  SINGLE_EMAIL_PROMPT,
  CALL_SCRIPT_PROMPT,
  LINKEDIN_INMAIL_PROMPT,
  CADENCE_EMAIL_PROMPT
} from '../prompts/index.js';
import { MODEL_NAMES, API_ENDPOINTS } from '../utils/sharedConstants.js';
import { buildEnhancedRegenerationPrompt } from '../utils/enhancedPromptBuilder.js';
import {
  PERFORMANCE_FLAGS,
  promptCache,
  batchOptimizer,
  performanceMonitor,
  withRetryAndFallback,
  optimizePromptForCaching,
  createBatchPrompt,
  parallelProcessor,
  createGenerationTask,
  validateParallelResults,
  formatDuration
} from '../utils/performanceOptimizations.js';

// =============================================================================
// CONTENT GENERATION TIMING MEASUREMENT UTILITIES
// =============================================================================

// Timing measurement utilities for content generation
const measureContentTime = {
  start: (label, contentType = '') => {
    const id = `${label}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const startTime = performance.now();
    const emoji = getContentEmoji(contentType);
    console.log(`${emoji} Starting ${label} process...`);
    console.log(`⏱️  TIMING: [${label}] START at ${new Date().toISOString()} (ID: ${id})`);
    return { id, startTime, label, contentType };
  },

  end: (measurement, phase = '') => {
    const endTime = performance.now();
    const duration = endTime - measurement.startTime;
    const phaseLabel = phase ? ` [${phase}]` : '';
    console.log(`⏱️  TIMING: [${measurement.label}]${phaseLabel} END - Duration: ${duration.toFixed(2)}ms (ID: ${measurement.id})`);
    return { ...measurement, endTime, duration, phase };
  },

  logSummary: (measurements, contentType = '') => {
    const emoji = getContentEmoji(contentType);
    const apiCallTime = measurements.find(m => m.phase === 'api_call')?.duration || 0;
    const toolProcessingTime = measurements.find(m => m.phase === 'tool_processing')?.duration || 0;
    const totalTime = measurements.find(m => !m.phase)?.duration || 0;

    console.log(`\n${emoji} TIMING SUMMARY:`);
    console.log(`├─ API Call Time: ${(apiCallTime / 1000).toFixed(3)} seconds`);
    console.log(`├─ Tool Processing Time: ${(toolProcessingTime / 1000).toFixed(3)} seconds`);
    console.log(`├─ Total Time: ${(totalTime / 1000).toFixed(3)} seconds`);
    console.log(`└─ API Percentage: ${totalTime > 0 ? ((apiCallTime / totalTime) * 100).toFixed(1) : 0}%`);
  },

  logPerformanceAnalysis: (content, model, duration, contentType = '') => {
    const emoji = getContentEmoji(contentType);
    const contentLength = content ? content.length : 0;
    const estimatedTokens = estimateTokens(content);
    const tokensPerSecond = duration > 0 ? (estimatedTokens / (duration / 1000)).toFixed(2) : 0;

    console.log(`\n${emoji} Performance Analysis:`);
    console.log(`├─ Content Type: ${getContentTypeName(contentType)}`);
    console.log(`├─ Model Used: ${model || 'default'}`);
    console.log(`├─ Content Length: ${contentLength} chars`);
    console.log(`├─ Estimated Tokens: ${estimatedTokens}`);
    console.log(`├─ Tokens/Second: ${tokensPerSecond}`);
    console.log(`└─ Generation Time: ${(duration / 1000).toFixed(3)} seconds`);
  }
};

// Content type helpers
const getContentEmoji = (contentType) => {
  const emojiMap = {
    'email': '📧',
    'linkedin': '💼',
    'callScript': '📞',
    'cadence': '🔄',
    'subject': '📝',
    'research': '🔍'
  };
  return emojiMap[contentType] || '🤖';
};

const getContentTypeName = (contentType) => {
  const nameMap = {
    'email': 'Single Email',
    'linkedin': 'LinkedIn Message',
    'callScript': 'Call Script',
    'cadence': 'Cadence Sequence',
    'subject': 'Subject Line',
    'research': 'Research Data'
  };
  return nameMap[contentType] || 'Content';
};

// Simple token estimation
const estimateTokens = (text) => {
  if (!text || typeof text !== 'string') return 0;
  return Math.ceil(text.length / 4);
};

// Legacy SALES_AGNOSTIC_PROMPT_TEMPLATE has been moved to src/prompts/singleEmailPrompt.js
// Use SINGLE_EMAIL_PROMPT import instead

// Helper function to parse email response and extract pain points
const parseEmailResponse = (response) => {
  if (!response || typeof response !== 'string') {
    return {
      subject: 'Following up on our conversation',
      body: "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?",
      painPoints: [],
      success: false
    };
  }
  
  // Clean the response first
  const cleaned = response.replace(/```(?:json)?\s*[\s\S]*?```/g, '').trim();
  
  let subject = '';
  let body = cleaned;
  let painPoints = [];
  
  // Try to extract JSON with pain points
  try {
    const jsonMatch = cleaned.match(/\{"painPoints":\s*\[[\s\S]*?\]\}/);
    if (jsonMatch) {
      const jsonString = jsonMatch[0];
      const parsed = JSON.parse(jsonString);
      painPoints = parsed.painPoints || [];
      
      // Remove JSON from the content to get just the email
      body = cleaned.substring(0, cleaned.indexOf(jsonString)).trim();
    }
  } catch (error) {
    console.warn('Failed to parse pain points from response:', error);
    // Continue without pain points
  }
  
  // Step 1: Extract subject from the beginning if it exists
  const subjectMatch = body.match(/^Subject:\s*(.+)/m);
  if (subjectMatch) {
    subject = subjectMatch[1].trim();
    // Remove the subject line from the beginning to get the initial body
    body = cleaned.replace(/^Subject:\s*.+$/m, '').trim();
  }
  
  // Step 2: Check for and remove any "Subject:" lines in the body
  const bodySubjectMatch = body.match(/^Subject:\s*.+$/m);
  if (bodySubjectMatch) {
    // Remove the subject line from the body
    body = body.replace(/^Subject:\s*.+$/m, '').trim();
  }
  
  // Step 3: Fallback if no subject was found
  if (!subject) {
    // Try to extract the first non-empty line as subject
    const lines = cleaned.split('\n');
    for (const line of lines) {
      if (line.trim()) {
        subject = line.trim();
        body = lines.slice(lines.indexOf(line) + 1).join('\n').trim();
        break;
      }
    }
  }
  
  // Step 4: If we still don't have a subject, generate one
  if (!subject) {
    subject = 'Following up on our conversation';
  }
  
  // Step 5: Ensure body is not empty
  if (!body || body.trim() === '') {
    body = "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?";
  }
  
  return {
    subject,
    body,
    painPoints,
    success: true
  };
};

// Helper function to create serializable persona object
function createSerializablePersona(userPersona) {
  return {
    company: userPersona.company || '',
    role: userPersona.role || '',
    product: userPersona.product || '',
    targetAudience: userPersona.targetAudience || '',
    targetPersona: userPersona.targetPersona || '',
    valueProp: userPersona.valueProp || ''
  };
}

// Enhanced generation function with Phase 3 optimizations (caching, batching, error handling)
// PHASE 4: Main generation function with parallel processing support and comprehensive timing
export default async function generateOptimizedOutreach(researchData, prospectInfo, userPersona, tone, model, researchCriteria = {}) {
  // Initialize comprehensive timing measurement
  const totalMeasurement = measureContentTime.start('Email_Generation', 'email');
  const toolProcessingMeasurement = measureContentTime.start('Tool_Processing', 'email');
  const measurements = [];

  return await withRetryAndFallback(
    async () => {
      try {
        console.log(`📧 Starting Email Generation process...`);
        console.log(`🎯 Recipient: ${prospectInfo.name || prospectInfo.company || 'Unknown'} at ${prospectInfo.company || 'their company'}`);
        console.log(`🤖 Model: ${model || MODEL_NAMES.CONTENT_GENERATION || 'default'}`);

        // Define the fields we need to validate for the 4-field system
        const structuredFieldKeys = researchCriteria.structuredFields ? Object.keys(researchCriteria.structuredFields) : [];

        // Validation logic - only check 4-field system
        const hasStructuredResearchData = structuredFieldKeys.some(key => {
          const field = researchCriteria.structuredFields[key];
          return field && (Array.isArray(field) ? field.length > 0 : field && field.trim() !== '');
        });

        const hasAnyResearchData = hasStructuredResearchData;

        // Check basic persona data (simplified for 4-field system)
        const hasAnyPersonaData = userPersona.name && userPersona.name.trim() !== '';

        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.log('=== Validation Debug ===');
          console.log('Has any research data:', hasAnyResearchData);
          console.log('Has any persona data:', hasAnyPersonaData);
          console.log('=== End Validation Debug ===');
        }

        // CHECK 1: If both sections have no data at all
        if (!hasAnyResearchData && !hasAnyPersonaData) {
          console.error('Both Research Criteria and Persona sections have no data');
          throw new Error('Please fill in at least one field in either Research Criteria or Persona section');
        }

        // Process research data using consolidated approach
        const processedResearch = await processResearchData(
          null, null, null, model, researchData
        );
        console.log('Research processed successfully');

        // Create serializable persona object
        const serializablePersona = createSerializablePersona(userPersona);

        // Build prompt using new sales-agnostic template
        const basePrompt = SINGLE_EMAIL_PROMPT(processedResearch, prospectInfo, serializablePersona, tone, researchCriteria);

        // OPTIMIZATION: Check cache first if enabled
        let response;
        const cacheKey = optimizePromptForCaching(basePrompt);

        if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING) {
          const cachedResponse = promptCache.get(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 1000);
          if (cachedResponse) {
            console.log('🎯 Using cached generation response');
            response = { content: cachedResponse, cached: true };
            performanceMonitor.recordCacheHit();
          }
        }

        // Make API call if not cached
        if (!response) {
          performanceMonitor.recordCacheMiss();

          if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
            console.log('🌐 Making API call for content generation');
          }

          const apiMeasurement = measureContentTime.start('API_Call_To_OpenRouter', 'email');

          response = await apiCall(API_ENDPOINTS.GENERATE, {
            method: 'POST',
            body: {
              prompt: basePrompt,
              model: model || MODEL_NAMES.CONTENT_GENERATION,
              maxTokens: 1000
            }
          });

          const apiCompletedMeasurement = measureContentTime.end(apiMeasurement, 'api_call');
          measurements.push(apiCompletedMeasurement);

          // OPTIMIZATION: Cache the response if enabled
          if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING && response && response.content) {
            promptCache.set(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 1000, response.content);
          }
        }

        if (!response || !response.content) {
          throw new Error('No content received from generation API');
        }

        // Track the API call (only if not from cache)
        if (!response.cached) {
          performanceMonitor.incrementApiCalls();
          apiTracker.logGenerationAttempt(
            API_ENDPOINTS.GENERATE,
            model || MODEL_NAMES.CONTENT_GENERATION,
            basePrompt,
            response.content,
            true,
            null
          );
        }

        console.log('Content generated successfully');

        // Use the extraction logic
        const parsedEmail = parseEmailResponse(response.content);

        // Minimal validation
        if (!parsedEmail.body || parsedEmail.body.trim().length < 20) {
          console.warn('Generated email body is too short, using fallback');
          return getFallbackContent(prospectInfo.company);
        }

        // Generate a simple LinkedIn message
        const linkedin = generateSimpleLinkedIn(prospectInfo.company);

        // Create result object
        const result = {
          versionA: {
            subject: parsedEmail.subject,
            emailBody: stripMetaSentences(parsedEmail.body),
            linkedin,
            researchType: processedResearch !== researchData ? 'summarized' : 'raw',
            qualityScore: 80,
            personalizationLevel: 'medium',
            personalizationInsights: {
              personalizationLevel: 'medium',
              primaryTrigger: 'Business optimization',
              industryFocus: 'General'
            },
            painPoints: parsedEmail.painPoints || [],
            cached: response.cached || false
          }
        };

        // Add cached summary if research was summarized
        if (processedResearch !== researchData) {
          result.cachedSummary = processedResearch;
        }

        // Record performance metrics
        const duration = Date.now() - totalMeasurement.startTime;
        performanceMonitor.recordGenerationTime(duration);

        // Complete timing measurements
        const toolProcessingCompletedMeasurement = measureContentTime.end(toolProcessingMeasurement, 'tool_processing');
        measurements.push(toolProcessingCompletedMeasurement);
        const totalCompletedMeasurement = measureContentTime.end(totalMeasurement);
        measurements.push(totalCompletedMeasurement);

        // Log comprehensive timing summary
        measureContentTime.logSummary(measurements, 'email');

        // Log performance analysis
        const totalContentLength = result.versionA.subject.length + result.versionA.emailBody.length + result.versionA.linkedin.length;
        measureContentTime.logPerformanceAnalysis(
          result.versionA.emailBody,
          model || MODEL_NAMES.CONTENT_GENERATION,
          totalCompletedMeasurement.duration,
          'email'
        );

        console.log(`📧 Email generation completed - Total time: ${totalCompletedMeasurement.duration.toFixed(2)}ms`);
        console.log(`📊 Content length: ${totalContentLength} chars (Subject: ${result.versionA.subject.length}, Body: ${result.versionA.emailBody.length}, LinkedIn: ${result.versionA.linkedin.length})`);

        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.log(`✅ Generation completed in ${duration}ms`);
        }

        console.log('=== GENERATION SUCCESS ===');
        return result;

      } catch (error) {
        // Complete timing measurements even on error
        try {
          const toolProcessingCompletedMeasurement = measureContentTime.end(toolProcessingMeasurement, 'tool_processing');
          measurements.push(toolProcessingCompletedMeasurement);
          const totalCompletedMeasurement = measureContentTime.end(totalMeasurement);
          measurements.push(totalCompletedMeasurement);

          console.log(`📧 Email generation failed - Total time: ${totalCompletedMeasurement.duration.toFixed(2)}ms`);
          measureContentTime.logSummary(measurements, 'email');
        } catch (timingError) {
          console.warn('Error completing timing measurements:', timingError);
        }

        console.error('=== GENERATION FAILED ===', error);
        throw error;
      }
    },
    async () => {
      // Enhanced fallback with better error handling
      console.log('🔄 Using enhanced fallback for generation');
      return getFallbackContent(prospectInfo.company);
    },
    2, // max retries
    1000 // delay
  );
}

// FIXED: Fully functional regeneration for subject - now returns full content structure
export async function regenerateSubject(currentContent, persona, tone, model) {
  console.log('=== REGENERATE SUBJECT DEBUG ===');
  console.log('Timestamp:', new Date().toISOString());

  try {
    // Defensive validation for currentContent structure
    if (!currentContent || typeof currentContent !== 'object') {
      throw new Error('Invalid currentContent provided to regenerateSubject');
    }

    // Ensure versionA exists with fallback structure
    const safeVersionA = currentContent.versionA || {
      subject: '',
      emailBody: '',
      linkedin: '',
      cadence: [],
      qualityScore: 0,
      personalizationLevel: 'medium',
      personalizationInsights: {},
      painPoints: []
    };

    const { cachedSummary } = currentContent;
    
    // If we have cached research, use it to generate a new subject
    if (cachedSummary) {
      const companyNameMatch = cachedSummary.match(/(?:Company:|company name)\s*([^\n]+)/i);
      const companyName = companyNameMatch ? companyNameMatch[1].trim() : "the company";
      
      const prompt = `Generate a new subject line for an email to ${companyName}. The subject should be professional, concise, and relevant to their business. Tone: ${tone}. Only return the subject line with no additional text.`;
      
      const response = await apiCall(API_ENDPOINTS.GENERATE, {
        method: 'POST',
        body: {
          prompt,
          model: model || MODEL_NAMES.CONTENT_GENERATION,
          maxTokens: 50
        }
      });
      
      // Track the API call
      apiTracker.logGenerationAttempt(
        API_ENDPOINTS.GENERATE, 
        model || MODEL_NAMES.CONTENT_GENERATION, 
        prompt, 
        response?.content || '', 
        !!response?.content, 
        response?.error || null
      );
      
      if (!response || !response.content) {
        throw new Error('No content received from subject regeneration API');
      }
      
      // Clean the response
      let newSubject = response.content.trim();
      
      // Remove any markdown formatting
      newSubject = newSubject.replace(/```(?:json)?\s*[\s\S]*?```/g, '').trim();
      
      // Remove any "Subject:" prefix if present
      newSubject = newSubject.replace(/^Subject:\s*/i, '').trim();
      
      // Remove quotes if present
      newSubject = newSubject.replace(/^["']|["']$/g, '').trim();
      
      console.log('Generated new subject:', newSubject);
      console.log('=== REGENERATE SUBJECT SUCCESS ===');
      
      // Return the full content structure with updated subject
      return {
        ...currentContent,
        versionA: {
          ...safeVersionA,
          subject: newSubject
        }
      };
    }
    
    // If no cached research, return a variation based on tone
    let fallbackSubject;
    switch(tone) {
      case "Direct & Concise":
        fallbackSubject = "Following up on our conversation";
        break;
      case "Consultative / Value-Driven":
        fallbackSubject = "Helping with your business challenges";
        break;
      case "Curious / Question-Based":
        fallbackSubject = "Question about your operations";
        break;
      case "Social Proof / Case Study":
        fallbackSubject = "Success story for your consideration";
        break;
      case "Industry-Specific Insights":
        fallbackSubject = "Industry insights for your business";
        break;
      case "Problem-Agitation":
        fallbackSubject = "Addressing your business challenges";
        break;
      case "Warm Introduction":
        fallbackSubject = "Connecting to discuss opportunities";
        break;
      default:
        fallbackSubject = "Following up on our conversation";
    }
    
    // Return the full content structure with updated subject
    return {
      ...currentContent,
      versionA: {
        ...safeVersionA,
        subject: fallbackSubject
      }
    };
  } catch (error) {
    console.error('=== REGENERATE SUBJECT FAILED ===', error);

    // Fallback subject based on tone
    let fallbackSubject;
    switch(tone) {
      case "Direct & Concise":
        fallbackSubject = "Following up on our conversation";
        break;
      case "Consultative / Value-Driven":
        fallbackSubject = "Helping with your business challenges";
        break;
      case "Curious / Question-Based":
        fallbackSubject = "Question about your operations";
        break;
      case "Social Proof / Case Study":
        fallbackSubject = "Success story for your consideration";
        break;
      case "Industry-Specific Insights":
        fallbackSubject = "Industry insights for your business";
        break;
      case "Problem-Agitation":
        fallbackSubject = "Addressing your business challenges";
        break;
      case "Warm Introduction":
        fallbackSubject = "Connecting to discuss opportunities";
        break;
      default:
        fallbackSubject = "Following up on our conversation";
    }

    // Ensure versionA exists with fallback structure in error case
    const errorVersionA = currentContent.versionA || {
      subject: '',
      emailBody: '',
      linkedin: '',
      cadence: [],
      qualityScore: 0,
      personalizationLevel: 'medium',
      personalizationInsights: {},
      painPoints: []
    };

    // Return the full content structure with updated subject
    return {
      ...currentContent,
      versionA: {
        ...errorVersionA,
        subject: fallbackSubject
      }
    };
  }
}

// FIXED: Fully functional regeneration for email body - now returns full content structure
export async function regenerateEmailBody(currentContent, persona, tone, model) {
  console.log('=== REGENERATE EMAIL BODY DEBUG ===');
  console.log('Timestamp:', new Date().toISOString());

  try {
    // Defensive validation for currentContent structure
    if (!currentContent || typeof currentContent !== 'object') {
      throw new Error('Invalid currentContent provided to regenerateEmailBody');
    }

    // Ensure versionA exists with fallback structure
    const safeVersionA = currentContent.versionA || {
      subject: '',
      emailBody: '',
      linkedin: '',
      cadence: [],
      qualityScore: 0,
      personalizationLevel: 'medium',
      personalizationInsights: {},
      painPoints: []
    };

    const { cachedSummary } = currentContent;
    const subject = safeVersionA.subject;
    
    // Create serializable persona object
    const serializablePersona = createSerializablePersona(persona);
    
    // Extract company name from research if available
    let companyName = "their company";
    if (cachedSummary) {
      const companyNameMatch = cachedSummary.match(/(?:Company:|company name)\s*([^\n]+)/i);
      companyName = companyNameMatch ? companyNameMatch[1].trim() : "their company";
    }
    
    const prompt = `You are a ${serializablePersona.role} at ${serializablePersona.company}. Generate a new email body for the subject: "${subject}"
    
    **YOUR CONTEXT:**
    - Company: ${serializablePersona.company}
    - Your Role: ${serializablePersona.role}
    - What You Sell: ${serializablePersona.product}
    - Who You Target: ${serializablePersona.targetAudience}
    - Target Persona: ${serializablePersona.targetPersona}
    - How You Help: ${serializablePersona.valueProp}
    - Communication Style: ${tone}
    
    **PROSPECT RESEARCH:**
    ${cachedSummary || "No specific research available"}
    
    **PROSPECT COMPANY:**
    ${companyName}
    
    **EMAIL GENERATION INSTRUCTIONS:**
    1. **Research Analysis**: First, identify 2-3 specific business challenges or opportunities from the research that relate to what you sell.
    2. **Personalization**: Reference specific details about their company, industry, or role that show you've done your homework.
    3. **Value Connection**: Connect their challenges to your solution without being product-pushy. Focus on business outcomes they care about.
    4. **Tone & Style**: Write in ${tone} style. Sound like a knowledgeable professional, not a salesperson.
    
    **BEHAVIORAL GUIDELINES:**
    - Position yourself as someone who understands their industry and challenges
    - Be consultative, not sales-focused
    - Use insights from the research to demonstrate relevance
    - Keep it conversational and human
    - Focus on business outcomes, not product features
    - Make it feel like a genuine professional connection
    
    **CRITICAL OUTPUT FORMAT REQUIREMENTS:**
    You MUST follow this EXACT structure:
    Hi [Prospect Name],
    [INTRO PARAGRAPH: 2-3 sentences establishing relevance using company-specific research details and showing you understand their business context]
    
    [MAIN PARAGRAPH: 2-3 sentences connecting their likely challenges to how you help similar companies, focusing on business outcomes without being product-pushy]
    
    [CTA PARAGRAPH: 1-2 sentences with a simple, low-pressure call to action that feels consultative]
    
    Best regards,
    [Your name]
    
    **FORMATTING RULES - MUST FOLLOW:**
    - Start email body with "Hi [Prospect Name],"
    - Use exactly 3 paragraphs separated by double line breaks
    - Keep total email under 150 words
    - Each paragraph serves distinct purpose: Intro → Value → CTA
    - No bullet points or lists in email body
    - Natural, conversational flow between paragraphs
    
    Respond with ONLY the email body text. No subject line, no markdown formatting, no additional text or explanation.
    Just the email body with paragraphs separated by double line breaks.
    `;
    
    const response = await apiCall(API_ENDPOINTS.GENERATE, {
      method: 'POST',
      body: {
        prompt,
        model: model || MODEL_NAMES.CONTENT_GENERATION,
        maxTokens: 500
      }
    });
    
    // Track the API call
    apiTracker.logGenerationAttempt(
      API_ENDPOINTS.GENERATE, 
      model || MODEL_NAMES.CONTENT_GENERATION, 
      prompt, 
      response?.content || '', 
      !!response?.content, 
      response?.error || null
    );
    
    if (!response || !response.content) {
      throw new Error('No content received from email body regeneration API');
    }
    
    // Clean the response
    let newEmailBody = response.content.trim();
    
    // Remove any markdown formatting
    newEmailBody = newEmailBody.replace(/```(?:json)?\s*[\s\S]*?```/g, '').trim();
    
    // Remove any "Subject:" lines if present
    newEmailBody = newEmailBody.replace(/^Subject:\s*.+$/m, '').trim();
    
    // Remove any "Body:" prefix if present
    newEmailBody = newEmailBody.replace(/^Body:\s*/i, '').trim();
    
    console.log('Generated new email body length:', newEmailBody.length);
    console.log('=== REGENERATE EMAIL BODY SUCCESS ===');
    
    // Return the full content structure with updated email body
    return {
      ...currentContent,
      versionA: {
        ...safeVersionA,
        emailBody: newEmailBody
      }
    };
  } catch (error) {
    console.error('=== REGENERATE EMAIL BODY FAILED ===', error);
    
    // Fallback email body
    const fallbackBody = "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?";
    
    // Ensure versionA exists with fallback structure in error case
    const errorVersionA = currentContent.versionA || {
      subject: '',
      emailBody: '',
      linkedin: '',
      cadence: [],
      qualityScore: 0,
      personalizationLevel: 'medium',
      personalizationInsights: {},
      painPoints: []
    };

    // Return the full content structure with updated email body
    return {
      ...currentContent,
      versionA: {
        ...errorVersionA,
        emailBody: fallbackBody
      }
    };
  }
}

// FIXED: Fully functional regeneration for LinkedIn message - now returns full content structure
export async function regenerateLinkedInMessage(currentContent, persona, tone, model) {
  console.log('=== REGENERATE LINKEDIN DEBUG ===');
  console.log('Timestamp:', new Date().toISOString());
  
  try {
    const { cachedSummary } = currentContent;
    
    // Create serializable persona object
    const serializablePersona = createSerializablePersona(persona);
    
    // Extract company name from research if available
    let companyName = "their company";
    if (cachedSummary) {
      const companyNameMatch = cachedSummary.match(/(?:Company:|company name)\s*([^\n]+)/i);
      companyName = companyNameMatch ? companyNameMatch[1].trim() : "their company";
    }
    
    const prompt = `You are a ${serializablePersona.role} at ${serializablePersona.company}. Generate a personalized LinkedIn message to someone at ${companyName}.
    
    **YOUR CONTEXT:**
    - Company: ${serializablePersona.company}
    - Your Role: ${serializablePersona.role}
    - What You Sell: ${serializablePersona.product}
    - Who You Target: ${serializablePersona.targetAudience}
    - Target Persona: ${serializablePersona.targetPersona}
    - How You Help: ${serializablePersona.valueProp}
    - Communication Style: ${tone}
    
    **PROSPECT RESEARCH:**
    ${cachedSummary || "No specific research available"}
    
    **LINKEDIN MESSAGE INSTRUCTIONS:**
    1. **Personalization**: Reference specific details about their company, industry, or role that show you've done your homework.
    2. **Value Connection**: Connect their challenges to your solution without being product-pushy. Focus on business outcomes they care about.
    3. **Tone & Style**: Write in ${tone} style. Sound like a knowledgeable professional, not a salesperson.
    4. **Call to Action**: Include a simple, low-pressure call to action.
    
    **BEHAVIORAL GUIDELINES:**
    - Position yourself as someone who understands their industry and challenges
    - Be consultative, not sales-focused
    - Use insights from the research to demonstrate relevance
    - Keep it conversational and human
    - Focus on business outcomes, not product features
    - Make it feel like a genuine professional connection
    - Keep it under 200 words
    
    Respond with ONLY the LinkedIn message text. No additional text or explanation.
    `;
    
    const response = await apiCall(API_ENDPOINTS.GENERATE, {
      method: 'POST',
      body: {
        prompt,
        model: model || MODEL_NAMES.CONTENT_GENERATION,
        maxTokens: 300
      }
    });
    
    // Track the API call
    apiTracker.logGenerationAttempt(
      API_ENDPOINTS.GENERATE, 
      model || MODEL_NAMES.CONTENT_GENERATION, 
      prompt, 
      response?.content || '', 
      !!response?.content, 
      response?.error || null
    );
    
    if (!response || !response.content) {
      throw new Error('No content received from LinkedIn message regeneration API');
    }
    
    // Clean the response
    let newLinkedInMessage = response.content.trim();
    
    // Remove any markdown formatting
    newLinkedInMessage = newLinkedInMessage.replace(/```(?:json)?\s*[\s\S]*?```/g, '').trim();
    
    // Remove any "LinkedIn:" prefix if present
    newLinkedInMessage = newLinkedInMessage.replace(/^LinkedIn:\s*/i, '').trim();
    
    console.log('Generated new LinkedIn message length:', newLinkedInMessage.length);
    console.log('=== REGENERATE LINKEDIN SUCCESS ===');
    
    // Return the full content structure with updated LinkedIn message
    return {
      ...currentContent,
      versionA: {
        ...currentContent.versionA,
        linkedin: newLinkedInMessage
      }
    };
  } catch (error) {
    console.error('=== REGENERATE LINKEDIN FAILED ===', error);
    
    // Fallback LinkedIn message
    const fallbackLinkedIn = "Hi, I noticed your company is expanding its operations. Our solution has helped similar companies reduce processing times by 65%. Would you be open to a brief discussion about your current challenges?";
    
    // Return the full content structure with updated LinkedIn message
    return {
      ...currentContent,
      versionA: {
        ...currentContent.versionA,
        linkedin: fallbackLinkedIn
      }
    };
  }
}

// FIXED: Fully functional regeneration for individual cadence emails - now returns full content structure
export async function regenerateCadenceEmail(cadenceIndex, currentContent, persona, tone, model, prospectInfo) {
  console.log('=== REGENERATE CADENCE EMAIL DEBUG ===');
  console.log('Timestamp:', new Date().toISOString());
  console.log('Cadence Index:', cadenceIndex);
  
  try {
    const { cachedSummary, versionA } = currentContent;
    const cadence = versionA.cadence || [];
    
    // Create serializable persona object
    const serializablePersona = createSerializablePersona(persona);
    
    // Extract company name from research if available
    let companyName = "their company";
    if (cachedSummary) {
      const companyNameMatch = cachedSummary.match(/(?:Company:|company name)\s*([^\n]+)/i);
      companyName = companyNameMatch ? companyNameMatch[1].trim() : "their company";
    }
    
    // Create context from previous emails in the cadence
    let previousEmailsContext = "";
    if (cadence && cadence.length > 0) {
      previousEmailsContext = "Previous emails in this sequence:\n";
      
      // Add context for emails before the current one
      for (let i = 0; i < Math.min(cadenceIndex, cadence.length); i++) {
        if (cadence[i] && cadence[i].subject && cadence[i].body) {
          previousEmailsContext += `Email ${i+1}: ${cadence[i].subject}\n${cadence[i].body}\n\n`;
        }
      }
    }
    
    // Determine the email type based on position
    let emailType = "";
    let emailInstructions = "";
    
    switch(cadenceIndex) {
      case 0:
        emailType = "Initial Outreach";
        emailInstructions = `
        - Under 150 words total
        - 2-3 paragraphs establishing relevance and value
        - Sound human and outcome-focused
        - Include a clear call-to-action`;
        break;
      case 1:
        emailType = "Just Slipped By";
        emailInstructions = `
        - Under 40 words total
        - Gentle nudge referencing Email 1
        - Acknowledge they might have missed your first email`;
        break;
      case 2:
        emailType = "Social Proof / Case Study";
        emailInstructions = `
        - Under 150 words total
        - 2-3 paragraphs with a relevant case study
        - Connect the case study to their specific situation`;
        break;
      case 3:
        emailType = "Value-Add / Insight";
        emailInstructions = `
        - Under 150 words total
        - 2-3 paragraphs with industry insight
        - Provide value without asking for anything`;
        break;
      case 4:
        emailType = "Reminder / Slip-by #2";
        emailInstructions = `
        - Under 40 words total
        - Another polite nudge with a fresh angle
        - Brief and respectful`;
        break;
      case 5:
        emailType = "Breakup / Final Check-in";
        emailInstructions = `
        - Under 40 words total
        - Final check-in with a clear next step
        - Graceful close that leaves door open`;
        break;
      default:
        emailType = "Follow-up";
        emailInstructions = `
        - Professional and concise
        - Include a clear call-to-action`;
    }
    
    const prompt = `You are a ${serializablePersona.role} at ${serializablePersona.company}. Generate Email ${cadenceIndex + 1} of a 6-email B2B outreach cadence to ${prospectInfo.name || 'a key contact'} (${prospectInfo.title || 'decision maker'}) at ${companyName}.
    
    **YOUR CONTEXT:**
    - Company: ${serializablePersona.company}
    - Your Role: ${serializablePersona.role}
    - What You Sell: ${serializablePersona.product}
    - Who You Target: ${serializablePersona.targetAudience}
    - Target Persona: ${serializablePersona.targetPersona}
    - How You Help: ${serializablePersona.valueProp}
    - Communication Style: ${tone}
    
    **PROSPECT RESEARCH:**
    ${cachedSummary || "No specific research available"}
    
    **PROSPECT DETAILS:**
    - Name: ${prospectInfo.name || 'Not specified'}
    - Title: ${prospectInfo.title || 'Not specified'}
    - Company: ${companyName}
    
    ${previousEmailsContext}
    
    **EMAIL TYPE:** ${emailType}
    
    **EMAIL INSTRUCTIONS:** ${emailInstructions}
    
    **BEHAVIORAL GUIDELINES:**
    - Position yourself as someone who understands their industry and challenges
    - Be consultative, not sales-focused
    - Use insights from the research to demonstrate relevance
    - Keep it conversational and human
    - Focus on business outcomes, not product features
    - Make each email flow naturally from the previous one
    - Avoid repeating points across emails
    
    **OUTPUT FORMAT:**
    Respond with ONLY a JSON object with the following structure. No additional text or explanation.
    {
      "subject": "Subject line for Email ${cadenceIndex + 1}",
      "body": "Body of Email ${cadenceIndex + 1} with paragraphs separated by double line breaks. Use \\n\\n for paragraph breaks."
    }
    `;
    
    const response = await apiCall(API_ENDPOINTS.GENERATE, {
      method: 'POST',
      body: {
        prompt,
        model: model || MODEL_NAMES.CONTENT_GENERATION,
        maxTokens: 500
      }
    });
    
    // Track the API call
    apiTracker.logGenerationAttempt(
      API_ENDPOINTS.GENERATE, 
      model || MODEL_NAMES.CONTENT_GENERATION, 
      prompt, 
      response?.content || '', 
      !!response?.content, 
      response?.error || null
    );
    
    if (!response || !response.content) {
      throw new Error('No content received from cadence email regeneration API');
    }
    
    console.log('Cadence email response received:', response.content.substring(0, 200) + '...');
    
    // Parse the JSON response
    let cadenceEmail;
    try {
      // Clean the response first
      let cleaned = response.content;
      
      // Remove markdown code blocks if present
      cleaned = cleaned.replace(/```(?:json)?\s*([\s\S]*?)\s*```/g, '$1');
      
      // Try to find JSON object in the response
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleaned = jsonMatch[0];
      }
      
      // Fix common JSON issues
      cleaned = cleaned
        // Replace literal newlines in strings with \n
        .replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, (match, group) => {
          return '"' + group.replace(/\n/g, '\\n').replace(/\r/g, '\\r') + '"';
        })
        // Remove trailing commas
        .replace(/,(\s*[}\]])/g, '$1');
      
      console.log('Cleaned JSON for parsing:', cleaned.substring(0, 200) + '...');
      
      cadenceEmail = JSON.parse(cleaned);
    } catch (parseError) {
      console.error('Error parsing cadence email JSON:', parseError);
      console.error('Response content:', response.content);
      throw new Error('Failed to parse cadence email response as JSON');
    }
    
    // Validate the structure
    if (!cadenceEmail || !cadenceEmail.subject || !cadenceEmail.body) {
      console.error('Invalid cadence email response:', cadenceEmail);
      throw new Error('Invalid cadence email response: missing subject or body');
    }
    
    console.log('Regenerated cadence email:', cadenceEmail);
    console.log('=== REGENERATE CADENCE EMAIL SUCCESS ===');
    
    // Create a new cadence array with the updated email
    const updatedCadence = [...cadence];
    if (updatedCadence[cadenceIndex]) {
      updatedCadence[cadenceIndex] = {
        ...updatedCadence[cadenceIndex],
        subject: cadenceEmail.subject,
        body: cadenceEmail.body
      };
    }
    
    // Return the full content structure with updated cadence
    return {
      ...currentContent,
      versionA: {
        ...currentContent.versionA,
        cadence: updatedCadence
      }
    };
  } catch (error) {
    console.error('=== REGENERATE CADENCE EMAIL FAILED ===', error);
    
    // Fallback content based on position
    const fallbackEmails = [
      {
        subject: "Following up on our conversation",
        body: "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?"
      },
      {
        subject: "Following up",
        body: "Hi there, just wanted to make sure my previous email didn't get buried in your inbox."
      },
      {
        subject: "Success story",
        body: "Hi there, thought you might find this example interesting: We helped a similar company reduce processing time by 65%. Would you be open to a brief call this week?"
      },
      {
        subject: "Industry insight",
        body: "Hi there, recent trends show companies are focusing on digital transformation. We've helped similar organizations achieve significant efficiency gains. Would you be available for a call this week?"
      },
      {
        subject: "Checking in again",
        body: "Hi there, just wanted to check if now might be a better time to discuss how we could help with your initiatives."
      },
      {
        subject: "Final follow-up",
        body: "Hi there, I've reached out a few times. If the timing isn't right, would you prefer I reconnect next quarter?"
      }
    ];
    
    // Get fallback email for the specific position
    const fallbackEmail = fallbackEmails[Math.min(cadenceIndex, fallbackEmails.length - 1)];
    
    // Create a new cadence array with the updated email
    const cadence = currentContent.versionA.cadence || [];
    const updatedCadence = [...cadence];
    if (updatedCadence[cadenceIndex]) {
      updatedCadence[cadenceIndex] = {
        ...updatedCadence[cadenceIndex],
        subject: fallbackEmail.subject,
        body: fallbackEmail.body
      };
    }
    
    // Return the full content structure with updated cadence
    return {
      ...currentContent,
      versionA: {
        ...currentContent.versionA,
        cadence: updatedCadence
      }
    };
  }
}

// Helper function to manually extract cadence emails when JSON parsing fails
function manuallyExtractCadenceEmails(content) {
  try {
    const emails = {};
    
    // Extract each email using regex patterns
    for (let i = 1; i <= 6; i++) {
      const emailKey = `email${i}`;
      
      // Try to find subject
      const subjectMatch = content.match(new RegExp(`"subject"\\s*:\\s*"([^"]*${emailKey}[^"]*)"`, 'i'));
      const subject = subjectMatch ? subjectMatch[1].trim() : `Subject for Email ${i}`;
      
      // Try to find body
      const bodyMatch = content.match(new RegExp(`"body"\\s*:\\s*"([^"]*${emailKey}[^"]*)"`, 'i'));
      let body = bodyMatch ? bodyMatch[1].trim() : `Body for Email ${i}`;
      
      // If we didn't find specific content, use generic patterns
      if (!subjectMatch || !bodyMatch) {
        // Try to find email sections in the content
        const emailSection = content.match(new RegExp(`${emailKey}[\\s\\S]*?email${i + 1 || ''}`, 'i'));
        if (emailSection) {
          const sectionContent = emailSection[0];
          
          // Extract subject from section
          const subjectInSection = sectionContent.match(/subject[\"']?\s*[:=]\s*[\"']([^\"']+)[\"']/i);
          if (subjectInSection) {
            subject = subjectInSection[1];
          }
          
          // Extract body from section
          const bodyInSection = sectionContent.match(/body[\"']?\s*[:=]\s*[\"']([^\"']+)[\"']/i);
          if (bodyInSection) {
            body = bodyInSection[1];
          }
        }
      }
      
      emails[emailKey] = {
        subject: subject.replace(/\\n/g, '\n'),
        body: body.replace(/\\n/g, '\n')
      };
    }
    
    return emails;
  } catch (error) {
    console.error('Error in manual extraction:', error);
    return null;
  }
}

// ENHANCED: Generate entire cadence in one API call with Phase 3 optimizations
export async function generateCadenceInOneCall(researchData, prospectInfo, userPersona, tone, model, researchCriteria = {}) {
  // Initialize comprehensive timing measurement
  const totalMeasurement = measureContentTime.start('Cadence_Generation', 'cadence');
  const toolProcessingMeasurement = measureContentTime.start('Tool_Processing', 'cadence');
  const measurements = [];

  return await withRetryAndFallback(
    async () => {
      try {
        console.log(`🔄 Starting Cadence Generation process...`);
        console.log(`🎯 Recipient: ${prospectInfo.name || prospectInfo.company || 'Unknown'} at ${prospectInfo.company || 'their company'}`);
        console.log(`🤖 Model: ${model || MODEL_NAMES.CONTENT_GENERATION || 'default'}`);

        // Validation logic - simplified for 4-field system
        const structuredFieldKeys = researchCriteria.structuredFields ? Object.keys(researchCriteria.structuredFields) : [];

        const hasStructuredResearchData = structuredFieldKeys.some(key => {
          const field = researchCriteria.structuredFields[key];
          return field && (Array.isArray(field) ? field.length > 0 : field && field.trim() !== '');
        });

        const hasAnyResearchData = hasStructuredResearchData;

        // Check basic persona data (simplified for 4-field system)
        const hasAnyPersonaData = userPersona.name && userPersona.name.trim() !== '';

        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.log('=== Cadence Validation Debug ===');
          console.log('Has any research data:', hasAnyResearchData);
          console.log('Has any persona data:', hasAnyPersonaData);
          console.log('=== End Validation Debug ===');
        }

        if (!hasAnyResearchData && !hasAnyPersonaData) {
          console.error('Both Research Criteria and Persona sections have no data');
          throw new Error('Please fill in at least one field in either Research Criteria or Persona section');
        }

        // Process research data
        const processedResearch = await processResearchData(null, null, null, model, researchData);
        console.log('Research processed for cadence generation');

        // Create serializable persona object
        const serializablePersona = createSerializablePersona(userPersona);

        // Create comprehensive prompt for the entire cadence
        const cadencePrompt = `You are a ${serializablePersona.role} at ${serializablePersona.company}. You're reaching out to ${prospectInfo.name || 'a key contact'} (${prospectInfo.title || 'decision maker'}) at ${prospectInfo.company || 'their company'} with relevant insights about their business.
**YOUR CONTEXT:**
- Company: ${serializablePersona.company}
- Your Role: ${serializablePersona.role}
- What You Sell: ${serializablePersona.product}
- Who You Target: ${serializablePersona.targetAudience}
- Target Persona: ${serializablePersona.targetPersona}
- How You Help: ${serializablePersona.valueProp}
- Communication Style: ${tone}
**PROSPECT RESEARCH:**
${processedResearch}
**PROSPECT DETAILS:**
- Name: ${prospectInfo.name || 'Not specified'}
- Title: ${prospectInfo.title || 'Not specified'}
- Company: ${prospectInfo.company || 'Not specified'}
${prospectInfo.linkedinProfile ? `- LinkedIn: ${prospectInfo.linkedinProfile}` : ''}
**SIMPLIFIED RESEARCH CRITERIA:**
- Business Context: ${researchCriteria.businessContext || 'Not specified'}
- Research Priority: ${researchCriteria.researchPriority || 'Not specified'}
- Solution Relevance: ${researchCriteria.solutionRelevance || 'Not specified'}
- Additional Context: ${researchCriteria.additionalContext || 'Not specified'}
**ENHANCED CADENCE GENERATION INSTRUCTIONS:**
Generate a 6-email B2B outreach cadence following these guidelines with the same quality standards as 1:1 emails:

1. **Email 1 (Initial Outreach)**:
   - Under 150 words total
   - 2-3 paragraphs establishing relevance and value
   - Sound human and outcome-focused
   - Include a clear call-to-action
   - Apply the same research analysis and personalization standards as 1:1 emails

2. **Email 2 (Just Slipped By)**:
   - Under 40 words total
   - Gentle nudge referencing Email 1
   - Acknowledge they might have missed your first email
   - Maintain the same tone and professionalism as 1:1 emails

3. **Email 3 (Social Proof / Case Study)**:
   - Under 150 words total
   - 2-3 paragraphs with a relevant case study
   - Connect the case study to their specific situation
   - Apply the same research analysis and value connection as 1:1 emails

4. **Email 4 (Value-Add / Insight)**:
   - Under 150 words total
   - 2-3 paragraphs with industry insight
   - Provide value without asking for anything
   - Use the same research depth and personalization as 1:1 emails

5. **Email 5 (Reminder / Slip-by #2)**:
   - Under 40 words total
   - Another polite nudge with a fresh angle
   - Brief and respectful
   - Maintain consistent quality with other emails

6. **Email 6 (Breakup / Final Check-in)**:
   - Under 40 words total
   - Final check-in with a clear next step
   - Graceful close that leaves door open
   - Maintain the same professional tone as 1:1 emails

**ENHANCED QUALITY REQUIREMENTS:**
For ALL emails in the cadence, apply the same quality standards as 1:1 emails:

1. **Research Analysis**: First, identify 2-3 specific business challenges or opportunities from the research that relate to what you sell. Each email should demonstrate deep understanding of their specific situation.

2. **Personalization**: Reference specific details about their company, industry, or role that show you've done your homework. Each email should feel individually crafted for this specific prospect.

3. **Value Connection**: Connect their challenges to your solution without being product-pushy. Focus on business outcomes they care about. Each email should provide clear value.

4. **Natural Flow**: Make each email flow naturally from the previous one. Reference previous emails where appropriate to create a cohesive conversation.

5. **Tone & Style**: Write in ${tone} style. Sound like a knowledgeable professional, not a salesperson. Maintain consistent tone across all emails.

**BEHAVIORAL GUIDELINES:**
- Position yourself as someone who understands their industry and challenges
- Be consultative, not sales-focused
- Use insights from the research to demonstrate relevance
- Keep it conversational and human
- Focus on business outcomes, not product features
- Make each email flow naturally from the previous one
- Avoid repeating points across emails
- Apply the same quality standards as 1:1 emails

**OUTPUT FORMAT:**
Respond with ONLY a JSON object with the following structure. No additional text or explanation.
{
  "email1": {
    "subject": "Subject line for Email 1",
    "body": "Body of Email 1 with 2-3 paragraphs separated by double line breaks. Use \\n\\n for paragraph breaks."
  },
  "email2": {
    "subject": "Subject line for Email 2",
    "body": "Body of Email 2 with 2-3 paragraphs separated by double line breaks. Use \\n\\n for paragraph breaks."
  },
  "email3": {
    "subject": "Subject line for Email 3",
    "body": "Body of Email 3 with 2-3 paragraphs separated by double line breaks. Use \\n\\n for paragraph breaks."
  },
  "email4": {
    "subject": "Subject line for Email 4",
    "body": "Body of Email 4 with 2-3 paragraphs separated by double line breaks. Use \\n\\n for paragraph breaks."
  },
  "email5": {
    "subject": "Subject line for Email 5",
    "body": "Body of Email 5 with 2-3 paragraphs separated by double line breaks. Use \\n\\n for paragraph breaks."
  },
  "email6": {
    "subject": "Subject line for Email 6",
    "body": "Body of Email 6 with 2-3 paragraphs separated by double line breaks. Use \\n\\n for paragraph breaks."
  }
}`;

        // OPTIMIZATION: Check cache first if enabled
        let response;
        const cacheKey = optimizePromptForCaching(cadencePrompt);

        if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING) {
          const cachedResponse = promptCache.get(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 3000);
          if (cachedResponse) {
            console.log('🎯 Using cached cadence generation response');
            response = { content: cachedResponse, cached: true };
            performanceMonitor.recordCacheHit();
          }
        }

        // Make API call if not cached
        if (!response) {
          performanceMonitor.recordCacheMiss();

          if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
            console.log('🌐 Making API call for cadence generation');
          }

          const apiMeasurement = measureContentTime.start('API_Call_To_OpenRouter', 'cadence');

          response = await apiCall(API_ENDPOINTS.GENERATE, {
            method: 'POST',
            body: {
              prompt: cadencePrompt,
              model: model || MODEL_NAMES.CONTENT_GENERATION,
              maxTokens: 3000
            }
          });

          const apiCompletedMeasurement = measureContentTime.end(apiMeasurement, 'api_call');
          measurements.push(apiCompletedMeasurement);

          // OPTIMIZATION: Cache the response if enabled
          if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING && response && response.content) {
            promptCache.set(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 3000, response.content);
          }
        }

        if (!response || !response.content) {
          throw new Error('No content received for cadence generation');
        }

        // Track the API call (only if not from cache)
        if (!response.cached) {
          performanceMonitor.incrementApiCalls();
          apiTracker.logGenerationAttempt(
            API_ENDPOINTS.GENERATE,
            model || MODEL_NAMES.CONTENT_GENERATION,
            cadencePrompt,
            response.content,
            true,
            null
          );
        }

        console.log('Cadence response received:', response.content.substring(0, 200) + '...');

        // Parse the JSON response with better error handling
        let cadenceContent;
        try {
          let cleaned = response.content;
          cleaned = cleaned.replace(/```(?:json)?\s*([\s\S]*?)\s*```/g, '$1');

          const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            cleaned = jsonMatch[0];
          }

          // Fix common JSON issues
          cleaned = cleaned
            .replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, (match, group) => {
              return '"' + group.replace(/\n/g, '\\n').replace(/\r/g, '\\r') + '"';
            })
            .replace(/,(\s*[}\]])/g, '$1');

          cadenceContent = JSON.parse(cleaned);
        } catch (parseError) {
          console.error('Error parsing cadence JSON:', parseError);
          console.log('Attempting manual extraction...');
          cadenceContent = manuallyExtractCadenceEmails(response.content);

          if (!cadenceContent) {
            throw new Error('Failed to parse cadence response as JSON and manual extraction also failed');
          }
        }

        // Validate the structure
        const requiredEmails = ['email1', 'email2', 'email3', 'email4', 'email5', 'email6'];
        for (const emailKey of requiredEmails) {
          if (!cadenceContent[emailKey] || !cadenceContent[emailKey].subject || !cadenceContent[emailKey].body) {
            console.error(`Missing or incomplete ${emailKey}:`, cadenceContent[emailKey]);
            throw new Error(`Invalid cadence response: missing or incomplete ${emailKey}`);
          }
        }

        // Generate a simple LinkedIn message
        const linkedin = generateSimpleLinkedIn(prospectInfo.company);

        // Create the cadence content in the format expected by the app
        const result = {
          versionA: {
            subject: cadenceContent.email1.subject,
            emailBody: cadenceContent.email1.body,
            linkedin,
            personalizationLevel: 'medium',
            personalizationInsights: {
              personalizationLevel: 'medium',
              primaryTrigger: 'Business optimization',
              industryFocus: 'General'
            },
            qualityScore: 85,
            cadence: [
              {
                title: "Initial Outreach",
                description: "First contact email introducing yourself and identifying pain points",
                subject: cadenceContent.email1.subject,
                body: cadenceContent.email1.body
              },
              {
                title: "Just Slipped By",
                description: "Gentle follow-up acknowledging they might have missed the first email",
                subject: cadenceContent.email2.subject,
                body: cadenceContent.email2.body
              },
              {
                title: "Social Proof / Case Study",
                description: "Share a relevant case study or testimonial with context-specific CTA",
                subject: cadenceContent.email3.subject,
                body: cadenceContent.email3.body
              },
              {
                title: "Value-Add / Insight",
                description: "Present a useful insight or industry trend tied to their business",
                subject: cadenceContent.email4.subject,
                body: cadenceContent.email4.body
              },
              {
                title: "Reminder / Slip-by #2",
                description: "Another polite nudge with a fresh angle",
                subject: cadenceContent.email5.subject,
                body: cadenceContent.email5.body
              },
              {
                title: "Breakup / Final Check-in",
                description: "Final check-in with a clear next step or graceful close",
                subject: cadenceContent.email6.subject,
                body: cadenceContent.email6.body
              }
            ],
            cached: response.cached || false
          }
        };

        // Add cached summary if research was summarized
        if (processedResearch !== researchData) {
          result.cachedSummary = processedResearch;
        }

        // Calculate total content length for cadence
        let totalCadenceLength = 0;
        result.versionA.cadence.forEach(email => {
          totalCadenceLength += email.subject.length + email.body.length;
        });
        totalCadenceLength += result.versionA.subject.length + result.versionA.emailBody.length + result.versionA.linkedin.length;

        // Complete timing measurements
        const toolProcessingCompletedMeasurement = measureContentTime.end(toolProcessingMeasurement, 'tool_processing');
        measurements.push(toolProcessingCompletedMeasurement);
        const totalCompletedMeasurement = measureContentTime.end(totalMeasurement);
        measurements.push(totalCompletedMeasurement);

        // Log comprehensive timing summary
        measureContentTime.logSummary(measurements, 'cadence');

        // Log performance analysis
        measureContentTime.logPerformanceAnalysis(
          JSON.stringify(result.versionA.cadence),
          model || MODEL_NAMES.CONTENT_GENERATION,
          totalCompletedMeasurement.duration,
          'cadence'
        );

        console.log(`🔄 Cadence generation completed - Total time: ${totalCompletedMeasurement.duration.toFixed(2)}ms`);
        console.log(`📊 Content length: ${totalCadenceLength} chars (${result.versionA.cadence.length} emails in sequence)`);

        // Record performance metrics
        const duration = Date.now() - totalMeasurement.startTime;
        performanceMonitor.recordGenerationTime(duration);

        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.log(`✅ Cadence generation completed in ${duration}ms`);
        }

        return result;

      } catch (error) {
        // Complete timing measurements even on error
        try {
          const toolProcessingCompletedMeasurement = measureContentTime.end(toolProcessingMeasurement, 'tool_processing');
          measurements.push(toolProcessingCompletedMeasurement);
          const totalCompletedMeasurement = measureContentTime.end(totalMeasurement);
          measurements.push(totalCompletedMeasurement);

          console.log(`🔄 Cadence generation failed - Total time: ${totalCompletedMeasurement.duration.toFixed(2)}ms`);
          measureContentTime.logSummary(measurements, 'cadence');
        } catch (timingError) {
          console.warn('Error completing timing measurements:', timingError);
        }

        console.error('=== CADENCE GENERATION FAILED ===', error);
        throw error;
      }
    },
    async () => {
      // Enhanced fallback for cadence generation
      console.log('🔄 Using enhanced fallback for cadence generation');
      const companyName = prospectInfo.company || "the company";

      return {
        versionA: {
          subject: "Following up on our conversation",
          emailBody: `Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?`,
          linkedin: "Hi, I noticed your company is expanding. Our solution has helped similar companies achieve significant results. Would you be open to a discussion?",
          personalizationLevel: 'medium',
          personalizationInsights: {
            personalizationLevel: 'medium',
            primaryTrigger: 'Business optimization',
            industryFocus: 'General'
          },
          qualityScore: 40,
          cadence: [
            {
              title: "Initial Outreach",
              description: "First contact email introducing yourself and identifying pain points",
              subject: "Following up on our conversation",
              body: `Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?`
            },
            {
              title: "Just Slipped By",
              description: "Gentle follow-up acknowledging they might have missed the first email",
              subject: "Following up",
              body: "Hi there, just wanted to make sure my previous email didn't get buried in your inbox."
            },
            {
              title: "Social Proof / Case Study",
              description: "Share a relevant case study or testimonial with context-specific CTA",
              subject: "Success story",
              body: "Hi there, thought you might find this example interesting: We helped a similar company reduce processing time by 65%. Would you be open to a brief call this week?"
            },
            {
              title: "Value-Add / Insight",
              description: "Present a useful insight or industry trend tied to their business",
              subject: "Industry insight",
              body: "Hi there, recent trends show companies are focusing on digital transformation. We've helped similar organizations achieve significant efficiency gains. Would you be available for a call this week?"
            },
            {
              title: "Reminder / Slip-by #2",
              description: "Another polite nudge with a fresh angle",
              subject: "Checking in again",
              body: "Hi there, just wanted to check if now might be a better time to discuss how we could help with your initiatives."
            },
            {
              title: "Breakup / Final Check-in",
              description: "Final check-in with a clear next step or graceful close",
              subject: "Final follow-up",
              body: "Hi there, I've reached out a few times. If the timing isn't right, would you prefer I reconnect next quarter?"
            }
          ],
          cached: false
        }
      };
    },
    2, // max retries
    1500 // delay (longer for cadence generation)
  );
}

// Enhanced regeneration functions with reason-based system and Phase 3 optimizations
export async function regenerateSubjectEnhanced(currentContent, persona, tone, model, reason, researchData = '', companyName = '') {
  const startTime = Date.now();
  console.log('=== ENHANCED REGENERATE SUBJECT DEBUG (PHASE 3) ===');
  console.log('Reason:', reason);

  return await withRetryAndFallback(
    async () => {
      // Build enhanced prompt using the new system
      const enhancedPrompt = buildEnhancedRegenerationPrompt({
        type: 'subject',
        reason,
        originalContent: currentContent.versionA.subject,
        context: {
          userPersona: persona,
          researchCriteria: {}
        },
        researchData,
        companyName,
        tone
      });

      // OPTIMIZATION: Check cache first if enabled
      let response;
      const cacheKey = optimizePromptForCaching(enhancedPrompt);

      if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING) {
        const cachedResponse = promptCache.get(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 50);
        if (cachedResponse) {
          console.log('🎯 Using cached subject regeneration response');
          response = { content: cachedResponse, cached: true };
          performanceMonitor.recordCacheHit();
        }
      }

      // Make API call if not cached
      if (!response) {
        performanceMonitor.recordCacheMiss();

        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.log('🌐 Making API call for subject regeneration');
        }

        response = await apiCall(API_ENDPOINTS.GENERATE, {
          method: 'POST',
          body: {
            prompt: enhancedPrompt,
            model: model || MODEL_NAMES.CONTENT_GENERATION,
            maxTokens: 50
          }
        });

        // OPTIMIZATION: Cache the response if enabled
        if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING && response && response.content) {
          promptCache.set(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 50, response.content);
        }
      }

      if (!response || !response.content) {
        throw new Error('No content received from regeneration API');
      }

      // Track the API call (only if not from cache)
      if (!response.cached) {
        performanceMonitor.incrementApiCalls();
        apiTracker.logGenerationAttempt(
          API_ENDPOINTS.GENERATE,
          model || MODEL_NAMES.CONTENT_GENERATION,
          enhancedPrompt,
          response.content,
          true,
          null
        );
      }

      // Clean the response and return just the subject
      const cleanedSubject = response.content.trim();

      // Record performance metrics
      const duration = Date.now() - startTime;
      performanceMonitor.recordRegenerationTime(duration);

      // Enhanced debugging for subject regeneration
      console.log('=== ENHANCED SUBJECT REGENERATION SUCCESS ===');
      console.log('Original subject length:', currentContent.versionA.subject ? currentContent.versionA.subject.length : 0);
      console.log('Generated subject length:', cleanedSubject.length);
      console.log('Generated subject:', cleanedSubject);
      console.log('Performance duration:', duration, 'ms');

      if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
        console.log(`✅ Subject regeneration completed in ${duration}ms`);
      }

      return cleanedSubject;
    },
    async () => {
      // Enhanced fallback for subject regeneration
      console.log('=== ENHANCED SUBJECT REGENERATION FALLBACK ===');
      console.log('🔄 Using enhanced fallback for subject regeneration');
      const companyNameMatch = researchData.match(/(?:Company:|company name)\s*([^\n]+)/i);
      const fallbackCompanyName = companyNameMatch ? companyNameMatch[1].trim() : "the company";
      const fallbackSubject = generateSimpleSubject(fallbackCompanyName);
      console.log('Fallback company name:', fallbackCompanyName);
      console.log('Generated fallback subject:', fallbackSubject);
      return fallbackSubject;
    },
    2, // max retries
    800 // delay
  );
}

export async function regenerateEmailBodyEnhanced(currentContent, persona, tone, model, reason, researchData = '', companyName = '') {
  console.log('=== ENHANCED REGENERATE EMAIL BODY DEBUG ===');
  console.log('Timestamp:', new Date().toISOString());
  console.log('Reason:', reason);
  
  try {
    // Build enhanced prompt using the new system
    const enhancedPrompt = buildEnhancedRegenerationPrompt({
      type: 'body',
      reason,
      originalContent: currentContent.versionA.emailBody,
      context: {
        userPersona: persona,
        researchCriteria: {}
      },
      researchData,
      companyName,
      tone
    });

    const response = await apiCall(API_ENDPOINTS.GENERATE, {
      method: 'POST',
      body: {
        prompt: enhancedPrompt,
        model: model || MODEL_NAMES.CONTENT_GENERATION,
        maxTokens: 300
      }
    });

    if (!response || !response.content) {
      throw new Error('No content received from regeneration API');
    }

    // Track the API call
    apiTracker.logGenerationAttempt(
      API_ENDPOINTS.GENERATE, 
      model || MODEL_NAMES.CONTENT_GENERATION, 
      enhancedPrompt, 
      response.content, 
      true, 
      null
    );

    console.log('Email body regenerated successfully');
    
    // Clean the response and return the body
    const cleanedBody = stripMetaSentences(response.content.trim());
    return cleanedBody;

  } catch (error) {
    console.error('Error in enhanced email body regeneration:', error);
    
    // Fallback to simple body generation
    return "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?";
  }
}

export async function regenerateLinkedInMessageEnhanced(currentContent, persona, tone, model, reason, researchData = '', companyName = '') {
  console.log('=== ENHANCED REGENERATE LINKEDIN DEBUG ===');
  console.log('Timestamp:', new Date().toISOString());
  console.log('Reason:', reason);
  
  try {
    // Build enhanced prompt using the new system
    const enhancedPrompt = buildEnhancedRegenerationPrompt({
      type: 'linkedin',
      reason,
      originalContent: currentContent.versionA.linkedin,
      context: {
        userPersona: persona,
        researchCriteria: {}
      },
      researchData,
      companyName,
      tone
    });

    const response = await apiCall(API_ENDPOINTS.GENERATE, {
      method: 'POST',
      body: {
        prompt: enhancedPrompt,
        model: model || MODEL_NAMES.CONTENT_GENERATION,
        maxTokens: 200
      }
    });

    if (!response || !response.content) {
      throw new Error('No content received from regeneration API');
    }

    // Track the API call
    apiTracker.logGenerationAttempt(
      API_ENDPOINTS.GENERATE, 
      model || MODEL_NAMES.CONTENT_GENERATION, 
      enhancedPrompt, 
      response.content, 
      true, 
      null
    );

    console.log('LinkedIn message regenerated successfully');
    
    // Clean the response and return the message
    const cleanedMessage = response.content.trim();
    return cleanedMessage;

  } catch (error) {
    console.error('Error in enhanced LinkedIn message regeneration:', error);
    
    // Fallback to simple LinkedIn generation
    return generateSimpleLinkedIn(companyName);
  }
}

// PHASE 3 NEW: Batch regeneration function for multiple elements
export async function regenerateMultipleElements(regenerationRequests, persona, tone, model) {
  const startTime = Date.now();
  console.log('=== BATCH REGENERATION DEBUG (PHASE 3) ===');
  console.log(`Processing ${regenerationRequests.length} regeneration requests`);

  if (!PERFORMANCE_FLAGS.ENABLE_BATCH_REGENERATION) {
    console.log('Batch regeneration disabled, falling back to individual calls');

    // Fall back to individual calls
    const results = [];
    for (const request of regenerationRequests) {
      try {
        let result;
        switch (request.type) {
          case 'subject':
            result = await regenerateSubjectEnhanced(
              request.currentContent,
              persona,
              tone,
              model,
              request.reason,
              request.researchData,
              request.companyName
            );
            break;
          case 'emailBody':
            result = await regenerateEmailBodyEnhanced(
              request.currentContent,
              persona,
              tone,
              model,
              request.reason,
              request.researchData,
              request.companyName
            );
            break;
          case 'linkedin':
            result = await regenerateLinkedInMessageEnhanced(
              request.currentContent,
              persona,
              tone,
              model,
              request.reason,
              request.researchData,
              request.companyName
            );
            break;
          case 'cadence':
            result = await regenerateCadenceEmailEnhanced(
              request.cadenceIndex,
              request.currentContent,
              persona,
              tone,
              model,
              request.reason,
              request.prospectInfo,
              request.researchData
            );
            break;
          default:
            throw new Error(`Unknown regeneration type: ${request.type}`);
        }
        results.push({ request, result, success: true });
      } catch (error) {
        console.error(`Failed to regenerate ${request.type}:`, error);
        results.push({ request, error, success: false });
      }
    }
    return results;
  }

  // Batch processing logic
  try {
    // Group requests by type for batch processing
    const batchGroups = regenerationRequests.reduce((groups, request) => {
      if (!groups[request.type]) {
        groups[request.type] = [];
      }
      groups[request.type].push(request);
      return groups;
    }, {});

    const results = [];

    // Process each group in batches
    for (const [type, requests] of Object.entries(batchGroups)) {
      if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
        console.log(`📦 Processing batch of ${requests.length} ${type} requests`);
      }

      // Create batch prompt
      const individualPrompts = requests.map((request, index) => {
        const basePrompt = buildEnhancedRegenerationPrompt({
          type: request.type,
          reason: request.reason,
          originalContent: request.type === 'cadence'
            ? request.currentContent.versionA.cadence[request.cadenceIndex].body
            : request.currentContent.versionA[request.type],
          context: {
            userPersona: persona,
            researchCriteria: {}
          },
          cadenceContext: request.type === 'cadence' ? {
            position: request.cadenceIndex + 1,
            total: request.currentContent.versionA.cadence.length,
            goal: 'Multi-touch outreach sequence',
            previousContent: request.cadenceIndex > 0 ? request.currentContent.versionA.cadence[request.cadenceIndex - 1].body : null
          } : undefined,
          researchData: request.researchData,
          companyName: request.companyName || request.prospectInfo?.company,
          tone
        });

        return basePrompt;
      });

      const batchPrompt = createBatchPrompt(individualPrompts, 'regeneration');

      // OPTIMIZATION: Check cache for batch
      let response;
      const cacheKey = optimizePromptForCaching(batchPrompt);

      if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING) {
        const cachedResponse = promptCache.get(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 2000);
        if (cachedResponse) {
          console.log('🎯 Using cached batch regeneration response');
          response = { content: cachedResponse, cached: true };
          performanceMonitor.recordCacheHit();
        }
      }

      // Make API call if not cached
      if (!response) {
        performanceMonitor.recordCacheMiss();

        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.log('🌐 Making API call for batch regeneration');
        }

        response = await apiCall(API_ENDPOINTS.GENERATE, {
          method: 'POST',
          body: {
            prompt: batchPrompt,
            model: model || MODEL_NAMES.CONTENT_GENERATION,
            maxTokens: 2000
          }
        });

        // OPTIMIZATION: Cache the response if enabled
        if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING && response && response.content) {
          promptCache.set(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 2000, response.content);
        }
      }

      if (!response || !response.content) {
        throw new Error('No content received from batch regeneration API');
      }

      // Track the API call (only if not from cache)
      if (!response.cached) {
        performanceMonitor.incrementApiCalls();
        apiTracker.logGenerationAttempt(
          API_ENDPOINTS.GENERATE,
          model || MODEL_NAMES.CONTENT_GENERATION,
          batchPrompt,
          response.content,
          true,
          null
        );
      }

      // Parse batch response
      let batchResults;
      try {
        const cleaned = response.content.replace(/```(?:json)?\s*([\s\S]*?)\s*```/g, '$1');
        const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
        const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : cleaned);
        batchResults = parsed.results || [];
      } catch (parseError) {
        console.error('Error parsing batch response:', parseError);
        // Fallback to individual processing
        throw new Error('Batch response parsing failed, falling back to individual calls');
      }

      // Map results back to requests
      for (let i = 0; i < requests.length; i++) {
        const request = requests[i];
        const result = batchResults[i];

        try {
          let processedResult;
          switch (request.type) {
            case 'subject':
            case 'emailBody':
            case 'linkedin':
              processedResult = result;
              break;
            case 'cadence':
              // Parse cadence email response
              const parsedEmail = parseEmailResponse(result);
              processedResult = {
                subject: parsedEmail.subject,
                body: stripMetaSentences(parsedEmail.body)
              };
              break;
          }

          results.push({
            request,
            result: processedResult,
            success: true,
            cached: response.cached || false
          });
        } catch (processingError) {
          console.error(`Error processing ${request.type} result:`, processingError);
          results.push({
            request,
            error: processingError,
            success: false
          });
        }
      }
    }

    // Record performance metrics
    const duration = Date.now() - startTime;
    performanceMonitor.recordRegenerationTime(duration);

    if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
      console.log(`✅ Batch regeneration completed in ${duration}ms`);
    }

    return results;
  } catch (error) {
    console.error('Batch regeneration failed:', error);

    // Fall back to individual regeneration
    console.log('🔄 Falling back to individual regeneration calls');
    const fallbackResults = [];

    for (const request of regenerationRequests) {
      try {
        let result;
        switch (request.type) {
          case 'subject':
            result = await regenerateSubjectEnhanced(
              request.currentContent,
              persona,
              tone,
              model,
              request.reason,
              request.researchData,
              request.companyName
            );
            break;
          case 'emailBody':
            result = await regenerateEmailBodyEnhanced(
              request.currentContent,
              persona,
              tone,
              model,
              request.reason,
              request.researchData,
              request.companyName
            );
            break;
          case 'linkedin':
            result = await regenerateLinkedInMessageEnhanced(
              request.currentContent,
              persona,
              tone,
              model,
              request.reason,
              request.researchData,
              request.companyName
            );
            break;
          case 'cadence':
            result = await regenerateCadenceEmailEnhanced(
              request.cadenceIndex,
              request.currentContent,
              persona,
              tone,
              model,
              request.reason,
              request.prospectInfo,
              request.researchData
            );
            break;
        }
        fallbackResults.push({ request, result, success: true });
      } catch (fallbackError) {
        fallbackResults.push({ request, error: fallbackError, success: false });
      }
    }

    return fallbackResults;
  }
}

export async function regenerateCadenceEmailEnhanced(cadenceIndex, currentContent, persona, tone, model, reason, prospectInfo, researchData = '') {
  const startTime = Date.now();
  console.log('=== ENHANCED REGENERATE CADENCE EMAIL DEBUG (PHASE 3) ===');
  console.log('Reason:', reason);

  return await withRetryAndFallback(
    async () => {
      // Build cadence context
      const cadenceContext = {
        position: cadenceIndex + 1,
        total: currentContent.versionA.cadence.length,
        goal: 'Multi-touch outreach sequence',
        previousContent: cadenceIndex > 0 ? currentContent.versionA.cadence[cadenceIndex - 1].body : null
      };

      // Build enhanced prompt using the new system
      const enhancedPrompt = buildEnhancedRegenerationPrompt({
        type: 'cadence',
        reason,
        originalContent: currentContent.versionA.cadence[cadenceIndex].body,
        context: {
          userPersona: persona,
          researchCriteria: {}
        },
        cadenceContext,
        researchData,
        companyName: prospectInfo.company,
        tone
      });

      // OPTIMIZATION: Check cache first if enabled
      let response;
      const cacheKey = optimizePromptForCaching(enhancedPrompt);

      if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING) {
        const cachedResponse = promptCache.get(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 300);
        if (cachedResponse) {
          console.log('🎯 Using cached cadence email regeneration response');
          response = { content: cachedResponse, cached: true };
          performanceMonitor.recordCacheHit();
        }
      }

      // Make API call if not cached
      if (!response) {
        performanceMonitor.recordCacheMiss();

        if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
          console.log('🌐 Making API call for cadence email regeneration');
        }

        response = await apiCall(API_ENDPOINTS.GENERATE, {
          method: 'POST',
          body: {
            prompt: enhancedPrompt,
            model: model || MODEL_NAMES.CONTENT_GENERATION,
            maxTokens: 300
          }
        });

        // OPTIMIZATION: Cache the response if enabled
        if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING && response && response.content) {
          promptCache.set(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 300, response.content);
        }
      }

      if (!response || !response.content) {
        throw new Error('No content received from regeneration API');
      }

      // Track the API call (only if not from cache)
      if (!response.cached) {
        performanceMonitor.incrementApiCalls();
        apiTracker.logGenerationAttempt(
          API_ENDPOINTS.GENERATE,
          model || MODEL_NAMES.CONTENT_GENERATION,
          enhancedPrompt,
          response.content,
          true,
          null
        );
      }

      // Parse the response to extract subject and body
      const parsedEmail = parseEmailResponse(response.content);

      // Record performance metrics
      const duration = Date.now() - startTime;
      performanceMonitor.recordRegenerationTime(duration);

      if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
        console.log(`✅ Cadence email regeneration completed in ${duration}ms`);
      }

      return {
        subject: parsedEmail.subject,
        body: stripMetaSentences(parsedEmail.body),
        cached: response.cached || false
      };
    },
    async () => {
      // Enhanced fallback for cadence email regeneration
      console.log('🔄 Using enhanced fallback for cadence email regeneration');
      return {
        subject: "Following up on our conversation",
        body: "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?",
        cached: false
      };
    },
    2, // max retries
    1000 // delay
  );
}

// PHASE 3 OPTIMIZATION: Ultra-fast validation function for 4-field system
const validateGenerationInputs = (userPersona, researchCriteria) => {
  // Quick validation with early returns for 4-field system
  const hasPersonaData = userPersona.name?.trim();

  // Check structured fields (4-field system)
  const hasStructuredData = researchCriteria.structuredFields &&
    Object.keys(researchCriteria.structuredFields).some(key => {
      const field = researchCriteria.structuredFields[key];
      return field && (Array.isArray(field) ? field.length > 0 : field?.trim());
    });

  const hasResearchData = hasStructuredData;

  if (!hasPersonaData && !hasResearchData) {
    return {
      isValid: false,
      error: 'Please fill in at least one field in either Research Criteria or Persona section'
    };
  }

  return { isValid: true };
};

// PHASE 3 & 4 OPTIMIZATION: Intelligent prompt builder with content type support
const buildOptimizedPrompt = (contentType, processedResearch, prospectInfo, serializablePersona, tone, researchCriteria) => {
  // Determine prompt complexity based on research length and criteria
  const researchLength = processedResearch.length;
  const criteriaComplexity = Object.keys(researchCriteria).length;

  // Build specialized prompts based on content type
  switch (contentType) {
    case 'subject':
      return buildSubjectPrompt(processedResearch, prospectInfo, serializablePersona, tone);
    case 'linkedin':
      return buildLinkedInPrompt(processedResearch, prospectInfo, serializablePersona, tone, researchCriteria);
    case 'email':
    default:
      if (researchLength < 500 && criteriaComplexity <= 3) {
        // Use simplified prompt for basic requests
        return buildSimplePrompt(processedResearch, prospectInfo, serializablePersona, tone, researchCriteria);
      } else {
        // Use comprehensive prompt for complex requests
        return SINGLE_EMAIL_PROMPT(processedResearch, prospectInfo, serializablePersona, tone, researchCriteria);
      }
  }
};

// PHASE 4: Specialized prompt builders for parallel processing
const buildSubjectPrompt = (processedResearch, prospectInfo, serializablePersona, tone) => {
  return `You are ${serializablePersona.role} at ${serializablePersona.company}. Create a compelling email subject line for reaching out to ${prospectInfo.name} at ${prospectInfo.company}.

**Context:**
- Your company: ${serializablePersona.company}
- Your role: ${serializablePersona.role}
- What you do: ${serializablePersona.product}
- Target: ${prospectInfo.company}
- Prospect: ${prospectInfo.name || 'decision maker'}

**Research Insights:**
${processedResearch.substring(0, 200)}${processedResearch.length > 200 ? '...' : ''}

**Requirements:**
- 3-6 words maximum
- Reference their specific situation or industry
- Create curiosity or relevance
- Use ${tone} tone
- No salesy language

**Subject Line:**`;
};

const buildLinkedInPrompt = (processedResearch, prospectInfo, serializablePersona, tone, researchCriteria) => {
  return `You are ${serializablePersona.role} at ${serializablePersona.company}. Write a personalized LinkedIn message to ${prospectInfo.name} at ${prospectInfo.company}.

**Your Context:**
- Company: ${serializablePersona.company}
- Role: ${serializablePersona.role}
- What you offer: ${serializablePersona.product}
- Target audience: ${serializablePersona.targetAudience}
- Value proposition: ${serializablePersona.valueProp}

**Research:**
${processedResearch.substring(0, 400)}${processedResearch.length > 400 ? '...' : ''}

**Requirements:**
- Professional yet conversational tone
- Reference specific research insights about their company
- Focus on building connection, not selling
- 150-300 words maximum
- Include a clear but low-pressure call to action
- Use ${tone} communication style

**LinkedIn Message:**`;
};

// PHASE 3 OPTIMIZATION: Simple prompt builder for fast generation
const buildSimplePrompt = (processedResearch, prospectInfo, serializablePersona, tone, researchCriteria) => {
  return `You are ${serializablePersona.role} at ${serializablePersona.company}. Write a personalized email to ${prospectInfo.name} at ${prospectInfo.company}.

**Your Context:**
- Company: ${serializablePersona.company}
- Role: ${serializablePersona.role}
- Product: ${serializablePersona.product}
- Target: ${serializablePersona.targetAudience}
- Value: ${serializablePersona.valueProp}

**Research:**
${processedResearch.substring(0, 300)}${processedResearch.length > 300 ? '...' : ''}

**Requirements:**
- Subject: 3-4 words referencing their situation
- 3 paragraphs: Intro → Value → CTA
- Keep under 120 words total
- Use ${tone} tone
- Focus on their business challenges

Format:
Subject: [concise subject]
Hi ${prospectInfo.name || '[Name]'},

[Intro paragraph showing relevance]

[Value paragraph connecting to their needs]

[CTA paragraph with next step]

Best regards,
[Your name]`;
};

// PHASE 3 OPTIMIZATION: Dynamic token count calculation
const getOptimalTokenCount = (promptLength, researchLength) => {
  const baseTokens = 500;
  const researchTokens = Math.min(researchLength / 4, 300); // Convert chars to estimated tokens
  const promptTokens = Math.min(promptLength / 4, 200);

  return Math.min(baseTokens + researchTokens + promptTokens, 1200);
};

// PHASE 3 OPTIMIZATION: Ultra-fast batch generation for multiple elements
export const generateAllContentInOneCall = async (researchData, prospectInfo, userPersona, tone, model, researchCriteria = {}) => {
  console.log('🚀 GENERATE ALL CONTENT IN ONE API CALL - PHASE 3 OPTIMIZATION');

  try {
    // Validate inputs
    const validation = validateGenerationInputs(userPersona, researchCriteria);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    // Process research
    const processedResearch = await processResearchData(null, null, null, model, researchData);
    const serializablePersona = createSerializablePersona(userPersona);

    // Build comprehensive prompt for all content types
    const comprehensivePrompt = `You are ${serializablePersona.role} at ${serializablePersona.company}. Generate complete outreach content for ${prospectInfo.name} at ${prospectInfo.company}.

**Context:**
- Company: ${serializablePersona.company}
- Role: ${serializablePersona.role}
- Product: ${serializablePersona.product}
- Target: ${serializablePersona.targetAudience}
- Value: ${serializablePersona.valueProp}
- Tone: ${tone}

**Research:**
${processedResearch}

**Generate ALL of the following in one response:**

1. **EMAIL CONTENT**
Subject: [3-4 word subject]
Hi ${prospectInfo.name || '[Name]'},

[Intro: 2-3 sentences]

[Body: 2-3 sentences on value]

[CTA: 1-2 sentences]

Best regards,
[Your name]

2. **LINKEDIN MESSAGE**
[Professional LinkedIn message under 200 words]

3. **6-EMAIL CADENCE**
Generate all 6 emails with this structure:
- Email 1: Initial outreach (under 150 words)
- Email 2: Just slipped by (under 40 words)
- Email 3: Social proof/case study (under 150 words)
- Email 4: Value-add insight (under 150 words)
- Email 5: Reminder #2 (under 40 words)
- Email 6: Breakup/final check-in (under 40 words)

**Format your response as valid JSON:**
{
  "email": {
    "subject": "[subject]",
    "body": "[email body]"
  },
  "linkedin": "[linkedin message]",
  "cadence": [
    {"subject": "[email1 subject]", "body": "[email1 body]"},
    {"subject": "[email2 subject]", "body": "[email2 body]"},
    {"subject": "[email3 subject]", "body": "[email3 body]"},
    {"subject": "[email4 subject]", "body": "[email4 body]"},
    {"subject": "[email5 subject]", "body": "[email5 body]"},
    {"subject": "[email6 subject]", "body": "[email6 body]"}
  ]
}`;

    // Make single API call for all content
    const response = await apiCall(API_ENDPOINTS.GENERATE, {
      method: 'POST',
      body: {
        prompt: comprehensivePrompt,
        model: model || MODEL_NAMES.CONTENT_GENERATION,
        maxTokens: 2500
      }
    });

    if (!response || !response.content) {
      throw new Error('No content received from batch generation API');
    }

    // Parse the JSON response
    let parsedContent;
    try {
      // Extract JSON from the response
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedContent = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No valid JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse batch generation response:', parseError);
      // Fallback to individual generation
      return await generateOptimizedOutreach(researchData, prospectInfo, userPersona, tone, model, researchCriteria);
    }

    // Track the API call
    apiTracker.logGenerationAttempt(
      API_ENDPOINTS.GENERATE,
      model || MODEL_NAMES.CONTENT_GENERATION,
      comprehensivePrompt,
      response.content,
      true,
      null
    );

    // Format the response to match existing structure
    return {
      versionA: {
        subject: parsedContent.email.subject,
        emailBody: parsedContent.email.body,
        linkedinMessage: parsedContent.linkedin,
        cadence: parsedContent.cadence,
        cachedSummary: processedResearch
      },
      generationTime: Date.now(),
      wasBatchGenerated: true
    };

  } catch (error) {
    console.error('Batch generation failed:', error);
    // Fallback to individual generation
    return await generateOptimizedOutreach(researchData, prospectInfo, userPersona, tone, model, researchCriteria);
  }
};

// =============================================================================
// PHASE 4: PARALLEL CONTENT GENERATION FUNCTIONS
// =============================================================================


// Generate all content types in parallel for maximum performance
export const generateContentInParallel = async (researchData, prospectInfo, userPersona, tone, model, researchCriteria) => {
  console.log('🚀 Starting parallel content generation...');
  
  if (!PERFORMANCE_FLAGS.ENABLE_PARALLEL_PROCESSING) {
    console.log('⚠️ Parallel processing disabled, using sequential generation');
    return await generateContentSequential(researchData, prospectInfo, userPersona, tone, model, researchCriteria);
  }

  const startTime = Date.now();
  
  // Create parallel generation tasks
  const tasks = [
    createGenerationTask(
      'email',
      'email_generation',
      () => generateEmailContentParallel(researchData, prospectInfo, userPersona, tone, model, researchCriteria)
    ),
    createGenerationTask(
      'subject', 
      'subject_generation',
      () => generateSubjectLineParallel(researchData, prospectInfo, userPersona, tone, model, researchCriteria)
    ),
    createGenerationTask(
      'linkedin',
      'linkedin_generation', 
      () => generateLinkedInMessageParallel(researchData, prospectInfo, userPersona, tone, model, researchCriteria)
    )
  ];

  try {
    // Process tasks in parallel
    const results = await parallelProcessor.processInParallel(tasks, {
      maxConcurrency: 3,
      timeout: 30000,
      retryAttempts: 2
    });

    // Validate results
    const validation = validateParallelResults(results, ['email', 'subject', 'linkedin']);
    
    if (!validation.isValid) {
      console.warn('⚠️ Some parallel tasks failed, using fallback:', validation.failedResults);
      return await generateContentSequential(researchData, prospectInfo, userPersona, tone, model, researchCriteria);
    }

    // Extract and format results
    const emailResult = results.find(r => r.taskId === 'email')?.result;
    const subjectResult = results.find(r => r.taskId === 'subject')?.result;
    const linkedinResult = results.find(r => r.taskId === 'linkedin')?.result;

    const processingTime = Date.now() - startTime;
    
    if (PERFORMANCE_FLAGS.DEBUG_PERFORMANCE) {
      console.log(`✅ Parallel generation completed in ${formatDuration(processingTime)}`);
      console.log('📊 Task performance:', results.map(r => ({
        task: r.taskId,
        time: formatDuration(r.processingTime),
        success: r.success
      })));
    }

    return {
      versionA: {
        subject: subjectResult?.subject || 'No subject generated',
        emailBody: emailResult?.emailBody || 'No email body generated',
        linkedinMessage: linkedinResult?.linkedinMessage || 'No LinkedIn message generated',
        cadence: null, // Cadence generated separately if needed
        cachedSummary: researchData
      },
      generationTime: Date.now(),
      wasParallelGenerated: true,
      processingTime: processingTime,
      taskResults: results
    };

  } catch (error) {
    console.error('❌ Parallel generation failed:', error);
    console.log('🔄 Falling back to sequential generation...');
    return await generateContentSequential(researchData, prospectInfo, userPersona, tone, model, researchCriteria);
  }
};

// Individual parallel generation functions
const generateEmailContentParallel = async (researchData, prospectInfo, userPersona, tone, model, researchCriteria) => {
  const prompt = buildOptimizedPrompt('email', researchData, prospectInfo, userPersona, tone, researchCriteria);
  const response = await apiCall(API_ENDPOINTS.GENERATE, {
    method: 'POST',
    body: JSON.stringify({
      prompt,
      model: model || MODEL_NAMES.CONTENT_GENERATION,
      maxTokens: 2000
    })
  });
  
  if (!response?.content) {
    throw new Error('Failed to generate email content');
  }
  
  return { emailBody: cleanGenerationResponse(response.content) };
};

const generateSubjectLineParallel = async (researchData, prospectInfo, userPersona, tone, model, researchCriteria) => {
  const prompt = buildOptimizedPrompt('subject', researchData, prospectInfo, userPersona, tone, researchCriteria);
  const response = await apiCall(API_ENDPOINTS.GENERATE, {
    method: 'POST',
    body: JSON.stringify({
      prompt,
      model: model || MODEL_NAMES.CONTENT_GENERATION,
      maxTokens: 100
    })
  });
  
  if (!response?.content) {
    throw new Error('Failed to generate subject line');
  }
  
  return { subject: cleanGenerationResponse(response.content).trim() };
};

const generateLinkedInMessageParallel = async (researchData, prospectInfo, userPersona, tone, model, researchCriteria) => {
  const prompt = buildOptimizedPrompt('linkedin', researchData, prospectInfo, userPersona, tone, researchCriteria);
  const response = await apiCall(API_ENDPOINTS.GENERATE, {
    method: 'POST',
    body: JSON.stringify({
      prompt,
      model: model || MODEL_NAMES.CONTENT_GENERATION,
      maxTokens: 1500
    })
  });
  
  if (!response?.content) {
    throw new Error('Failed to generate LinkedIn message');
  }
  
  return { linkedinMessage: cleanGenerationResponse(response.content) };
};

// Sequential fallback for when parallel processing is disabled or fails
const generateContentSequential = async (researchData, prospectInfo, userPersona, tone, model, researchCriteria) => {
  console.log('🔄 Using sequential content generation fallback...');
  
  // Use existing optimized function as fallback
  const result = await generateOptimizedOutreach(researchData, prospectInfo, userPersona, tone, model, researchCriteria);
  
  return {
    ...result,
    wasParallelGenerated: false,
    fallbackUsed: true
  };
};

// Clean generation response (helper function)
const cleanGenerationResponse = (content) => {
  let cleaned = content.trim();
  
  // Remove any markdown formatting
  cleaned = cleaned.replace(/```(?:json)?\s*[\s\S]*?```/g, '').trim();
  
  // Remove any prefixes that might be included
  cleaned = cleaned.replace(/^(Subject|Body|Email|LinkedIn):\s*/i, '').trim();
  
  return cleaned;
};

// Safe parallel generation wrapper with error handling
export const safeParallelGeneration = async (researchData, prospectInfo, userPersona, tone, model, researchCriteria) => {
  try {
    if (PERFORMANCE_FLAGS.ENABLE_PARALLEL_PROCESSING) {
      return await generateContentInParallel(researchData, prospectInfo, userPersona, tone, model, researchCriteria);
    } else {
      return await generateContentSequential(researchData, prospectInfo, userPersona, tone, model, researchCriteria);
    }
  } catch (error) {
    console.error('Generation failed completely:', error);
    
    // Ultimate fallback to basic generation
    return await generateOptimizedOutreach(researchData, prospectInfo, userPersona, tone, model, researchCriteria);
  }
};

// =============================================================================
// END PHASE 4: PARALLEL CONTENT GENERATION FUNCTIONS
// =============================================================================

// =============================================================================
// NEW: CALL SCRIPT GENERATION FUNCTIONS
// =============================================================================

// Helper function to parse call script response
const parseCallScriptResponse = (response) => {
  if (!response || typeof response !== 'string') {
    return getFallbackCallScript();
  }

  // Clean the response
  const cleaned = response.replace(/```(?:json)?\s*[\s\S]*?```/g, '').trim();

  try {
    // Try to parse JSON response
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const jsonString = jsonMatch[0];
      return JSON.parse(jsonString);
    }
  } catch (error) {
    console.warn('Failed to parse call script as JSON:', error);
  }

  // Fallback to structured text response
  return getFallbackCallScript();
};

// Fallback call script when parsing fails
const getFallbackCallScript = () => {
  return {
    opening: "Hi, thanks for taking the time to speak with me today. I noticed from my research that your company is experiencing some challenges that I believe we can help address.",
    discoveryQuestions: [
      "What are your main priorities right now?",
      "What challenges are you facing in your current operations?",
      "What would success look like for you in the next 6 months?"
    ],
    valueProposition: "We help companies like yours overcome similar challenges by providing streamlined solutions that deliver measurable results.",
    objectionHandling: {
      objection1: "We don't have budget for this right now",
      response1: "I understand. Many of our clients start with a small pilot to demonstrate value before committing to larger investments.",
      objection2: "We're already working with another provider",
      response2: "That's great to hear. We often complement existing solutions by addressing gaps that others might not cover.",
      objection3: "Now's not a good time to make changes",
      response3: "I appreciate that. Many of our clients start by understanding their options so they're prepared when the timing is right."
    },
    closing: "Based on our conversation, I'd suggest we schedule a brief follow-up next week to discuss how we might be able to help. Would that work for you?",
    estimatedDuration: "5-7 minutes",
    keyTalkingPoints: [
      "Focus on understanding their specific challenges",
      "Connect solution to their business outcomes",
      "Provide consultative, not sales-focused approach"
    ]
  };
};

// Generate call script only
export async function generateCallScriptOnly(researchData, prospectInfo, userPersona, tone, model, researchCriteria = {}) {
  // Initialize comprehensive timing measurement
  const totalMeasurement = measureContentTime.start('Call_Script_Generation', 'callScript');
  const toolProcessingMeasurement = measureContentTime.start('Tool_Processing', 'callScript');
  const measurements = [];

  return await withRetryAndFallback(
    async () => {
      try {
        console.log(`📞 Starting Call Script Generation process...`);
        console.log(`🎯 Recipient: ${prospectInfo.name || prospectInfo.company || 'Unknown'} at ${prospectInfo.company || 'their company'}`);
        console.log(`🤖 Model: ${model || MODEL_NAMES.CONTENT_GENERATION || 'default'}`);

        // Validation logic - simplified for 4-field system
        const structuredFieldKeys = researchCriteria.structuredFields ? Object.keys(researchCriteria.structuredFields) : [];

        const hasStructuredResearchData = structuredFieldKeys.some(key => {
          const field = researchCriteria.structuredFields[key];
          return field && (Array.isArray(field) ? field.length > 0 : field && field.trim() !== '');
        });

        const hasAnyResearchData = hasStructuredResearchData;

        // Check basic persona data (simplified for 4-field system)
        const hasAnyPersonaData = userPersona.name && userPersona.name.trim() !== '';
          userPersona[field] && userPersona[field].trim() !== ''
        );

        if (!hasAnyResearchData && !hasAnyPersonaData) {
          throw new Error('Please fill in at least one field in either Research Criteria or Persona section');
        }

        // Process research data
        const processedResearch = await processResearchData(null, null, null, model, researchData);

        // Create serializable persona object
        const serializablePersona = createSerializablePersona(userPersona);

        // Build call script prompt
        const callScriptPrompt = CALL_SCRIPT_PROMPT_TEMPLATE(processedResearch, prospectInfo, serializablePersona, tone);

        // OPTIMIZATION: Check cache first if enabled
        let response;
        const cacheKey = optimizePromptForCaching(callScriptPrompt);

        if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING) {
          const cachedResponse = promptCache.get(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 2000);
          if (cachedResponse) {
            console.log('🎯 Using cached call script response');
            response = { content: cachedResponse, cached: true };
            performanceMonitor.recordCacheHit();
          }
        }

        // Make API call if not cached
        if (!response) {
          performanceMonitor.recordCacheMiss();

          const apiMeasurement = measureContentTime.start('API_Call_To_OpenRouter', 'callScript');

          response = await apiCall(API_ENDPOINTS.GENERATE, {
            method: 'POST',
            body: {
              prompt: callScriptPrompt,
              model: model || MODEL_NAMES.CONTENT_GENERATION,
              maxTokens: 2000
            }
          });

          const apiCompletedMeasurement = measureContentTime.end(apiMeasurement, 'api_call');
          measurements.push(apiCompletedMeasurement);

          // OPTIMIZATION: Cache the response if enabled
          if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING && response && response.content) {
            promptCache.set(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 2000, response.content);
          }
        }

        if (!response || !response.content) {
          throw new Error('No content received from call script generation API');
        }

        // Track the API call (only if not from cache)
        if (!response.cached) {
          performanceMonitor.incrementApiCalls();
          apiTracker.logGenerationAttempt(
            API_ENDPOINTS.GENERATE,
            model || MODEL_NAMES.CONTENT_GENERATION,
            callScriptPrompt,
            response.content,
            true,
            null
          );
        }

        // Parse the call script response
        const callScript = parseCallScriptResponse(response.content);

        // Calculate content length for call script
        const callScriptContent = typeof callScript === 'object' ? JSON.stringify(callScript) : callScript;

        // Create result object
        const result = {
          versionA: {
            callScript,
            researchType: processedResearch !== researchData ? 'summarized' : 'raw',
            qualityScore: 85,
            personalizationLevel: 'high',
            cached: response.cached || false
          }
        };

        // Add cached summary if research was summarized
        if (processedResearch !== researchData) {
          result.cachedSummary = processedResearch;
        }

        // Complete timing measurements
        const toolProcessingCompletedMeasurement = measureContentTime.end(toolProcessingMeasurement, 'tool_processing');
        measurements.push(toolProcessingCompletedMeasurement);
        const totalCompletedMeasurement = measureContentTime.end(totalMeasurement);
        measurements.push(totalCompletedMeasurement);

        // Log comprehensive timing summary
        measureContentTime.logSummary(measurements, 'callScript');

        // Log performance analysis
        measureContentTime.logPerformanceAnalysis(
          callScriptContent,
          model || MODEL_NAMES.CONTENT_GENERATION,
          totalCompletedMeasurement.duration,
          'callScript'
        );

        console.log(`📞 Call script generation completed - Total time: ${totalCompletedMeasurement.duration.toFixed(2)}ms`);
        console.log(`📊 Content length: ${callScriptContent.length} chars`);

        console.log('=== CALL SCRIPT GENERATION SUCCESS ===');
        return result;

      } catch (error) {
        // Complete timing measurements even on error
        try {
          const toolProcessingCompletedMeasurement = measureContentTime.end(toolProcessingMeasurement, 'tool_processing');
          measurements.push(toolProcessingCompletedMeasurement);
          const totalCompletedMeasurement = measureContentTime.end(totalMeasurement);
          measurements.push(totalCompletedMeasurement);

          console.log(`📞 Call script generation failed - Total time: ${totalCompletedMeasurement.duration.toFixed(2)}ms`);
          measureContentTime.logSummary(measurements, 'callScript');
        } catch (timingError) {
          console.warn('Error completing timing measurements:', timingError);
        }

        console.error('=== CALL SCRIPT GENERATION FAILED ===', error);
        throw error;
      }
    },
    async () => {
      // Enhanced fallback for call script generation
      console.log('🔄 Using enhanced fallback for call script generation');
      return {
        versionA: {
          callScript: getFallbackCallScript(),
          qualityScore: 60,
          personalizationLevel: 'low',
          cached: false
        }
      };
    },
    2, // max retries
    1000 // delay
  );
}

// Generate LinkedIn message only
export async function generateLinkedInOnly(researchData, prospectInfo, userPersona, tone, model, researchCriteria = {}) {
  // Initialize comprehensive timing measurement
  const totalMeasurement = measureContentTime.start('LinkedIn_Generation', 'linkedin');
  const toolProcessingMeasurement = measureContentTime.start('Tool_Processing', 'linkedin');
  const measurements = [];

  return await withRetryAndFallback(
    async () => {
      try {
        console.log(`💼 Starting LinkedIn Generation process...`);
        console.log(`🎯 Recipient: ${prospectInfo.name || prospectInfo.company || 'Unknown'} at ${prospectInfo.company || 'their company'}`);
        console.log(`🤖 Model: ${model || MODEL_NAMES.CONTENT_GENERATION || 'default'}`);

        // Validation logic (same as single generation)
        const structuredFieldKeys = researchCriteria.structuredFields ? Object.keys(researchCriteria.structuredFields) : [];
        const flatResearchFields = ['businessContext', 'researchPriority', 'solutionRelevance', 'additionalContext'];
        const personaFields = ['company', 'role', 'product', 'targetAudience', 'targetPersona', 'valueProp'];

        const hasStructuredResearchData = structuredFieldKeys.some(key => {
          const field = researchCriteria.structuredFields[key];
          return field && field.value && field.value.trim() !== '';
        });

        const hasFlatResearchData = flatResearchFields.some(field =>
          researchCriteria[field] && researchCriteria[field].trim() !== ''
        );

        const hasAnyResearchData = hasStructuredResearchData || hasFlatResearchData;
        const hasAnyPersonaData = personaFields.some(field =>
          userPersona[field] && userPersona[field].trim() !== ''
        );

        if (!hasAnyResearchData && !hasAnyPersonaData) {
          throw new Error('Please fill in at least one field in either Research Criteria or Persona section');
        }

        // Process research data
        const processedResearch = await processResearchData(null, null, null, model, researchData);

        // Create serializable persona object
        const serializablePersona = createSerializablePersona(userPersona);

        // Build LinkedIn prompt
        const linkedinPrompt = `You are a ${serializablePersona.role} at ${serializablePersona.company}. Write a personalized LinkedIn message to ${prospectInfo.name} at ${prospectInfo.company}.

**YOUR CONTEXT:**
- Company: ${serializablePersona.company}
- Your Role: ${serializablePersona.role}
- What You Sell: ${serializablePersona.product}
- Who You Target: ${serializablePersona.targetAudience}
- Target Persona: ${serializablePersona.targetPersona}
- How You Help: ${serializablePersona.valueProp}
- Communication Style: ${tone}

**PROSPECT RESEARCH:**
${processedResearch}

**PROSPECT DETAILS:**
- Name: ${prospectInfo.name || 'Not specified'}
- Title: ${prospectInfo.title || 'Not specified'}
- Company: ${prospectInfo.company || 'Not specified'}

**LINKEDIN MESSAGE REQUIREMENTS:**
1. **Personalization**: Reference specific details about their company, industry, or role that show you've done your homework.
2. **Value Connection**: Connect their challenges to your solution without being product-pushy. Focus on business outcomes they care about.
3. **Tone & Style**: Write in ${tone} style. Sound like a knowledgeable professional, not a salesperson.
4. **Call to Action**: Include a simple, low-pressure call to action.
5. **Length**: Keep it under 200 words.

**BEHAVIORAL GUIDELINES:**
- Position yourself as someone who understands their industry and challenges
- Be consultative, not sales-focused
- Use insights from the research to demonstrate relevance
- Keep it conversational and human
- Focus on business outcomes, not product features
- Make it feel like a genuine professional connection

Respond with ONLY the LinkedIn message text. No additional text or explanation.`;

        // OPTIMIZATION: Check cache first if enabled
        let response;
        const cacheKey = optimizePromptForCaching(linkedinPrompt);

        if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING) {
          const cachedResponse = promptCache.get(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 500);
          if (cachedResponse) {
            console.log('🎯 Using cached LinkedIn response');
            response = { content: cachedResponse, cached: true };
            performanceMonitor.recordCacheHit();
          }
        }

        // Make API call if not cached
        if (!response) {
          performanceMonitor.recordCacheMiss();

          const apiMeasurement = measureContentTime.start('API_Call_To_OpenRouter', 'linkedin');

          response = await apiCall(API_ENDPOINTS.GENERATE, {
            method: 'POST',
            body: {
              prompt: linkedinPrompt,
              model: model || MODEL_NAMES.CONTENT_GENERATION,
              maxTokens: 500
            }
          });

          const apiCompletedMeasurement = measureContentTime.end(apiMeasurement, 'api_call');
          measurements.push(apiCompletedMeasurement);

          // OPTIMIZATION: Cache the response if enabled
          if (PERFORMANCE_FLAGS.ENABLE_PROMPT_CACHING && response && response.content) {
            promptCache.set(cacheKey, model || MODEL_NAMES.CONTENT_GENERATION, 500, response.content);
          }
        }

        if (!response || !response.content) {
          throw new Error('No content received from LinkedIn generation API');
        }

        // Track the API call (only if not from cache)
        if (!response.cached) {
          performanceMonitor.incrementApiCalls();
          apiTracker.logGenerationAttempt(
            API_ENDPOINTS.GENERATE,
            model || MODEL_NAMES.CONTENT_GENERATION,
            linkedinPrompt,
            response.content,
            true,
            null
          );
        }

        // Clean the response
        let linkedinMessage = response.content.trim();
        linkedinMessage = linkedinMessage.replace(/```(?:json)?\s*[\s\S]*?```/g, '').trim();
        linkedinMessage = linkedinMessage.replace(/^LinkedIn:\s*/i, '').trim();

        // Create result object
        const result = {
          versionA: {
            linkedin: linkedinMessage,
            researchType: processedResearch !== researchData ? 'summarized' : 'raw',
            qualityScore: 80,
            personalizationLevel: 'medium',
            cached: response.cached || false
          }
        };

        // Add cached summary if research was summarized
        if (processedResearch !== researchData) {
          result.cachedSummary = processedResearch;
        }

        // Complete timing measurements
        const toolProcessingCompletedMeasurement = measureContentTime.end(toolProcessingMeasurement, 'tool_processing');
        measurements.push(toolProcessingCompletedMeasurement);
        const totalCompletedMeasurement = measureContentTime.end(totalMeasurement);
        measurements.push(totalCompletedMeasurement);

        // Log comprehensive timing summary
        measureContentTime.logSummary(measurements, 'linkedin');

        // Log performance analysis
        measureContentTime.logPerformanceAnalysis(
          linkedinMessage,
          model || MODEL_NAMES.CONTENT_GENERATION,
          totalCompletedMeasurement.duration,
          'linkedin'
        );

        console.log(`💼 LinkedIn generation completed - Total time: ${totalCompletedMeasurement.duration.toFixed(2)}ms`);
        console.log(`📊 Content length: ${linkedinMessage.length} chars`);

        console.log('=== LINKEDIN GENERATION SUCCESS ===');
        return result;

      } catch (error) {
        // Complete timing measurements even on error
        try {
          const toolProcessingCompletedMeasurement = measureContentTime.end(toolProcessingMeasurement, 'tool_processing');
          measurements.push(toolProcessingCompletedMeasurement);
          const totalCompletedMeasurement = measureContentTime.end(totalMeasurement);
          measurements.push(totalCompletedMeasurement);

          console.log(`💼 LinkedIn generation failed - Total time: ${totalCompletedMeasurement.duration.toFixed(2)}ms`);
          measureContentTime.logSummary(measurements, 'linkedin');
        } catch (timingError) {
          console.warn('Error completing timing measurements:', timingError);
        }

        console.error('=== LINKEDIN GENERATION FAILED ===', error);
        throw error;
      }
    },
    async () => {
      // Enhanced fallback for LinkedIn generation
      console.log('🔄 Using enhanced fallback for LinkedIn generation');
      return {
        versionA: {
          linkedin: generateSimpleLinkedIn(prospectInfo.company),
          qualityScore: 60,
          personalizationLevel: 'low',
          cached: false
        }
      };
    },
    2, // max retries
    1000 // delay
  );
}

// Regenerate call script
export async function regenerateCallScript(currentContent, persona, tone, model, reason = '') {
  console.log('=== REGENERATE CALL SCRIPT DEBUG ===');
  console.log('Reason:', reason);

  try {
    const { cachedSummary, versionA } = currentContent;

    // Create serializable persona object
    const serializablePersona = createSerializablePersona(persona);

    // Extract company name from research if available
    let companyName = "their company";
    if (cachedSummary) {
      const companyNameMatch = cachedSummary.match(/(?:Company:|company name)\s*([^\n]+)/i);
      companyName = companyNameMatch ? companyNameMatch[1].trim() : "their company";
    }

    // Build enhanced regeneration prompt
    const enhancedPrompt = buildEnhancedRegenerationPrompt({
      type: 'callScript',
      reason,
      originalContent: JSON.stringify(versionA.callScript || getFallbackCallScript()),
      context: {
        userPersona: persona,
        researchCriteria: {}
      },
      researchData: cachedSummary || '',
      companyName,
      tone
    });

    const response = await apiCall(API_ENDPOINTS.GENERATE, {
      method: 'POST',
      body: {
        prompt: enhancedPrompt,
        model: model || MODEL_NAMES.CONTENT_GENERATION,
        maxTokens: 2000
      }
    });

    if (!response || !response.content) {
      throw new Error('No content received from call script regeneration API');
    }

    // Track the API call
    apiTracker.logGenerationAttempt(
      API_ENDPOINTS.GENERATE,
      model || MODEL_NAMES.CONTENT_GENERATION,
      enhancedPrompt,
      response.content,
      true,
      null
    );

    // Parse the call script response
    const callScript = parseCallScriptResponse(response.content);

    console.log('Call script regenerated successfully');

    // Return the full content structure with updated call script
    return {
      ...currentContent,
      versionA: {
        ...versionA,
        callScript
      }
    };

  } catch (error) {
    console.error('Error in call script regeneration:', error);

    // Fallback to basic call script
    return {
      ...currentContent,
      versionA: {
        ...currentContent.versionA,
        callScript: getFallbackCallScript()
      }
    };
  }
}

// =============================================================================
// END CALL SCRIPT GENERATION FUNCTIONS
// =============================================================================

// PHASE 4: Export the new parallel generation function as the default approach
export const generateWithParallelProcessing = safeParallelGeneration;

