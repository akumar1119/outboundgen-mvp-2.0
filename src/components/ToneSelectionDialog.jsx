// src/components/ToneSelectionDialog.jsx - Redesigned with improved UX
import React, { memo, useCallback, useEffect, useState } from 'react';
import { CheckCircle, Info, X } from 'lucide-react';
import { Button } from './ui/button.jsx';
import ToneSelector from './ToneSelector.jsx';

// Main ToneSelectionDialog component
const ToneSelectionDialog = ({
  isOpen,
  onClose,
  onToneSelected,
  currentTone,
  generationMode // Single Email, LinkedIn, Call Script, Cadence Campaign
}) => {
  const [selectedTone, setSelectedTone] = useState(currentTone || 'Professional & Formal');
  const [customToneInput, setCustomToneInput] = useState('');

  // Reset selected tone and custom input when dialog opens
  useEffect(() => {
    if (isOpen) {
      setSelectedTone(currentTone || 'Professional & Formal');
      setCustomToneInput('');
    }
  }, [isOpen, currentTone]);

  const handleConfirm = useCallback(() => {
    let finalTone = selectedTone;

    // Handle custom tone validation
    if (selectedTone === 'Custom') {
      if (customToneInput.trim().length < 10) {
        // Show warning and use default
        console.warn('Custom tone input too short, falling back to Professional & Formal');
        finalTone = 'Professional & Formal';
      } else {
        // Use custom input as instruction
        finalTone = `Custom: ${customToneInput.trim()}`;
      }
    }

    if (onToneSelected) {
      onToneSelected(finalTone);
    }
    onClose();
  }, [selectedTone, customToneInput, onToneSelected, onClose]);

  const handleCancel = useCallback(() => {
    // User cancels - proceed with current tone
    if (onToneSelected) {
      onToneSelected(currentTone);
    }
    onClose();
  }, [currentTone, onToneSelected, onClose]);

  // Keyboard shortcuts for better UX
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        handleCancel();
      } else if (e.key === 'Enter' && e.ctrlKey) {
        e.preventDefault();
        handleConfirm();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedTone, customToneInput, handleCancel, handleConfirm]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center"
      onClick={handleCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tone-dialog-title"
    >
      <div
        className="bg-[#1A1A1A] rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto border border-white/10 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 id="tone-dialog-title" className="text-xl font-bold text-white flex items-center gap-2">
              Choose Your Outreach Tone
            </h2>
            <p className="text-gray-400 mt-1 text-sm">
              Select a communication style with real email examples, or create your own custom tone
            </p>
          </div>
          <Button
            onClick={handleCancel}
            variant="ghost"
            className="text-gray-400 hover:bg-[#2A2A2A] hover:text-gray-300 rounded-lg p-1 transition-colors duration-300"
            aria-label="Close dialog"
          >
            <X size={20} />
          </Button>
        </div>

        {/* Current Setting Info - Simplified */}
        <div className="mb-6 p-4 bg-[#252525] border border-white/10 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <Info className="w-4 h-4 text-cyan-400 flex-shrink-0" />
            <span>
              Current setting: <strong>{currentTone || 'Professional & Formal'}</strong>
            </span>
          </div>
        </div>

        {/* Tone Selector - Using redesigned component */}
        <div className="mb-6">
          <ToneSelector
            tone={selectedTone}
            setTone={setSelectedTone}
            customToneInput={customToneInput}
            setCustomToneInput={setCustomToneInput}
          />
        </div>

        {/* Simplified Action Buttons */}
        <div className="flex gap-3 justify-end">
          <Button
            onClick={handleCancel}
            variant="ghost"
            className="px-6 text-gray-400 hover:text-gray-300"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            className="px-6 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Use Selected Tone
          </Button>
        </div>

        {/* Keyboard shortcut hint */}
        <div className="mt-4 text-center text-xs text-gray-500">
          Press <kbd className="px-2 py-1 bg-[#2A2A2A] rounded text-gray-400">Esc</kbd> to cancel •
          <kbd className="px-2 py-1 bg-[#2A2A2A] rounded text-gray-400">Ctrl+Enter</kbd> to confirm
        </div>
      </div>
    </div>
  );
};

const ToneSelectionDialogMemo = memo(ToneSelectionDialog, (prevProps, nextProps) => {
  return prevProps.isOpen === nextProps.isOpen &&
         prevProps.currentTone === nextProps.currentTone &&
         prevProps.generationMode === nextProps.generationMode;
});

export default ToneSelectionDialogMemo;