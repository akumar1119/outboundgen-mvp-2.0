// src/presets/PresetSaveForm.js
import React from 'react';
import { Button } from '../components/ui/button.jsx';
import { Save, X } from 'lucide-react';
import { PRESET_TYPES } from './presetConstants.js';

const PresetSaveForm = ({ 
  presetName, 
  presetType, 
  setPresetName, 
  setPresetType, 
  onSave, 
  onCancel 
}) => {
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          onClick={() => setPresetType(PRESET_TYPES.RESEARCH)}
          className={`flex-1 py-2 px-4 rounded-lg transition-all ${
            presetType === PRESET_TYPES.RESEARCH
              ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
              : 'bg-[#2A2A2A] text-gray-300 hover:bg-[#3A3A3A]'
          }`}
        >
          Research Preset
        </button>
        <button
          onClick={() => setPresetType(PRESET_TYPES.PERSONA)}
          className={`flex-1 py-2 px-4 rounded-lg transition-all ${
            presetType === PRESET_TYPES.PERSONA
              ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
              : 'bg-[#2A2A2A] text-gray-300 hover:bg-[#3A3A3A]'
          }`}
        >
          Persona Preset
        </button>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Preset Name
        </label>
        <input
          type="text"
          value={presetName}
          onChange={(e) => setPresetName(e.target.value)}
          placeholder={`Enter ${presetType} preset name`}
          className="w-full p-3 bg-[#0E0E0E] border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent transition-all text-white placeholder-gray-400"
          onKeyPress={(e) => e.key === 'Enter' && onSave()}
        />
      </div>
      
      <div className="flex gap-3 pt-4">
        <Button
          onClick={onCancel}
          className="flex-1 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 border-none"
        >
          Cancel
        </Button>
        <Button
          onClick={onSave}
          disabled={!presetName.trim()}
          className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Preset
        </Button>
      </div>
    </div>
  );
};

export default PresetSaveForm;