// src/utils/contentUtils.js
import apiCall from './api.js';
import { MODEL_NAMES, API_ENDPOINTS, TONE_INSTRUCTIONS } from './sharedConstants.js';

// Simple fallback content generator
function getFallbackContent(companyName) {
  const name = companyName || "your company";
  return {
    subject: `Following up with ${name}`,
    emailBody: `Hi there,\n\nI wanted to reach out regarding potential opportunities for collaboration between our companies.\n\nWould you be available for a brief call this week?`,
    linkedin: `Hi, I noticed ${name}'s recent growth. Would you be open to a brief discussion about potential opportunities?`,
    success: false
  };
}

// Simple helper to generate a basic subject
function generateSimpleSubject(companyName) {
  if (!companyName) return "Following up on our conversation";
  return `Following up with ${companyName}`;
}

// Simple helper to generate a basic LinkedIn message
function generateSimpleLinkedIn(companyName) {
  const name = companyName || "your company";
  return `Hi, I noticed ${name}'s recent growth. Would you be open to a brief discussion about potential opportunities?`;
}

// LEGACY APPROACH: Simple extraction functions without validation
function extractSubject(response) {
  if (!response || typeof response !== 'string') {
    return "Following up on our conversation";
  }
  
  // Clean the response first
  const cleaned = response.replace(/```(?:json)?\s*[\s\S]*?```/g, '');
  
  // Look for a subject line
  const subjectMatch = cleaned.match(/Subject:\s*(.+)/i);
  if (subjectMatch && subjectMatch[1].length < 100) {
    return subjectMatch[1].trim();
  }
  
  // Try to extract from JSON
  try {
    const jsonMatch = cleaned.match(/\{[\s\S]*?\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.subject) {
        return parsed.subject;
      }
    }
  } catch (e) {
    // Ignore JSON parsing errors
  }
  
  // If no clear subject found, return default
  return "Following up on our conversation";
}

function extractEmailBody(response) {
  if (!response || typeof response !== 'string') {
    return "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?";
  }
  
  // Clean the response first
  const cleaned = response.replace(/```(?:json)?\s*[\s\S]*?```/g, '');
  
  // Try to extract from JSON first
  try {
    const jsonMatch = cleaned.match(/\{[\s\S]*?\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.emailBody) {
        return parsed.emailBody;
      }
    }
  } catch (e) {
    // Ignore JSON parsing errors
  }
  
  // If we can't extract structured data, just return the cleaned content
  return cleaned;
}

// LEGACY APPROACH: Simple parsing functions that just return the response as-is
function parseEmailResponse(response) {
  // Check if response is valid
  if (!response || typeof response !== 'string') {
    console.warn('Invalid response received for email parsing, using fallback');
    return "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?";
  }
  
  // For single email regeneration, expect just the email body text
  return response.trim();
}

function parseSubjectResponse(response) {
  // Check if response is valid
  if (!response || typeof response !== 'string') {
    console.warn('Invalid response received for subject parsing, using fallback');
    return "Following up on our conversation";
  }
  
  // For subject regeneration, expect just the subject line text
  return response.trim();
}

function parseLinkedInResponse(response) {
  // Check if response is valid
  if (!response || typeof response !== 'string') {
    console.warn('Invalid response received for LinkedIn parsing, using fallback')
    return "Hi, I noticed your company is expanding. Our solution has helped similar companies achieve significant results. Would you be open to a discussion?";
  }
  
  // For LinkedIn regeneration, expect just the message text
  return response.trim();
}

// Content extraction functions
export function extractEmailBodyFromResponse(response) {
  return extractEmailBody(response);
}

export function extractSubjectFromResponse(response) {
  return extractSubject(response);
}

export function extractLinkedInFromResponse(response) {
  return parseLinkedInResponse(response);
}

// Utility functions
export function cleanText(text) {
  if (!text || typeof text !== 'string') return '';
  return text.replace(/```(?:json)?\s*[\s\S]*?```/g, '').trim();
}

export function stripMetaSentences(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/Here is.*?:\s*/gi, '')
    .replace(/I hope this helps\./gi, '')
    .replace(/Please let me know if you have any questions\./gi, '')
    .replace(/Best regards,[\s\S]*$/gi, '')
    .replace(/Regards,[\s\S]*$/gi, '')
    .replace(/Sincerely,[\s\S]*$/gi, '')
    .trim();
}

// Export tone instructions and helper functions for use in other modules
export { TONE_INSTRUCTIONS, getFallbackContent, generateSimpleSubject, generateSimpleLinkedIn };