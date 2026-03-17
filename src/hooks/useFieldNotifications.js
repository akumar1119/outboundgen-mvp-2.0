// src/hooks/useFieldNotifications.js
import { useCallback } from 'react';
import { toast } from '../components/ui/use-toast.jsx';
import { useUnifiedSettingsStore } from '../stores/UnifiedSettingsStore.js';

/**
 * Hook for providing context-aware notifications about missing fields
 * Designed to guide first-time users to complete required settings
 */
export const useFieldNotifications = () => {
  const { getMissingFields, hasEmptyResearchFields, hasEmptyModelsField } = useUnifiedSettingsStore();

  /**
   * Show notification for missing fields when user attempts to generate content
   * Returns true if fields are missing and notification was shown, false if ready to proceed
   */
  const showMissingFieldsNotification = useCallback(() => {
    const missingFields = getMissingFields();

    if (missingFields.type === 'none') {
      return false; // No missing fields, ready to proceed
    }

    // Show appropriate notification based on what's missing
    toast({
      title: "Complete Your Setup",
      description: missingFields.message,
      variant: "default",
      duration: 4000,
      action: missingFields.type !== 'none' && (
        <div className="text-xs text-cyan-400 mt-1">
          {missingFields.type === 'both' && "Configure both Research Criteria and AI Models"}
          {missingFields.type === 'models' && "Select your AI Models in Settings"}
          {missingFields.type === 'research' && "Set up your research criteria in Settings"}
        </div>
      )
    });

    return true; // Missing fields found, notification shown
  }, [getMissingFields]);

  /**
   * Check if user is ready to generate content
   * Returns { isReady: boolean, missingFields: object }
   */
  const checkReadiness = useCallback(() => {
    const missingFields = getMissingFields();
    const isReady = missingFields.type === 'none';

    return {
      isReady,
      missingFields,
      hasEmptyResearch: hasEmptyResearchFields(),
      hasEmptyModels: hasEmptyModelsField()
    };
  }, [getMissingFields, hasEmptyResearchFields, hasEmptyModelsField]);

  /**
   * Show guidance notification for first-time users
   * Only shows if both research and AI models are empty (likely first-time user)
   */
  const showFirstTimeUserGuidance = useCallback(() => {
    const missingFields = getMissingFields();

    if (missingFields.type === 'both') {
      toast({
        title: "Welcome! Let's Get You Set Up",
        description: "To get started, you'll need to configure your research criteria and AI models.",
        variant: "default",
        duration: 6000,
        action: (
          <div className="text-xs text-cyan-400 mt-1">
            Visit the Settings page to configure your preferences
          </div>
        ),
      });
    }
  }, [getMissingFields]);

  return {
    showMissingFieldsNotification,
    checkReadiness,
    showFirstTimeUserGuidance,
    // Expose individual checks for components that need them
    hasEmptyResearchFields,
    hasEmptyModelsField,
    getMissingFields
  };
};

export default useFieldNotifications;
