// src/utils/apiResponseFormatter.js
// Standardized API response formatter to ensure consistent data structures across all API functions

/**
 * Standard response structure for all API functions
 * This ensures consistent data flow and prevents undefined property access errors
 */
export const API_RESPONSE_STRUCTURE = {
  // Standard content structure
  content: {
    subject: '',
    emailBody: '',
    linkedin: '',
    callScript: '',
    cadence: [],
    qualityScore: 80,
    personalizationLevel: 'medium',
    personalizationInsights: {
      personalizationLevel: 'medium',
      primaryTrigger: 'Business optimization',
      industryFocus: 'General',
      targetPersonas: [],
      valueFocus: [],
      productSolution: [],
      competitiveContext: [],
      extractedPainPoints: []
    },
    painPoints: []
  },

  // Standard version structure (for backward compatibility)
  versionA: {
    subject: '',
    emailBody: '',
    linkedin: '',
    callScript: '',
    cadence: [],
    qualityScore: 80,
    personalizationLevel: 'medium',
    personalizationInsights: {
      personalizationLevel: 'medium',
      primaryTrigger: 'Business optimization',
      industryFocus: 'General',
      targetPersonas: [],
      valueFocus: [],
      productSolution: [],
      competitiveContext: [],
      extractedPainPoints: []
    },
    painPoints: []
  }
};

/**
 * Normalize API response to standard structure
 * @param {Object} response - Raw API response
 * @param {string} type - Content type ('email', 'linkedin', 'callScript', 'cadence')
 * @returns {Object} Normalized response with consistent structure
 */
export const normalizeAPIResponse = (response, type = 'email') => {
  if (!response || typeof response !== 'object') {
    console.warn('Invalid API response received, returning empty structure');
    return createEmptyResponse(type);
  }

  const normalized = { ...API_RESPONSE_STRUCTURE };

  // Handle different response structures
  if (response.versionA) {
    // Already has versionA structure
    normalized.versionA = normalizeVersionA(response.versionA, type);
    normalized.content = normalized.versionA;
  } else if (response.subject || response.emailBody || response.linkedin) {
    // Flat response structure
    normalized.versionA = {
      ...normalized.versionA,
      subject: response.subject || '',
      emailBody: response.emailBody || '',
      linkedin: response.linkedin || '',
      callScript: response.callScript || response.call_script || '',
      cadence: response.cadence || [],
      qualityScore: response.qualityScore || 80,
      personalizationLevel: response.personalizationLevel || 'medium',
      personalizationInsights: normalizePersonalizationInsights(response.personalizationInsights || response),
      painPoints: response.painPoints || response.extractedPainPoints || []
    };
    normalized.content = normalized.versionA;
  } else if (response.content) {
    // Wrapped content structure
    normalized.content = normalizeContent(response.content, type);
    normalized.versionA = normalized.content;
  } else {
    // Fallback for unknown structures
    console.warn('Unknown response structure, using fallback');
    normalized.versionA = normalizeVersionA(response, type);
    normalized.content = normalized.versionA;
  }

  return normalized;
};

/**
 * Normalize versionA structure
 */
const normalizeVersionA = (versionA, type) => {
  return {
    subject: versionA.subject || getDefaultSubject(type),
    emailBody: versionA.emailBody || getDefaultEmailBody(type),
    linkedin: versionA.linkedin || getDefaultLinkedIn(type),
    callScript: versionA.callScript || versionA.call_script || getDefaultCallScript(type),
    cadence: Array.isArray(versionA.cadence) ? versionA.cadence : [],
    qualityScore: typeof versionA.qualityScore === 'number' ? versionA.qualityScore : 80,
    personalizationLevel: versionA.personalizationLevel || 'medium',
    personalizationInsights: normalizePersonalizationInsights(versionA.personalizationInsights || versionA),
    painPoints: Array.isArray(versionA.painPoints) ? versionA.painPoints :
                Array.isArray(versionA.extractedPainPoints) ? versionA.extractedPainPoints : []
  };
};

/**
 * Normalize content structure
 */
const normalizeContent = (content, type) => {
  return {
    subject: content.subject || getDefaultSubject(type),
    emailBody: content.emailBody || getDefaultEmailBody(type),
    linkedin: content.linkedin || getDefaultLinkedIn(type),
    callScript: content.callScript || content.call_script || getDefaultCallScript(type),
    cadence: Array.isArray(content.cadence) ? content.cadence : [],
    qualityScore: typeof content.qualityScore === 'number' ? content.qualityScore : 80,
    personalizationLevel: content.personalizationLevel || 'medium',
    personalizationInsights: normalizePersonalizationInsights(content.personalizationInsights || content),
    painPoints: Array.isArray(content.painPoints) ? content.painPoints :
                Array.isArray(content.extractedPainPoints) ? content.extractedPainPoints : []
  };
};

/**
 * Normalize personalization insights structure
 */
