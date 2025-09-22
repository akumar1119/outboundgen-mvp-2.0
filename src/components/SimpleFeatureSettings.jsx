// src/components/SimpleFeatureSettings.jsx
import React from 'react';
import { useFeatureToggle, FEATURES, FeatureToggle } from '../hooks/useFeatureToggle.jsx';

const SimpleFeatureSettings = () => {
  const { 
    featureStates, 
    getEnabledFeatures, 
    resetAllFeatures, 
    enableAllFeatures 
  } = useFeatureToggle();

  const enabledCount = getEnabledFeatures().length;
  const totalFeatures = Object.values(FEATURES).length;

  const featureDescriptions = {
    [FEATURES.NEW_RESEARCH_CRITERIA]: {
      label: 'New 4-Field Research',
      description: 'Use simplified 4-field research criteria instead of 9 fields'
    },
    [FEATURES.HISTORY_SIDEBAR]: {
      label: 'History Sidebar',
      description: 'Show research and generation history in a sidebar'
    },
    [FEATURES.SETTINGS_PAGE]: {
      label: 'Settings Page',
      description: 'Enable comprehensive settings page'
    },
    [FEATURES.ENHANCED_REGENERATION]: {
      label: 'Enhanced Regeneration',
      description: 'AI-powered regeneration with learning patterns'
    },
    [FEATURES.PAIN_POINT_EXTRACTION]: {
      label: 'Pain Point Extraction',
      description: 'Automatically extract pain points from research'
    },
    [FEATURES.BATCH_PROCESSING_ENHANCEMENTS]: {
      label: 'Batch Processing',
      description: 'Enhanced batch processing capabilities'
    },
    [FEATURES.ANALYTICS_DASHBOARD]: {
      label: 'Analytics Dashboard',
      description: 'Show usage analytics and insights'
    },
    [FEATURES.PASTE_RESEARCH_ENHANCEMENTS]: {
      label: 'Paste Research',
      description: 'Enhanced paste research functionality'
    }
  };

  return (
    <div className="simple-feature-settings p-6 bg-white rounded-lg shadow-md">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Feature Settings</h2>
        <p className="text-gray-600">
          Toggle features on/off. Currently {enabledCount} of {totalFeatures} features enabled.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="mb-6 flex space-x-4">
        <button
          onClick={enableAllFeatures}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Enable All Features
        </button>
        <button
          onClick={resetAllFeatures}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Reset All (Disable)
        </button>
      </div>

      {/* Feature Toggles */}
      <div className="space-y-4">
        {Object.values(FEATURES).map((featureName) => {
          const desc = featureDescriptions[featureName];
          return (
            <FeatureToggle
              key={featureName}
              featureName={featureName}
              label={desc.label}
              description={desc.description}
            />
          );
        })}
      </div>

      {/* Status Summary */}
      <div className="mt-6 p-4 bg-gray-50 rounded">
        <h3 className="font-semibold mb-2">Current Status:</h3>
        <div className="space-y-1">
          {Object.values(FEATURES).map((featureName) => {
            const desc = featureDescriptions[featureName];
            const isEnabled = featureStates[featureName];
            return (
              <div key={featureName} className="flex justify-between text-sm">
                <span>{desc.label}:</span>
                <span className={isEnabled ? 'text-green-600' : 'text-gray-500'}>
                  {isEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-6 p-4 bg-blue-50 rounded">
        <h3 className="font-semibold mb-2 text-blue-800">How to Use:</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Toggle individual features on/off as needed</li>
          <li>• Enable All Features to test everything at once</li>
          <li>• Reset All to go back to original system</li>
          <li>• Changes are saved automatically</li>
          <li>• If something breaks, disable the feature to revert</li>
        </ul>
      </div>
    </div>
  );
};

export default SimpleFeatureSettings;