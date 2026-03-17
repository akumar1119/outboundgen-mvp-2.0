// src/utils/extractionPatterns.js
/**
 * Extraction patterns for content parsing and extraction
 * Supports both Markdown and JSON format detection and extraction
 */

// Markdown patterns for content extraction
export const MARKDOWN_PATTERNS = {
  EMAIL_BODY: {
    patterns: [
      /(?:^|\n)Email[:\s]*([^\n]+)/i,
      /(?:^|\n)Email Body[:\s]*([^\n]+)/i,
      /(?:^|\n)Body[:\s]*([^\n]+)/i,
      /(?:^|\n)Content[:\s]*([^\n]+)/i,
      /```email\s*\n([\s\S]*?)\n```/i,
      /```email-body\s*\n([\s\S]*?)\n```/i,
      /<email[^>]*>([\s\S]*?)<\/email>/i,
      /(?:^|\n)(?:Dear|Hi|Hello)[\s\S]*?(?:Regards|Best|Sincerely|Thank you)/i
    ],
    fallback: /(?:^|\n)([\s\S]*?)(?:\n\nSubject:|\n\nLinkedIn:|$)/i
  },

  SUBJECT: {
    patterns: [
      /(?:^|\n)Subject[:\s]*([^\n]+)/i,
      /(?:^|\n)Email Subject[:\s]*([^\n]+)/i,
      /```subject\s*\n([\s\S]*?)\n```/i,
      /<subject[^>]*>([\s\S]*?)<\/subject>/i,
      /^(?:Subject|Re|Fwd)[:\s]*([^\n]+)/i
    ],
    fallback: /(?:^|\n)([^\n]{0,100})(?=\n\n|\n|$)/i
  },

  LINKEDIN: {
    patterns: [
      /(?:^|\n)LinkedIn[:\s]*([^\n]+)/i,
      /(?:^|\n)LinkedIn Message[:\s]*([^\n]+)/i,
      /```linkedin\s*\n([\s\S]*?)\n```/i,
      /<linkedin[^>]*>([\s\S]*?)<\/linkedin>/i,
      /(?:^|\n)(?:Hi|Hello|Dear)[\s\S]*?(?:connect|networking)/i
    ],
    fallback: /(?:^|\n)([\s\S]*?)(?:\n\nSubject:|\n\nEmail:|$)/i
  }
};

// JSON patterns for content extraction
export const JSON_PATTERNS = {
  EMAIL_BODY: {
    paths: ['emailBody', 'email_body', 'body', 'content', 'message'],
    patterns: [
      /"emailBody"\s*:\s*"([^"]+)"/i,
      /"email_body"\s*:\s*"([^"]+)"/i,
      /"body"\s*:\s*"([^"]+)"/i,
      /"content"\s*:\s*"([^"]+)"/i
    ]
  },

  SUBJECT: {
    paths: ['subject', 'emailSubject', 'email_subject'],
    patterns: [
      /"subject"\s*:\s*"([^"]+)"/i,
      /"emailSubject"\s*:\s*"([^"]+)"/i,
      /"email_subject"\s*:\s*"([^"]+)"/i
    ]
  },

  LINKEDIN: {
    paths: ['linkedin', 'linkedinMessage', 'linkedin_message'],
    patterns: [
      /"linkedin"\s*:\s*"([^"]+)"/i,
      /"linkedinMessage"\s*:\s*"([^"]+)"/i,
      /"linkedin_message"\s*:\s*"([^"]+)"/i
    ]
  }
};

// Format detection functions
export function isMarkdownFormat(text) {
  if (!text || typeof text !== 'string') {
return false;
}

  // Check for markdown indicators
  const markdownIndicators = [
    /^#{1,6}\s+/m,  // Headers
    /```[\s\S]*?```/,  // Code blocks
    /\*\*.*?\*\*/,    // Bold
    /\*.*?\*/,        // Italic
    /^[-*+]\s+/m,     // Lists
    /\[.*?\]\(.*?\)/, // Links
    /<[^>]+>/,        // HTML-like tags
    /^Email:\s*/m,     // Email field indicator
    /^Subject:\s*/m,   // Subject field indicator
    /^LinkedIn:\s*/m   // LinkedIn field indicator
  ];

  return markdownIndicators.some(indicator => indicator.test(text));
}

export function isJSONFormat(text) {
  if (!text || typeof text !== 'string') {
return false;
}

  try {
    // Try to parse as JSON
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object';
  } catch {
    // Check for JSON-like patterns
    const jsonIndicators = [
      /^\s*\{[\s\S]*\}\s*$/,  // Object
      /^\s*\[[\s\S]*\]\s*$/,  // Array
      /"emailBody"\s*:/,       // Email body field
      /"subject"\s*:/,         // Subject field
      /"linkedin"\s*:/         // LinkedIn field
    ];

    return jsonIndicators.some(indicator => indicator.test(text));
  }
}

// Content extraction functions
export function extractFromMarkdown(text, patternConfig) {
  if (!text || !patternConfig) {
return null;
}

  // Try each pattern in order
  for (const pattern of patternConfig.patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  // Try fallback pattern
  if (patternConfig.fallback) {
    const fallbackMatch = text.match(patternConfig.fallback);
    if (fallbackMatch && fallbackMatch[1]) {
      return fallbackMatch[1].trim();
    }
  }

  return null;
}

export function extractFromJSON(text, patternConfig) {
  if (!text || !patternConfig) {
return null;
}

  try {
    // Try to parse as JSON
    const parsed = JSON.parse(text);

    // Try each path in order
    for (const path of patternConfig.paths) {
      if (parsed[path]) {
        return parsed[path].toString().trim();
      }
    }

    return null;
  } catch {
    // Try regex patterns as fallback
    for (const pattern of patternConfig.patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    return null;
  }
}