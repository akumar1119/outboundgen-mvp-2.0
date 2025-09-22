import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Maximize2, Minimize2, Edit, Eye, Copy } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

const ExpandableResearchDisplay = ({
  title,
  researchData,
  isEditMode,
  onToggleEditMode,
  onResearchDataChange,
  onGenerate,
  isGenerating
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  // Initialize with empty string to ensure type safety
  const [tempResearchData, setTempResearchData] = useState(researchData || '');
  const [scrollPosition, setScrollPosition] = useState(0);
  const [textSelection, setTextSelection] = useState(null);
  const contentRef = useRef(null);
  const dialogContentRef = useRef(null);

  // Enhanced data synchronization with better research history support
  useEffect(() => {
    // Only update if the data has actually changed to prevent unnecessary re-renders
    if (tempResearchData !== researchData) {
      console.log('🔄 Syncing research data:', {
        hasNewData: !!researchData,
        length: researchData?.length || 0,
        source: tempResearchData ? 'internal' : 'external'
      });

      // Ensure we always have a string type
      setTempResearchData(researchData || '');

      // Reset scroll position when new data is loaded
      if (contentRef.current && !isExpanded) {
        contentRef.current.scrollTop = 0;
      }
    }
  }, [researchData, tempResearchData, isExpanded]);

  // Enhanced scroll position and text selection management
  const saveCurrentState = () => {
    if (contentRef.current) {
      // Save scroll position with better precision
      const scrollInfo = {
        position: contentRef.current.scrollTop,
        height: contentRef.current.scrollHeight,
        clientHeight: contentRef.current.clientHeight
      };
      setScrollPosition(scrollInfo);

      // Save current text selection with enhanced details
      const selection = window.getSelection();
      if (selection.toString()) {
        try {
          const range = selection.getRangeAt(0);
          setTextSelection({
            text: selection.toString(),
            start: range.startOffset,
            end: range.endOffset,
            startContainer: range.startContainer,
            endContainer: range.endContainer
          });
        } catch (e) {
          console.warn('Could not save text selection:', e);
        }
      }
    }
  };

  // Enhanced state restoration with better error handling
  const restorePreviousState = () => {
    if (contentRef.current) {
      // Restore scroll position with enhanced precision
      if (scrollPosition && typeof scrollPosition === 'object') {
        window.setTimeout(() => {
          if (contentRef.current) {
            // Calculate relative scroll position for better accuracy
            const relativePosition = scrollPosition.position / scrollPosition.height;
            const newScrollTop = relativePosition * contentRef.current.scrollHeight;
            contentRef.current.scrollTop = Math.min(newScrollTop, contentRef.current.scrollHeight - contentRef.current.clientHeight);
          }
        }, 150);
      } else if (typeof scrollPosition === 'number') {
        window.setTimeout(() => {
          if (contentRef.current) {
            contentRef.current.scrollTop = scrollPosition;
          }
        }, 150);
      }

      // Restore text selection with enhanced container handling
      if (textSelection && textSelection.startContainer && textSelection.endContainer) {
        window.setTimeout(() => {
          try {
            const selection = window.getSelection();
            selection.removeAllRanges();

            const range = document.createRange();

            // Find the corresponding nodes in the new content
            const findTextNode = (container, offset) => {
              if (container.nodeType === Node.TEXT_NODE) {
                return { node: container, offset };
              }
              // Fallback to first text node in content
              const walker = document.createTreeWalker(
                contentRef.current,
                NodeFilter.SHOW_TEXT,
                null,
                false
              );
              return walker.nextNode();
            };

            const startNode = findTextNode(textSelection.startContainer, textSelection.start);
            const endNode = findTextNode(textSelection.endContainer, textSelection.end);

            if (startNode.node && endNode.node) {
              range.setStart(startNode.node, Math.min(startNode.offset, startNode.node.length));
              range.setEnd(endNode.node, Math.min(endNode.offset, endNode.node.length));
              selection.addRange(range);
            }
          } catch (e) {
            console.warn('Could not restore text selection:', e);
          }
        }, 200);
      }
    }
  };

  const handleContract = () => {
    setIsExpanded(false);
    window.setTimeout(restorePreviousState, 100);
  };

  const handleResearchDataChange = (newValue) => {
    setTempResearchData(newValue);
    onResearchDataChange(newValue);
  };

  const handleGenerate = () => {
    // Save any unsaved changes before generating
    if (isEditMode && tempResearchData !== researchData) {
      onResearchDataChange(tempResearchData);
    }
    onGenerate();
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(tempResearchData || '');
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Word count calculation function with enhanced type safety
  const calculateWordCount = (text) => {
    // Handle null, undefined, and non-string types
    if (text === null || text === undefined) {
      return 0;
    }

    // Convert to string if it's not already a string
    const textString = typeof text === 'string' ? text : String(text);

    if (textString.trim() === '') {
      return 0;
    }

    // Split by whitespace and filter out empty strings
    const words = textString.trim().split(/\s+/).filter(word => word.length > 0);
    return words.length;
  };

  // Enhanced research content component with better scroll handling
  const ResearchContent = ({ isDialog = false }) => (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className={`font-semibold ${isDialog ? 'text-xl' : 'text-lg'} text-white`}>
          {title}
        </h3>
        <div className="flex items-center gap-2">
          {/* Word Counter - Same in both views */}
          <div className="text-sm text-gray-400">
            {tempResearchData ? `${calculateWordCount(tempResearchData)} words` : 'No data'}
          </div>

          {/* Copy Button - Added to both views */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleCopyToClipboard}
                  variant="outline"
                  size="sm"
                  className="bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/30 text-cyan-400 hover:text-cyan-300 transition-all duration-300"
                  disabled={!tempResearchData}
                >
                  <Copy size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Copy to clipboard</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => {
                    if (isDialog) {
                      saveCurrentState();
                      handleContract();
                    } else {
                      saveCurrentState();
                      setIsExpanded(true);
                    }
                  }}
                  variant="outline"
                  size="sm"
                  className="bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/30 text-cyan-400 hover:text-cyan-300 transition-all duration-300"
                >
                  {isDialog ? (
                    <Minimize2 size={16} />
                  ) : (
                    <Maximize2 size={16} />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isDialog ? 'Minimize' : 'Expand'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={onToggleEditMode}
                  variant="outline"
                  size="sm"
                  className="bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/30 text-cyan-400 hover:text-cyan-300 transition-all duration-300"
                >
                  {isEditMode ? (
                    <Eye size={16} />
                  ) : (
                    <Edit size={16} />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isEditMode ? 'Preview' : 'Edit'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      <div className="flex-1 min-h-[160px] overflow-hidden">
        {isEditMode ? (
          <textarea
            value={tempResearchData}
            onChange={(e) => handleResearchDataChange(e.target.value)}
            className={`w-full h-full px-3 py-2 bg-[#1A1A1A] border border-white/10 rounded-md text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all duration-300 resize-none ${
              isDialog ? 'text-base' : ''
            }`}
            placeholder="Enter research data..."
            autoFocus={isDialog}
            style={{
              minHeight: isDialog ? '400px' : '160px',
              maxHeight: isDialog ? 'calc(90vh - 350px)' : '160px'
            }}
          />
        ) : (
          <div
            ref={contentRef}
            className={`bg-[#1A1A1A] p-3 rounded-md text-sm whitespace-pre-line text-left text-white research-data-container overflow-y-auto overflow-x-hidden custom-scrollbar ${
              isDialog ? 'text-base' : ''
            }`}
            style={{
              maxHeight: isDialog ? 'calc(90vh - 350px)' : '160px',
              minHeight: isDialog ? '400px' : '160px'
            }}
          >
            {tempResearchData || 'No research data available'}
          </div>
        )}
      </div>

      {/* Generate Button - Always visible */}
      {isDialog && (
        <div className="mt-4 flex justify-center flex-shrink-0">
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            size="lg"
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed px-8 py-3 text-lg"
          >
            {isGenerating ? 'Generating...' : 'Generate'}
          </Button>
        </div>
      )}

      {/* Generate Button - Normal view only */}
      {!isDialog && (
        <div className="mt-4 flex justify-center">
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            size="default"
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-2"
          >
            {isGenerating ? 'Generating...' : 'Generate'}
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Normal view */}
      {!isExpanded && (
        <Card className="bg-[#1A1A1A]/80 backdrop-blur-sm rounded-xl p-6 mb-6 border border-white/10 shadow-lg transition-all duration-300 hover:border-cyan-500/50">
          <ResearchContent />
        </Card>
      )}

      {/* Expanded dialog view */}
      <Dialog open={isExpanded} onOpenChange={setIsExpanded}>
        <DialogContent
          ref={dialogContentRef}
          className="bg-[#0E0E0E] border border-white/20 text-white max-w-none w-[100vw] mx-auto h-[90vh] max-h-[90vh] p-0 overflow-hidden"
          onInteractOutside={(e) => {
            // Prevent closing when clicking inside the dialog
            e.preventDefault();
          }}
        >
          <div className="h-full flex flex-col">
            <DialogHeader className="px-6 py-4 border-b border-white/10 flex-shrink-0">
              <DialogTitle className="text-xl font-semibold text-white">
                Research Data - Expanded View
              </DialogTitle>
            </DialogHeader>

            <div className="flex-1 p-4">
              <ResearchContent isDialog={true} />
              <DialogDescription className="sr-only">
                Expanded view for editing and viewing research data with enhanced controls and word count tracking.
              </DialogDescription>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Custom scrollbar styles
const customScrollbar = `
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
  styleElement.textContent = customScrollbar;
  document.head.appendChild(styleElement);
}

export default ExpandableResearchDisplay;