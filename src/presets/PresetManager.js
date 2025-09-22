// src/presets/PresetManager.js
import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.jsx';
import { Button } from '../components/ui/button.jsx';
import { Plus, Settings, Bookmark, Trash2, X } from 'lucide-react';
import { usePresetOperations } from './usePresetOperations.js';
import PresetList from './PresetList.js';
import PresetSaveForm from './PresetSaveForm.js';
import { PRESET_TYPES } from './presetConstants.js';

const PresetManager = ({
  settings,
  setSettings,
  updateTabCompletion,
  autoLoadPresets = false, // Disabled to prevent conflicts with unified system
  activeTab = null
}) => {
  const [showSaveForm, setShowSaveForm] = useState(false);
  
  const presetOps = usePresetOperations(settings, setSettings, updateTabCompletion);

  // Auto-load last used presets
  useEffect(() => {
    if (!autoLoadPresets) return;

    const timer = setTimeout(() => {
      console.log('=== PRESET MANAGER AUTO-LOAD DEBUG ===');
      console.log('Auto-load effect triggered (delayed):', {
        activeTab,
        researchPresets: presetOps.researchPresets?.length || 0,
        personaPresets: presetOps.personaPresets?.length || 0,
        lastUsedResearchPresetId: localStorage.getItem('lastResearchPreset'),
        lastUsedPersonaPresetId: localStorage.getItem('lastPersonaPreset')
      });
      
      // Only auto-load presets for the active tab to prevent conflicts
      if (activeTab === 'research' || !activeTab) {
        // Try to load last used research preset
        if (presetOps.researchPresets && presetOps.researchPresets.length > 0) {
          // Find the most recently used research preset
          const lastUsedResearch = presetOps.researchPresets.find(p => 
            p.id === localStorage.getItem('lastResearchPreset')
          );
          
          if (lastUsedResearch) {
            console.log('✅ Auto-loading last used research preset:', {
              id: lastUsedResearch.id,
              name: lastUsedResearch.name,
              data: lastUsedResearch.data
            });
            presetOps.handleLoadPreset(lastUsedResearch, PRESET_TYPES.RESEARCH, { isAutoLoad: true });
          } else {
            console.log('⚠️ No last used research preset found, loading first available');
            // Load the first available research preset as fallback
            const firstResearchPreset = presetOps.researchPresets[0];
            if (firstResearchPreset) {
              presetOps.handleLoadPreset(firstResearchPreset, PRESET_TYPES.RESEARCH, { isAutoLoad: true });
            }
          }
        } else {
          console.log('⚠️ No research presets available for auto-load');
        }
      }
      
      if (activeTab === 'personal' || !activeTab) {
        // Try to load last used persona preset
        if (presetOps.personaPresets && presetOps.personaPresets.length > 0) {
          // Find the most recently used persona preset
          const lastUsedPersona = presetOps.personaPresets.find(p => 
            p.id === localStorage.getItem('lastPersonaPreset')
          );
          
          if (lastUsedPersona) {
            console.log('✅ Auto-loading last used persona preset:', {
              id: lastUsedPersona.id,
              name: lastUsedPersona.name,
              data: lastUsedPersona.data
            });
            presetOps.handleLoadPreset(lastUsedPersona, PRESET_TYPES.PERSONA, { isAutoLoad: true });
          } else {
            console.log('⚠️ No last used persona preset found, loading first available');
            // Load the first available persona preset as fallback
            const firstPersonaPreset = presetOps.personaPresets[0];
            if (firstPersonaPreset) {
              presetOps.handleLoadPreset(firstPersonaPreset, PRESET_TYPES.PERSONA, { isAutoLoad: true });
            }
          }
        } else {
          console.log('⚠️ No persona presets available for auto-load');
        }
      }
      console.log('=== END PRESET MANAGER AUTO-LOAD DEBUG ===');
    }, 1000); // Slightly longer delay to ensure store is ready
    
    return () => clearTimeout(timer);
  }, [presetOps.researchPresets, presetOps.personaPresets, autoLoadPresets, presetOps.handleLoadPreset, activeTab]);

  const handleSave = useCallback(async () => {
    try {
      await presetOps.handleSavePreset();
      setShowSaveForm(false);
    } catch (error) {
      // Error is already handled in the hook with toast
    }
  }, [presetOps]);

  const handleCancelSave = useCallback(() => {
    setShowSaveForm(false);
    presetOps.setPresetName('');
  }, [presetOps]);

  // Determine which preset type to show based on activeTab
  const showResearch = !activeTab || activeTab === 'research';
  const showPersona = !activeTab || activeTab === 'personal';

  // Auto-set the preset type based on active tab
  useEffect(() => {
    if (activeTab) {
      if (activeTab === 'research') {
        presetOps.setPresetType(PRESET_TYPES.RESEARCH);
      } else if (activeTab === 'personal') {
        presetOps.setPresetType(PRESET_TYPES.PERSONA);
      }
    }
  }, [activeTab, presetOps.setPresetType]);

  // Handle save button clicks from the UI
  useEffect(() => {
    const handleOpenPresetSave = (event) => {
      const { type } = event.detail;
      if (type === 'research') {
        presetOps.setPresetType(PRESET_TYPES.RESEARCH);
      } else if (type === 'persona') {
        presetOps.setPresetType(PRESET_TYPES.PERSONA);
      }
      setShowSaveForm(true);
    };

    window.addEventListener('openPresetSave', handleOpenPresetSave);
    return () => {
      window.removeEventListener('openPresetSave', handleOpenPresetSave);
    };
  }, [presetOps.setPresetType]);

  return (
    <div>
      {/* Save Preset Form - only show when requested */}
      {showSaveForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-[#1A1A1A] rounded-lg p-6 max-w-md w-full mx-4 border border-white/10">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Save Preset</h3>
              <Button 
                onClick={() => setShowSaveForm(false)}
                variant="ghost"
                className="text-gray-400 hover:bg-[#2A2A2A] hover:text-gray-300 rounded-lg p-1 transition-colors duration-300"
              >
                <X size={20} />
              </Button>
            </div>
            <PresetSaveForm
              presetName={presetOps.presetName}
              presetType={presetOps.presetType}
              setPresetName={presetOps.setPresetName}
              setPresetType={presetOps.setPresetType}
              onSave={handleSave}
              onCancel={handleCancelSave}
            />
          </div>
        </div>
      )}

      {/* Preset Lists */}
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {showResearch && presetOps.researchPresets && presetOps.researchPresets.length > 0 && (
          <div className="space-y-2">
            {presetOps.researchPresets.map((preset) => (
              <div key={preset.id} className="flex items-center justify-between p-3 bg-[#1A1A1A] rounded-lg border border-white/10">
                <div className="flex items-center gap-3">
                  <Bookmark className="w-4 h-4 text-yellow-500" />
                  <div>
                    <div className="text-sm font-medium text-white">{preset.name}</div>
                    <div className="text-xs text-gray-400">
                      {preset.useNewSystem ? '4-Field System' : '9-Field System'} • {preset.createdAt ? new Date(preset.createdAt).toLocaleDateString() : 'No date'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => presetOps.handleLoadPreset(preset, PRESET_TYPES.RESEARCH)}
                    size="sm"
                    variant="outline"
                    className="bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
                  >
                    Load
                  </Button>
                  <Button
                    onClick={() => presetOps.handleDeletePreset(preset.id, PRESET_TYPES.RESEARCH)}
                    size="sm"
                    variant="outline"
                    className="bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showPersona && presetOps.personaPresets && presetOps.personaPresets.length > 0 && (
          <div className="space-y-2">
            {presetOps.personaPresets.map((preset) => (
              <div key={preset.id} className="flex items-center justify-between p-3 bg-[#1A1A1A] rounded-lg border border-white/10">
                <div className="flex items-center gap-3">
                  <Bookmark className="w-4 h-4 text-yellow-500" />
                  <div>
                    <div className="text-sm font-medium text-white">{preset.name}</div>
                    <div className="text-xs text-gray-400">
                      {(preset.data && preset.data.name) || 'No name'} • {(preset.data && preset.data.targetRoles && preset.data.targetRoles[0]) || 'No role'} • {preset.createdAt ? new Date(preset.createdAt).toLocaleDateString() : 'No date'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => presetOps.handleLoadPreset(preset, PRESET_TYPES.PERSONA)}
                    size="sm"
                    variant="outline"
                    className="bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
                  >
                    Load
                  </Button>
                  <Button
                    onClick={() => presetOps.handleDeletePreset(preset.id, PRESET_TYPES.PERSONA)}
                    size="sm"
                    variant="outline"
                    className="bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {((showResearch && (!presetOps.researchPresets || presetOps.researchPresets.length === 0)) ||
         (showPersona && (!presetOps.personaPresets || presetOps.personaPresets.length === 0))) && (
          <div className="text-center py-8 text-gray-400">
            <Bookmark className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No {activeTab === 'research' ? 'research' : 'persona'} presets saved yet</p>
            <p className="text-xs mt-1">Save your current {activeTab === 'research' ? 'research criteria' : 'persona configuration'} as a preset for quick access</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PresetManager;