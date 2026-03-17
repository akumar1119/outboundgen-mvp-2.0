// src/utils/setupUtils.js

/**
 * Setup completion utilities for first-time user experience
 */

const SETUP_COMPLETE_KEY = 'outboundgen_setup_complete';

/**
 * Check if the user has completed the initial setup
 * @returns {boolean} True if setup is complete
 */
export const isSetupComplete = () => {
  if (typeof window === 'undefined') {
return true;
} // SSR safety
  return localStorage.getItem(SETUP_COMPLETE_KEY) === 'true';
};

/**
 * Mark the setup as complete
 */
export const markSetupComplete = () => {
  if (typeof window === 'undefined') {
return;
} // SSR safety
  localStorage.setItem(SETUP_COMPLETE_KEY, 'true');
};

/**
 * Reset setup completion (for testing or debugging)
 */
export const resetSetupCompletion = () => {
  if (typeof window === 'undefined') {
return;
} // SSR safety
  localStorage.removeItem(SETUP_COMPLETE_KEY);
};

/**
 * Check if setup should be shown (not completed and not previously dismissed)
 * @returns {boolean} True if setup modal should be shown
 */
export const shouldShowSetupModal = () => {
  return !isSetupComplete();
};

/**
 * Get setup completion status for debugging
 * @returns {Object} Setup status information
 */
export const getSetupStatus = () => {
  if (typeof window === 'undefined') {
    return {
      isComplete: true,
      hasKey: false,
      canAccessStorage: false
    };
  }

  try {
    const hasKey = localStorage.getItem(SETUP_COMPLETE_KEY) !== null;
    const isComplete = localStorage.getItem(SETUP_COMPLETE_KEY) === 'true';

    return {
      isComplete,
      hasKey,
      canAccessStorage: true,
      key: SETUP_COMPLETE_KEY
    };
  } catch (error) {
    return {
      isComplete: true,
      hasKey: false,
      canAccessStorage: false,
      error: error.message
    };
  }
};