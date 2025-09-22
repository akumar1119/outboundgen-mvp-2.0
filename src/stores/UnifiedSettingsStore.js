// src/stores/UnifiedSettingsStore_simplified.js (Simplified validation for 4-field system)
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// =============================================================================
// VALIDATION UTILITIES
// =============================================================================

/**
 * Simple validation for research tab - check if all 4 fields have content
 */
const validateResearchTab = (researchData) => {
  const structuredFields = researchData.structuredFields || {};

  // Check if ALL 4 fields have meaningful data
  return [
    'productSolution',
    'targetPersonas',
    'valueFocus',
    'competitiveContext'
  ].every(key => {
    const field = structuredFields[key];
    return Array.isArray(field) && field.length > 0 && field.some(item => item && item.trim());
  });
};

/**
 * Simple validation for personal tab - check if basic info is present
 */
const validatePersonalTab = (personaData) => {
  const hasName = personaData.name && personaData.name.trim();
  const hasCompany = personaData.company && personaData.company.trim();
  const hasRole = personaData.role && personaData.role.trim();
  const hasTargetRoles = personaData.targetRoles && Array.isArray(personaData.targetRoles) && personaData.targetRoles.length > 0 && personaData.targetRoles[0].trim();

  return !!(hasName && hasCompany && (hasRole || hasTargetRoles));
};

/**
 * Simple validation for tone tab
 */
const validateToneTab = (toneAndModelsData) => {
  return !!(toneAndModelsData.tone && toneAndModelsData.tone.trim());
};

/**
 * Simple validation for models tab
 */
const validateModelsTab = (toneAndModelsData) => {
  return !!(toneAndModelsData.researchModel && toneAndModelsData.researchModel.trim() &&
           toneAndModelsData.contentGenerationModel && toneAndModelsData.contentGenerationModel.trim());
};

/**
 * Calculate tab completion status
 */
const calculateTabCompletion = (settings) => {
  const research = validateResearchTab(settings.research);
  const personal = validatePersonalTab(settings.persona);
  const tone = validateToneTab(settings.toneAndModels);
  const models = validateModelsTab(settings.toneAndModels);

  return {
    research,
    personal,
    tone: tone && models, // Combined tone & models tab
    models: false // Not used in UI
  };
};

/**
 * Check if all tabs are completed
 */
const areAllTabsCompleted = (tabCompletion) => {
  return Object.values(tabCompletion).every(completed => completed);
};

/**
 * Empty state detection functions for user guidance
 */
const hasEmptyResearchFields = (researchData) => {
  const structuredFields = researchData.structuredFields || {};

  // Check if ALL 4 fields are completely empty
  return [
    'productSolution',
    'targetPersonas',
    'valueFocus',
    'competitiveContext'
  ].every(key => {
    const field = structuredFields[key];
    return !field || field.length === 0 || !field.some(item => item && item.trim());
  });
};

const hasEmptyToneField = (toneAndModelsData) => {
  return !toneAndModelsData.tone || !toneAndModelsData.tone.trim();
};

const getMissingFields = (settings) => {
  const missingResearch = hasEmptyResearchFields(settings.research);
  const missingTone = hasEmptyToneField(settings.toneAndModels);

  if (missingResearch && missingTone) {
    return { type: 'both', message: 'Set Research Criteria & Tone' };
  } else if (missingTone) {
    return { type: 'tone', message: 'Set Tone' };
  } else if (missingResearch) {
    return { type: 'research', message: 'Set Research Criteria' };
  }

  return { type: 'none', message: '' };
};

// =============================================================================
// MODEL DEFAULTS & USER PREFERENCES
// =============================================================================

const getModelDefaults = () => {
  return {
    research: 'openai/gpt-4o-mini:online',
    content: 'deepseek/deepseek-chat-v3.1:free'
  };
};

// User preference tracking to distinguish defaults from explicit choices
const createUserPreferenceMarker = () => ({
  hasExplicitResearchModel: false,
  hasExplicitContentModel: false,
  lastUpdated: null
});

// =============================================================================
// INITIAL SETTINGS
// =============================================================================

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
    tone: '',
    researchModel: getModelDefaults().research,
    contentGenerationModel: getModelDefaults().content
  },
  // Track user model preferences separately
  _modelPreferences: createUserPreferenceMarker()
};

// =============================================================================
// LEGACY DATA MIGRATION
// =============================================================================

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

