// src/stores/UnifiedSettingsStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Utility function for deep object comparison
const deepEqual = (obj1, obj2) => {
  return JSON.stringify(obj1) === JSON.stringify(obj2);
};

// Utility function for deep object comparison with special handling for arrays
const structuredEqual = (obj1, obj2) => {
  // Handle null/undefined
  if (obj1 === obj2) return true;
  if (!obj1 || !obj2) return false;

  // Handle arrays with deep comparison
  if (Array.isArray(obj1) && Array.isArray(obj2)) {
    if (obj1.length !== obj2.length) return false;
    return obj1.every((item, index) => deepEqual(item, obj2[index]));
  }

  // Handle objects
  if (typeof obj1 === 'object' && typeof obj2 === 'object') {
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);

    if (keys1.length !== keys2.length) return false;

    return keys1.every(key => {
      // Special handling for structuredFields arrays
      if (key === 'structuredFields' && Array.isArray(obj1[key]) && Array.isArray(obj2[key])) {
        return structuredEqual(obj1[key], obj2[key]);
      }
      return deepEqual(obj1[key], obj2[key]);
    });
  }

  // Handle primitives
  return obj1 === obj2;
};

// Tab completion validation functions
const validateResearchTab = (researchData) => {
  const structuredFields = researchData.structuredFields || {};

  // Check if ALL fields have meaningful data
  return Object.keys(structuredFields).every(key => {
    const field = structuredFields[key];

    // All fields are now arrays (productSolution changed from string to array)
    return Array.isArray(field) && field.length > 0 && field.some(item => item && item.trim());
  });
};

const validatePersonalTab = (personaData) => {
  // Check for required persona fields
  const hasName = personaData.name && personaData.name.trim();
  const hasCompany = personaData.company && personaData.company.trim();
  const hasRole = personaData.role && personaData.role.trim();
  const hasTargetRoles = personaData.targetRoles && Array.isArray(personaData.targetRoles) && personaData.targetRoles.length > 0 && personaData.targetRoles[0].trim();

  return !!(hasName && hasCompany && (hasRole || hasTargetRoles));
};

const validateToneTab = (toneAndModelsData) => {
  return !!(toneAndModelsData.tone && toneAndModelsData.tone.trim());
};

const validateModelsTab = (toneAndModelsData) => {
  return !!(
    toneAndModelsData.researchModel && toneAndModelsData.researchModel.trim() &&
    toneAndModelsData.contentGenerationModel && toneAndModelsData.contentGenerationModel.trim()
  );
};

const calculateTabCompletion = (settings) => {
  const research = validateResearchTab(settings.research);
  const personal = validatePersonalTab(settings.persona);
  const tone = validateToneTab(settings.toneAndModels);
  const models = validateModelsTab(settings.toneAndModels);

  // Combined tone & models tab completion (both must be complete)
  const toneAndModels = tone && models;

  // Debug logging
  console.log('🔍 Tab completion calculation:', {
    research,
    personal,
    tone,
    models,
    toneAndModels,
    researchData: settings.research,
    personaData: settings.persona,
    toneAndModelsData: settings.toneAndModels
  });

  return {
    research,
    personal,
    tone: toneAndModels, // Use combined validation
    models: false // Not used in UI but keeping for compatibility
  };
};

const areAllTabsCompleted = (tabCompletion) => {
  return Object.values(tabCompletion).every(completed => completed);
};

// Load models defaults from models.json or use fallbacks
const getModelDefaults = () => {
  // These defaults match the models.json file
  return {
    research: 'openai/gpt-4o-mini:online',
    content: 'deepseek/deepseek-chat-v3.1:free'
  };
};

// Initial settings structure
const initialSettings = {
  research: {
    structuredFields: {
      productSolution: [],
      targetPersonas: [],
      valueFocus: [],
      competitiveContext: []
    },
    customResearch: '',
    useCustomResearch: false
  },
  persona: {
    name: '',
    company: '',
    industry: '',
    targetAudience: '',
    goals: '',
    keyPoints: '',
    targetRoles: [],
    decisionPriorities: [],
    valuePropositions: []
  },
  toneAndModels: {
    tone: 'Direct & Concise',
    researchModel: getModelDefaults().research,
    contentGenerationModel: getModelDefaults().content
  }
};

