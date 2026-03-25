// src/components/ToneSelector.jsx - Enhanced with examples and custom input
import React, { useState, memo } from 'react';
import { Info, Edit3, Check } from 'lucide-react';
import { TONE_INSTRUCTIONS } from '../utils/sharedConstants.js';

const ToneSelector = ({ tone, setTone, customToneInput, setCustomToneInput }) => {
  const [selectedTone, setSelectedTone] = useState(tone);
  const [showCustomInput, setShowCustomInput] = useState(false);

  // Top 6 Most Effective B2B Outreach Tones
  const b2bTones = [
    {
      id: "Professional & Formal",
      name: "Professional & Formal",
      shortDesc: "Executive-level, polished corporate communication",
      example: "Dear Mr. Smith, I hope this message finds you well. I am writing to explore how our organization can support your strategic initiatives..."
    },
    {
      id: "Conversational & Friendly",
      name: "Conversational & Friendly",
      shortDesc: "Warm, human, and authentic approach",
      example: "Hi Sarah, I noticed your post about the new product launch – congrats on the momentum! I saw something that reminded me of your work..."
    },
    {
      id: "Direct & Concise",
      name: "Direct & Concise",
      shortDesc: "Brief, punchy, respects their time",
      example: "Hi John, Quick question – are you still handling vendor selection for Q2? We help companies like yours cut procurement costs by 30%..."
    },
    {
      id: "Value-First / Consultative",
      name: "Value-First",
      shortDesc: "Insights-led, advisory approach",
      example: "I was researching your sector and noticed an interesting trend – companies scaling operations typically face challenges with X. Here's what's working..."
    },
    {
      id: "Peer-to-Peer / Collaborative",
      name: "Peer-to-Peer",
      shortDesc: "Equal partnership, collaborative language",
      example: "Hey Michael, I've been following your work in the enterprise software space. I'm exploring a partnership opportunity that aligns with your roadmap..."
    },
    {
      id: "Helpful & Educational",
      name: "Helpful & Educational",
      shortDesc: "Teacher/expert persona, generous with knowledge",
      example: "I came across this article about industry best practices and thought of you. Here are 3 actionable insights that could help with your current initiative..."
    }
  ];

  const handleToneChange = (toneId) => {
    setSelectedTone(toneId);
    if (typeof setTone === 'function') {
      setTone(toneId);
    }
    if (toneId !== 'Custom') {
      setShowCustomInput(false);
    }
  };

  const handleCustomToneChange = (value) => {
    const wordCount = value.trim().split(/\s+/).filter(word => word.length > 0).length;
    if (wordCount <= 50) {
      setCustomToneInput(value);
    }
  };

  const getWordCount = () => {
    return customToneInput.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  return (
    <div>
      <h3 className="text-base font-semibold text-white mb-3">Select Communication Tone</h3>

      {/* Preset Tones Grid */}
      <div className="grid grid-cols-1 gap-3 mb-4">
        {b2bTones.map((toneOption) => (
          <div
            key={toneOption.id}
            onClick={() => handleToneChange(toneOption.id)}
            className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
              selectedTone === toneOption.id
                ? 'border-cyan-500 bg-cyan-500/10 shadow-lg shadow-cyan-500/20'
                : 'border-white/10 bg-[#1A1A1A] hover:border-white/30 hover:bg-[#2A2A2A]'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                {selectedTone === toneOption.id && (
                  <Check className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                )}
                <h4 className="text-sm font-semibold text-white">{toneOption.name}</h4>
              </div>
              <Info className="w-4 h-4 text-gray-500 flex-shrink-0" />
            </div>
            <p className="text-xs text-gray-400 mb-2">{toneOption.shortDesc}</p>
            <div className="bg-[#0A0A0A] rounded p-2 border border-white/5">
              <p className="text-xs text-gray-500 italic leading-relaxed">
                "{toneOption.example}"
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Tone Option */}
      <div
        onClick={() => {
          handleToneChange('Custom');
          setShowCustomInput(true);
        }}
        className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
          selectedTone === 'Custom'
            ? 'border-purple-500 bg-purple-500/10 shadow-lg shadow-purple-500/20'
            : 'border-white/10 bg-[#1A1A1A] hover:border-white/30 hover:bg-[#2A2A2A]'
        }`}
      >
        <div className="flex items-center gap-2 mb-2">
          {selectedTone === 'Custom' && (
            <Check className="w-4 h-4 text-purple-400 flex-shrink-0" />
          )}
          <Edit3 className="w-4 h-4 text-purple-400 flex-shrink-0" />
          <h4 className="text-sm font-semibold text-white">Create Custom Tone</h4>
        </div>
        <p className="text-xs text-gray-400">
          Define your own communication style with specific instructions
        </p>

        {showCustomInput && selectedTone === 'Custom' && (
          <div className="mt-3" onClick={(e) => e.stopPropagation()}>
            <textarea
              value={customToneInput}
              onChange={(e) => handleCustomToneChange(e.target.value)}
              placeholder="Describe your desired tone (e.g., 'Write like a friendly startup founder who uses emoji occasionally and keeps things light but professional')..."
              className="w-full px-3 py-2 bg-[#0A0A0A] border border-white/10 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              rows={3}
            />
            <div className="flex justify-between items-center mt-2">
              <span className={`text-xs ${getWordCount() > 45 ? 'text-orange-400' : 'text-gray-500'}`}>
                {getWordCount()} / 50 words
              </span>
              {getWordCount() >= 50 && (
                <span className="text-xs text-orange-400">Word limit reached</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(ToneSelector, (prevProps, nextProps) => {
  return prevProps.tone === nextProps.tone &&
         prevProps.customToneInput === nextProps.customToneInput;
});