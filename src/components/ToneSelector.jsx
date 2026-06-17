// src/components/ToneSelector.jsx (fixed version)
import React, { useState, useEffect, memo } from 'react';
import { Info } from 'lucide-react';
import { TONE_DIRECTIVES, TONE_OPTIONS_V2 } from '../utils/sharedConstants.js';

const ToneSelector = ({ tone, setTone }) => {
  const [hoveredTone, setHoveredTone] = useState(null);

  // v2: only the 4 voice-driven tones. Each has a concrete writing directive.
  const tones = TONE_OPTIONS_V2.map(({ id, name }) => ({
    id,
    name,
    description: TONE_DIRECTIVES[id]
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
        {tones.map((toneOption) => (
          <div key={toneOption.id} className="relative">
            <button
              onClick={() => handleToneChange(toneOption.id)}
              onMouseEnter={() => setHoveredTone(toneOption.id)}
              onMouseLeave={() => setHoveredTone(null)}
              className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:-translate-y-1 active:translate-y-0 ${
                tone === toneOption.id
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                  : 'bg-[#1A1A1A] border border-white/10 text-gray-300 hover:bg-[#2A2A2A]'
              }`}
            >
              {toneOption.name}
            </button>

            {/* Tooltip with description - positioned to avoid overflow */}
            {hoveredTone === toneOption.id && (
              <div className="absolute z-10 w-64 p-3 mt-1 text-xs text-white bg-[#1A1A1A] rounded-lg shadow-lg border border-white/10 left-0 transform -translate-x-0 transition-all duration-300">
                <div className="flex items-start">
                  <Info className="w-4 h-4 text-cyan-400 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{toneOption.description}</span>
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

// Re-render when tone prop changes OR when setTone identity changes (so clicks always land).
export default memo(ToneSelector);