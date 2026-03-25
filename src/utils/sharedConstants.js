// src/utils/sharedConstants.js - Standalone constants for backward compatibility

// Define constants dynamically to avoid circular dependency
export const MODEL_NAMES = {
  get CONTENT_GENERATION() {
    try {
      // === DEBUG: Model Resolution Logging ===
      console.log('🔍 [DEBUG] MODEL_NAMES.CONTENT_GENERATION called:');
      console.log('🔍 [DEBUG] - window object available:', typeof window !== 'undefined');

      // Try to get from models.json configuration with fallback
      if (typeof window !== 'undefined' && window.defaultModels?.content) {
        const defaultModel = window.defaultModels.content;
        console.log('🔍 [DEBUG] - window.defaultModels.content:', defaultModel);
        console.log('🔍 [DEBUG] - Using loaded model:', defaultModel);
        return defaultModel;
      }

      // Fallback to consistent defaults
      const fallbackModel = 'deepseek/deepseek-r1';
      console.log('🔍 [DEBUG] - Window or models not available, using fallback:', fallbackModel);
      return fallbackModel;
    } catch (error) {
      console.warn('⚠️ [DEBUG] ERROR in MODEL_NAMES.CONTENT_GENERATION:', error);
      return 'deepseek/deepseek-r1';
    }
  },
  get RESEARCH() {
    try {
      // === DEBUG: Model Resolution Logging ===
      console.log('🔍 [DEBUG] MODEL_NAMES.RESEARCH called:');
      console.log('🔍 [DEBUG] - window object available:', typeof window !== 'undefined');

      // Try to get from models.json configuration with fallback
      if (typeof window !== 'undefined' && window.defaultModels?.research) {
        const defaultModel = window.defaultModels.research;
        console.log('🔍 [DEBUG] - window.defaultModels.research:', defaultModel);
        console.log('🔍 [DEBUG] - Using loaded model:', defaultModel);
        return defaultModel;
      }

      // Fallback to consistent defaults
      const fallbackModel = 'perplexity/sonar';
      console.log('🔍 [DEBUG] - Window or models not available, using fallback:', fallbackModel);
      return fallbackModel;
    } catch (error) {
      console.warn('⚠️ [DEBUG] ERROR in MODEL_NAMES.RESEARCH:', error);
      return 'perplexity/sonar';
    }
  },
  get QUICK_RESEARCH() {
    try {
      // === DEBUG: Model Resolution Logging ===
      console.log('🔍 [DEBUG] MODEL_NAMES.QUICK_RESEARCH called:');
      console.log('🔍 [DEBUG] - window object available:', typeof window !== 'undefined');

      // Try to get from models.json configuration with fallback
      if (typeof window !== 'undefined' && window.defaultModels?.quickResearch) {
        const defaultModel = window.defaultModels.quickResearch;
        console.log('🔍 [DEBUG] - window.defaultModels.quickResearch:', defaultModel);
        console.log('🔍 [DEBUG] - Using loaded model:', defaultModel);
        return defaultModel;
      }

      // Fallback to consistent defaults
      const fallbackModel = 'perplexity/sonar';
      console.log('🔍 [DEBUG] - Window or models not available, using fallback:', fallbackModel);
      return fallbackModel;
    } catch (error) {
      console.warn('⚠️ [DEBUG] ERROR in MODEL_NAMES.QUICK_RESEARCH:', error);
      return 'perplexity/sonar';
    }
  }
};

export const TONE_INSTRUCTIONS = {
  // Original tone mappings (for backward compatibility)
  professional: "Write in a professional, formal tone suitable for business communication. Use industry-appropriate terminology and maintain a respectful, polished demeanor.",
  casual: "Write in a casual, friendly tone. Use conversational language and a relaxed style that feels natural and approachable.",
  persuasive: "Write in a persuasive tone that encourages action. Use compelling language, clear benefits, and strategic calls-to-action.",
  informative: "Write in an informative, educational tone. Focus on clarity, accuracy, and providing valuable insights to the reader.",
  enthusiastic: "Write in an enthusiastic, energetic tone. Use vibrant language and convey excitement about the topic or opportunity.",

  // Top 6 Most Effective B2B Outreach Tones with Examples
  "Professional & Formal": "Write in a polished, executive-level tone suitable for corporate communications. Use formal language, proper business etiquette, and industry-appropriate terminology. Maintain a respectful and professional demeanor throughout. Example: 'Dear Mr. Smith, I hope this message finds you well. I am writing to explore how our organization can support your strategic initiatives...'",

  "Conversational & Friendly": "Write in a warm, approachable tone that feels human and authentic. Use conversational language, contractions, and a relaxed style. Build rapport through personal touches while remaining professional. Example: 'Hi Sarah, I noticed your post about the new product launch – congrats on the momentum! I saw something that reminded me of your work...'",

  "Direct & Concise": "Keep sentences short and punchy. Use active voice. Eliminate unnecessary words and fluff. Get straight to the point immediately. Respect their time with brevity. Example: 'Hi John, Quick question – are you still handling vendor selection for Q2? We help companies like yours cut procurement costs by 30%...'",

  "Value-First / Consultative": "Position yourself as a trusted advisor. Lead with valuable insights and observations. Show you've done research. Focus on delivering immediate value rather than selling. Example: 'I was researching your sector and noticed an interesting trend – companies scaling operations typically face challenges with X. Here's what's working for leaders in your space...'",

  "Peer-to-Peer / Collaborative": "Write as an equal, not a salesperson. Use collaborative language. Position as a potential partnership. Avoid subservient or overly aggressive tones. Example: 'Hey Michael, I've been following your work in the enterprise software space. I'm exploring a partnership opportunity that aligns with your current roadmap...'",

  "Helpful & Educational": "Adopt a teacher/expert persona. Focus on educating and helping. Share valuable knowledge freely. Build trust through generosity and expertise. Example: 'I came across this article about industry best practices and thought of you. Here are 3 actionable insights that could help with your current initiative...'"
};
export const EXTRACTION_FORMATS = {
  MARKDOWN: 'markdown',
  JSON: 'json',
  TEXT: 'text'
};
export const VALIDATION_RULES = {
  EMAIL_MIN_WORDS: 100,
  EMAIL_MAX_WORDS: 120,
  EMAIL_PARAGRAPHS: 3,
  EMAIL_INTRO_MIN_WORDS: 25,
  EMAIL_INTRO_MAX_WORDS: 35,
  EMAIL_BODY_MIN_WORDS: 45,
  EMAIL_BODY_MAX_WORDS: 60,
  EMAIL_CTA_MIN_WORDS: 20,
  EMAIL_CTA_MAX_WORDS: 30
};
// Add the missing API endpoints - FIXED: Removed /api prefix (api.js already adds it)
export const API_ENDPOINTS = {
  GENERATE: '/generate',
  RESEARCH: '/research',
  SUMMARIZE: '/research/summary'
};
// Add token thresholds
export const TOKEN_THRESHOLDS = {
  RESEARCH_SUMMARIZATION: 2000,
  CONTENT_GENERATION: 1000
};