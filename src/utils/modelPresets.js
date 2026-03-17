// src/utils/modelPresets.js - Model preset groups for simplified selection
/**
 * Pre-configured model presets for simplified user selection
 * Maintains all existing functionality while adding preset options
 */

/**
 * Model preset configurations
 * Each preset includes research and content models with descriptions
 */
export const MODEL_PRESETS = {
  balanced: {
    id: 'balanced',
    name: 'Balanced Performance',
    description: 'Best balance of cost and quality for everyday use',
    research: 'openai/gpt-4o-mini:online',
    content: 'deepseek/deepseek-chat-v3.1:free',
    icon: '⚖️',
    costIndicator: '$',
    performanceIndicator: '●●●○○'
  },
  performance: {
    id: 'performance',
    name: 'Maximum Performance',
    description: 'Highest quality results with advanced models',
    research: 'deepseek/deepseek-r1:free',
    content: 'qwen/qwen3-235b-a22b:free',
    icon: '🚀',
    costIndicator: '$$$',
    performanceIndicator: '●●●●●'
  },
  economy: {
    id: 'economy',
    name: 'Cost Optimized',
    description: 'Most economical option for high-volume tasks',
    research: 'openai/gpt-4o-mini:online',
    content: 'meta-llama/llama-3.3-70b-instruct:free',
    icon: '💰',
    costIndicator: '$',
    performanceIndicator: '●●○○○'
  }
};

/**
 * Get preset by ID
 * @param {string} presetId - Preset ID
 * @returns {Object|null} Preset object or null if not found
 */
export const getModelPreset = (presetId) => {
  return MODEL_PRESETS[presetId] || null;
};

/**
 * Get all available presets
 * @returns {Array} Array of preset objects
 */
export const getAllModelPresets = () => {
  return Object.values(MODEL_PRESETS);
};

/**
 * Check if a preset ID is valid
 * @param {string} presetId - Preset ID to validate
 * @returns {boolean} True if valid
 */
export const isValidModelPreset = (presetId) => {
  return Object.keys(MODEL_PRESETS).includes(presetId);
};

/**
 * Convert preset to toneAndModels format
 * @param {string} presetId - Preset ID
 * @returns {Object} toneAndModels compatible object
 */
export const presetToToneAndModels = (presetId) => {
  const preset = getModelPreset(presetId);
  if (!preset) {
return null;
}

  return {
    researchModel: preset.research,
    contentModel: preset.content
    // Note: tone is handled separately as it's user-specific
  };
};

/**
 * Check if current toneAndModels matches a preset
 * @param {Object} toneAndModels - Current toneAndModels object
 * @returns {string|null} Preset ID or null if no match
 */
export const getMatchingPreset = (toneAndModels) => {
  if (!toneAndModels) {
return null;
}

  const { researchModel, contentModel } = toneAndModels;

  // Find preset that matches both models
  for (const [presetId, preset] of Object.entries(MODEL_PRESETS)) {
    if (preset.research === researchModel && preset.content === contentModel) {
      return presetId;
    }
  }

  return null;
};

/**
 * Get recommended preset based on user preferences
 * @param {Object} userPreferences - User preference data
 * @returns {string} Recommended preset ID
 */
export const getRecommendedPreset = (userPreferences) => {
  // Simple recommendation logic - can be enhanced based on user data
  if (!userPreferences) {
return 'balanced';
}

  // For now, default to balanced as it's the best all-around option
  return 'balanced';
};

/**
 * Apply preset to toneAndModels object
 * @param {Object} currentToneAndModels - Current toneAndModels
 * @param {string} presetId - Preset ID to apply
 * @returns {Object} Updated toneAndModels object
 */
export const applyModelPreset = (currentToneAndModels, presetId) => {
  const preset = getModelPreset(presetId);
  if (!preset) {
return currentToneAndModels;
}

  return {
    ...currentToneAndModels,
    researchModel: preset.research,
    contentModel: preset.content
  };
};

/**
 * Legacy compatibility - maintain existing individual model selection
 * This ensures all existing functionality continues to work
 */
export const LEGACY_MODEL_SELECTION = {
  // Individual model selection is always available
  isIndividualSelectionSupported: true,

  // Fallback models for when no preset is selected
  fallbackModels: {
    research: 'openai/gpt-4o-mini:online',
    content: 'deepseek/deepseek-chat-v3.1:free'
  }
};

/**
 * Preset validation utilities
 */
export const PRESET_VALIDATION = {
  /**
   * Validate preset configuration
   * @param {Object} preset - Preset to validate
   * @returns {boolean} True if valid
   */
  isValidPreset: (preset) => {
    return preset &&
           preset.id &&
           preset.name &&
           preset.research &&
           preset.content &&
           preset.research.includes('/') &&
           preset.content.includes('/');
  },

  /**
   * Check if preset models are available
   * @param {Object} preset - Preset to check
   * @param {Array} availableModels - Available models from API
   * @returns {boolean} True if all models are available
   */
  arePresetModelsAvailable: (preset, availableModels) => {
    if (!availableModels || !Array.isArray(availableModels)) {
return true;
} // Assume available if can't check

    const researchAvailable = availableModels.some(m => m.id === preset.research);
    const contentAvailable = availableModels.some(m => m.id === preset.content);

    return researchAvailable && contentAvailable;
  }
};

export default {
  MODEL_PRESETS,
  getModelPreset,
  getAllModelPresets,
  isValidModelPreset,
  presetToToneAndModels,
  getMatchingPreset,
  getRecommendedPreset,
  applyModelPreset,
  LEGACY_MODEL_SELECTION,
  PRESET_VALIDATION
};