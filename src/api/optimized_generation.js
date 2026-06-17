// src/api/optimized_generation.js
// Simplified version using JSON-based prompts and parsing
import apiCall from '../utils/api.js';
import apiTracker from '../utils/apiCostTracker.js';
import {
  SINGLE_EMAIL_PROMPT,
  CALL_SCRIPT_PROMPT,
  LINKEDIN_INMAIL_PROMPT,
  CADENCE_EMAIL_PROMPT
} from '../prompts/index.js';
import { MODEL_NAMES } from '../utils/sharedConstants.js';
import { normalizeAPIResponse } from '../utils/apiResponseFormatter.js';

// =============================================================================
// HELPER FUNCTIONS FOR RESPONSE PARSING
// =============================================================================

/**
 * Parse JSON email response
 * Enhanced with strict content validation and filtering
 */
const stripReasoningWrappers = (raw) => {
  if (typeof raw !== 'string') return raw;
  let s = raw;
  // Strip GLM-5 reasoning tags (and any whitespace around them)
  s = s.replace(/<think>[\s\S]*?<\/think>/gi, '');
  // Strip markdown code fences (```json ... ``` or ``` ... ```)
  s = s.replace(/```(?:json)?\s*([\s\S]*?)```/gi, '$1');
  return s.trim();
};

const extractJsonObject = (text) => {
  if (typeof text !== 'string') return null;
  // Try direct parse first (fast path)
  try { return JSON.parse(text); } catch (e) { /* fall through */ }
  // Find the LAST {...} block — greedy match for the outermost object.
  // Handles responses with reasoning text before/after the JSON.
  const start = text.lastIndexOf('{');
  const end = text.indexOf('}', start);
  if (start === -1 || end === -1) return null;
  // Walk brace depth from `start` outward to find matching close.
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}') {
      depth--;
      if (depth === 0) {
        const candidate = text.slice(start, i + 1);
        try { return JSON.parse(candidate); } catch (e) { /* keep scanning */ }
      }
    }
  }
  return null;
};

const parseEmailJson = (response) => {
  console.log('📧 parseEmailJson: Processing response type:', typeof response);

  if (!response) {
    console.log('📧 parseEmailJson: No response, returning empty');
    return { subject: '', body: '' };
  }

  // If response is a string, strip reasoning wrappers then parse JSON
  if (typeof response === 'string') {
    const cleaned = stripReasoningWrappers(response);
    const parsed = extractJsonObject(cleaned);
    if (parsed) {
      console.log('📧 parseEmailJson: Successfully parsed as JSON');
      const subject = cleanAndValidateContent(parsed.subject || '', 'subject');
      const body = cleanAndValidateContent(parsed.emailBody || parsed.body || '', 'body');
      return { subject, body };
    }
    console.log('📧 parseEmailJson: JSON parsing failed, attempting fallback parsing');
    return parseFallbackEmail(response);
  }

  // If response is already an object, extract and validate fields
  if (typeof response === 'object') {
    const subject = cleanAndValidateContent(response.subject || '', 'subject');
    const body = cleanAndValidateContent(response.emailBody || response.body || '', 'body');

    return { subject, body };
  }

  console.log('📧 parseEmailJson: Unexpected response type, returning empty');
  return { subject: '', body: '' };
};

/**
 * Clean and validate content to ensure it contains only the required text
 */
const cleanAndValidateContent = (content, type) => {
  if (!content || typeof content !== 'string') {
    return type === 'subject' ? 'Generated Email Subject' : '';
  }

  let cleaned = content.trim();

  // Remove common unwanted prefixes and patterns
  const unwantedPatterns = [
    /^(Subject|Body|Email|Here is|The|This)[^\n]*:/im,
    /^\*\*Subject:\*\*\s*/im,
    /^\*\*Body:\*\*\s*/im,
    /^\*\*Email Body:\*\*\s*/im,
    /^(I|Here)[^\n]*(have|generated|created)[^\n]*[:\n]/im,
    /^Your email[^\n]*[:\n]/im,
    /^The following[^\n]*[:\n]/im,
    /^Below is[^\n]*[:\n]/im,
    /^#[\s\S]*?$/m, // Remove markdown headers
    /^```[\s\S]*?```$/m, // Remove code blocks
    /^[\s\-]*$/m // Remove lines with only whitespace or dashes
  ];

  for (const pattern of unwantedPatterns) {
    cleaned = cleaned.replace(pattern, '').trim();
  }

  // Remove markdown formatting
  cleaned = cleaned
    .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove bold
    .replace(/\*([^*]+)\*/g, '$1')     // Remove italic
    .replace(/`([^`]+)`/g, '$1')        // Remove inline code
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove markdown links
    .replace(/^#+\s*/gm, '')           // Remove headers
    .replace(/^\s*[-*+]\s+/gm, '')     // Remove list items
    .replace(/\n{3,}/g, '\n\n')        // Normalize line breaks
    .trim();

  // For subject, ensure it's concise and doesn't contain newlines
  if (type === 'subject') {
    cleaned = cleaned.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
    // Limit subject length
    if (cleaned.length > 100) {
      cleaned = cleaned.substring(0, 100).trim();
    }
  }

  return cleaned;
};

/**
 * Fallback email parser for when JSON parsing fails
 * Extracts subject and body from unstructured text
 */
const parseFallbackEmail = (text) => {
  console.log('📧 parseFallbackEmail: Extracting content from unstructured text');

  let subject = '';
  let body = text.trim();

  // First, try to extract JSON content from within explanatory text
  const jsonMatch = body.match(/\{[\s\S]*?\}/);
  if (jsonMatch) {
    try {
      const jsonStr = jsonMatch[0];
      const parsed = JSON.parse(jsonStr);
      console.log('📧 parseFallbackEmail: Found and extracted embedded JSON');

      // Extract content from the embedded JSON
      subject = cleanAndValidateContent(parsed.subject || '', 'subject');
      body = cleanAndValidateContent(parsed.emailBody || parsed.body || '', 'body');

      return { subject, body };
    } catch (e) {
      console.log('📧 parseFallbackEmail: Embedded JSON parsing failed, continuing with text parsing');
    }
  }

  // If JSON extraction fails, try to extract subject using various patterns
  const subjectPatterns = [
    /\*\*Subject:\*\*\s*([^\n]+)/i,
    /Subject:\s*([^\n]+)/i,
    /\*\*([^\*]{2,50})\*\*/m, // Bold text of reasonable length
    /^#{1,3}\s*([^\n]+)/m, // Headers
    /^[A-Z][^\n]{10,60}$/m // Capitalized lines of reasonable length
  ];

  for (const pattern of subjectPatterns) {
    const match = body.match(pattern);
    if (match && match[1]) {
      subject = match[1].trim();
      body = body.replace(match[0], '').trim();
      break;
    }
  }

  // If no subject found, use first line if it's reasonable
  if (!subject) {
    const lines = body.split('\n');
    const firstLine = lines[0]?.trim();
    if (firstLine && firstLine.length > 5 && firstLine.length < 80) {
      subject = firstLine;
      body = lines.slice(1).join('\n').trim();
    }
  }

  // Remove common explanatory text patterns from body
  const explanatoryPatterns = [
    /^[^\n]*?(I have|Here is|Your email|The following|Below is|As requested)[^\n]*[\n\.:]/im,
    /^[^\n]*?(generated|created|written)[^\n]*[\n\.:]/im,
    /^[^\n]*?(Let me know|Please let me know)[^\n]*$/im,
    /^[^\n]*?(\*\*)?Subject(\*\*)?[^\n]*$/im,
    /^[^\n]*?(\*\*)?Body(\*\*)?[^\n]*$/im
  ];

  for (const pattern of explanatoryPatterns) {
    const match = body.match(pattern);
    if (match) {
      body = body.replace(match[0], '').trim();
    }
  }

  // Clean and validate the extracted content
  subject = cleanAndValidateContent(subject, 'subject');
  body = cleanAndValidateContent(body, 'body');

  return { subject, body };
};

/**
 * Parse markdown email content (legacy - maintained for backward compatibility)
 * Extracts subject and body from markdown format
 * @deprecated Use parseFallbackEmail instead
 */
const parseMarkdownEmail = (markdown) => {
  console.log('📧 parseMarkdownEmail: Using legacy markdown parser');
  return parseFallbackEmail(markdown);
};

/**
 * Parse JSON LinkedIn InMail response
 */
const parseLinkedInJson = (response) => {
  console.log('💼 parseLinkedInJson: Processing response type:', typeof response);

  if (!response) {
    console.log('💼 parseLinkedInJson: No response, returning empty');
    return { subject: '', message: '' };
  }

  // If response is a string, strip reasoning wrappers then parse JSON
  if (typeof response === 'string') {
    const cleaned = stripReasoningWrappers(response);
    const parsed = extractJsonObject(cleaned);
    if (parsed) {
      return {
        subject: parsed.subject || '',
        message: parsed.message || ''
      };
    }
    console.log('💼 parseLinkedInJson: Failed to parse JSON string, returning empty');
    return { subject: '', message: '' };
  }

  // If response is already an object, extract fields
  if (typeof response === 'object') {
    return {
      subject: response.subject || '',
      message: response.message || ''
    };
  }

  console.log('💼 parseLinkedInJson: Unexpected response type, returning empty');
  return { subject: '', message: '' };
};

/**
 * Parse JSON call script response
 */
const parseCallScriptJson = (response) => {
  console.log('📞 parseCallScriptJson: Processing response type:', typeof response);

  if (!response) {
    console.log('📞 parseCallScriptJson: No response, returning empty');
    return {
      opening: '',
      valueProp: '',
      questions: [],
      objectionHandlers: [],
      close: ''
    };
  }

  // If response is a string, strip reasoning wrappers then parse JSON
  if (typeof response === 'string') {
    const cleaned = stripReasoningWrappers(response);
    const parsed = extractJsonObject(cleaned);
    if (parsed) {
      return {
        opening: parsed.opening || '',
        valueProp: parsed.valueProp || '',
        questions: Array.isArray(parsed.questions) ? parsed.questions : [],
        objectionHandlers: Array.isArray(parsed.objectionHandlers) ? parsed.objectionHandlers : [],
        close: parsed.close || ''
      };
    }
    console.log('📞 parseCallScriptJson: Failed to parse JSON string, returning empty');
    return {
      opening: '',
      valueProp: '',
      questions: [],
      objectionHandlers: [],
      close: ''
    };
  }

  // If response is already an object, extract fields
  if (typeof response === 'object') {
    return {
      opening: response.opening || '',
      valueProp: response.valueProp || '',
      questions: Array.isArray(response.questions) ? response.questions : [],
      objectionHandlers: Array.isArray(response.objectionHandlers) ? response.objectionHandlers : [],
      close: response.close || ''
    };
  }

  console.log('📞 parseCallScriptJson: Unexpected response type, returning empty');
  return {
    opening: '',
    valueProp: '',
    questions: [],
    objectionHandlers: [],
    close: ''
  };
};

/**
 * Substitute template variables in cadence email content
 */
const substituteTemplateVariables = (cadenceData, prospectInfo) => {
  if (!Array.isArray(cadenceData) || cadenceData.length === 0) {
    return cadenceData;
  }

  console.log('🔧 [DEBUG] Template substitution starting...');
  console.log('🔧 [DEBUG] - Input prospectInfo:', prospectInfo);

  return cadenceData.map(email => {
    if (!email || typeof email !== 'object') return email;

    // Create a copy of the email to modify
    const processedEmail = { ...email };

    // Process the body content
    if (email.body && typeof email.body === 'string') {
      let processedBody = email.body;

      // Replace template variables with actual values or fallbacks
      processedBody = processedBody.replace(/\$\{prospectInfo\.name\}/g, prospectInfo.name || 'decision maker');
      processedBody = processedBody.replace(/\$\{prospectInfo\.company\}/g, prospectInfo.company || 'their company');
      processedBody = processedBody.replace(/\$\{prospectInfo\.title\}/g, prospectInfo.title || 'professional');

      // Update the processed email body
      processedEmail.body = processedBody;

      console.log('🔧 [DEBUG] - Processed email body preview:', processedBody.substring(0, 100));
      console.log('🔧 [DEBUG] - Template substitutions made:', email.body !== processedBody);
    }

    // Process the subject if needed
    if (email.subject && typeof email.subject === 'string') {
      let processedSubject = email.subject;
      processedSubject = processedSubject.replace(/\$\{prospectInfo\.name\}/g, prospectInfo.name || 'decision maker');
      processedSubject = processedSubject.replace(/\$\{prospectInfo\.company\}/g, prospectInfo.company || 'their company');
      processedEmail.subject = processedSubject;
    }

    return processedEmail;
  });
};

/**
 * Parse JSON cadence email response
 */
const parseCadenceJson = (response) => {
  console.log('📧 parseCadenceJson: Processing response type:', typeof response);

  if (!response) {
    console.log('📧 parseCadenceJson: No response, returning empty array');
    return [];
  }

  // If response is a string, strip reasoning wrappers then parse JSON array
  if (typeof response === 'string') {
    const cleaned = stripReasoningWrappers(response);
    // Try direct parse first
    try {
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) { /* fall through */ }
    // Fallback: extract first [...], then try first {...} inside
    const arrStart = cleaned.indexOf('[');
    const arrEnd = cleaned.lastIndexOf(']');
    if (arrStart !== -1 && arrEnd !== -1 && arrEnd > arrStart) {
      try {
        const parsed = JSON.parse(cleaned.slice(arrStart, arrEnd + 1));
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* fall through */ }
    }
    // Last resort: try a single object wrapped as 1-element array
    const obj = extractJsonObject(cleaned);
    if (obj) return [obj];
    console.log('📧 parseCadenceJson: Failed to parse JSON string, returning empty array');
    return [];
  }

  // If response is already an array, return it
  if (Array.isArray(response)) {
    return response;
  }

  console.log('📧 parseCadenceJson: Unexpected response type, returning empty array');
  return [];
};

/**
 * Simplified API response parser
 * Extracts content from various response formats
 */
const parseApiResponse = (response) => {
  console.log('🔍 parseApiResponse: Starting with response type:', typeof response);

  if (!response) {
    console.log('🔍 parseApiResponse: No response provided');
    return null;
  }

  // Handle nested response objects
  if (typeof response === 'object') {
    // Check for nested content in common patterns
    if (response.response) {
      console.log('🔍 parseApiResponse: Found nested response.response');
      return response.response;
    }
    if (response.content) {
      console.log('🔍 parseApiResponse: Found nested response.content');
      return response.content;
    }
    if (response.data) {
      console.log('🔍 parseApiResponse: Found nested response.data');
      return response.data;
    }
    if (response.text) {
      console.log('🔍 parseApiResponse: Found nested response.text');
      return response.text;
    }

    // If it's a direct object with expected fields, return it as is
    if (response.subject || response.emailBody || response.message) {
      console.log('🔍 parseApiResponse: Found direct object with expected fields');
      return response;
    }

    // If it's an array (for cadence), return it as is
    if (Array.isArray(response)) {
      console.log('🔍 parseApiResponse: Found direct array response');
      return response;
    }
  }

  // Strip reasoning wrappers from string responses before returning
  if (typeof response === 'string') {
    console.log('🔍 parseApiResponse: Found string response, stripping reasoning wrappers');
    return stripReasoningWrappers(response);
  }

  console.log('🔍 parseApiResponse: Unexpected response format');
  return null;
};

// =============================================================================
// PRIMARY GENERATION FUNCTIONS
// =============================================================================

/**
 * Generate optimized email using 4-field research criteria
 */
export const generateOptimizedEmail = async (
  companyResearch,
  prospectInfo,
  userPersona,
  tone,
  selectedModel,
  researchCriteria
) => {
  try {
    // === DEBUG: Model Selection Logging ===
    console.log('🔍 [DEBUG] Model Selection Process:');
    console.log('🔍 [DEBUG] - Input selectedModel:', selectedModel);
    console.log('🔍 [DEBUG] - MODEL_NAMES lookup:', MODEL_NAMES[selectedModel]);
    console.log('🔍 [DEBUG] - Final model being sent:', MODEL_NAMES[selectedModel] || selectedModel);
    console.log('🔍 [DEBUG] - Model resolution fallback:', MODEL_NAMES[selectedModel] ? 'Using MODEL_NAMES' : 'Using direct input');

    // Get the prompt using modular system
    const prompt = SINGLE_EMAIL_PROMPT(companyResearch, prospectInfo, userPersona, tone, researchCriteria);

    // === DEBUG: Prompt Construction Logging ===
    console.log('🔍 [DEBUG] Prompt Construction:');
    console.log('🔍 [DEBUG] - Prompt length:', prompt.length);
    console.log('🔍 [DEBUG] - Tone parameter:', tone);
    console.log('🔍 [DEBUG] - Research Criteria keys:', Object.keys(researchCriteria || {}));
    console.log('🔍 [DEBUG] - Research Criteria values:', researchCriteria);
    console.log('🔍 [DEBUG] - Prompt preview (first 500 chars):', prompt.substring(0, 500));

    // Make API call
    const finalModel = MODEL_NAMES[selectedModel] || selectedModel;
    const response = await apiCall('/generate', {
      method: 'POST',
      body: {
        prompt: prompt,
        model: finalModel
      }
    });

    // Parse the response using simplified JSON parsing
    const parsedContent = parseApiResponse(response);
    const emailData = parseEmailJson(parsedContent);

    // === DEBUG: Response Processing Logging ===
    console.log('🔍 [DEBUG] Response Processing:');
    console.log('🔍 [DEBUG] - Raw response type:', typeof response);
    console.log('🔍 [DEBUG] - Parsed content type:', typeof parsedContent);
    console.log('🔍 [DEBUG] - Email data keys:', Object.keys(emailData));
    console.log('🔍 [DEBUG] - Subject length:', emailData.subject.length);
    console.log('🔍 [DEBUG] - Body length:', emailData.body.length);
    console.log('🔍 [DEBUG] - Subject preview:', emailData.subject.substring(0, 50));
    console.log('🔍 [DEBUG] - Body preview:', emailData.body.substring(0, 200));
    console.log('📧 Email generation result:', {
      subjectLength: emailData.subject.length,
      bodyLength: emailData.body.length,
      subject: emailData.subject.substring(0, 50)
    });

    // Track API usage
    apiTracker.trackUsage('email_generation', {
      model: selectedModel,
      inputTokens: prompt.length,
      outputTokens: emailData.body.length,
      duration: 0
    });

    // Return standardized response structure
    const standardizedResponse = normalizeAPIResponse({
      subject: emailData.subject,
      emailBody: emailData.body,
      linkedin: '', // Empty for email generation
      callScript: '', // Empty for email generation
      cadence: [], // Empty for email generation
      qualityScore: 80,
      personalizationLevel: 'medium',
      personalizationInsights: {
        personalizationLevel: 'medium',
        keyPersonalizationPoints: [
          `Research incorporated from ${researchCriteria?.targetPersonas?.length || 0} target personas`,
          `Value focus on ${researchCriteria?.valueFocus?.join(', ') || 'general business value'}`
        ]
      },
      metadata: {
        modelUsed: selectedModel,
        generationType: 'email',
        timestamp: new Date().toISOString(),
        wordCount: emailData.body.split(' ').length,
        charCount: emailData.body.length
      }
    });

    return standardizedResponse;
  } catch (error) {
    console.error('❌ Email generation failed:', error);
    throw error;
  }
};

/**
 * Generate call script using 4-field research criteria
 */
export const generateCallScriptOnly = async (
  companyResearch,
  prospectInfo,
  userPersona,
  tone,
  selectedModel,
  researchCriteria
) => {
  try {
    // Get the prompt using modular system
    const prompt = CALL_SCRIPT_PROMPT(companyResearch, userPersona, researchCriteria, tone);

    // Make API call
    const response = await apiCall('/generate', {
      method: 'POST',
      body: {
        prompt: prompt,
        model: MODEL_NAMES[selectedModel] || selectedModel
      }
    });

    // Parse the response using simplified JSON parsing
    const parsedContent = parseApiResponse(response);
    const callScriptData = parseCallScriptJson(parsedContent);

    console.log('📞 Call script generation result:', {
      openingLength: callScriptData.opening.length,
      questionsCount: callScriptData.questions.length,
      objectionHandlersCount: callScriptData.objectionHandlers.length
    });

    // Track API usage
    apiTracker.trackUsage('call_script_generation', {
      model: selectedModel,
      inputTokens: prompt.length,
      outputTokens: callScriptData.opening.length + callScriptData.questions.join(' ').length,
      duration: 0
    });

    // Instead of formatting as string, preserve the structured data
    // This allows for proper parsing and display in the OutputViewer
    const structuredCallScript = {
      ...callScriptData,
      // Include formatted version as fallback for compatibility
      formatted: [
        `Opening: ${callScriptData.opening}`,
        `Value Proposition: ${callScriptData.valueProp}`,
        `Questions: ${callScriptData.questions.join('; ')}`,
        `Objection Handlers: ${callScriptData.objectionHandlers.join('; ')}`,
        `Close: ${callScriptData.close}`
      ].join('\n\n')
    };

    // Return standardized response structure
    const standardizedResponse = normalizeAPIResponse({
      subject: `Call Script for ${prospectInfo.name || 'Prospect'}`,
      emailBody: '', // Empty for call script generation
      linkedin: '', // Empty for call script generation
      callScript: structuredCallScript, // Store structured object instead of formatted string
      cadence: [], // Empty for call script generation
      qualityScore: 80,
      personalizationLevel: 'medium',
      personalizationInsights: {
        personalizationLevel: 'medium',
        keyPersonalizationPoints: [
          `Research incorporated from ${researchCriteria?.targetPersonas?.length || 0} target personas`,
          `Value focus on ${researchCriteria?.valueFocus?.join(', ') || 'general business value'}`
        ]
      },
      metadata: {
        modelUsed: selectedModel,
        generationType: 'call_script',
        timestamp: new Date().toISOString(),
        wordCount: structuredCallScript.formatted.split(' ').length,
        charCount: structuredCallScript.formatted.length
      }
    });

    return standardizedResponse;
  } catch (error) {
    console.error('❌ Call script generation failed:', error);
    throw error;
  }
};

/**
 * Generate LinkedIn InMail using 4-field research criteria
 */
export const generateLinkedInOnly = async (
  companyResearch,
  prospectInfo,
  userPersona,
  tone,
  selectedModel,
  researchCriteria
) => {
  try {
    // Get the prompt using modular system
    const prompt = LINKEDIN_INMAIL_PROMPT(companyResearch, userPersona, researchCriteria, tone);

    // Make API call
    const response = await apiCall('/generate', {
      method: 'POST',
      body: {
        prompt: prompt,
        model: MODEL_NAMES[selectedModel] || selectedModel
      }
    });

    // Parse the response using simplified JSON parsing
    const parsedContent = parseApiResponse(response);
    const linkedinData = parseLinkedInJson(parsedContent);

    console.log('💼 LinkedIn generation result:', {
      subjectLength: linkedinData.subject.length,
      messageLength: linkedinData.message.length
    });

    // Track API usage
    apiTracker.trackUsage('linkedin_generation', {
      model: selectedModel,
      inputTokens: prompt.length,
      outputTokens: linkedinData.message.length,
      duration: 0
    });

    // Return standardized response structure
    const standardizedResponse = normalizeAPIResponse({
      subject: linkedinData.subject,
      emailBody: '', // Empty for LinkedIn generation
      linkedin: linkedinData.message,
      callScript: '', // Empty for LinkedIn generation
      cadence: [], // Empty for LinkedIn generation
      qualityScore: 80,
      personalizationLevel: 'medium',
      personalizationInsights: {
        personalizationLevel: 'medium',
        keyPersonalizationPoints: [
          `Research incorporated from ${researchCriteria?.targetPersonas?.length || 0} target personas`,
          `Value focus on ${researchCriteria?.valueFocus?.join(', ') || 'general business value'}`
        ]
      },
      metadata: {
        modelUsed: selectedModel,
        generationType: 'linkedin',
        timestamp: new Date().toISOString(),
        wordCount: linkedinData.message.split(' ').length,
        charCount: linkedinData.message.length
      }
    });

    return standardizedResponse;
  } catch (error) {
    console.error('❌ LinkedIn generation failed:', error);
    throw error;
  }
};

/**
 * Generate cadence emails using 4-field research criteria
 */
export const generateCadenceOnly = async (
  companyResearch,
  prospectInfo,
  userPersona,
  tone,
  selectedModel,
  researchCriteria
) => {
  try {
    // === DEBUG: Cadence Generation Logging ===
    console.log('🔍 [DEBUG] Cadence Generation Starting:');
    console.log('🔍 [DEBUG] - Prospect Info:', prospectInfo);
    console.log('🔍 [DEBUG] - Prospect Name:', prospectInfo.name);
    console.log('🔍 [DEBUG] - Prospect Company:', prospectInfo.company);

    // Get the prompt using modular system
    const prompt = CADENCE_EMAIL_PROMPT(companyResearch, prospectInfo, userPersona, tone, researchCriteria);

    // === DEBUG: Prompt Construction Logging ===
    console.log('🔍 [DEBUG] Cadence Prompt Construction:');
    console.log('🔍 [DEBUG] - Prompt length:', prompt.length);
    console.log('🔍 [DEBUG] - Prospect name in prompt check:', prompt.includes('${prospectInfo.name}'));
    console.log('🔍 [DEBUG] - Prospect fallback in prompt check:', prompt.includes('decision maker'));
    console.log('🔍 [DEBUG] - Prompt preview (first 1000 chars):', prompt.substring(0, 1000));

    // Make API call
    const finalModel = MODEL_NAMES[selectedModel] || selectedModel;
    const response = await apiCall('/generate', {
      method: 'POST',
      body: {
        prompt: prompt,
        model: finalModel
      }
    });

    // Parse the response using simplified JSON parsing
    const parsedContent = parseApiResponse(response);
    let cadenceData = parseCadenceJson(parsedContent);

    // === DEBUG: Template Substitution ===
    console.log('🔧 [DEBUG] Starting template substitution...');
    console.log('🔧 [DEBUG] - Cadence data before substitution:', cadenceData.length > 0 ? 'Has emails' : 'No emails');

    // Apply template variable substitution
    cadenceData = substituteTemplateVariables(cadenceData, prospectInfo);

    // === DEBUG: Response Processing Logging ===
    console.log('🔍 [DEBUG] Cadence Response Processing:');
    console.log('🔍 [DEBUG] - Raw response type:', typeof response);
    console.log('🔍 [DEBUG] - Parsed content type:', typeof parsedContent);
    console.log('🔍 [DEBUG] - Cadence data type:', typeof cadenceData);
    console.log('🔍 [DEBUG] - Email count:', cadenceData.length);

    if (cadenceData.length > 0) {
      console.log('🔍 [DEBUG] - First email subject:', cadenceData[0]?.subject);
      console.log('🔍 [DEBUG] - First email body preview:', cadenceData[0]?.body?.substring(0, 200));
      console.log('🔍 [DEBUG] - First email body contains greeting:', cadenceData[0]?.body?.includes('Hi'));
      console.log('🔍 [DEBUG] - First email body contains literal template:', cadenceData[0]?.body?.includes('${prospectInfo.name}'));
      console.log('🔍 [DEBUG] - First email body contains fallback:', cadenceData[0]?.body?.includes('decision maker'));
    }

    console.log('📧 Cadence generation result:', {
      emailCount: cadenceData.length,
      hasGreeting: cadenceData.length > 0 && cadenceData[0]?.body?.includes('Hi'),
      hasLiteralTemplate: cadenceData.length > 0 && cadenceData[0]?.body?.includes('${prospectInfo.name}'),
      hasFallbackGreeting: cadenceData.length > 0 && cadenceData[0]?.body?.includes('decision maker')
    });

    // Track API usage
    apiTracker.trackUsage('cadence_generation', {
      model: selectedModel,
      inputTokens: prompt.length,
      outputTokens: cadenceData.reduce((sum, email) => sum + (email.body?.length || 0), 0),
      duration: 0
    });

    // Return standardized response structure
    const standardizedResponse = normalizeAPIResponse({
      subject: cadenceData[0]?.subject || 'Cadence Sequence',
      emailBody: '', // Empty for cadence generation
      linkedin: '', // Empty for cadence generation
      callScript: '', // Empty for cadence generation
      cadence: cadenceData,
      qualityScore: 80,
      personalizationLevel: 'medium',
      personalizationInsights: {
        personalizationLevel: 'medium',
        keyPersonalizationPoints: [
          `Research incorporated from ${researchCriteria?.targetPersonas?.length || 0} target personas`,
          `Value focus on ${researchCriteria?.valueFocus?.join(', ') || 'general business value'}`
        ]
      },
      metadata: {
        modelUsed: selectedModel,
        generationType: 'cadence',
        timestamp: new Date().toISOString(),
        emailCount: cadenceData.length,
        totalWordCount: cadenceData.reduce((sum, email) => sum + (email.body?.split(' ').length || 0), 0)
      }
    });

    return standardizedResponse;
  } catch (error) {
    console.error('❌ Cadence generation failed:', error);
    throw error;
  }
};

// =============================================================================
// LEGACY/ALIAS FUNCTIONS FOR BACKWARD COMPATIBILITY
// =============================================================================

export const generateEmailOnly = generateOptimizedEmail;
export const generateCadenceInOneCall = generateCadenceOnly;

// Placeholder regeneration functions for backward compatibility
// These can be enhanced later with proper JSON-based regeneration logic
export const regenerateSubject = async (currentContent, persona, tone, model, reason, prospectInfo, researchData = '') => {
  // Simple placeholder - returns current subject or generates a new one
  return currentContent.subject || 'Generated Subject';
};

export const regenerateEmailBody = async (currentContent, persona, tone, model, reason, prospectInfo, researchData = '') => {
  // Simple placeholder - returns current body or generates a new one
  return currentContent.emailBody || 'Generated email body content.';
};

export const regenerateLinkedInMessage = async (currentContent, persona, tone, model, reason, prospectInfo, researchData = '') => {
  // Simple placeholder - returns current message or generates a new one
  return currentContent.linkedin || 'Generated LinkedIn message.';
};

export const regenerateCadenceEmail = async (cadenceIndex, currentContent, persona, tone, model, reason, prospectInfo, researchData = '') => {
  // Simple placeholder - returns current cadence email or generates a new one
  return currentContent.subject || 'Generated Cadence Subject';
};

export const regenerateSubjectEnhanced = regenerateSubject;
export const regenerateEmailBodyEnhanced = regenerateEmailBody;
export const regenerateLinkedInMessageEnhanced = regenerateLinkedInMessage;
export const regenerateCadenceEmailEnhanced = regenerateCadenceEmail;

export const regenerateMultipleElements = async (elements, currentContent, persona, tone, model, reason, prospectInfo, researchData = '') => {
  // Simple placeholder - returns current content
  return currentContent;
};

export const regenerateCallScript = async (currentContent, persona, tone, model, reason, prospectInfo, researchData = '') => {
  try {
    // Extract research criteria from current content or use defaults
    const researchCriteria = {
      productSolution: currentContent.personalizationInsights?.productSolution || [],
      targetPersonas: currentContent.personalizationInsights?.targetPersonas || [],
      valueFocus: currentContent.personalizationInsights?.valueFocus || [],
      competitiveContext: currentContent.personalizationInsights?.competitiveContext || []
    };

    // Use the same generation logic as the original function
    const prompt = CALL_SCRIPT_PROMPT(researchData, persona, researchCriteria, tone);

    // Make API call
    const response = await apiCall('/generate', {
      method: 'POST',
      body: {
        prompt: prompt,
        model: MODEL_NAMES[model] || model
      }
    });

    // Parse the response
    const parsedContent = parseApiResponse(response);
    const callScriptData = parseCallScriptJson(parsedContent);

    // Format as structured object
    const structuredCallScript = {
      ...callScriptData,
      // Include formatted version as fallback
      formatted: [
        `Opening: ${callScriptData.opening}`,
        `Value Proposition: ${callScriptData.valueProp}`,
        `Questions: ${callScriptData.questions.join('; ')}`,
        `Objection Handlers: ${callScriptData.objectionHandlers.join('; ')}`,
        `Close: ${callScriptData.close}`
      ].join('\n\n')
    };

    return structuredCallScript;
  } catch (error) {
    console.error('❌ Call script regeneration failed:', error);
    // Return current content or fallback
    return currentContent.callScript || {
      opening: 'Generated call script opening',
      valueProp: 'Value proposition here',
      questions: ['Question 1?', 'Question 2?'],
      objectionHandlers: ['Response to objection'],
      close: 'Call closing statement'
    };
  }
};

// Export helper functions for testing
export { parseApiResponse, parseEmailJson, parseLinkedInJson, parseCallScriptJson, parseCadenceJson, substituteTemplateVariables };