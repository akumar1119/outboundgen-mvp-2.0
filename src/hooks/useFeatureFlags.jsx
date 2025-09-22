// src/hooks/useFeatureFlags.jsx
import { useState, useEffect, useCallback } from 'react';

// Feature definitions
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

// Feature configurations
export const FEATURE_CONFIG = {
  [FEATURES.NEW_RESEARCH_CRITERIA]: {
    name: 'New 4-Field Research Criteria',
    description: 'Simplified research criteria with 4 essential fields',
    category: 'research',
    defaultValue: false,
    rolloutPercentage: 0, // Start with 0% for controlled rollout
    dependencies: [],
    requiredPermissions: []
  },
  [FEATURES.HISTORY_SIDEBAR]: {
    name: 'History Sidebar',
    description: 'Research history and content generation history in sidebar',
    category: 'ui',
    defaultValue: false,
    rolloutPercentage: 0,
    dependencies: [FEATURES.NEW_RESEARCH_CRITERIA],
    requiredPermissions: []
  },
  [FEATURES.SETTINGS_PAGE]: {
    name: 'Settings Page',
    description: 'Comprehensive settings page for configuration',
    category: 'ui',
    defaultValue: false,
    rolloutPercentage: 0,
    dependencies: [],
    requiredPermissions: []
  },
  [FEATURES.ENHANCED_REGENERATION]: {
    name: 'Enhanced Regeneration',
    description: 'AI-powered regeneration with learning patterns',
    category: 'ai',
    defaultValue: false,
    rolloutPercentage: 0,
    dependencies: [FEATURES.NEW_RESEARCH_CRITERIA],
    requiredPermissions: []
  },
  [FEATURES.PAIN_POINT_EXTRACTION]: {
    name: 'Pain Point Extraction',
    description: 'Automatic extraction of pain points from research',
    category: 'ai',
    defaultValue: false,
    rolloutPercentage: 0,
    dependencies: [FEATURES.NEW_RESEARCH_CRITERIA],
    requiredPermissions: []
  },
  [FEATURES.BATCH_PROCESSING_ENHANCEMENTS]: {
    name: 'Batch Processing Enhancements',
    description: 'Enhanced batch processing with new criteria',
    category: 'processing',
    defaultValue: false,
    rolloutPercentage: 0,
    dependencies: [FEATURES.NEW_RESEARCH_CRITERIA],
    requiredPermissions: []
  },
  [FEATURES.ANALYTICS_DASHBOARD]: {
    name: 'Analytics Dashboard',
    description: 'Enhanced analytics dashboard with new metrics',
    category: 'analytics',
    defaultValue: false,
    rolloutPercentage: 0,
    dependencies: [],
    requiredPermissions: []
  },
  [FEATURES.PASTE_RESEARCH_ENHANCEMENTS]: {
    name: 'Paste Research Enhancements',
    description: 'Enhanced paste research with new criteria support',
    category: 'research',
    defaultValue: false,
    rolloutPercentage: 0,
    dependencies: [FEATURES.NEW_RESEARCH_CRITERIA],
    requiredPermissions: []
  }
};

// Simple hash function for user segmentation
const simpleHash = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
};

// Get user identifier for segmentation
const getUserId = () => {
  // Try to get from localStorage first
  const storedUserId = localStorage.getItem('featureFlagUserId');
  if (storedUserId) {
    return storedUserId;
  }
  
  // Generate new user ID if not exists
  const newUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  localStorage.setItem('featureFlagUserId', newUserId);
  return newUserId;
};

// Check if user is in rollout percentage
const isInRollout = (userId, featureConfig) => {
  const hash = simpleHash(`${userId}_${featureConfig.name}`);
  const normalizedHash = hash % 100;
  return normalizedHash < featureConfig.rolloutPercentage;
};

// Check if feature dependencies are enabled
const checkDependencies = (featureName, enabledFeatures, featureConfigs) => {
  const config = featureConfigs[featureName];
  if (!config || !config.dependencies) {
    return true;
  }
  
  return config.dependencies.every(dep => enabledFeatures[dep]);
};

// Check if user has required permissions
const checkPermissions = (featureConfig, userPermissions) => {
  if (!featureConfig.requiredPermissions || featureConfig.requiredPermissions.length === 0) {
    return true;
  }
  
  return featureConfig.requiredPermissions.every(permission => 
    userPermissions.includes(permission)
  );
};

