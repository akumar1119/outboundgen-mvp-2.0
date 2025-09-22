// src/components/ToneSelector.jsx (fixed version)
import React, { useState, useEffect, memo } from 'react';
import { Info } from 'lucide-react';
import { TONE_INSTRUCTIONS } from '../utils/sharedConstants.js';

const ToneSelector = ({ tone, setTone }) => {
  const [hoveredTone, setHoveredTone] = useState(null);
  
  // Define display names for better UI presentation (matching original display names)
  const toneDisplayNames = {
    "Direct & Concise": "Direct & Concise",
    "Consultative / Value-Driven": "Consultative",
    "Friendly & Warm": "Friendly & Warm",
    "Challenger / Disruptive": "Challenger",
    "Data-Backed / ROI-Focused": "Data-Backed",
    "Storytelling / Relatable": "Storytelling",
    "Urgent / Time-Sensitive": "Urgent"
  };
  
  // Use the tones from sharedConstants to ensure consistency
  const tones = Object.keys(TONE_INSTRUCTIONS).map(toneId => ({
    id: toneId,
    name: toneDisplayNames[toneId] || toneId, // Use display name if available
    description: TONE_INSTRUCTIONS[toneId]
  }));
  
  const handleToneChange = (toneId) => {
    console.log('=== Tone Selector Debug ===');
    console.log('Tone selected:', toneId);
    console.log('Current tone (prop):', tone);
    console.log('setTone function:', setTone);
    
    // Call the setTone function directly
    if (typeof setTone === 'function') {
      setTone(toneId);
      console.log('setTone function called successfully');
    } else {
      console.error('setTone is not a function');
    }
  };
  
  return (
    <div>
      <h3 className="text-base font-semibold text-white mb-3">Tone & Style</h3>
      <div className="grid grid-cols-2 gap-2">
        {tones.map((tone) => (
          <div key={tone.id} className="relative">
            <button
              onClick={() => handleToneChange(tone.id)}
              onMouseEnter={() => setHoveredTone(tone.id)}
              onMouseLeave={() => setHoveredTone(null)}
              className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:-translate-y-1 active:translate-y-0 ${
                tone === tone.id
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                  : 'bg-[#1A1A1A] border border-white/10 text-gray-300 hover:bg-[#2A2A2A]'
              }`}
            >
              {tone.name}
            </button>
            
            {/* Tooltip with description - positioned to avoid overflow */}
            {hoveredTone === tone.id && (
              <div className="absolute z-10 w-64 p-3 mt-1 text-xs text-white bg-[#1A1A1A] rounded-lg shadow-lg border border-white/10 left-0 transform -translate-x-0 transition-all duration-300">
                <div className="flex items-start">
                  <Info className="w-4 h-4 text-cyan-400 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{tone.description}</span>
                </div>
                <div className="absolute bottom-0 left-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-[#1A1A1A] -mb-1"></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default memo(ToneSelector, (prevProps, nextProps) => {
  // Only re-render if the tone prop changes
  return prevProps.tone === nextProps.tone;
});