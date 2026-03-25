// src/components/SettingsPage.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Target, User, Bot, Save, X, CheckCircle, Settings, Bookmark, Database, Play, Square, AlertTriangle, Package } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';
import UserProfile from './UserProfile.jsx';
import FourFieldResearchCriteria from './FourFieldResearchCriteria.jsx';
import AIModelPreferences from './AIModelPreferences.jsx';
import UnifiedPresetManager from './UnifiedPresetManager.js';
import useUnifiedPreset from '../hooks/useUnifiedPreset.js';
import { useUnifiedSettingsStore } from '../stores/UnifiedSettingsStore.js';
import { useToast } from './ui/use-toast.jsx';
import { useFieldNotifications } from '../hooks/useFieldNotifications.js';
import { Info, AlertCircle } from 'lucide-react';

// Field Guidance Component for first-time user guidance
const FieldGuidance = ({ missingFields }) => {
  if (missingFields.type === 'none') return null;

  return (
    <div className="mb-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
        <div>
          <h3 className="text-sm font-medium text-blue-400 mb-1">
            First-Time Setup Required
          </h3>
          <p className="text-sm text-blue-300">
            {missingFields.message} to get started with personalized outreach.
          </p>
        </div>
      </div>
    </div>
  );
};

const SettingsPage = ({
  isOpen,
  onClose,
  settings: propSettings,
  onUpdateSettings,
  researchHistory = [],
  hasAnySavedSettings = false
}) => {
  // Use selective store subscriptions to prevent unnecessary re-renders
  const storeSettings = useUnifiedSettingsStore((state) => state.settings);
  const storeHasChanges = useUnifiedSettingsStore((state) => state.hasUnsavedChanges);
  const storeTabCompletion = useUnifiedSettingsStore((state) => state.tabCompletion);
  const updateResearch = useUnifiedSettingsStore((state) => state.updateResearch);
  const updatePersona = useUnifiedSettingsStore((state) => state.updatePersona);
  const updateToneAndModels = useUnifiedSettingsStore((state) => state.updateToneAndModels);
  const saveSettings = useUnifiedSettingsStore((state) => state.saveSettings);
  const loadSettings = useUnifiedSettingsStore((state) => state.loadSettings);
  const loadPreset = useUnifiedSettingsStore((state) => state.loadPreset);
  const resetToDefaults = useUnifiedSettingsStore((state) => state.resetToDefaults);
  const updateOriginalSettings = useUnifiedSettingsStore((state) => state.updateOriginalSettings);
  const migrateLegacySettings = useUnifiedSettingsStore((state) => state.migrateLegacySettings);

  // Remove local state - use store directly to prevent sync issues
  // activeTab was defined but never used - removed dead code

  // Enhanced save preset functionality
  const [showSavePresetPopover, setShowSavePresetPopover] = useState(false);
  const [presetName, setPresetName] = useState('');
  const presetNameRef = useRef(null);

  // Success overlay states
  const [showSuccess, setShowSuccess] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [successSubMessage, setSuccessSubMessage] = useState('');

  // Focus input when popover opens and cleanup when closed
  React.useEffect(() => {
    if (showSavePresetPopover && presetNameRef.current) {
      setTimeout(() => {
        presetNameRef.current.focus();
        presetNameRef.current.select();
      }, 100);
    }
  }, [showSavePresetPopover]);

  // Cleanup preset name when popover closes
  React.useEffect(() => {
    if (!showSavePresetPopover) {
      setPresetName('');
    }
  }, [showSavePresetPopover]);
  
  // Dummy data state
  const [isDummyMode, setIsDummyMode] = useState(false);

  // Session tracking to prevent multiple preset loads
  const [hasLoadedPresetsThisSession, setHasLoadedPresetsThisSession] = useState(false);

  // Function to reset session tracking (for testing or manual intervention)
  const resetPresetSessionTracking = useCallback(() => {
    setHasLoadedPresetsThisSession(false);
    sessionStorage.removeItem('presetsLoadedThisSession');
    console.log('🔄 Preset session tracking manually reset');
  }, []);

  // Remove old preset system - using unified system now

  const { toast } = useToast();

  // Handle success overlay with smooth animation (moved before handleSave to fix initialization order)
  const showSuccessOverlay = useCallback((message, subMessage = '') => {
    setSuccessMessage(message);
    setSuccessSubMessage(subMessage);
    setShowSuccess(true);

    setTimeout(() => {
      setIsClosing(true);
      setTimeout(() => {
        setShowSuccess(false);
        setIsClosing(false);
        onClose();
      }, 300);
    }, 1500);
  }, [onClose]);

  // Field notifications for first-time user guidance
  const {
    hasEmptyResearchFields,
    hasEmptyModelsField,
    getMissingFields,
    showFirstTimeUserGuidance
  } = useFieldNotifications();

  // Maximum presets constant
  const MAX_PRESETS = 5;

  // Use unified preset system for enhanced save functionality
  const {
    savePreset,
    setLastUsedPreset,
    getAllPresets
  } = useUnifiedPreset();

  // Get current preset count
  const currentPresets = getAllPresets();
  
  // Dummy data functionality
  const toggleDummyMode = () => {
    const newMode = !isDummyMode;
    setIsDummyMode(newMode);
    
    // Store dummy mode preference in localStorage
    localStorage.setItem('dummyMode', newMode.toString());
    
    // Dispatch a custom event to notify the app about dummy mode change
    window.dispatchEvent(new CustomEvent('dummyModeChanged', { 
      detail: { enabled: newMode } 
    }));
    
    // Note: dummy mode doesn't count as unsaved changes for settings
    
    toast({
      title: `Dummy Data ${newMode ? 'Enabled' : 'Disabled'}`,
      description: newMode 
        ? 'API calls will be skipped and dummy data will be used for testing.'
        : 'Real API calls will be made for research and content generation.',
      variant: newMode ? 'default' : 'success'
    });
  };

  // Generate auto-suggested preset name - use store directly
  const generatePresetName = useCallback(() => {
    const personaName = storeSettings.persona.name || 'Untitled';
    const date = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    return `${personaName}-${date}`;
  }, [storeSettings.persona.name]);

  
  // Enhanced handleSave function using unified store
  const handleSave = useCallback(() => {
    console.log('🔘 Save Settings button clicked');
    console.log('  - hasAnySavedSettings:', hasAnySavedSettings);
    console.log('  - storeTabCompletion.research:', storeTabCompletion.research);
    console.log('  - storeHasChanges:', storeHasChanges);

    // For first-time setup, require research to be completed before offering preset
    const isFirstTimeSetup = !hasAnySavedSettings;
    const researchCompleted = storeTabCompletion.research;
    const shouldSavePreset = isFirstTimeSetup ? !researchCompleted : storeHasChanges;

    console.log('  - isFirstTimeSetup:', isFirstTimeSetup);
    console.log('  - researchCompleted:', researchCompleted);
    console.log('  - shouldSavePreset:', shouldSavePreset);

    if (shouldSavePreset) {
      console.log('✨ Showing preset name popover');
      setPresetName(generatePresetName());
      setShowSavePresetPopover(true);
      return;
    }

    // Save settings using unified store
    console.log('💾 Saving settings to store...');
    const savedSettings = saveSettings();
    console.log('  - savedSettings:', savedSettings);

    // Call parent callback if provided
    if (onUpdateSettings) {
      console.log('📞 Calling onUpdateSettings callback');
      onUpdateSettings(savedSettings);
    }

    // Show professional success overlay instead of toast
    showSuccessOverlay('Settings Successfully Saved', 'All settings have been saved and loaded');
  }, [storeHasChanges, storeTabCompletion, hasAnySavedSettings, generatePresetName, saveSettings, onUpdateSettings]);

  // Handle save preset from popover
  const handleSavePreset = useCallback(async () => {
    console.log('🎯 handleSavePreset called');
    console.log('  - presetName:', presetName);

    if (!presetName.trim()) {
      console.log('❌ Preset name empty - showing error');
      toast({
        title: "Preset name required",
        description: "Please enter a name for your preset.",
        variant: "error"
      });
      return;
    }

    try {
      console.log('💾 Saving preset with name:', presetName);
      const presetData = {
        research: storeSettings.research,
        persona: storeSettings.persona,
        toneAndModels: storeSettings.toneAndModels
      };

      const savedPreset = await savePreset(presetName, presetData);

      // Set the newly saved preset as the last used preset
      if (savedPreset && savedPreset.id) {
        setLastUsedPreset(savedPreset.id);

        // Also store in localStorage for persistence
        localStorage.setItem('lastUsedPreset', savedPreset.id);

        // Reset session tracking to allow this new preset to be loaded next time
        setHasLoadedPresetsThisSession(false);
        sessionStorage.removeItem('presetsLoadedThisSession');
      }

      // Update original settings to prevent false unsaved changes detection
      updateOriginalSettings();

      // Store handles unsaved changes state automatically
      setPresetName('');
      setShowSavePresetPopover(false);

      // Also call the original save logic
      localStorage.setItem('manualSaveInProgress', 'true');
      onUpdateSettings(storeSettings);

      // Show professional success overlay instead of toast
      showSuccessOverlay(`Preset "${presetName}" Saved`, 'Research prompt is ready to use');

      setTimeout(() => {
        localStorage.removeItem('manualSaveInProgress');
      }, 2000);

    } catch (error) {
      // Handle specific error for maximum presets limit
      if (error.message.includes('Maximum limit of') && error.message.includes('presets reached')) {
        toast({
          title: "Maximum Presets Limit Reached",
          description: error.message,
          variant: "warning"
        });
      } else {
        toast({
          title: "Failed to save preset",
          description: "There was an error saving your preset. Please try again.",
          variant: "error"
        });
      }
    }
  }, [presetName, storeSettings, savePreset, onUpdateSettings, onClose, toast, setLastUsedPreset, updateOriginalSettings, showSuccessOverlay]);

  // Cancel save preset
  const handleCancelSavePreset = useCallback(() => {
    setShowSavePresetPopover(false);
    setPresetName('');

    // Update original settings to prevent false unsaved changes detection
    updateOriginalSettings();

    // If user cancels, still perform the original save action
    localStorage.setItem('manualSaveInProgress', 'true');
    onUpdateSettings(storeSettings);

    // Show professional success overlay instead of toast
    showSuccessOverlay('Settings Successfully Saved', 'All settings have been saved and loaded');

    setTimeout(() => {
      localStorage.removeItem('manualSaveInProgress');
    }, 2000);
  }, [storeSettings, onUpdateSettings, showSuccessOverlay, updateOriginalSettings]);

  // Tab completion is now managed by the store - no local state needed

  
  // Load saved preferences from localStorage on mount and initialize session tracking
  useEffect(() => {
    const savedDummyMode = localStorage.getItem('dummyMode');
    if (savedDummyMode !== null) {
      setIsDummyMode(savedDummyMode === 'true');
    }

    // Initialize session tracking for preset loading
    const presetsLoadedThisSession = sessionStorage.getItem('presetsLoadedThisSession');
    if (presetsLoadedThisSession === 'true') {
      setHasLoadedPresetsThisSession(true);
      console.log('🔄 Session tracking initialized: presets already loaded this session');
    } else {
      console.log('🔄 Session tracking initialized: presets not yet loaded this session');
    }

    console.log('🔄 Running legacy settings migration...');
    // Migrate any legacy localStorage data to the store
    migrateLegacySettings();

    // Ensure model defaults are properly set in the store
    setTimeout(() => {
      const currentModels = storeSettings.toneAndModels;
      const globalModels = typeof window !== 'undefined' ? window.defaultModels : null;

      if (globalModels && (
        !currentModels.researchModel ||
        !currentModels.contentGenerationModel ||
        currentModels.researchModel !== globalModels.research ||
        currentModels.contentGenerationModel !== globalModels.content
      )) {
        console.log('🔄 Ensuring model defaults are properly set:', globalModels);
        updateToneAndModels({
          researchModel: globalModels.research || 'perplexity/sonar',
          contentGenerationModel: globalModels.content || 'deepseek/deepseek-r1'
        });
      }
    }, 300);

    // Check what's in localStorage after migration
    setTimeout(() => {
      console.log('📋 localStorage after migration:');
      console.log('  - lastUsedPreset:', localStorage.getItem('lastUsedPreset'));
      console.log('  - unified-settings-store:', localStorage.getItem('unified-settings-store')?.substring(0, 100) + '...');
      console.log('  - unified-preset-store:', localStorage.getItem('unified-preset-store')?.substring(0, 100) + '...');
    }, 200);

    // Listen for manual preset loading events to reset session tracking
    const handleResetSessionTracking = () => {
      console.log('🔄 Manual preset load detected, resetting session tracking');
      setHasLoadedPresetsThisSession(false);
      sessionStorage.removeItem('presetsLoadedThisSession');
    };

    window.addEventListener('resetPresetSessionTracking', handleResetSessionTracking);
    return () => {
      window.removeEventListener('resetPresetSessionTracking', handleResetSessionTracking);
    };
  }, [migrateLegacySettings, storeSettings.toneAndModels, updateToneAndModels]);
  
  // Remove the problematic sync useEffect - no longer needed with direct store usage

  // Initialize settings when Settings page opens - with session tracking
  useEffect(() => {
    const initializeSettings = async () => {
      console.log('🚀 Initializing Settings page...');

      // Check if presets have already been loaded this session
      if (hasLoadedPresetsThisSession) {
        console.log('⏭️ Presets already loaded this session, skipping auto-load');
        return;
      }

      // Small delay to ensure Zustand stores are hydrated from localStorage
      await new Promise(resolve => setTimeout(resolve, 100));

      // Check if propSettings contains meaningful user data (not just empty defaults)
      const hasMeaningfulPropData = propSettings && (
        (propSettings.research && (
          (propSettings.research.structuredFields && Object.keys(propSettings.research.structuredFields).some(key =>
            Array.isArray(propSettings.research.structuredFields[key]) && propSettings.research.structuredFields[key].length > 0
          )) ||
          (propSettings.research.fields && Object.values(propSettings.research.fields).some(value => value && value.trim())) ||
          (propSettings.research.legacyFields && Object.values(propSettings.research.legacyFields).some(value => value && value.trim()))
        )) ||
        (propSettings.persona && (
          propSettings.persona.name?.trim() ||
          propSettings.persona.company?.trim() ||
          propSettings.persona.role?.trim() ||
          (propSettings.persona.targetRoles && propSettings.persona.targetRoles.length > 0)
        ))
      );

      if (hasMeaningfulPropData) {
        console.log('📦 Loading meaningful prop settings:', propSettings);
        loadSettings(propSettings);
        return;
      } else {
        console.log('🔄 Prop settings contain only default/empty data, proceeding to preset loading');
      }

      // Check if this is a reset operation (fields are empty)
      const currentSettings = storeSettings;
      const isResetState = !currentSettings.research.structuredFields ||
        Object.keys(currentSettings.research.structuredFields).every(key =>
          !currentSettings.research.structuredFields[key] ||
          currentSettings.research.structuredFields[key].length === 0
        );

      if (isResetState) {
        console.log('🔄 Reset state detected, skipping preset auto-loading');
        return;
      }

      // PASSIVE CHECK: Only verify session flag, don't actively load
      const alreadyLoadedThisSession = sessionStorage.getItem('presetsLoadedThisSession') === 'true';

      if (alreadyLoadedThisSession) {
        console.log('✅ Presets already loaded this session, skipping auto-load check');
        return;
      }

      console.log('ℹ️ Presets not yet loaded this session - UnifiedPresetManager will handle auto-load');
      // Auto-load is now handled by UnifiedPresetManager component
    };

    initializeSettings();
  }, [propSettings, loadSettings, hasLoadedPresetsThisSession, getAllPresets, loadPreset]); // Added missing dependencies

  
  
  const handleStructuredResearchChange = useCallback((criteria) => {
    // Update store directly - tab completion is calculated automatically
    updateResearch({ structuredFields: criteria });
  }, [updateResearch]);

  const handleStructuredPersonaChange = useCallback((persona) => {
    // Update store directly - tab completion is calculated automatically
    updatePersona(persona);
  }, [updatePersona]);

  
  const handleToneModelChange = useCallback((field, value) => {
    // Update store directly - tab completion is calculated automatically
    updateToneAndModels({ [field]: value });

    console.log('User changed model/tone:', { field, value });

    // Note: localStorage persistence is now handled by Zustand persist middleware
    // No manual localStorage operations needed as they conflict with the store
  }, [updateToneAndModels]);

  
  
  
  const SavePresetPopover = () => (
    showSavePresetPopover && (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
        <div className="bg-[#1A1A1A] rounded-lg p-6 max-w-md w-full mx-4 border border-white/10">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white">Save Preset</h3>
            <Button
              onClick={() => setShowSavePresetPopover(false)}
              variant="ghost"
              className="text-gray-400 hover:bg-[#2A2A2A] hover:text-gray-300 rounded-lg p-1 transition-colors duration-300"
            >
              <X size={20} />
            </Button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-300 mb-2 block">
                Preset Name
              </label>
              <input
                ref={presetNameRef}
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSavePreset();
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    setShowSavePresetPopover(false);
                    setPresetName('');
                  }
                }}
                placeholder="Enter preset name..."
                className="w-full px-3 py-2 bg-[#2A2A2A] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                autoFocus
              />
            </div>
            <div className="text-xs text-gray-400 bg-[#2A2A2A] p-3 rounded-lg">
              <p>💡 This will save your complete configuration including:</p>
              <ul className="mt-1 space-y-1">
                <li>• Research Criteria</li>
                <li>• Persona Criteria</li>
                <li>• AI Model Selections</li>
              </ul>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleSavePreset}
                disabled={!presetName.trim()}
                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Preset
              </Button>
              <Button
                onClick={handleCancelSavePreset}
                variant="outline"
                className="flex-1 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  );

  const tabs = [
    {
      id: 'research',
      label: 'Research Criteria',
      icon: Target,
      description: 'Configure research criteria and persona'
    }
  ];

  if (!isOpen) return null;

  // Get missing fields for first-time user guidance
  const missingFields = getMissingFields();

  return (
    <>
      {/* Main Settings Dialog */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
        <div className="bg-[#1A1A1A] rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto border border-white/10 shadow-xl">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Settings</h2>
              <p className="text-gray-400 text-sm">Configure your research criteria, persona, and AI models</p>
            </div>
            <Button
              onClick={onClose}
              variant="ghost"
              className="text-gray-400 hover:bg-[#2A2A2A] hover:text-gray-300 rounded-lg p-1 transition-colors duration-300"
            >
              <X size={24} />
            </Button>
          </div>

          {/* First-Time User Guidance */}
          <FieldGuidance missingFields={missingFields} />

          {/* Dummy Mode Toggle */}
          <div className="mb-6 p-4 bg-[#2A2A2A] rounded-lg border border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bot className={`w-5 h-5 ${isDummyMode ? 'text-cyan-400' : 'text-gray-400'}`} />
                <div>
                  <p className="text-sm font-medium text-white">Dummy Data Mode</p>
                  <p className="text-xs text-gray-400">
                    {isDummyMode
                      ? 'API calls are skipped, using test data'
                      : 'Real API calls will be made'}
                  </p>
                </div>
              </div>
              <Button
                onClick={toggleDummyMode}
                variant={isDummyMode ? "default" : "outline"}
                size="sm"
                className={isDummyMode
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                  : 'bg-[#1A1A1A] text-gray-300 border-white/20 hover:bg-[#2A2A2A]'
                }
              >
                {isDummyMode ? 'Enabled' : 'Disabled'}
              </Button>
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            {/* Research Criteria Tab */}
            <Card className="bg-[#2A2A2A] border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-cyan-400" />
                  Research Criteria & Persona
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 4-Field Research Criteria */}
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Research Criteria (4-Field System)</h4>
                  <FourFieldResearchCriteria
                    criteria={storeSettings.research.structuredFields}
                    onChange={handleStructuredResearchChange}
                  />
                </div>

                {/* Persona Section */}
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Persona Configuration</h4>
                  <UserProfile
                    persona={storeSettings.persona}
                    onChange={handleStructuredPersonaChange}
                  />
                </div>

                {/* AI Model Selection */}
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-3">AI Model Preferences</h4>
                  <AIModelPreferences
                    toneAndModels={storeSettings.toneAndModels}
                    onChange={handleToneModelChange}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Preset Management */}
            <Card className="bg-[#2A2A2A] border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-cyan-400" />
                  Preset Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <UnifiedPresetManager />
              </CardContent>
            </Card>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-white/10">
            <Button
              onClick={onClose}
              variant="outline"
              className="bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Settings
            </Button>
          </div>
        </div>
      </div>

      {/* Save Preset Popover */}
      <SavePresetPopover />

      {/* Success Overlay */}
      {showSuccess && (
        <div className={`fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center transition-opacity duration-300 ${isClosing ? 'opacity-0' : 'opacity-100'}`}>
          <div className="bg-[#1A1A1A] rounded-lg p-8 max-w-md w-full mx-4 border border-white/10 shadow-xl text-center">
            <div className="mb-4">
              <CheckCircle className="w-16 h-16 text-green-400 mx-auto" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              {successMessage}
            </h3>
            {successSubMessage && (
              <p className="text-gray-400 mb-6">
                {successSubMessage}
              </p>
            )}
            <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-400"></div>
              <span>Processing...</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SettingsPage;
