// src/components/SettingsPage.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Target, User, MessageSquare, Bot, Save, X, CheckCircle, Settings, Bookmark, Database, Play, Square, AlertTriangle, Package } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';
import ModelSelector from './ui/ModelSelector.jsx';
import UserProfile from './UserProfile.jsx';
import FourFieldResearchCriteria from './FourFieldResearchCriteria.jsx';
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
  const storeAreAllTabsCompleted = useUnifiedSettingsStore((state) => state.areAllTabsCompleted);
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
  const [activeTab, setActiveTab] = useState('research');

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

  // Field notifications for first-time user guidance
  const {
    hasEmptyResearchFields,
    hasEmptyToneField,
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
    // For first-time setup, require all tabs to be completed
    const isFirstTimeSetup = !hasAnySavedSettings;
    const shouldSavePreset = isFirstTimeSetup ? storeAreAllTabsCompleted() : storeHasChanges;

    if (shouldSavePreset) {
      setPresetName(generatePresetName());
      setShowSavePresetPopover(true);
      return;
    }

    // Save settings using unified store
    const savedSettings = saveSettings();

    // Call parent callback if provided
    if (onUpdateSettings) {
      onUpdateSettings(savedSettings);
    }

    // Show professional success overlay instead of toast
    showSuccessOverlay('Settings Successfully Saved', 'All settings have been saved and loaded');
  }, [storeHasChanges, storeAreAllTabsCompleted, hasAnySavedSettings, generatePresetName, saveSettings, onUpdateSettings, onClose, toast]);

  // Handle save preset from popover
  const handleSavePreset = useCallback(async () => {
    if (!presetName.trim()) {
      toast({
        title: "Preset name required",
        description: "Please enter a name for your preset.",
        variant: "error"
      });
      return;
    }

    try {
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
  }, [presetName, storeSettings, savePreset, onUpdateSettings, onClose, toast, setLastUsedPreset]);

  // Handle success overlay with smooth animation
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
          researchModel: globalModels.research || 'openai/gpt-4o-mini:online',
          contentGenerationModel: globalModels.content || 'deepseek/deepseek-chat-v3.1:free'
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

      // Otherwise, try to load the last used preset - ONCE per session
      try {
        const lastUsedPresetId = localStorage.getItem('lastUsedPreset');
        console.log('🔍 Last used preset ID:', lastUsedPresetId);

        if (lastUsedPresetId) {
          // Get all presets directly from the hook
          const allPresets = getAllPresets();
          console.log('📋 Available presets:', allPresets);
          console.log('📊 Preset count:', allPresets.length);

          const lastPreset = allPresets.find(p => p.id === lastUsedPresetId);

          if (lastPreset) {
            console.log('🔄 Loading last used preset on Settings open (once per session):', lastPreset.name);
            console.log('📄 Preset data research:', lastPreset.data?.research);
            console.log('📄 Preset data persona:', lastPreset.data?.persona);
            console.log('📄 Preset data toneAndModels:', lastPreset.data?.toneAndModels);

            await loadPreset(lastPreset);

            // Mark that presets have been loaded this session
            setHasLoadedPresetsThisSession(true);

            // Store session state in localStorage for persistence across page reloads
            sessionStorage.setItem('presetsLoadedThisSession', 'true');

            console.log('✅ Preset loaded successfully and session tracking updated');
          } else {
            console.log('❌ Last used preset not found in available presets');
            console.log('🔍 Available preset IDs:', allPresets.map(p => p.id));
          }
        } else {
          console.log('ℹ️ No last used preset found');
        }
      } catch (error) {
        console.error('❌ Failed to load last used preset:', error);
        // Silently fail - user can manually load presets
      }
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

  
  
  
  const tabs = [
    {
      id: 'research',
      label: 'Research Criteria',
      icon: Target,
      description: 'Configure research criteria and persona'
    },
    {
      id: 'tone',
      label: 'Tone & AI Models',
      icon: MessageSquare,
      description: 'Communication preferences and AI models'
    }
  ];

  if (!isOpen) return null;

  // Save Preset Popover Dialog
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
                <li>• Tone & Style Settings</li>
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-[#1A1A1A] rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto border border-white/10 shadow-xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-cyan-500" />
              Set Criteria
            </h2>
            <p className="text-gray-400 mt-1">Configure your research criteria and preferences</p>
          </div>
          <div className="flex items-center gap-2">
            {storeHasChanges && (
              <Badge variant="warning" className="bg-yellow-100 text-yellow-800">
                Unsaved Changes
              </Badge>
            )}
            <Button 
              onClick={onClose}
              variant="ghost"
              className="text-gray-400 hover:bg-[#2A2A2A] hover:text-gray-300 rounded-lg p-1 transition-colors duration-300"
            >
              <X size={20} />
            </Button>
          </div>
        </div>

        {/* Dummy Data Toggle Section */}
        <Card className="bg-[#252525] border-white/10 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Database className="w-5 h-5 text-orange-500" />
              Development Testing Mode
            </CardTitle>
            <p className="text-sm text-gray-400">
              Toggle dummy data mode to skip API calls and use sample data for testing functionality
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isDummyMode ? 'bg-orange-500/20' : 'bg-gray-500/20'}`}>
                  {isDummyMode ? (
                    <Play className="w-5 h-5 text-orange-400" />
                  ) : (
                    <Square className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-medium text-white">
                    Dummy Data Mode: {isDummyMode ? 'Enabled' : 'Disabled'}
                  </div>
                  <div className="text-xs text-gray-400">
                    {isDummyMode 
                      ? 'Using sample data - no API tokens consumed'
                      : 'Making real API calls - tokens will be consumed'
                    }
                  </div>
                </div>
              </div>
              <Button
                onClick={toggleDummyMode}
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  isDummyMode
                    ? 'bg-orange-500 hover:bg-orange-600 text-white'
                    : 'bg-gray-600 hover:bg-gray-700 text-white'
                }`}
              >
                {isDummyMode ? 'Disable Dummy Data' : 'Enable Dummy Data'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 bg-[#0E0E0E] p-1 rounded-lg">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isCompleted = storeTabCompletion[tab.id];

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md transition-all duration-200
                  ${isActive 
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{tab.label}</span>
                {isCompleted && (
                  <CheckCircle className="w-4 h-4 text-green-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Notification removed - unified system handles all presets */}

  
          {/* Tab Content */}
          <div className="transition-all duration-300">
            {/* Field guidance for first-time users */}
            <FieldGuidance missingFields={getMissingFields()} />

            {activeTab === 'research' && (
              <div className="space-y-6">

                {/* User Profile Auto-Capture */}
                <UserProfile />

                {/* NEW 4-Field Research Criteria */}
                <Card className="bg-[#252525] border-white/10">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <Target className="w-5 h-5 text-cyan-500" />
                      4-Field Research Criteria
                    </CardTitle>
                    <p className="text-sm text-gray-400">
                      Configure your sales research approach with these key fields
                    </p>
                  </CardHeader>
                  <CardContent>
                    <FourFieldResearchCriteria
                      criteria={storeSettings.research.structuredFields || {}}
                      onChange={(criteria) => updateResearch({ structuredFields: criteria })}
                    />
                  </CardContent>
                </Card>

              </div>
            )}

          {activeTab === 'tone' && (
            <div className="space-y-6">
              {/* Communication Style */}
              <Card className="bg-[#252525] border-white/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <MessageSquare className="w-5 h-5 text-purple-500" />
                    Communication Style
                  </CardTitle>
                  <p className="text-sm text-gray-400">
                    Choose your preferred communication tone and approach
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {
                        value: 'Direct & Concise',
                        label: 'Direct & Concise',
                        description: 'Straight to the point, clear and efficient communication'
                      },
                      {
                        value: 'Consultative / Value-Driven',
                        label: 'Consultative',
                        description: 'Advisory approach focused on delivering value and insights'
                      },
                      {
                        value: 'Curious / Question-Based',
                        label: 'Curious',
                        description: 'Inquisitive approach that engages through thoughtful questions'
                      },
                      {
                        value: 'Social Proof / Case Study',
                        label: 'Social Proof',
                        description: 'Evidence-based approach using success stories and testimonials'
                      },
                      {
                        value: 'Industry-Specific Insights',
                        label: 'Industry Expert',
                        description: 'Demonstrates deep knowledge of specific industry trends'
                      },
                      {
                        value: 'Problem-Agitation',
                        label: 'Problem-Focused',
                        description: 'Highlights challenges to create urgency for solutions'
                      },
                      {
                        value: 'Warm Introduction',
                        label: 'Warm & Friendly',
                        description: 'Relationship-building approach with personal touch'
                      },
                      {
                        value: 'Professional Authority',
                        label: 'Authority',
                        description: 'Confident, expert tone that establishes credibility'
                      }
                    ].map((tone) => (
                      <button
                        key={tone.value}
                        onClick={() => handleToneModelChange('tone', tone.value)}
                        className={`
                          p-3 rounded-lg border transition-all duration-200 text-left
                          ${storeSettings.toneAndModels.tone === tone.value
                            ? 'border-purple-500 bg-purple-500/10 text-purple-400'
                            : 'border-white/10 text-gray-300 hover:border-white/20 hover:bg-white/5'
                          }
                          group relative`}
                      >
                        <div className="font-medium text-sm">{tone.label}</div>
                        <div className="text-xs text-gray-400 mt-1 group-hover:text-gray-300">
                          {tone.description}
                        </div>
                        {storeSettings.toneAndModels.tone === tone.value && (
                          <div className="absolute top-2 right-2">
                            <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* AI Model Preferences */}
              <Card className="bg-[#252525] border-white/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Bot className="w-5 h-5 text-cyan-500" />
                    AI Model Preferences
                  </CardTitle>
                  <p className="text-sm text-gray-400">
                    Choose your preferred AI models for content generation
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Research Model</label>
                    <div className="p-3 bg-[#1A1A1A] border border-white/10 rounded-lg">
                      <ModelSelector
                        type="research"
                        value={storeSettings.toneAndModels.researchModel}
                        onChange={(value) => handleToneModelChange('researchModel', value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Content Generation Model</label>
                    <div className="p-3 bg-[#1A1A1A] border border-white/10 rounded-lg">
                      <ModelSelector
                        type="content"
                        value={storeSettings.toneAndModels.contentGenerationModel}
                        onChange={(value) => handleToneModelChange('contentGenerationModel', value)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Complete Configuration Presets - Visible in all tabs at the bottom */}
        <Card className="bg-[#252525] border-white/10 mt-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-yellow-500" />
                <CardTitle className="text-white">Saved Configurations</CardTitle>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-400">{currentPresets.length}/{MAX_PRESETS}</span>
                {currentPresets.length >= MAX_PRESETS && (
                  <div className="flex items-center gap-1 text-yellow-500">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Limit reached</span>
                  </div>
                )}
              </div>
            </div>
            <p className="text-sm text-gray-400 mt-2">
                Save and load complete configurations (Research, Persona, Tone & Models)
              </p>
          </CardHeader>
          <CardContent>
            <UnifiedPresetManager
              settings={storeSettings}
              setSettings={(newSettings) => {
                // Update store when preset manager changes settings
                loadSettings(newSettings);
              }}
              autoLoadPresets={false}  // Disabled to prevent race conditions
            />
          </CardContent>
        </Card>

        {/* Action Buttons - Moved to very bottom */}
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-white/10">
          <div className="text-sm text-gray-400">
            {researchHistory.length} research sessions saved
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => {
                resetToDefaults();
                toast({
                  title: "Settings Reset",
                  description: "All fields have been cleared in all tabs.",
                  variant: "success"
                });
              }}
              variant="outline"
              className="px-6 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
            >
              Reset
            </Button>
            <Button
              onClick={handleSave}
              disabled={!storeHasChanges && !storeAreAllTabsCompleted()}
              className="px-6 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Settings
            </Button>
          </div>
        </div>
      </div>

      {/* Save Preset Popover Dialog */}
      <SavePresetPopover />

      {/* Success Overlay - Professional Minimalist Design */}
      {showSuccess && (
        <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300 ${
          isClosing ? 'opacity-0' : 'opacity-100'
        }`}>
          <div className={`transform transition-all duration-300 ${
            isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
          }`}>
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl p-8 shadow-2xl max-w-sm mx-4 text-center">
              {/* Simple checkmark icon */}
              <div className={`w-12 h-12 mx-auto mb-4 rounded-full bg-green-500/10 flex items-center justify-center transition-all duration-300 ${
                isClosing ? 'scale-75' : 'scale-100'
              }`}>
                <CheckCircle className="text-green-400" size={24} strokeWidth={2.5} />
              </div>

              {/* Clean typography */}
              <div className={`transition-all duration-300 delay-100 ${
                isClosing ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
              }`}>
                <h3 className="text-lg font-semibold text-white mb-1">{successMessage}</h3>
                {successSubMessage && (
                  <p className="text-sm text-gray-400">{successSubMessage}</p>
                )}
              </div>

              {/* Subtle progress indicator */}
              <div className={`mt-4 overflow-hidden transition-all duration-300 delay-200 ${
                isClosing ? 'opacity-0 max-h-0' : 'opacity-100 max-h-6'
              }`}>
                <div className="w-full bg-gray-700 rounded-full h-1">
                  <div
                    className="bg-gradient-to-r from-cyan-500 to-purple-500 h-1 rounded-full transition-all duration-1000"
                    style={{ width: isClosing ? '0%' : '100%' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SettingsPage;