const normalizePersonalizationInsights = (insights) => {
  if (!insights || typeof insights !== 'object') {
    return API_RESPONSE_STRUCTURE.content.personalizationInsights;
  }

  return {
    personalizationLevel: insights.personalizationLevel || 'medium',
    primaryTrigger: insights.primaryTrigger || 'Business optimization',
    industryFocus: insights.industryFocus || 'General',
    targetPersonas: Array.isArray(insights.targetPersonas) ? insights.targetPersonas : [],
    valueFocus: Array.isArray(insights.valueFocus) ? insights.valueFocus : [],
    productSolution: Array.isArray(insights.productSolution) ? insights.productSolution : [],
    competitiveContext: Array.isArray(insights.competitiveContext) ? insights.competitiveContext : [],
    extractedPainPoints: Array.isArray(insights.extractedPainPoints) ? insights.extractedPainPoints :
                        Array.isArray(insights.painPoints) ? insights.painPoints : []
  };
};

/**
 * Create empty response structure
 */
const createEmptyResponse = (type) => {
  return {
    versionA: {
      ...API_RESPONSE_STRUCTURE.versionA,
      subject: getDefaultSubject(type),
      emailBody: getDefaultEmailBody(type),
      linkedin: getDefaultLinkedIn(type),
      callScript: getDefaultCallScript(type)
    },
    content: {
      ...API_RESPONSE_STRUCTURE.content,
      subject: getDefaultSubject(type),
      emailBody: getDefaultEmailBody(type),
      linkedin: getDefaultLinkedIn(type),
      callScript: getDefaultCallScript(type)
    }
  };
};

/**
 * Default content generators
 */
const getDefaultSubject = (type) => {
  switch (type) {
    case 'email': return 'Following up on our conversation';
    case 'linkedin': return 'Connection request';
    case 'callScript': return 'Initial call script';
    case 'cadence': return 'Email sequence';
    default: return 'Following up on our conversation';
  }
};

const getDefaultEmailBody = (type) => {
  return "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?";
};

const getDefaultLinkedIn = (type) => {
  return "Hi, I noticed your company is expanding. Our solution has helped similar companies achieve significant results. Would you be open to a discussion?";
};

const getDefaultCallScript = (type) => {
  // Return structured call script object that matches the new format
  return {
    opening: "Hi [Name], thank you for taking the time to speak with me today.",
    valueProp: "Our solution helps companies like yours achieve [specific benefit] with measurable results.",
    questions: [
      "Can you tell me about your current challenges?",
      "What solutions have you tried?",
      "What would success look like for you?"
    ],
    objectionHandlers: [
      "We don't have budget - We offer flexible pricing options and can start with a pilot program.",
      "We're happy with our current solution - Many of our clients were initially satisfied but found significant improvements after switching.",
      "Now's not a good time - I understand, when would be a better time to reconnect?"
    ],
    close: "Based on our conversation, I'd like to suggest a brief demo next week. How does Tuesday at 2 PM work?",
    estimatedDuration: "5-7 minutes",
    formatted: "=== INTRODUCTION ===\nHi [Name], thank you for taking the time to speak with me today.\n\n=== QUALIFYING QUESTIONS ===\n• Can you tell me about your current challenges?\n• What solutions have you tried?\n• What would success look like for you?\n\n=== VALUE PROPOSITION ===\nOur solution helps companies like yours achieve [specific benefit].\n\n=== OBJECTION HANDLING ===\n• Budget concerns: We offer flexible pricing\n• Current solution satisfaction: We can show improvements\n• Timing: We can work around your schedule\n\n=== NEXT STEPS ===\nWould you be available for a demo next week?"
  };
};

/**
 * Safe property access helper
 */
export const safeGet = (obj, path, defaultValue = '') => {
  if (!obj || typeof obj !== 'object') return defaultValue;

  const keys = Array.isArray(path) ? path : path.split('.');
  let current = obj;

  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return defaultValue;
    }
    current = current[key];
  }

  return current !== undefined && current !== null ? current : defaultValue;
};

/**
 * Validate API response structure
 */
export const validateAPIResponse = (response) => {
  const issues = [];

  if (!response) {
    issues.push('Response is null or undefined');
    return { isValid: false, issues };
  }

  if (typeof response !== 'object') {
    issues.push('Response is not an object');
    return { isValid: false, issues };
  }

  // Check for required fields in versionA structure
  if (response.versionA) {
    const requiredFields = ['subject', 'emailBody'];
    for (const field of requiredFields) {
      if (response.versionA[field] === undefined) {
        issues.push(`Missing required field: versionA.${field}`);
      }
    }
  } else {
    issues.push('Missing versionA structure');
  }

  return {
    isValid: issues.length === 0,
    issues,
    response: issues.length > 0 ? normalizeAPIResponse(response) : response
  };
};

/**
 * Enhance API function wrapper for consistent error handling and response formatting
 */
export const withAPIStructure = (apiFunction) => {
  return async (...args) => {
    try {
      const result = await apiFunction(...args);
      return normalizeAPIResponse(result);
    } catch (error) {
      console.error('API function failed:', error);
      // Return empty structure but log the error
      return createEmptyResponse('email'); // Default to email type
    }
  };
};

export default {
  normalizeAPIResponse,
  validateAPIResponse,
  safeGet,
  withAPIStructure,
  API_RESPONSE_STRUCTURE
};