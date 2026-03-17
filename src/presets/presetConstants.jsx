// src/presets/presetConstants.js

export const PRESET_TYPES = {
  RESEARCH: 'research',
  PERSONA: 'persona'
};

export const DEFAULT_MODELS = {
  researchModel: 'deepseek/deepseek-r1:free',
  contentGenerationModel: 'deepseek/deepseek-chat-v3.1:free'
};

export const DEFAULT_TONE = 'Direct & Concise';

export const DEFAULT_RESEARCH_STRUCTURE = {
  productSolution: [],
  targetPersonas: [],
  valueFocus: [],
  competitiveContext: []
};

export const PRESET_VALIDATION = {
  MIN_NAME_LENGTH: 1,
  MAX_NAME_LENGTH: 50,
  ALLOWED_NAME_CHARS: /^[a-zA-Z0-9\s\-_()&]+$/,
  REQUIRED_FIELDS: {
    [PRESET_TYPES.RESEARCH]: ['productSolution', 'targetPersonas', 'valueFocus', 'competitiveContext'],
    [PRESET_TYPES.PERSONA]: ['name', 'role', 'company', 'targetRoles', 'decisionPriorities', 'valuePropositions']
  }
};

export const STORAGE_KEYS = {
  USER_CHANGED_MODELS: 'userChangedModels',
  SELECTED_TONE: 'selectedTone',
  RESEARCH_MODEL: 'researchModel',
  CONTENT_MODEL: 'contentModel',
  MANUAL_SAVE_IN_PROGRESS: 'manualSaveInProgress',
  DUMMY_MODE: 'dummyMode'
};