// src/hooks/useFeatureToggle.jsx
import { useState, useEffect, useCallback } from 'react';

// Simple feature definitions - just on/off switches
export const FEATURES = {
  NEW_RESEARCH_CRITERIA: 'newResearchCriteria',
  HISTORY_SIDEBAR: 'historySidebar',
  SETTINGS_PAGE: 'settingsPage',
  ENHANCED_REGENERATION: 'enhancedRegeneration',
  PAIN_POINT_EXTRACTION: 'painPointExtraction',
  BATCH_PROCESSING_ENHANCEMENTS: 'batchProcessingEnhancements',
  ANALYTICS_DASHBOARD: 'analyticsDashboard',
  PASTE_RESEARCH_ENHANCEMENTS: 'pasteResearchEnhancements'
};

// Simple feature toggle hook
export const useFeatureToggle = () => {
  const [featureStates, setFeatureStates] = useState({});

  // Load feature states from localStorage on mount
  useEffect(() => {
    try {
      const savedStates = localStorage.getItem('featureToggleStates');
      if (savedStates) {
        setFeatureStates(JSON.parse(savedStates));
      }
    } catch (error) {
      console.error('Error loading feature states:', error);
    }
  }, []);

  // Save feature states to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('featureToggleStates', JSON.stringify(featureStates));
    } catch (error) {
      console.error('Error saving feature states:', error);
    }
  }, [featureStates]);

  // Enable a feature
  const enableFeature = useCallback((featureName) => {
    if (!Object.values(FEATURES).includes(featureName)) {
      console.error(`Unknown feature: ${featureName}`);
      return;
    }
    
    setFeatureStates(prev => ({
      ...prev,
      [featureName]: true
    }));
    
    console.log(`Feature enabled: ${featureName}`);
  }, []);

  // Disable a feature
  const disableFeature = useCallback((featureName) => {
    if (!Object.values(FEATURES).includes(featureName)) {
      console.error(`Unknown feature: ${featureName}`);
      return;
    }
    
    setFeatureStates(prev => ({
      ...prev,
      [featureName]: false
    }));
    
    console.log(`Feature disabled: ${featureName}`);
  }, []);

  // Toggle a feature
  const toggleFeature = useCallback((featureName) => {
    if (!Object.values(FEATURES).includes(featureName)) {
      console.error(`Unknown feature: ${featureName}`);
      return;
    }
    
    setFeatureStates(prev => ({
      ...prev,
      [featureName]: !prev[featureName]
    }));
    
    console.log(`Feature toggled: ${featureName}`);
  }, []);

  // Check if a feature is enabled
  const isFeatureEnabled = useCallback((featureName) => {
    return !!featureStates[featureName];
  }, [featureStates]);

  // Get all enabled features
  const getEnabledFeatures = useCallback(() => {
    return Object.entries(featureStates)
      .filter(([, enabled]) => enabled)
      .map(([name]) => name);
  }, [featureStates]);

  // Reset all features to default (all disabled)
  const resetAllFeatures = useCallback(() => {
    setFeatureStates({});
    localStorage.removeItem('featureToggleStates');
    console.log('All features reset to default');
  }, []);

  // Enable all features (for testing)
  const enableAllFeatures = useCallback(() => {
    const allEnabled = Object.values(FEATURES).reduce((acc, feature) => {
      acc[feature] = true;
      return acc;
    }, {});
    
    setFeatureStates(allEnabled);
    console.log('All features enabled');
  }, []);

  return {
    // State
    featureStates,
    
    // Feature checks
    isFeatureEnabled,
    getEnabledFeatures,
    
    // Feature controls
    enableFeature,
    disableFeature,
    toggleFeature,
    resetAllFeatures,
    enableAllFeatures,
    
    // Feature definitions
    FEATURES
  };
};

// Simple toggle component for UI
export const FeatureToggle = ({ featureName, label, description }) => {
  const { isFeatureEnabled, toggleFeature } = useFeatureToggle();

  return (
    <div className="feature-toggle-item">
      <label className="flex items-center space-x-3 cursor-pointer">
        <input
          type="checkbox"
          checked={isFeatureEnabled(featureName)}
          onChange={() => toggleFeature(featureName)}
          className="form-checkbox h-5 w-5 text-blue-600"
        />
        <div>
          <div className="font-medium">{label}</div>
          {description && (
            <div className="text-sm text-gray-500">{description}</div>
          )}
        </div>
      </label>
    </div>
  );
};

// Higher-order component for feature gating
export const withFeatureToggle = (featureName, fallbackComponent = null) => {
  return (WrappedComponent) => {
    const FeatureToggledComponent = (props) => {
      const { isFeatureEnabled } = useFeatureToggle();
      
      if (!isFeatureEnabled(featureName)) {
        return fallbackComponent || null;
      }
      
      return <WrappedComponent {...props} />;
    };
    
    FeatureToggledComponent.displayName = `FeatureToggled(${WrappedComponent.displayName || WrappedComponent.name})`;
    return FeatureToggledComponent;
  };
};

// Simple hook for single feature
export const useFeature = (featureName) => {
  const { isFeatureEnabled, enableFeature, disableFeature, toggleFeature } = useFeatureToggle();
  
  return {
    isEnabled: isFeatureEnabled(featureName),
    enable: () => enableFeature(featureName),
    disable: () => disableFeature(featureName),
    toggle: () => toggleFeature(featureName),
    featureName
  };
};

export default useFeatureToggle;