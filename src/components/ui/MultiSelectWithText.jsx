// src/components/ui/MultiSelectWithText.jsx
import React, { useState } from 'react';
import { Check, X, Plus } from 'lucide-react';
import { Badge } from './badge.jsx';

const MultiSelectWithText = ({ 
  label, 
  options, 
  selectedValues = [], 
  customText = '',
  onSelectionChange, 
  onTextChange,
  placeholder = "Select options...",
  textPlaceholder = "Add custom value...",
  description = "",
  required = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempCustomText, setTempCustomText] = useState(customText);

  const handleOptionToggle = (optionValue) => {
    const newSelection = selectedValues.includes(optionValue)
      ? selectedValues.filter(v => v !== optionValue)
      : [...selectedValues, optionValue];
    onSelectionChange(newSelection);
  };

  const handleCustomTextSubmit = () => {
    if (tempCustomText.trim() && !selectedValues.includes(tempCustomText.trim())) {
      onSelectionChange([...selectedValues, tempCustomText.trim()]);
      setTempCustomText('');
    }
  };

  const handleRemoveValue = (valueToRemove) => {
    const newSelection = selectedValues.filter(v => v !== valueToRemove);
    onSelectionChange(newSelection);
    if (valueToRemove === customText) {
      onTextChange('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCustomTextSubmit();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-300">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {description && (
          <div className="text-xs text-gray-500" title={description}>
            ℹ️
          </div>
        )}
      </div>
      
      {/* Selected Values Display */}
      <div className="flex flex-wrap gap-2 min-h-[2.5rem] p-2 bg-[#1A1A1A] border border-white/10 rounded-lg">
        {selectedValues.length === 0 ? (
          <span className="text-gray-500 text-sm">No options selected</span>
        ) : (
          selectedValues.map((value) => (
            <Badge
              key={value}
              variant="secondary"
              className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/30 transition-colors"
            >
              {value}
              <div
                className="ml-2 hover:text-cyan-300 cursor-pointer rounded-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
                tabIndex={0}
                role="button"
                aria-label={`Remove ${value}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleRemoveValue(value);
                  }
                }}
                onClick={() => handleRemoveValue(value)}
              >
                <X size={12} />
              </div>
            </Badge>
          ))
        )}
      </div>

      {/* Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full p-2 bg-[#1A1A1A] border border-white/10 rounded-lg text-left text-white hover:border-white/20 transition-colors flex items-center justify-between"
        >
          <span className="text-sm">{placeholder}</span>
          <div className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 6l4 4 4-4H4z"/>
            </svg>
          </div>
        </button>

        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-[#1A1A1A] border border-white/10 rounded-lg shadow-lg max-h-48 overflow-y-auto">
            {/* Predefined Options */}
            {options.map((option) => (
              <div
                key={option.value}
                onClick={() => handleOptionToggle(option.value)}
                className={`flex items-center gap-2 p-3 hover:bg-[#2A2A2A] cursor-pointer transition-colors ${
                  selectedValues.includes(option.value) ? 'bg-cyan-500/10' : ''
                }`}
              >
                <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                  selectedValues.includes(option.value) 
                    ? 'bg-cyan-500 border-cyan-500' 
                    : 'border-white/30'
                }`}>
                  {selectedValues.includes(option.value) && (
                    <Check size={12} className="text-white" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-sm text-white">{option.label}</div>
                  {option.description && (
                    <div className="text-xs text-gray-400">{option.description}</div>
                  )}
                </div>
              </div>
            ))}

            {/* Custom Input */}
            <div className="p-3 border-t border-white/10">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tempCustomText}
                  onChange={(e) => setTempCustomText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={textPlaceholder}
                  className="flex-1 p-2 bg-[#0E0E0E] border border-white/10 rounded text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <button
                  onClick={handleCustomTextSubmit}
                  disabled={!tempCustomText.trim()}
                  className="p-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Character/Selection Info */}
      <div className="text-xs text-gray-400">
        {selectedValues.length} option{selectedValues.length !== 1 ? 's' : ''} selected
      </div>
    </div>
  );
};

export default MultiSelectWithText;