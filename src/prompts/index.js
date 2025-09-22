// src/prompts/index.js
// Centralized exports for all prompt modules

// Import all prompt modules
import singleEmailPromptFn from './singleEmailPrompt.js';
import callScriptPromptFn from './callScriptPrompt.js';
import linkedinInMailPromptFn from './linkedinInMailPrompt.js';
import cadenceEmailPromptFn from './cadenceEmailPrompt.js';

// Export named constants
export const SINGLE_EMAIL_PROMPT = singleEmailPromptFn;
export const CALL_SCRIPT_PROMPT = callScriptPromptFn;
export const LINKEDIN_INMAIL_PROMPT = linkedinInMailPromptFn;
export const CADENCE_EMAIL_PROMPT = cadenceEmailPromptFn;

// Export default functions
export { default as singleEmailPrompt } from './singleEmailPrompt.js';
export { default as callScriptPrompt } from './callScriptPrompt.js';
export { default as linkedinInMailPrompt } from './linkedinInMailPrompt.js';
export { default as cadenceEmailPrompt } from './cadenceEmailPrompt.js';

// Default export object containing all prompts for easy import
export default {
  singleEmail: singleEmailPromptFn,
  callScript: callScriptPromptFn,
  linkedinInMail: linkedinInMailPromptFn,
  cadenceEmail: cadenceEmailPromptFn
};

// Convenience exports for common usage patterns
export const PROMPTS = {
  SINGLE_EMAIL: singleEmailPromptFn,
  CALL_SCRIPT: callScriptPromptFn,
  LINKEDIN_INMAIL: linkedinInMailPromptFn,
  CADENCE_EMAIL: cadenceEmailPromptFn
};

// Prompt type constants for type safety
export const PROMPT_TYPES = {
  SINGLE_EMAIL: 'singleEmail',
  CALL_SCRIPT: 'callScript',
  LINKEDIN_INMAIL: 'linkedinInMail',
  CADENCE_EMAIL: 'cadenceEmail'
};

// Helper function to get prompt by type
export const getPrompt = (type) => {
  switch (type) {
    case PROMPT_TYPES.SINGLE_EMAIL:
      return singleEmailPromptFn;
    case PROMPT_TYPES.CALL_SCRIPT:
      return callScriptPromptFn;
    case PROMPT_TYPES.LINKEDIN_INMAIL:
      return linkedinInMailPromptFn;
    case PROMPT_TYPES.CADENCE_EMAIL:
      return cadenceEmailPromptFn;
    default:
      throw new Error(`Unknown prompt type: ${type}`);
  }
};