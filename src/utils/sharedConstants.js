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
      const fallbackModel = 'deepseek/deepseek-chat-v3.1:free';
      console.log('🔍 [DEBUG] - Window or models not available, using fallback:', fallbackModel);
      return fallbackModel;
    } catch (error) {
      console.warn('⚠️ [DEBUG] ERROR in MODEL_NAMES.CONTENT_GENERATION:', error);
      return 'deepseek/deepseek-chat-v3.1:free';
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
      const fallbackModel = 'openai/gpt-4o-mini:online';
      console.log('🔍 [DEBUG] - Window or models not available, using fallback:', fallbackModel);
      return fallbackModel;
    } catch (error) {
      console.warn('⚠️ [DEBUG] ERROR in MODEL_NAMES.RESEARCH:', error);
      return 'openai/gpt-4o-mini:online';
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
      const fallbackModel = 'openai/gpt-4o-mini:online';
      console.log('🔍 [DEBUG] - Window or models not available, using fallback:', fallbackModel);
      return fallbackModel;
    } catch (error) {
      console.warn('⚠️ [DEBUG] ERROR in MODEL_NAMES.QUICK_RESEARCH:', error);
      return 'openai/gpt-4o-mini:online';
    }
  }
};

export const TONE_INSTRUCTIONS = {
  // Original tone mappings
  professional: "Write in a professional, formal tone suitable for business communication. Use industry-appropriate terminology and maintain a respectful, polished demeanor.",
  casual: "Write in a casual, friendly tone. Use conversational language and a relaxed style that feels natural and approachable.",
  persuasive: "Write in a persuasive tone that encourages action. Use compelling language, clear benefits, and strategic calls-to-action.",
  informative: "Write in an informative, educational tone. Focus on clarity, accuracy, and providing valuable insights to the reader.",
  enthusiastic: "Write in an enthusiastic, energetic tone. Use vibrant language and convey excitement about the topic or opportunity.",

  // UI tone options from SettingsPage
  "Direct & Concise": "Keep sentences short. Use active voice. No unnecessary adjectives. Maximum 100 words total. Get straight to the point without fluff.",
  "Consultative / Value-Driven": "Position as advisor but be brief. Use 'I've noticed' efficiently. Focus on delivering value and insights. Stay under 115 words.",
  "Curious / Question-Based": "Lead with research-based questions. Keep intrigue high but concise. Engage through thoughtful inquiries that show you've done your homework.",
  "Social Proof / Case Study": "Reference similar companies briefly. Focus on outcomes, not features. Use evidence-based approach with success stories and testimonials.",
  "Industry-Specific Insights": "Use industry terminology naturally. Reference sector challenges specifically. Demonstrate deep knowledge of industry trends and pain points.",
  "Problem-Agitation": "Highlight pain points directly. Create urgency without being pushy. Focus on challenges that create need for solutions.",
  "Warm Introduction": "Relationship-building approach with personal touch. Reference mutual connections or common interests. Stay professional but friendly.",
  "Professional Authority": "Confident, expert tone that establishes credibility. Use authoritative language while maintaining professionalism.",
  "Friendly & Warm": "Use conversational language with personal touch. Build rapport through warmth and authenticity while staying professional.",
  "Challenger / Disruptive": "Challenge conventional thinking. Disrupt with new perspectives. Use thought-provoking language that encourages reevaluation.",
  "Data-Backed / ROI-Focused": "Focus on metrics and ROI. Use data-driven language. Quantify benefits and return on investment with specific numbers.",
  "Storytelling / Relatable": "Use narrative approach with relatable examples. Tell stories that illustrate value propositions and create emotional connection.",
  "Urgent / Time-Sensitive": "Create appropriate urgency. Use time-sensitive language. Focus on immediate opportunities and limited-time benefits without being pushy."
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
// Add the missing API endpoints - FIXED: Remove duplicate /api prefix
export const API_ENDPOINTS = {
  GENERATE: '/generate',
  RESEARCH: '/research',  // Fixed: Removed duplicate /api prefix
  SUMMARIZE: '/research/summary'  // Fixed: Removed duplicate /api prefix
};
// Add token thresholds
export const TOKEN_THRESHOLDS = {
  RESEARCH_SUMMARIZATION: 2000,
  CONTENT_GENERATION: 1000
};