// Feature flag hook
export const useFeatureFlags = (userPermissions = []) => {
  const [featureStates, setFeatureStates] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const userId = getUserId();
  
  // Load feature flags from localStorage and server
  useEffect(() => {
    const loadFeatureFlags = async () => {
      try {
        setIsLoading(true);
        
        // First load from localStorage for immediate feedback
        const localFlags = localStorage.getItem('featureFlags');
        let enabledFeatures = {};
        
        if (localFlags) {
          enabledFeatures = JSON.parse(localFlags);
        }
        
        // Check server for remote configuration (in a real app, this would be an API call)
        // For now, we'll use localStorage as the source of truth
        
        // Calculate final feature states
        const finalStates = {};
        
        Object.entries(FEATURE_CONFIG).forEach(([featureName, config]) => {
          // Check if feature is explicitly enabled/disabled in localStorage
          const isExplicitlySet = enabledFeatures.hasOwnProperty(featureName);
          const explicitlyEnabled = enabledFeatures[featureName];
          
          // Check if user is in rollout percentage
          const inRollout = isInRollout(userId, config);
          
          // Check dependencies
          const dependenciesMet = checkDependencies(featureName, enabledFeatures, FEATURE_CONFIG);
          
          // Check permissions
          const hasPermissions = checkPermissions(config, userPermissions);
          
          // Determine final state
          let isEnabled;
          if (isExplicitlySet) {
            // If explicitly set, use that value
            isEnabled = explicitlyEnabled;
          } else {
            // Otherwise, use rollout logic
            isEnabled = inRollout && dependenciesMet && hasPermissions;
          }
          
          finalStates[featureName] = {
            isEnabled,
            isInRollout: inRollout,
            dependenciesMet,
            hasPermissions,
            config,
            lastUpdated: new Date().toISOString()
          };
        });
        
        setFeatureStates(finalStates);
        setError(null);
        
      } catch (err) {
        console.error('Error loading feature flags:', err);
        setError('Failed to load feature flags');
        
        // Fallback to default values
        const fallbackStates = {};
        Object.entries(FEATURE_CONFIG).forEach(([featureName, config]) => {
          fallbackStates[featureName] = {
            isEnabled: config.defaultValue,
            isInRollout: false,
            dependenciesMet: true,
            hasPermissions: true,
            config,
            lastUpdated: new Date().toISOString()
          };
        });
        setFeatureStates(fallbackStates);
        
      } finally {
        setIsLoading(false);
      }
    };
    
    loadFeatureFlags();
  }, [userId, JSON.stringify(userPermissions)]);
  
  // Enable feature
  const enableFeature = useCallback((featureName) => {
    if (!FEATURE_CONFIG[featureName]) {
      console.error(`Unknown feature: ${featureName}`);
      return;
    }
    
    try {
      const currentFlags = JSON.parse(localStorage.getItem('featureFlags') || '{}');
      currentFlags[featureName] = true;
      localStorage.setItem('featureFlags', JSON.stringify(currentFlags));
      
      // Update state
      setFeatureStates(prev => ({
        ...prev,
        [featureName]: {
          ...prev[featureName],
          isEnabled: true,
          lastUpdated: new Date().toISOString()
        }
      }));
      
      // Track analytics (in a real app, this would send to analytics service)
      console.log(`Feature enabled: ${featureName}`);
      
    } catch (err) {
      console.error('Error enabling feature:', err);
    }
  }, []);
  
  // Disable feature
  const disableFeature = useCallback((featureName) => {
    if (!FEATURE_CONFIG[featureName]) {
      console.error(`Unknown feature: ${featureName}`);
      return;
    }
    
    try {
      const currentFlags = JSON.parse(localStorage.getItem('featureFlags') || '{}');
      currentFlags[featureName] = false;
      localStorage.setItem('featureFlags', JSON.stringify(currentFlags));
      
      // Update state
      setFeatureStates(prev => ({
        ...prev,
        [featureName]: {
          ...prev[featureName],
          isEnabled: false,
          lastUpdated: new Date().toISOString()
        }
      }));
      
      // Track analytics
      console.log(`Feature disabled: ${featureName}`);
      
    } catch (err) {
      console.error('Error disabling feature:', err);
    }
  }, []);
  
  // Reset to default
  const resetFeature = useCallback((featureName) => {
    if (!FEATURE_CONFIG[featureName]) {
      console.error(`Unknown feature: ${featureName}`);
      return;
    }
    
    try {
      const currentFlags = JSON.parse(localStorage.getItem('featureFlags') || '{}');
      delete currentFlags[featureName];
      localStorage.setItem('featureFlags', JSON.stringify(currentFlags));
      
      // Recalculate state based on rollout
      const config = FEATURE_CONFIG[featureName];
      const inRollout = isInRollout(userId, config);
      const dependenciesMet = checkDependencies(featureName, currentFlags, FEATURE_CONFIG);
      const hasPermissions = checkPermissions(config, userPermissions);
      
      setFeatureStates(prev => ({
        ...prev,
        [featureName]: {
          ...prev[featureName],
          isEnabled: inRollout && dependenciesMet && hasPermissions,
          isInRollout: inRollout,
          dependenciesMet,
          hasPermissions,
          lastUpdated: new Date().toISOString()
        }
      }));
      
      console.log(`Feature reset: ${featureName}`);
      
    } catch (err) {
      console.error('Error resetting feature:', err);
    }
  }, [userId, JSON.stringify(userPermissions)]);
  
  // Set rollout percentage
  const setRolloutPercentage = useCallback((featureName, percentage) => {
    if (!FEATURE_CONFIG[featureName]) {
      console.error(`Unknown feature: ${featureName}`);
      return;
    }
    
    if (percentage < 0 || percentage > 100) {
      console.error('Rollout percentage must be between 0 and 100');
      return;
    }
    
    try {
      // Update config
      FEATURE_CONFIG[featureName].rolloutPercentage = percentage;
      
      // Save to localStorage for persistence
      localStorage.setItem('featureFlagConfigs', JSON.stringify(FEATURE_CONFIG));
      
      // Recalculate state for all users
      const currentFlags = JSON.parse(localStorage.getItem('featureFlags') || '{}');
      const inRollout = isInRollout(userId, FEATURE_CONFIG[featureName]);
      const dependenciesMet = checkDependencies(featureName, currentFlags, FEATURE_CONFIG);
      const hasPermissions = checkPermissions(FEATURE_CONFIG[featureName], userPermissions);
      
      setFeatureStates(prev => ({
        ...prev,
        [featureName]: {
          ...prev[featureName],
          isEnabled: inRollout && dependenciesMet && hasPermissions,
          isInRollout: inRollout,
          lastUpdated: new Date().toISOString()
        }
      }));
      
      console.log(`Rollout percentage set for ${featureName}: ${percentage}%`);
      
    } catch (err) {
      console.error('Error setting rollout percentage:', err);
    }
  }, [userId, JSON.stringify(userPermissions)]);
  
  // Get feature info
  const getFeatureInfo = useCallback((featureName) => {
    return featureStates[featureName] || null;
  }, [featureStates]);
  
  // Get all enabled features
  const getEnabledFeatures = useCallback(() => {
    return Object.entries(featureStates)
      .filter(([_, state]) => state.isEnabled)
      .map(([name, _]) => name);
  }, [featureStates]);
  
  // Get features by category
  const getFeaturesByCategory = useCallback((category) => {
    return Object.entries(featureStates)
      .filter(([name, state]) => state.config?.category === category)
      .reduce((acc, [name, state]) => {
        acc[name] = state;
        return acc;
      }, {});
  }, [featureStates]);
  
  return {
    // Feature states
    featureStates,
    isLoading,
    error,
    
    // Feature checks
    isFeatureEnabled: (featureName) => featureStates[featureName]?.isEnabled || false,
    getFeatureInfo,
    getEnabledFeatures,
    getFeaturesByCategory,
    
    // Feature management
    enableFeature,
    disableFeature,
    resetFeature,
    setRolloutPercentage,
    
    // Feature definitions
    FEATURES,
    FEATURE_CONFIG
  };
};

// Higher-order component for feature gating
export const withFeatureFlag = (featureName, fallbackComponent = null) => {
  return (WrappedComponent) => {
    const FeatureFlaggedComponent = (props) => {
      const { isFeatureEnabled } = useFeatureFlags();
      
      if (!isFeatureEnabled(featureName)) {
        return fallbackComponent || null;
      }
      
      return <WrappedComponent {...props} />;
    };
    
    FeatureFlaggedComponent.displayName = `FeatureFlagged(${WrappedComponent.displayName || WrappedComponent.name})`;
    return FeatureFlaggedComponent;
  };
};

// Feature flag hook for easy usage
export const useFeatureFlag = (featureName) => {
  const { isFeatureEnabled, getFeatureInfo } = useFeatureFlags();
  
  return {
    isEnabled: isFeatureEnabled(featureName),
    featureInfo: getFeatureInfo(featureName),
    featureName
  };
};

export default useFeatureFlags;