// Migration function to handle legacy localStorage data
const migrateLegacyData = () => {
  try {
    const legacyData = {};
    const modelDefaults = getModelDefaults();

    // Check for legacy localStorage keys
    const savedTone = localStorage.getItem('selectedTone');
    const savedResearchModel = localStorage.getItem('researchModel');
    const savedContentModel = localStorage.getItem('contentModel');

    if (savedTone || savedResearchModel || savedContentModel) {
      legacyData.toneAndModels = {
        tone: savedTone || initialSettings.toneAndModels.tone,
        researchModel: savedResearchModel || modelDefaults.research,
        contentGenerationModel: savedContentModel || modelDefaults.content
      };

      console.log('🔄 Migrating legacy data:', legacyData);

      // Clean up legacy data after migration
      localStorage.removeItem('selectedTone');
      localStorage.removeItem('researchModel');
      localStorage.removeItem('contentModel');
      localStorage.removeItem('userChangedModels');

      return legacyData;
    }

    return null;
  } catch (error) {
    console.error('❌ Migration failed:', error);
    return null;
  }
};

// Create the unified settings store
export const useUnifiedSettingsStore = create(
  persist(
    (set, get) => ({
      // Current settings state
      settings: { ...initialSettings },

      // Original state tracking for unsaved changes detection
      originalSettings: { ...initialSettings },

      // UI state
      hasUnsavedChanges: false,
      isLoading: false,
      tabCompletion: calculateTabCompletion(initialSettings),

      // Actions
      updateSettings: (newSettings) => {
        set((state) => {
          const updatedSettings = { ...state.settings, ...newSettings };
          const tabCompletion = calculateTabCompletion(updatedSettings);
          const hasChanges = !structuredEqual(updatedSettings, state.originalSettings);

          return {
            settings: updatedSettings,
            hasUnsavedChanges: hasChanges,
            tabCompletion
          };
        });
      },

      updateResearch: (researchData) => {
        set((state) => {
          // Check if there are actual changes using deep comparison
          const currentResearch = state.settings.research;
          const updatedResearch = { ...currentResearch, ...researchData };

          if (structuredEqual(currentResearch, updatedResearch)) return state;

          const updatedSettings = {
            ...state.settings,
            research: updatedResearch
          };

          const hasChanges = !structuredEqual(updatedSettings, state.originalSettings);

          return {
            settings: updatedSettings,
            hasUnsavedChanges: hasChanges,
            tabCompletion: calculateTabCompletion(updatedSettings)
          };
        });
      },

      updatePersona: (personaData) => {
        set((state) => {
          // Check if there are actual changes using deep comparison
          const currentPersona = state.settings.persona;
          const updatedPersona = { ...currentPersona, ...personaData };

          if (structuredEqual(currentPersona, updatedPersona)) return state;

          const updatedSettings = {
            ...state.settings,
            persona: updatedPersona
          };

          const hasChanges = !structuredEqual(updatedSettings, state.originalSettings);

          return {
            settings: updatedSettings,
            hasUnsavedChanges: hasChanges,
            tabCompletion: calculateTabCompletion(updatedSettings)
          };
        });
      },

      updateToneAndModels: (toneAndModelsData) => {
        set((state) => {
          // Check if there are actual changes using deep comparison
          const currentToneAndModels = state.settings.toneAndModels;
          const updatedToneAndModels = { ...currentToneAndModels, ...toneAndModelsData };

          if (structuredEqual(currentToneAndModels, updatedToneAndModels)) return state;

          const updatedSettings = {
            ...state.settings,
            toneAndModels: updatedToneAndModels
          };

          const hasChanges = !structuredEqual(updatedSettings, state.originalSettings);

          return {
            settings: updatedSettings,
            hasUnsavedChanges: hasChanges,
            tabCompletion: calculateTabCompletion(updatedSettings)
          };
        });
      },

      resetChanges: () => {
        set({ hasUnsavedChanges: false });
      },

      updateOriginalSettings: () => {
        const currentSettings = get().settings;
        set({
          originalSettings: { ...currentSettings },
          hasUnsavedChanges: false
        });
      },

      saveSettings: () => {
        const currentSettings = get().settings;
        // Here you could add API calls to save to backend
        set({
          hasUnsavedChanges: false,
          originalSettings: { ...currentSettings }
        });
        return currentSettings;
      },

      loadSettings: (newSettings) => {
        const updatedSettings = { ...initialSettings, ...newSettings };
        set({
          settings: updatedSettings,
          originalSettings: { ...updatedSettings },
          hasUnsavedChanges: false,
          tabCompletion: calculateTabCompletion(updatedSettings)
        });
      },

      resetToDefaults: () => {
        set({
          settings: { ...initialSettings },
          originalSettings: { ...initialSettings },
          hasUnsavedChanges: false,
          tabCompletion: calculateTabCompletion(initialSettings)
        });
      },

      // Preset management
      loadPreset: (presetData) => {
        const presetSettings = presetData.data || presetData;
        const updatedSettings = {
          ...initialSettings,
          research: {
            ...initialSettings.research,
            ...(presetSettings.research || {}),
            structuredFields: presetSettings.research?.structuredFields || initialSettings.research.structuredFields
          },
          persona: {
            ...initialSettings.persona,
            ...(presetSettings.persona || {})
          },
          toneAndModels: {
            ...initialSettings.toneAndModels,
            ...(presetSettings.toneAndModels || {})
          }
        };

        set({
          settings: updatedSettings,
          originalSettings: { ...updatedSettings },
          hasUnsavedChanges: false,
          tabCompletion: calculateTabCompletion(updatedSettings)
        });
      },

      // Utility actions
      setIsLoading: (loading) => {
        set({ isLoading: loading });
      },

      // Tab completion utilities
      getTabCompletion: () => {
        return get().tabCompletion;
      },

      areAllTabsCompleted: () => {
        return areAllTabsCompleted(get().tabCompletion);
      },

      recalculateTabCompletion: () => {
        const currentSettings = get().settings;
        set({
          tabCompletion: calculateTabCompletion(currentSettings)
        });
      },

      // Migration utility
      migrateLegacySettings: () => {
        const legacyData = migrateLegacyData();
        if (legacyData) {
          get().updateSettings(legacyData);
          console.log('✅ Legacy data migration completed');
        }
      }
    }),
    {
      name: 'unified-settings-store',
      // Persist settings and original state for proper unsaved changes tracking
      partialize: (state) => ({
        settings: state.settings,
        originalSettings: state.originalSettings,
        hasUnsavedChanges: state.hasUnsavedChanges
      }),
      // Custom merge function to handle legacy data properly
      merge: (persistedState, currentState) => {
        console.log('🔄 Merging persisted state:', persistedState);

        // Deep merge settings to ensure defaults are applied for missing/updated values
        const mergedSettings = {
          ...currentState.settings,
          ...persistedState.settings,
          // Ensure toneAndModels has current defaults, especially for updated models
          toneAndModels: {
            ...currentState.settings.toneAndModels,
            ...(persistedState.settings?.toneAndModels || {}),
            // Force current default research model if it's the old one or missing
            researchModel: persistedState.settings?.toneAndModels?.researchModel === 'deepseek/deepseek-r1:free'
              ? currentState.settings.toneAndModels.researchModel
              : (persistedState.settings?.toneAndModels?.researchModel || currentState.settings.toneAndModels.researchModel)
          }
        };

        const merged = {
          ...currentState,
          ...persistedState,
          settings: mergedSettings,
          // Ensure tab completion is calculated correctly
          tabCompletion: calculateTabCompletion(mergedSettings)
        };
        return merged;
      }
    }
  )
);