// =============================================================================
// ZUSTAND STORE
// =============================================================================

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
          const hasChanges = JSON.stringify(updatedSettings) !== JSON.stringify(state.originalSettings);

          return {
            settings: updatedSettings,
            hasUnsavedChanges: hasChanges,
            tabCompletion
          };
        });
      },

      updateResearch: (researchData) => {
        set((state) => {
          const updatedSettings = {
            ...state.settings,
            research: { ...state.settings.research, ...researchData }
          };

          const tabCompletion = calculateTabCompletion(updatedSettings);
          const hasChanges = JSON.stringify(updatedSettings) !== JSON.stringify(state.originalSettings);

          return {
            settings: updatedSettings,
            hasUnsavedChanges: hasChanges,
            tabCompletion
          };
        });
      },

      updatePersona: (personaData) => {
        set((state) => {
          const updatedSettings = {
            ...state.settings,
            persona: { ...state.settings.persona, ...personaData }
          };

          const tabCompletion = calculateTabCompletion(updatedSettings);
          const hasChanges = JSON.stringify(updatedSettings) !== JSON.stringify(state.originalSettings);

          return {
            settings: updatedSettings,
            hasUnsavedChanges: hasChanges,
            tabCompletion
          };
        });
      },

      updateToneAndModels: (toneAndModelsData) => {
        set((state) => {
          const updatedSettings = {
            ...state.settings,
            toneAndModels: { ...state.settings.toneAndModels, ...toneAndModelsData }
          };

          // Mark user model preferences when models are explicitly set
          const updatedPreferences = { ...state.settings._modelPreferences };
          if (toneAndModelsData.researchModel) {
            updatedPreferences.hasExplicitResearchModel = true;
          }
          if (toneAndModelsData.contentGenerationModel) {
            updatedPreferences.hasExplicitContentModel = true;
          }
          updatedPreferences.lastUpdated = new Date().toISOString();

          updatedSettings._modelPreferences = updatedPreferences;

          const tabCompletion = calculateTabCompletion(updatedSettings);
          const hasChanges = JSON.stringify(updatedSettings) !== JSON.stringify(state.originalSettings);

          return {
            settings: updatedSettings,
            hasUnsavedChanges: hasChanges,
            tabCompletion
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

      loadPreset: (presetData) => {
        const presetSettings = presetData.data || presetData;
        const currentState = get();
        const userPreferences = currentState.settings._modelPreferences;

        // Preserve user's explicit model choices
        const preservedResearchModel = userPreferences?.hasExplicitResearchModel
          ? currentState.settings.toneAndModels.researchModel
          : initialSettings.toneAndModels.researchModel;
        const preservedContentModel = userPreferences?.hasExplicitContentModel
          ? currentState.settings.toneAndModels.contentGenerationModel
          : initialSettings.toneAndModels.contentGenerationModel;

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
            ...(presetSettings.toneAndModels || {}),
            // Preserve user's explicit model choices
            researchModel: preservedResearchModel,
            contentGenerationModel: preservedContentModel
          },
          // Preserve model preference tracking
          _modelPreferences: { ...userPreferences }
        };

        console.log('🔄 Loading preset while preserving user models:', {
          researchModel: preservedResearchModel,
          contentModel: preservedContentModel,
          hasExplicitResearch: userPreferences?.hasExplicitResearchModel,
          hasExplicitContent: userPreferences?.hasExplicitContentModel
        });

        set({
          settings: updatedSettings,
          originalSettings: { ...updatedSettings },
          hasUnsavedChanges: false,
          tabCompletion: calculateTabCompletion(updatedSettings)
        });
      },

      setIsLoading: (loading) => {
        set({ isLoading: loading });
      },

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

      // Empty state detection for user guidance
      hasEmptyResearchFields: () => {
        return hasEmptyResearchFields(get().settings.research);
      },

      hasEmptyToneField: () => {
        return hasEmptyToneField(get().settings.toneAndModels);
      },

      getMissingFields: () => {
        return getMissingFields(get().settings);
      },

      // Enhanced preset loading with validation that respects user model preferences
      loadPresetWithValidation: (presetData) => {
        const preset = presetData.data || presetData;
        const currentState = get();
        const userPreferences = currentState.settings._modelPreferences;

        // Validate preset has required data
        if (!preset || typeof preset !== 'object') {
          throw new Error('Invalid preset data');
        }

        // Preserve user's explicit model choices
        const preservedResearchModel = userPreferences?.hasExplicitResearchModel
          ? currentState.settings.toneAndModels.researchModel
          : initialSettings.toneAndModels.researchModel;
        const preservedContentModel = userPreferences?.hasExplicitContentModel
          ? currentState.settings.toneAndModels.contentGenerationModel
          : initialSettings.toneAndModels.contentGenerationModel;

        // Create enhanced settings with preset data, respecting user model preferences
        const enhancedSettings = {
          ...initialSettings,
          research: {
            ...initialSettings.research,
            ...(preset.research || {}),
            structuredFields: preset.research?.structuredFields || initialSettings.research.structuredFields
          },
          persona: {
            ...initialSettings.persona,
            ...(preset.persona || {})
          },
          toneAndModels: {
            ...initialSettings.toneAndModels,
            ...(preset.toneAndModels || {}),
            // Preserve user's explicit model choices
            researchModel: preservedResearchModel,
            contentGenerationModel: preservedContentModel
          },
          // Preserve model preference tracking
          _modelPreferences: { ...userPreferences }
        };

        console.log('🔄 Loading preset while preserving user models:', {
          researchModel: preservedResearchModel,
          contentModel: preservedContentModel,
          hasExplicitResearch: userPreferences?.hasExplicitResearchModel,
          hasExplicitContent: userPreferences?.hasExplicitContentModel
        });

        // Update store with validated preset data
        set({
          settings: enhancedSettings,
          originalSettings: { ...enhancedSettings },
          hasUnsavedChanges: false,
          tabCompletion: calculateTabCompletion(enhancedSettings)
        });

        return enhancedSettings;
      },

      migrateLegacySettings: () => {
        const legacyData = migrateLegacyData();
        if (legacyData) {
          get().updateSettings(legacyData);
          console.log('✅ Legacy data migration completed');
        }
      },

      // Reset model preferences to defaults while preserving other settings
      resetModelPreferences: () => {
        set((state) => {
          const updatedSettings = {
            ...state.settings,
            toneAndModels: {
              ...state.settings.toneAndModels,
              researchModel: initialSettings.toneAndModels.researchModel,
              contentGenerationModel: initialSettings.toneAndModels.contentGenerationModel
            },
            _modelPreferences: createUserPreferenceMarker()
          };

          console.log('🔄 Model preferences reset to defaults:', {
            researchModel: updatedSettings.toneAndModels.researchModel,
            contentModel: updatedSettings.toneAndModels.contentGenerationModel
          });

          return {
            settings: updatedSettings,
            hasUnsavedChanges: true,
            tabCompletion: calculateTabCompletion(updatedSettings)
          };
        });
      }
    }),
    {
      name: 'unified-settings-store',
      partialize: (state) => ({
        settings: state.settings,
        originalSettings: state.originalSettings,
        hasUnsavedChanges: state.hasUnsavedChanges
      }),
      merge: (persistedState, currentState) => {
        console.log('🔄 Merging persisted state:', persistedState);

        // Get the persisted model preferences
        const persistedPreferences = persistedState.settings?._modelPreferences || createUserPreferenceMarker();
        const persistedModels = persistedState.settings?.toneAndModels || {};
        const currentModels = currentState.settings.toneAndModels;

        // Always preserve user's explicit model choices
        const usePersistedResearchModel = persistedPreferences.hasExplicitResearchModel && persistedModels.researchModel;
        const usePersistedContentModel = persistedPreferences.hasExplicitContentModel && persistedModels.contentGenerationModel;

        // If user has explicitly chosen models, preserve them
        const finalResearchModel = usePersistedResearchModel
          ? persistedModels.researchModel
          : currentModels.researchModel;
        const finalContentModel = usePersistedContentModel
          ? persistedModels.contentGenerationModel
          : currentModels.contentGenerationModel;

        const mergedSettings = {
          ...currentState.settings,
          ...persistedState.settings,
          toneAndModels: {
            ...currentModels,
            ...persistedModels,
            // Preserve user's explicit model choices above all else
            researchModel: finalResearchModel,
            contentGenerationModel: finalContentModel
          },
          // Preserve model preferences
          _modelPreferences: {
            ...currentState.settings._modelPreferences,
            ...persistedPreferences,
            hasExplicitResearchModel: usePersistedResearchModel || persistedPreferences.hasExplicitResearchModel,
            hasExplicitContentModel: usePersistedContentModel || persistedPreferences.hasExplicitContentModel
          }
        };

        const merged = {
          ...currentState,
          ...persistedState,
          settings: mergedSettings,
          tabCompletion: calculateTabCompletion(mergedSettings)
        };

        console.log('✅ Model merge completed - preserving user preferences:', {
          researchModel: finalResearchModel,
          contentModel: finalContentModel,
          hasExplicitResearch: merged.settings._modelPreferences.hasExplicitResearchModel,
          hasExplicitContent: merged.settings._modelPreferences.hasExplicitContentModel
        });

        return merged;
      }
    }
  )
);