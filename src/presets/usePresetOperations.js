// src/presets/usePresetOperations.js
import { useCallback, useState } from 'react';
import { useUnifiedPresets } from '../hooks/useUnifiedPresets.js';
import { useToast } from '../components/ui/use-toast.jsx';
import { STORAGE_KEYS, PRESET_TYPES } from './presetConstants.js';

export const usePresetOperations = (settings, setSettings, updateTabCompletion) => {
  const [presetName, setPresetName] = useState('');
  const [presetType, setPresetType] = useState(PRESET_TYPES.RESEARCH);
  
  const {
    researchPresets,
    personaPresets,
    saveResearchPreset,
    savePersonaPreset,
    handleLoadResearchPreset: loadResearchPreset,
    handleLoadPersonaPreset: loadPersonaPreset,
    handleDeleteResearchPreset: deleteResearchPreset,
    handleDeletePersonaPreset: deletePersonaPreset
  } = useUnifiedPresets();

  const { toast } = useToast();

  const handleLoadPreset = useCallback(async (preset, type, options = {}) => {
    try {
      console.log('PresetOperations - handleLoadPreset called:', { preset, type, options });
      const { showSuccessMessage = true, isAutoLoad = false } = options;

      let updatedSettings;
      if (type === PRESET_TYPES.RESEARCH && preset.data) {
        // Research expects flat structure: { productSolution: [], targetPersonas: [], ... }
        const researchData = {
          productSolution: Array.isArray(preset.data.productSolution) ? preset.data.productSolution :
                           (preset.data.productSolution?.selected || []),
          targetPersonas: Array.isArray(preset.data.targetPersonas) ? preset.data.targetPersonas :
                         (preset.data.targetPersonas?.selected || []),
          valueFocus: Array.isArray(preset.data.valueFocus) ? preset.data.valueFocus :
                            (preset.data.valueFocus?.selected || []),
          competitiveContext: Array.isArray(preset.data.competitiveContext) ? preset.data.competitiveContext :
                              (preset.data.competitiveContext?.selected || [])
        };

        console.log('Standardized research data:', researchData);

        updatedSettings = {
          ...settings,
          research: {
            ...settings.research,
            structuredFields: researchData,
            useNewSystem: preset.useNewSystem || false
          }
        };
        console.log('Research settings updated:', updatedSettings);
        console.log('Research preset data being loaded:', researchData);
        setSettings(updatedSettings);

        // Use the preset system to track last used
        loadResearchPreset(preset.id);
      } else if (type === PRESET_TYPES.PERSONA && preset.data) {
        console.log('Loading persona preset - raw preset data:', preset.data);
        console.log('Current settings persona:', settings.persona);

        updatedSettings = {
          ...settings,
          persona: {
            ...settings.persona,
            ...preset.data,
            // Handle array fields properly
            targetRoles: Array.isArray(preset.data.targetRoles) ? preset.data.targetRoles :
                         (preset.data.targetRoles ? [preset.data.targetRoles] : []),
            decisionPriorities: Array.isArray(preset.data.decisionPriorities) ? preset.data.decisionPriorities :
                              (preset.data.decisionPriorities ? [preset.data.decisionPriorities] : []),
            valuePropositions: Array.isArray(preset.data.valuePropositions) ? preset.data.valuePropositions :
                               (preset.data.valuePropositions ? [preset.data.valuePropositions] : [])
          }
        };

        console.log('Updated persona settings:', updatedSettings);
        console.log('Specifically - targetRoles:', updatedSettings.persona.targetRoles);
        console.log('Specifically - valuePropositions:', updatedSettings.persona.valuePropositions);

        setSettings(updatedSettings);

        // Use the preset system to track last used
        loadPersonaPreset(preset.id);
      }

      if (updatedSettings) {
        // Check if this is part of a manual save operation
        const isManualSave = localStorage.getItem(STORAGE_KEYS.MANUAL_SAVE_IN_PROGRESS) === 'true';

        if (showSuccessMessage && !isManualSave && !isAutoLoad) {
          toast({
            title: "Preset loaded successfully",
            description: `"${preset.name}" has been loaded and applied to your ${type} criteria.`,
            variant: "success"
          });
        }

        // Update tab completion status
        updateTabCompletion(updatedSettings);

        // Reset session tracking when manually loading a preset (not auto-load)
        if (!isAutoLoad) {
          console.log('Manual preset load completed, resetting session tracking');
          sessionStorage.removeItem('presetsLoadedThisSession');
          window.dispatchEvent(new CustomEvent('resetPresetSessionTracking'));
        }

        // Reset hasChanges when preset is auto-loaded (not manually triggered)
        if (isAutoLoad) {
          console.log('Auto-load completed, resetting hasChanges state');
          // This will be handled by the SettingsPage useEffect that watches localSettings
        }
      }

      return updatedSettings;
    } catch (error) {
      toast({
        title: "Failed to load preset",
        description: "There was an error loading your preset. Please try again.",
        variant: "error"
      });
      throw error;
    }
  }, [settings, setSettings, updateTabCompletion, loadResearchPreset, loadPersonaPreset, toast]);

  const handleSavePreset = useCallback(async () => {
    console.log('=== CLEAN PRESET SAVING DEBUG ===');
    console.log('1. Preset Name:', presetName);
    console.log('2. Preset Type:', presetType);
    
    if (!presetName.trim()) {
      console.log('ERROR: Preset name is empty');
      return;
    }
    
    try {
      let savedPreset;
      if (presetType === PRESET_TYPES.RESEARCH) {
        // Research expects flat structure: { productSolution: [], targetPersonas: [], ... }
        const researchData = settings.research.structuredFields || {
          productSolution: [],
          targetPersonas: [],
          valueFocus: [],
          competitiveContext: []
        };
        
        console.log('Saving research preset data:', researchData);
        
        console.log('Saving research preset with data:', researchData);
        
        savedPreset = await saveResearchPreset(
          presetName.trim(), 
          researchData,
          { useNewSystem: settings.research.useNewSystem }
        );
      } else if (presetType === PRESET_TYPES.PERSONA) {
        // Persona expects the current persona state
        const personaData = settings.persona;
        console.log('Saving persona preset data:', personaData);
        
        savedPreset = await savePersonaPreset(
          presetName.trim(),
          personaData
        );
      }
      
      console.log('Preset saved successfully:', savedPreset);
      
      // Clear the preset name after successful save
      setPresetName('');
      
      toast({
        title: "Preset saved successfully",
        description: `"${presetName}" has been saved to your ${presetType} presets.`,
        variant: "success"
      });
      
      return savedPreset;
    } catch (error) {
      console.error('Error saving preset:', error);
      toast({
        title: "Failed to save preset",
        description: "There was an error saving your preset. Please try again.",
        variant: "error"
      });
      throw error;
    }
  }, [presetName, presetType, settings, saveResearchPreset, savePersonaPreset, toast]);

  const handleDeletePreset = useCallback(async (presetId, type) => {
    console.log('handleDeletePreset called:', { presetId, type });
    
    try {
      let deletedPreset;
      if (type === PRESET_TYPES.RESEARCH) {
        const preset = researchPresets.find(p => p.id === presetId);
        await deleteResearchPreset(presetId);
        deletedPreset = preset;
      } else if (type === PRESET_TYPES.PERSONA) {
        const preset = personaPresets.find(p => p.id === presetId);
        await deletePersonaPreset(presetId);
        deletedPreset = preset;
      }
      
      toast({
        title: "Preset deleted successfully",
        description: `"${deletedPreset?.name}" has been removed from your ${type} presets.`,
        variant: "success"
      });
      
      return deletedPreset;
    } catch (error) {
      toast({
        title: "Failed to delete preset",
        description: "There was an error deleting your preset. Please try again.",
        variant: "error"
      });
      throw error;
    }
  }, [researchPresets, personaPresets, deleteResearchPreset, deletePersonaPreset, toast]);

  return {
    // State
    presetName,
    presetType,
    setPresetName,
    setPresetType,
    
    // Data
    researchPresets,
    personaPresets,
    
    // Operations
    handleLoadPreset,
    handleSavePreset,
    handleDeletePreset
  };
};