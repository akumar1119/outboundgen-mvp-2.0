// src/components/PasteResearchDialog.jsx - SIMPLIFIED PASTE ONLY
import React, { useState, useEffect } from 'react';
import { FileText, X, Clipboard, Check } from 'lucide-react';

const PasteResearchDialog = ({ isOpen, onClose, onUseResearch }) => {
  const [researchText, setResearchText] = useState('');
  const [pasteSuccess, setPasteSuccess] = useState(false);

  // Reset input when dialog opens/closes
  useEffect(() => {
    if (isOpen) {
      setResearchText('');
      setPasteSuccess(false);
    }
  }, [isOpen]);

  const handleEasyPaste = async () => {
    try {
      // eslint-disable-next-line no-undef
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        // eslint-disable-next-line no-undef
        const clipboardText = await navigator.clipboard.readText();
        if (clipboardText.trim()) {
          setResearchText(clipboardText.trim());
          setPasteSuccess(true);
          // eslint-disable-next-line no-undef
          setTimeout(() => setPasteSuccess(false), 2000);
        }
      }
    } catch (err) {
      console.error('Failed to paste from clipboard: ', err);
    }
  };

  const handleUseResearch = () => {
    if (researchText.trim()) {
      onUseResearch(researchText.trim());
      setResearchText('');
      onClose();
    }
  };

  const handleCancel = () => {
    setResearchText('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Dialog Container - Same dimensions and styling as original */}
      <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl w-full max-w-5xl min-h-[85vh] max-h-[95vh] flex flex-col shadow-2xl ring-1 ring-white/5">
        {/* Header - Same styling as original */}
        <div className="flex justify-between items-center p-3 border-b border-white/10 flex-shrink-0 bg-gradient-to-r from-cyan-500/5 to-purple-500/5">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-cyan-500/20 to-purple-500/20 p-2 rounded-lg ring-1 ring-cyan-500/20">
              <FileText className="text-cyan-400" size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Paste Research Content</h2>
              <p className="text-gray-400 text-xs mt-1">Paste your research content to use in outreach</p>
            </div>
          </div>
          <button
            onClick={handleCancel}
            className="text-gray-400 hover:text-white transition-all duration-300 hover:bg-white/10 p-1.5 rounded-lg group"
          >
            <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>

        {/* Main Content Area - Flex-based layout to prevent footer overflow */}
        <div className="flex flex-col min-h-0">
          {/* Header section */}
          <div className="px-6 pt-4 pb-2 flex-shrink-0">
            <div className="flex items-start gap-4">
              <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 p-3 rounded-xl ring-1 ring-cyan-500/20 flex-shrink-0">
                <Clipboard className="text-cyan-400" size={24} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-white mb-1 tracking-tight">Paste Your Research</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  If you already have research content from an AI tool, paste it here. The textarea below will expand to fill all available space for your content.
                </p>
              </div>
            </div>
          </div>

          {/* Textarea area - Constrained to end before footer */}
          <div className="flex-1 min-h-0 px-6 pb-8">
            <div className="relative h-full">
              {/* Easy Paste Button */}
              <button
                onClick={handleEasyPaste}
                className={`absolute top-4 right-4 z-10 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 backdrop-blur-sm ${
                  pasteSuccess
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30 shadow-lg shadow-green-500/10'
                    : 'bg-black/70 hover:bg-black/90 text-gray-300 hover:text-white border border-white/10 hover:border-white/30 hover:shadow-lg hover:shadow-cyan-500/10'
                }`}
                title="Paste from clipboard"
              >
                {pasteSuccess ? <Check size={16} /> : <Clipboard size={16} />}
                {pasteSuccess ? 'Pasted!' : 'Easy Paste'}
              </button>

              <textarea
                value={researchText}
                onChange={(e) => setResearchText(e.target.value)}
                placeholder={`Paste your research content here...

You can also use the "Easy Paste" button above to automatically paste from clipboard.

This expanded textarea area gives you plenty of space for your research content. Just paste and click "Use This Research" when you're ready!`}
                className="w-full h-full overflow-y-auto resize-none px-6 py-4 pr-32 bg-[#0E0E0E] border-2 border-dashed border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-cyan-500/20 hover:border-cyan-500/50 hover:bg-cyan-500/5 custom-scrollbar text-sm leading-relaxed"
                style={{
                  minHeight: '300px'
                }}
              />
            </div>
          </div>
        </div>

        {/* Footer - Same styling as original */}
        <div className="border-t border-white/10 bg-[#1A1A1A] flex-shrink-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-4">
            <div className="text-xs text-gray-400 bg-gradient-to-r from-cyan-500/5 to-purple-500/5 p-2 rounded-lg border border-white/5 w-full sm:w-auto">
              💡 <span className="text-cyan-300 font-medium">Pro tip:</span> Use the "Easy Paste" button to quickly paste from clipboard, or simply paste your content directly into the textarea above.
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button
                onClick={handleCancel}
                className="flex-1 sm:flex-none px-4 py-2 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-white/5 border border-white/10 hover:border-white/20 font-medium text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleUseResearch}
                disabled={!researchText.trim()}
                className="flex-1 sm:flex-none px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg shadow-cyan-500/20 hover:shadow-xl hover:shadow-cyan-500/30 disabled:shadow-none border border-cyan-400/30 hover:border-cyan-400/50 text-sm"
              >
                Use This Research
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Custom scrollbar styles - Same as original
const customScrollbarStyles = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 8px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(6, 182, 212, 0.5);
    border-radius: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(6, 182, 212, 0.7);
  }
  .custom-scrollbar::-webkit-scrollbar-corner {
    background: transparent;
  }
`;

// Inject custom styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = customScrollbarStyles;
  document.head.appendChild(styleElement);
}

export default PasteResearchDialog;