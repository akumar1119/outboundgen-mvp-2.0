// src/hooks/useUnifiedPresets.js
import { useCallback } from 'react';
import { useUnifiedPresetStore } from '../stores/UnifiedPresetStore.js';

export const useUnifiedPresets = () => {
  const {
    researchPresets,
    personaPresets,
    lastUsedResearchPreset,
    lastUsedPersonaPreset,
    isLoading,
    error,
    addResearchPreset,
    addPersonaPreset,
    updateResearchPreset,
    updatePersonaPreset,
    deleteResearchPreset,
    deletePersonaPreset,
    setLastUsedResearchPreset,
    setLastUsedPersonaPreset,
    loadResearchPreset,
    loadPersonaPreset,
    getResearchPresetById,
    getPersonaPresetById,
    getLastUsedResearchPreset,
    getLastUsedPersonaPreset,
    clearError
  } = useUnifiedPresetStore();

  // Wrapper functions with better error handling and logging
  const saveResearchPreset = useCallback(async (name, data, options = {}) => {
    try {
      console.log('useUnifiedPresets: Saving research preset:', { name, options });
      const result = addResearchPreset({ name, data, ...options });
      console.log('useUnifiedPresets: Research preset saved successfully:', result);
      return result;
    } catch (err) {
      console.error('useUnifiedPresets: Failed to save research preset:', err);
      throw err;
    }
  }, [addResearchPreset]);

  const savePersonaPreset = useCallback(async (name, data) => {
    try {
      console.log('useUnifiedPresets: Saving persona preset:', { name });
      const result = addPersonaPreset({ name, data });
      console.log('useUnifiedPresets: Persona preset saved successfully:', result);
      return result;
    } catch (err) {
      console.error('useUnifiedPresets: Failed to save persona preset:', err);
      throw err;
    }
  }, [addPersonaPreset]);

  const handleDeleteResearchPreset = useCallback(async (id) => {
    try {
      console.log('useUnifiedPresets: Deleting research preset:', id);
      const preset = getResearchPresetById(id);
      deleteResearchPreset(id);
      console.log('useUnifiedPresets: Research preset deleted successfully:', preset?.name);
      return preset;
    } catch (err) {
      console.error('useUnifiedPresets: Failed to delete research preset:', err);
      throw err;
    }
  }, [deleteResearchPreset, getResearchPresetById]);

  const handleDeletePersonaPreset = useCallback(async (id) => {
    try {
      console.log('useUnifiedPresets: Deleting persona preset:', id);
      const preset = getPersonaPresetById(id);
      deletePersonaPreset(id);
      console.log('useUnifiedPresets: Persona preset deleted successfully:', preset?.name);
      return preset;
    } catch (err) {
      console.error('useUnifiedPresets: Failed to delete persona preset:', err);
      throw err;
    }
  }, [deletePersonaPreset, getPersonaPresetById]);

  const handleLoadResearchPreset = useCallback((id) => {
    try {
      console.log('useUnifiedPresets: Loading research preset:', id);
      const data = loadResearchPreset(id);
      console.log('useUnifiedPresets: Research preset loaded successfully');
      return data;
    } catch (err) {
      console.error('useUnifiedPresets: Failed to load research preset:', err);
      throw err;
    }
  }, [loadResearchPreset]);

  const handleLoadPersonaPreset = useCallback((id) => {
    try {
      console.log('useUnifiedPresets: Loading persona preset:', id);
      const data = loadPersonaPreset(id);
      console.log('useUnifiedPresets: Persona preset loaded successfully');
      return data;
    } catch (err) {
      console.error('useUnifiedPresets: Failed to load persona preset:', err);
      throw err;
    }
  }, [loadPersonaPreset]);

  // Utility functions
  const clearAllPresets = useCallback(() => {
    console.log('useUnifiedPresets: Clearing all presets');
    // This would need to be implemented in the store
    // For now, we'll use individual delete operations
  }, []);

  const exportPresets = useCallback(() => {
    console.log('useUnifiedPresets: Exporting all presets');
    return {
      research: researchPresets,
      persona: personaPresets,
      exportedAt: new Date().toISOString()
    };
  }, [researchPresets, personaPresets]);

  const importPresets = useCallback((importedData) => {
    console.log('useUnifiedPresets: Importing presets:', importedData);
    // This would need to be implemented in the store
    // For now, this is a placeholder
  }, []);

  return {
    // State
    researchPresets,
    personaPresets,
    lastUsedResearchPreset,
    lastUsedPersonaPreset,
    isLoading,
    error,

    // Research preset actions
    saveResearchPreset,
    handleLoadResearchPreset,
    handleDeleteResearchPreset,
    updateResearchPreset,
    getResearchPresetById,
    getLastUsedResearchPreset: () => getLastUsedResearchPreset()?.data || null,
    setLastUsedResearchPreset,

    // Persona preset actions
    savePersonaPreset,
    handleLoadPersonaPreset,
    handleDeletePersonaPreset,
    updatePersonaPreset,
    getPersonaPresetById,
    getLastUsedPersonaPreset: () => getLastUsedPersonaPreset()?.data || null,
    setLastUsedPersonaPreset,

    // Utility actions
    clearError,
    clearAllPresets,
    exportPresets,
    importPresets
  };
};