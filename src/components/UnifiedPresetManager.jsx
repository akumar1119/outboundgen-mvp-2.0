// src/components/UnifiedPresetManager.js
import { useCallback, useEffect, useState } from 'react';
import { Button } from './ui/button.jsx';
import { AlertTriangle, Bookmark, Trash2, X } from 'lucide-react';
import useUnifiedPreset from '../hooks/useUnifiedPreset.js';
import { useToast } from './ui/use-toast.jsx';
import { useUnifiedSettingsStore } from '../stores/UnifiedSettingsStore.js';

const UnifiedPresetManager = ({
  settings,
  setSettings, // Keep for backward compatibility but don't use
  updateTabCompletion,
  // autoLoadPresets prop removed - auto-load now handled internally with session tracking
}) => {
  // Use unified settings store for auto-load functionality
  const {
    settings: storeSettings,
    loadPreset: loadStorePreset,
    hasUnsavedChanges
  } = useUnifiedSettingsStore();

  const [showSaveForm, setShowSaveForm] = useState(false);
  const [presetName, setPresetName] = useState('');

  // Session tracking to prevent multiple auto-loads
  const [hasLoadedPresetsThisSession, setHasLoadedPresetsThisSession] = useState(false);

  const {
    presets,
    savePreset,
    deletePreset,
    setLastUsedPreset
  } = useUnifiedPreset();

  const { toast } = useToast();

  // Maximum presets constant
  const MAX_PRESETS = 5;

  // Handle save button clicks from the UI
  React.useEffect(() => {
    const handleOpenPresetSave = (event) => {
      setShowSaveForm(true);
    };

    window.addEventListener('openUnifiedPresetSave', handleOpenPresetSave);
    return () => {
      window.removeEventListener('openUnifiedPresetSave', handleOpenPresetSave);
    };
  }, []);

  // Auto-load preset on component mount if not already loaded this session
  useEffect(() => {
    // Check if presets have already been loaded this session
    const alreadyLoadedThisSession = sessionStorage.getItem('presetsLoadedThisSession') === 'true';

    if (!alreadyLoadedThisSession && !hasLoadedPresetsThisSession) {
      const lastUsedPresetId = localStorage.getItem('lastUsedPreset');

      if (lastUsedPresetId) {
        // Find the preset from available presets
        const lastPreset = presets.find(p => p.id === lastUsedPresetId);

        if (lastPreset) {
          console.log('🔄 Auto-loading last used preset:', lastPreset.name);

          // Load preset with isAutoLoad flag to skip toast notification
          loadStorePreset(lastPreset)
            .then(() => {
              // Mark that presets have been loaded this session
              setHasLoadedPresetsThisSession(true);
              sessionStorage.setItem('presetsLoadedThisSession', 'true');
              console.log('✅ Preset auto-loaded and session tracking updated');
            })
            .catch(error => {
              console.error('❌ Failed to auto-load preset:', error);
            });
        }
      }
    }
  }, [presets, hasLoadedPresetsThisSession, loadStorePreset]); // Dependencies for auto-load

  const handleLoadPreset = useCallback(async (preset, options = {}) => {
    try {

      // Use the unified store to load the preset
      await loadStorePreset(preset);

      // Set last used preset
      setLastUsedPreset(preset.id);
      localStorage.setItem('lastUsedPreset', preset.id);

      // Dispatch events for UI updates
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('researchDataUpdated', {
          detail: { structuredFields: storeSettings.research.structuredFields }
        }));
      }, 100);

      // Update tab completion if callback provided
      if (updateTabCompletion) {
        updateTabCompletion(storeSettings);
      }

      if (!options.isAutoLoad) {
        toast({
          title: 'Preset loaded successfully',
          description: `"${preset.name}" has been loaded and applied.`,
          variant: 'success'
        });
      }

      return storeSettings;
    } catch (error) {
      console.error('❌ Failed to load preset:', error);
      toast({
        title: 'Failed to load preset',
        description: 'There was an error loading your preset. Please try again.',
        variant: 'error'
      });
      throw error;
    }
  }, [loadStorePreset, setLastUsedPreset, storeSettings, updateTabCompletion, toast]);

  const handleSavePreset = useCallback(async () => {
    if (!presetName.trim()) {
      toast({
        title: 'Preset name required',
        description: 'Please enter a name for your preset.',
        variant: 'error'
      });
      return;
    }

    try {
      const presetData = {
        research: storeSettings.research,
        persona: storeSettings.persona,
        toneAndModels: storeSettings.toneAndModels
      };

      const savedPreset = savePreset(presetName, presetData);
      const isOverride = savedPreset.updatedAt !== undefined;

      // Reset auto-load flag so the new preset can auto-load on next app start
      sessionStorage.removeItem('presetAutoLoaded');

      setPresetName('');
      setShowSaveForm(false);

      toast({
        title: isOverride ? 'Preset updated successfully' : 'Preset saved successfully',
        description: `"${presetName}" has been ${isOverride ? 'updated' : 'saved'} to your presets.`,
        variant: 'success'
      });

      return savedPreset;
    } catch (error) {
      // Handle specific error for maximum presets limit
      if (error.message.includes('Maximum limit of') && error.message.includes('presets reached')) {
        toast({
          title: 'Maximum Presets Limit Reached',
          description: error.message,
          variant: 'warning'
        });
      } else {
        toast({
          title: 'Failed to save preset',
          description: 'There was an error saving your preset. Please try again.',
          variant: 'error'
        });
      }
      throw error;
    }
  }, [presetName, storeSettings, savePreset, toast]);

  const handleDeletePreset = useCallback(async (presetId) => {
    try {
      const preset = presets.find(p => p.id === presetId);
      deletePreset(presetId);

      toast({
        title: 'Preset deleted successfully',
        description: `"${preset?.name}" has been removed from your presets.`,
        variant: 'success'
      });

      return preset;
    } catch (error) {
      toast({
        title: 'Failed to delete preset',
        description: 'There was an error deleting your preset. Please try again.',
        variant: 'error'
      });
      throw error;
    }
  }, [presets, deletePreset, toast]);

  return (
    <div>
      {/* Save Preset Form */}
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
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-300 mb-2 block">
                  Preset Name
                </label>
                <input
                  type="text"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder="Enter preset name..."
                  className="w-full px-3 py-2 bg-[#2A2A2A] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={handleSavePreset}
                  disabled={!presetName.trim()}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save
                </Button>
                <Button
                  onClick={() => {
                    setShowSaveForm(false);
                    setPresetName('');
                  }}
                  variant="outline"
                  className="flex-1 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preset List */}
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {/* Preset Count Indicator */}
        <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
          <span>Saved Configurations ({presets.length}/{MAX_PRESETS})</span>
          {presets.length >= MAX_PRESETS && (
            <div className="flex items-center gap-1 text-yellow-500">
              <AlertTriangle className="w-4 h-4" />
              <span>Limit reached</span>
            </div>
          )}
        </div>

        {presets.length > 0 ? (
          <div className="space-y-2">
            {presets.map((preset) => (
              <div key={preset.id} className="flex items-center justify-between p-3 bg-[#1A1A1A] rounded-lg border border-white/10">
                <div className="flex items-center gap-3">
                  <Bookmark className="w-4 h-4 text-yellow-500" />
                  <div>
                    <div className="text-sm font-medium text-white">{preset.name}</div>
                    <div className="text-xs text-gray-400">
                      Complete Configuration • {preset.updatedAt ?
                        `Updated ${new Date(preset.updatedAt).toLocaleDateString()}` :
                        `Created ${new Date(preset.createdAt).toLocaleDateString()}`
                      }
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => handleLoadPreset(preset)}
                    size="sm"
                    variant="outline"
                    className="bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
                  >
                    Load
                  </Button>
                  <Button
                    onClick={() => handleDeletePreset(preset.id)}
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
        ) : (
          <div className="text-center py-8 text-gray-400">
            <Bookmark className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No presets saved yet</p>
            <p className="text-xs mt-1">Save your current configuration as a preset for quick access</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnifiedPresetManager;