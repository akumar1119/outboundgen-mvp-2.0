// src/components/RegenerationReasonPopover.jsx
import React, { useState } from 'react';
import { X, ArrowLeft, Check } from 'lucide-react';

// Add custom scrollbar styles
const scrollbarStyles = `
  .regeneration-scroll::-webkit-scrollbar {
    width: 4px;
  }
  .regeneration-scroll::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 2px;
  }
  .regeneration-scroll::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 2px;
  }
  .regeneration-scroll::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

const RegenerationReasonPopover = ({ 
  isVisible, 
  onClose, 
  onReasonSelect, 
  availablePainPoints = [],
  position = 'bottom' 
}) => {
  const [currentView, setCurrentView] = useState('main'); // 'main', 'custom', 'painpoints'
  const [customInstructions, setCustomInstructions] = useState('');
  // const [selectedPainPoint, setSelectedPainPoint] = useState(null); // Reserved for future use

  // Predefined regeneration reasons
  const regenerationReasons = [
    {
      id: 'too_generic',
      title: 'Too generic',
      description: 'Add specific details and research insights',
      prompt: 'Make the content more specific by incorporating concrete details from the research. Add relevant statistics, specific company information, and industry-specific insights that make the message more tailored and impactful.'
    },
    {
      id: 'too_salesy',
      title: 'Too sales-focused',
      description: 'Be more consultative, focus on challenges',
      prompt: 'Transform the tone from sales-focused to consultative. Focus on understanding and addressing the prospect\'s business challenges rather than selling. Position as a helpful advisor who understands their specific situation.'
    },
    {
      id: 'too_long',
      title: 'Too long',
      description: 'Make more concise and direct',
      prompt: 'Make the content more concise and direct while maintaining the core message. Remove unnecessary words, combine related ideas, and get to the point faster. Aim for 30-40% reduction in length while preserving key information.'
    },
    {
      id: 'too_short',
      title: 'Too short',
      description: 'Add more substance and detail',
      prompt: 'Expand the content with more substance and relevant details. Add specific examples, deeper insights, or additional context that strengthens the message. Ensure the expanded content remains focused and valuable.'
    },
    {
      id: 'wrong_tone',
      title: 'Wrong tone',
      description: 'Adjust formality and approach',
      prompt: 'Adjust the tone to better match the target audience and context. Modify the level of formality, approach style, and personality to create better resonance with the specific prospect and their industry.'
    },
    {
      id: 'not_personalized',
      title: 'Not personalized',
      description: 'Include more company-specific insights',
      prompt: 'Add more company-specific personalization by incorporating detailed insights about the prospect\'s company, recent news, industry position, or specific challenges they face. Make it clear this message is specifically for them.'
    },
    {
      id: 'weak_cta',
      title: 'Weak call-to-action',
      description: 'Strengthen call-to-action and next steps',
      prompt: 'Strengthen the call-to-action by making it more compelling, specific, and clear. Add urgency, reduce friction, and provide a clear next step that the prospect can easily take.'
    },
    {
      id: 'just_different',
      title: 'Just different',
      description: 'Generate completely different approach',
      prompt: 'Generate a completely different approach to the same core message. Try a different angle, structure, or perspective while maintaining the same goal. This should feel like a fresh take rather than a minor variation.'
    }
  ];

  const handleReasonSelect = (reason) => {
    if (reason.id === 'custom') {
      setCurrentView('custom');
    } else if (reason.id === 'painpoints') {
      setCurrentView('painpoints');
    } else {
      onReasonSelect({
        type: 'predefined',
        reason: reason.id,
        prompt: reason.prompt,
        title: reason.title,
        description: reason.description
      });
      onClose();
    }
  };

  const handleCustomSubmit = () => {
    if (customInstructions.trim()) {
      onReasonSelect({
        type: 'custom',
        reason: 'custom',
        prompt: customInstructions.trim(),
        title: 'Custom instructions',
        description: customInstructions.trim()
      });
      setCustomInstructions('');
      setCurrentView('main');
      onClose();
    }
  };

  const handlePainPointSelect = (painPoint) => {
    onReasonSelect({
      type: 'painpoint',
      reason: 'painpoint',
      prompt: `Focus on this specific business challenge: ${painPoint.title}. ${painPoint.description}. Address how this pain point impacts their business and how your solution can help.`,
      title: `Focus on: ${painPoint.title}`,
      description: painPoint.description,
      painPoint: painPoint
    });
    // setSelectedPainPoint(null); // Reserved for future use
    setCurrentView('main');
    onClose();
  };

  const handleBack = () => {
    setCurrentView('main');
    setCustomInstructions('');
    // setSelectedPainPoint(null); // Reserved for future use
  };

  if (!isVisible) return null;

  const getPositionClasses = () => {
    // Always center the popover on screen regardless of position prop
    return 'relative';
  };

  const getArrowClasses = () => {
    // Hide arrow when centered on screen
    return 'hidden';
  };

  return (
    <>
      {/* Custom scrollbar styles */}
      <style>{scrollbarStyles}</style>
      
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* Centered Modal */}
        <div className="relative bg-[#1A1A1A] border border-white/20 rounded-xl shadow-2xl w-full max-w-xs mx-4 z-10">
          
          {/* Content */}
          <div className="p-2">
          {/* Header */}
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold text-white">
              {currentView === 'main' && 'Why regenerating?'}
              {currentView === 'custom' && 'Custom instructions'}
              {currentView === 'painpoints' && 'Select pain point'}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* Subtitle */}
          <p className="text-xs text-gray-400 mb-2">
            {currentView === 'main' && 'Select a reason for better results'}
            {currentView === 'custom' && 'Tell me what to change'}
            {currentView === 'painpoints' && 'Choose business challenge'}
          </p>

          {/* Main View */}
          {currentView === 'main' && (
            <div className="space-y-1 max-h-64 overflow-y-auto regeneration-scroll">
              {regenerationReasons.map((reason) => (
                <button
                  key={reason.id}
                  onClick={() => handleReasonSelect(reason)}
                  className="w-full p-1.5 bg-[#0E0E0E] border border-white/10 rounded hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-left group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-medium text-white group-hover:text-blue-400 transition-colors truncate">
                        {reason.title}
                      </h4>
                      <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                        {reason.description}
                      </p>
                    </div>
                    <div className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <div className="w-3 h-3 rounded border border-gray-600 group-hover:border-blue-400" />
                    </div>
                  </div>
                </button>
              ))}

              {/* Special Options */}
              {availablePainPoints.length > 0 && (
                <button
                  onClick={() => handleReasonSelect({ id: 'painpoints' })}
                  className="w-full p-1.5 bg-[#0E0E0E] border border-white/10 rounded hover:border-green-500/50 hover:bg-green-500/5 transition-all text-left group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-medium text-white group-hover:text-green-400 transition-colors truncate">
                        Different pain point
                      </h4>
                      <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                        Focus on different business challenge
                      </p>
                    </div>
                    <div className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <div className="w-3 h-3 rounded border border-gray-600 group-hover:border-green-400" />
                    </div>
                  </div>
                </button>
              )}

              <button
                onClick={() => handleReasonSelect({ id: 'custom' })}
                className="w-full p-1.5 bg-[#0E0E0E] border border-white/10 rounded hover:border-purple-500/50 hover:bg-purple-500/5 transition-all text-left group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-medium text-white group-hover:text-purple-400 transition-colors truncate">
                      Custom instructions
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                      Tell me exactly what to change
                    </p>
                  </div>
                  <div className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <div className="w-3 h-3 rounded border border-gray-600 group-hover:border-purple-400" />
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* Custom Instructions View */}
          {currentView === 'custom' && (
            <div className="space-y-2">
              <div className="bg-[#0E0E0E] border border-white/10 rounded p-1.5">
                <textarea
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  placeholder="Make it friendly, focus on cost savings. Mention trends and similar companies."
                  className="w-full bg-transparent border-none resize-none text-white placeholder-gray-500 focus:outline-none text-xs"
                  rows={3}
                />
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={handleBack}
                  className="flex-1 px-2 py-1.5 bg-[#0E0E0E] border border-white/10 rounded hover:bg-white/5 transition-colors text-white text-xs"
                >
                  <ArrowLeft className="w-3 h-3 inline mr-1" />
                  Back
                </button>
                <button
                  onClick={handleCustomSubmit}
                  disabled={!customInstructions.trim()}
                  className="flex-1 px-2 py-1.5 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 rounded transition-all text-white disabled:opacity-50 disabled:cursor-not-allowed text-xs"
                >
                  <Check className="w-3 h-3 inline mr-1" />
                  Apply
                </button>
              </div>
            </div>
          )}

          {/* Pain Points View */}
          {currentView === 'painpoints' && (
            <div className="space-y-1">
              <div className="max-h-48 overflow-y-auto regeneration-scroll">
                {availablePainPoints.map((painPoint, index) => (
                  <button
                    key={index}
                    onClick={() => handlePainPointSelect(painPoint)}
                    className="w-full p-1.5 bg-[#0E0E0E] border border-white/10 rounded hover:border-green-500/50 hover:bg-green-500/5 transition-all text-left group mb-1"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-medium text-white group-hover:text-green-400 transition-colors truncate">
                          {painPoint.title}
                        </h4>
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                          {painPoint.description}
                        </p>
                        {painPoint.impact && (
                          <p className="text-xs text-gray-500 mt-0.5 truncate">
                            Impact: {painPoint.impact}
                          </p>
                        )}
                      </div>
                      <div className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <div className="w-3 h-3 rounded border border-gray-600 group-hover:border-green-400" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              
              <div className="flex gap-1.5 mt-2">
                <button
                  onClick={handleBack}
                  className="flex-1 px-2 py-1.5 bg-[#0E0E0E] border border-white/10 rounded hover:bg-white/5 transition-colors text-white text-xs"
                >
                  <ArrowLeft className="w-3 h-3 inline mr-1" />
                  Back
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
    </>
  );
};

export default RegenerationReasonPopover;