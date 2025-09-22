// src/utils/contentExtraction.js
import apiTracker from './apiCostTracker.js';
import { 
  MARKDOWN_PATTERNS, 
  JSON_PATTERNS, 
  isMarkdownFormat, 
  isJSONFormat,
  extractFromMarkdown,
  extractFromJSON
} from './extractionPatterns.js';
import { generateIntelligentFallback } from './templateFallbacks.js';
import { TONE_INSTRUCTIONS } from './sharedConstants.js';

/**
 * LAYER 1: Format Detection & Primary Extraction
 * Handles 90% of cases efficiently by detecting format and using appropriate extraction
 */
export function detectAndExtract(response) {
  console.log('DEBUG: Layer 1 - Format Detection & Primary Extraction');
  
  if (!response || typeof response !== 'string') {
    console.log('DEBUG: Layer 1 - Invalid response, passing to Layer 2');
    return null;
  }
  
  try {
    // Smart format detection
    if (isMarkdownFormat(response)) {
      console.log('DEBUG: Layer 1 - Detected Markdown format');
      const extracted = extractFromMarkdown(response, MARKDOWN_PATTERNS.EMAIL_BODY);
      if (extracted && extracted.trim().length > 50) {
        console.log('DEBUG: Layer 1 - Successfully extracted from Markdown');
        return {
          emailBody: extracted,
          subject: extractFromMarkdown(response, MARKDOWN_PATTERNS.SUBJECT) || "Following up",
          linkedin: extractFromMarkdown(response, MARKDOWN_PATTERNS.LINKEDIN) || "Hi, would love to connect.",
          layer: 1,
          format: 'markdown'
        };
      }
    }
    
    if (isJSONFormat(response)) {
      console.log('DEBUG: Layer 1 - Detected JSON format');
      const extracted = extractFromJSON(response, JSON_PATTERNS.EMAIL_BODY);
      if (extracted && extracted.trim().length > 50) {
        console.log('DEBUG: Layer 1 - Successfully extracted from JSON');
        return {
          emailBody: extracted,
          subject: extractFromJSON(response, JSON_PATTERNS.SUBJECT) || "Following up",
          linkedin: extractFromJSON(response, JSON_PATTERNS.LINKEDIN) || "Hi, would love to connect.",
          layer: 1,
          format: 'json'
        };
      }
    }
    
    console.log('DEBUG: Layer 1 - No suitable format detected, passing to Layer 2');
    return null;
  } catch (error) {
    console.error('DEBUG: Layer 1 - Error during extraction:', error);
    console.log('DEBUG: Layer 1 - Passing to Layer 2 due to error');
    return null;
  }
}

/**
 * LAYER 2: Smart Content Mining
 * Handles 8% edge cases using pattern matching and intelligent content extraction
 */
export function mineContent(response) {
  console.log('DEBUG: Layer 2 - Smart Content Mining');
  
  if (!response || typeof response !== 'string') {
    console.log('DEBUG: Layer 2 - Invalid response, passing to Layer 3');
    return null;
  }
  
  try {
    // Clean the response first
    const cleaned = cleanResponse(response);
    
    // Extract subject using patterns
    const subject = extractSubjectPatterns(cleaned);
    
    // Extract email body using patterns
    const emailBody = extractBodyPatterns(cleaned);
    
    // Extract LinkedIn message using patterns
    const linkedin = extractLinkedInPatterns(cleaned);
    
    // Validate and return if we have meaningful content
    if (emailBody && emailBody.trim().length > 50) {
      console.log('DEBUG: Layer 2 - Successfully mined content');
      return {
        emailBody,
        subject: subject || "Following up",
        linkedin: linkedin || "Hi, would love to connect.",
        layer: 2,
        format: 'mined'
      };
    }
    
    console.log('DEBUG: Layer 2 - Could not extract meaningful content, passing to Layer 3');
    return null;
  } catch (error) {
    console.error('DEBUG: Layer 2 - Error during content mining:', error);
    console.log('DEBUG: Layer 2 - Passing to Layer 3 due to error');
    return null;
  }
}

/**
 * LAYER 3: Intelligent Fallback
 * Never fails, always returns usable content based on templates
 */
export function generateIntelligentFallbackLayer(researchData, userPersona, tone) {
  console.log('DEBUG: Layer 3 - Intelligent Fallback');
  
  try {
    // Use the existing intelligent fallback function
    const fallback = generateIntelligentFallback(researchData, userPersona, tone);
    
    console.log('DEBUG: Layer 3 - Generated intelligent fallback');
    return {
      emailBody: fallback.emailBody,
      subject: fallback.subject,
      linkedin: fallback.linkedin,
      layer: 3,
      format: 'fallback',
      qualityScore: fallback.qualityScore || 50,
      personalizationInsights: fallback.personalizationInsights
    };
  } catch (error) {
    console.error('DEBUG: Layer 3 - Error generating fallback:', error);
    
    // Ultimate fallback - static content that never fails
    console.log('DEBUG: Layer 3 - Using ultimate static fallback');
    return {
      emailBody: "Hi there,\n\nI wanted to reach out regarding how our solution might help address your business challenges. Many companies in your industry have seen significant improvements with our approach.\n\nWould you be available for a call this Tuesday or Wednesday?",
      subject: "Following up",
      linkedin: "Hi, I'd like to connect and share how our solution is helping companies in your industry.",
      layer: 3,
      format: 'static',
      qualityScore: 30,
      personalizationInsights: {
        primaryTrigger: null,
        industryFocus: null,
        personalizationLevel: "Basic"
      }
    };
  }
}

/**
 * Main extraction function that processes through all layers
 */
export function extractContent(response, researchData, userPersona, tone) {
  console.log('DEBUG: Starting 3-layer extraction process');
  
  // Layer 1: Format Detection & Primary Extraction
  let result = detectAndExtract(response);
  if (result) {
    console.log('DEBUG: Extraction succeeded in Layer 1');
    return result;
  }
  
  // Layer 2: Smart Content Mining
  result = mineContent(response);
  if (result) {
    console.log('DEBUG: Extraction succeeded in Layer 2');
    return result;
  }
  
  // Layer 3: Intelligent Fallback
  console.log('DEBUG: Using Layer 3 fallback');
  return generateIntelligentFallbackLayer(researchData, userPersona, tone);
}

/**
 * Clean response by removing common noise
 */
function cleanResponse(response) {
  if (!response || typeof response !== 'string') return '';
  
  return response
    .replace(/```(?:json)?\s*[\s\S]*?```/g, '') // Remove code blocks
    .replace(/^Subject:\s*.+$/gm, '') // Remove subject lines
    .replace(/^(Here is|This is|I've written|I have written|I'm writing|I am writing)/gim, '') // Remove AI prefixes
    .replace(/Let me know if you need anything else\.?$/gim, '') // Remove AI suffixes
    .replace(/\n\s*\n/g, '\n\n') // Normalize line breaks
    .trim();
}

/**
 * Extract subject using common patterns
 */
function extractSubjectPatterns(cleaned) {
  // Try to find subject in first line
  const firstLineMatch = cleaned.match(/^([^\n]+)/i);
  if (firstLineMatch && firstLineMatch[1].length < 100) {
    return firstLineMatch[1].trim();
  }
  
  // Look for common subject patterns
  const subjectPatterns = [
    /Subject:\s*([^\n]+)/i,
    /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/ // Capitalized phrases
  ];
  
  for (const pattern of subjectPatterns) {
    const match = cleaned.match(pattern);
    if (match && match[1] && match[1].length < 50) {
      return match[1].trim();
    }
  }
  
  return null;
}

/**
 * Extract email body using paragraph patterns
 */
function extractBodyPatterns(cleaned) {
  // Split into paragraphs
  const paragraphs = cleaned.split(/\n\s*\n/).filter(p => p.trim());
  
  if (paragraphs.length >= 3) {
    // Take the first 3 paragraphs
    return paragraphs.slice(0, 3).join('\n\n');
  }
  
  // If not enough paragraphs, try single line breaks
  const singleLineParagraphs = cleaned.split(/\n/).filter(p => p.trim());
  if (singleLineParagraphs.length >= 3) {
    return singleLineParagraphs.slice(0, 3).join('\n\n');
  }
  
  // If still not enough, take the first substantial chunk
  const sentences = cleaned.split(/[.!?]+/).filter(s => s.trim());
  if (sentences.length >= 3) {
    return sentences.slice(0, 3).join('. ') + '.';
  }
  
  // Last resort: return the first 200 characters
  return cleaned.substring(0, 200);
}

/**
 * Extract LinkedIn message using patterns
 */
function extractLinkedInPatterns(cleaned) {
  // Look for LinkedIn-specific patterns
  const linkedinPatterns = [
    /(?:LinkedIn|connection|connect)\s*[:\-]?\s*([^\n]+)/i,
    /(?:Hi|Hello)\s*,\s*([^\n]+)/i
  ];
  
  for (const pattern of linkedinPatterns) {
    const match = cleaned.match(pattern);
    if (match && match[1] && match[1].length > 20 && match[1].length < 150) {
      return match[1].trim();
    }
  }
  
  // Look for short sentences that could be LinkedIn messages
  const sentences = cleaned.split(/[.!?]+/).filter(s => s.trim());
  for (const sentence of sentences) {
    if (sentence.length > 20 && sentence.length < 150 && 
        (sentence.toLowerCase().includes('connect') || 
         sentence.toLowerCase().includes('love') ||
         sentence.toLowerCase().includes('would'))) {
      return sentence.trim();
    }
  }
  
  return null;
}