// src/config/index.js - Backward Compatible Configuration System

// Define default constants dynamically to avoid circular dependency
const getDefaultModels = () => {
  try {
    // Try to load from models.json configuration with consistent fallbacks
    if (typeof window !== 'undefined' && window.defaultModels) {
      return {
        CONTENT_GENERATION: window.defaultModels.content || 'deepseek/deepseek-chat-v3.1:free',
        RESEARCH: window.defaultModels.research || 'openai/gpt-4o-mini:online',
        QUICK_RESEARCH: window.defaultModels.quickResearch || 'openai/gpt-4o-mini:online'
      };
    }
    return {
      CONTENT_GENERATION: 'deepseek/deepseek-chat-v3.1:free',
      RESEARCH: 'openai/gpt-4o-mini:online',
      QUICK_RESEARCH: 'openai/gpt-4o-mini:online'
    };
  } catch (error) {
    return {
      CONTENT_GENERATION: 'deepseek/deepseek-chat-v3.1:free',
      RESEARCH: 'openai/gpt-4o-mini:online',
      QUICK_RESEARCH: 'openai/gpt-4o-mini:online'
    };
  }
};

const DEFAULT_MODEL_NAMES = getDefaultModels();

const DEFAULT_TONE_INSTRUCTIONS = {
  professional: "Write in a professional, formal tone suitable for business communication. Use industry-appropriate terminology and maintain a respectful, polished demeanor.",
  casual: "Write in a casual, friendly tone. Use conversational language and a relaxed style that feels natural and approachable.",
  persuasive: "Write in a persuasive tone that encourages action. Use compelling language, clear benefits, and strategic calls-to-action.",
  informative: "Write in an informative, educational tone. Focus on clarity, accuracy, and providing valuable insights to the reader.",
  enthusiastic: "Write in an enthusiastic, energetic tone. Use vibrant language and convey excitement about the topic or opportunity."
};

const DEFAULT_API_ENDPOINTS = {
  GENERATE: '/api/generate',
  RESEARCH: '/api/research',
  SUMMARIZE: '/api/research/summary'
};

class ConfigManager {
  constructor() {
    this.config = this.initializeConfig();
  }

  initializeConfig() {
    return {
      // Use default constants for backward compatibility
      models: {
        research: {
          default: DEFAULT_MODEL_NAMES.RESEARCH,
          fallback: DEFAULT_MODEL_NAMES.RESEARCH,
          options: [
            DEFAULT_MODEL_NAMES.RESEARCH,
            DEFAULT_MODEL_NAMES.CONTENT_GENERATION,
            'openai/gpt-3.5-turbo',
            'openai/gpt-4',
            'openai/gpt-4-turbo',
            'meta-llama/llama-3.3-70b-instruct:free'
          ]
        },
        quickResearch: {
          default: DEFAULT_MODEL_NAMES.QUICK_RESEARCH,
          fallback: DEFAULT_MODEL_NAMES.QUICK_RESEARCH,
          options: [
            DEFAULT_MODEL_NAMES.QUICK_RESEARCH,
            DEFAULT_MODEL_NAMES.RESEARCH,
            DEFAULT_MODEL_NAMES.CONTENT_GENERATION,
            'openai/gpt-3.5-turbo',
            'openai/gpt-4',
            'openai/gpt-4-turbo',
            'meta-llama/llama-3.3-70b-instruct:free'
          ]
        },
        content: {
          default: DEFAULT_MODEL_NAMES.CONTENT_GENERATION,
          fallback: DEFAULT_MODEL_NAMES.CONTENT_GENERATION,
          options: [
            DEFAULT_MODEL_NAMES.CONTENT_GENERATION,
            DEFAULT_MODEL_NAMES.RESEARCH,
            'openai/gpt-3.5-turbo',
            'openai/gpt-4',
            'openai/gpt-4-turbo',
            'meta-llama/llama-3.3-70b-instruct:free'
          ]
        }
      },
      api: {
        // Use default endpoints for compatibility
        endpoints: DEFAULT_API_ENDPOINTS,
        baseUrl: process.env.NODE_ENV === 'production'
          ? process.env.FRONTEND_URL || 'https://localhost:5001'
          : 'http://localhost:5001'
      },
      // Use default tone instructions
      tones: DEFAULT_TONE_INSTRUCTIONS
    };
  }

  // Get model with fallback - prevents hardcoded values
  getModel(type = 'content') {
    return this.config.models[type]?.default || this.config.models[type]?.fallback;
  }

  // Get model options for validation
  getModelOptions(type = 'content') {
    return this.config.models[type]?.options || [];
  }

  // Check if model is valid
  isValidModel(model, type = 'content') {
    return this.getModelOptions(type).includes(model);
  }

  // Get safe model with fallback
  getSafeModel(model, type = 'content') {
    return this.isValidModel(model, type) ? model : this.getModel(type);
  }

  // Get API endpoint
  getEndpoint(endpointName) {
    const endpoint = this.config.api.endpoints[endpointName];
    if (!endpoint) {
      console.warn(`Endpoint not found: ${endpointName}`);
      return endpointName;
    }
    return endpoint;
  }

  // Get full API URL
  getApiUrl(endpointName) {
    return `${this.config.api.baseUrl}/api${this.getEndpoint(endpointName)}`;
  }

  // Get tone instructions - maintains compatibility
  getToneInstructions() {
    return this.config.tones;
  }

  // Get validation functions to prevent infinite loops
  getValidators() {
    return {
      isString: (value) => typeof value === 'string',
      isNonEmptyString: (value) => typeof value === 'string' && value.length > 0,
      isValidModel: (model) => typeof model === 'string' && model.length > 0,
      isValidEndpoint: (endpoint) => typeof endpoint === 'string' && endpoint.startsWith('/'),
      hasRequiredFields: (obj, fields) =>
        obj && typeof obj === 'object' && fields.every(field => field in obj)
    };
  }
}

// Create singleton instance
export const config = new ConfigManager();

// Export utility functions for easy migration
export const getModel = (type = 'content') => config.getModel(type);
export const getSafeModel = (model, type = 'content') => config.getSafeModel(model, type);
export const getApiUrl = (endpointName) => config.getApiUrl(endpointName);
export const getToneInstructions = () => config.getToneInstructions();
export const { validators } = config;

// For debugging in development
if (process.env.NODE_ENV === 'development') {
  window.__CONFIG__ = config;
  console.log('🔧 Config system loaded. Access via window.__CONFIG__');
}