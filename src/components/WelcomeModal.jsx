// src/components/WelcomeModal.jsx
import { useEffect, useRef } from 'react';
import { Settings, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog.jsx';
import { Button } from './ui/button.jsx';
import { VisuallyHidden } from './ui/visually-hidden.jsx';

const WelcomeModal = ({
  isOpen,
  onClose,
  onStartSetup
}) => {
  const modalRef = useRef(null);
  const startButtonRef = useRef(null);

  // Handle keyboard navigation with enhanced accessibility
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isOpen) {
return;
}

      switch (event.key) {
        case 'Escape':
          onClose();
          break;
        case 'Tab':
          // Trap focus within modal
          if (event.shiftKey) {
            // Shift+Tab: prevent focus from leaving modal backwards
            const focusableElements = modalRef.current?.querySelectorAll(
              'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            if (focusableElements?.length && document.activeElement === focusableElements[0]) {
              event.preventDefault();
              focusableElements[focusableElements.length - 1].focus();
            }
          } else {
            // Tab: prevent focus from leaving modal forwards
            const focusableElements = modalRef.current?.querySelectorAll(
              'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            if (focusableElements?.length && document.activeElement === focusableElements[focusableElements.length - 1]) {
              event.preventDefault();
              focusableElements[0].focus();
            }
          }
          break;
        case 'Enter':
          // If user presses Enter on the "I'll do this later" button, close modal
          if (document.activeElement?.textContent.includes('I\'ll do this later')) {
            onClose();
          }
          break;
      }
    };

    // Enhanced focus management when modal opens
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';

      // Focus management with slight delay for animation
      setTimeout(() => {
        if (startButtonRef.current) {
          startButtonRef.current.focus();
        }
      }, 100);

      // Announce to screen readers
      const liveRegion = document.createElement('div');
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.setAttribute('class', 'sr-only');
      liveRegion.textContent = 'Welcome to OutboundGen modal opened';
      document.body.appendChild(liveRegion);
      setTimeout(() => document.body.removeChild(liveRegion), 1000);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Handle backdrop click with improved touch support
  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleStartSetup = () => {
    onStartSetup();
    onClose();
  };

  const handleSkipForNow = () => {
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      {/* Hidden DialogTitle for accessibility compliance */}
      <VisuallyHidden>
        <DialogTitle>Welcome to OutboundGen Setup</DialogTitle>
      </VisuallyHidden>

      {/* Hidden DialogDescription for accessibility compliance */}
      <VisuallyHidden>
        <DialogDescription>
          Before you begin, we need some details to customize your experience. Complete your profile and preferences to unlock personalized outreach capabilities.
        </DialogDescription>
      </VisuallyHidden>

      <DialogContent
          ref={modalRef}
          className="bg-[#0E0E0E] border border-cyan-500/20 text-white max-w-md w-full mx-4 focus:outline-none shadow-2xl"
          onClick={handleBackdropClick}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-title"
          aria-describedby="welcome-description"
        >
          <div className="absolute inset-0 bg-[#1A1A1A] opacity-95 rounded-lg -z-10" />

          {/* Skip link for keyboard navigation */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-cyan-500 text-white px-4 py-2 rounded z-50"
            onClick={onClose}
          >
            Skip to main content
          </a>

          <DialogHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div
                className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-full flex items-center justify-center animate-pulse"
                aria-hidden="true"
              >
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Visual title - separate from the accessible DialogTitle */}
            <h2
              id="welcome-title"
              className="text-2xl font-bold text-white text-center"
            >
              🎉 Welcome to OutboundGen!
            </h2>

            {/* Visual description - separate from the accessible DialogDescription */}
            <p
              id="welcome-description"
              className="text-gray-300 text-center leading-relaxed text-base"
            >
              Before you begin, we need some details to customize your experience.
            </p>
          </DialogHeader>

        <div className="flex flex-col space-y-4 mt-6">
          <div
            className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-4"
            role="region"
            aria-labelledby="setup-info-title"
          >
            <h3
              id="setup-info-title"
              className="sr-only"
            >
              Setup Information
            </h3>
            <div className="flex items-start space-x-3">
              <Settings
                className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0"
                aria-hidden="true"
              />
              <div className="text-sm">
                <h4 className="text-cyan-400 font-medium mb-1">Setup Required</h4>
                <p className="text-gray-300">
                  Complete your profile and preferences to unlock personalized outreach capabilities.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col space-y-3">
            <Button
              ref={startButtonRef}
              onClick={handleStartSetup}
              variant="gradient"
              size="lg"
              className="w-full font-medium py-3 text-lg focus:ring-4 focus:ring-cyan-500/30"
              aria-describedby="setup-info-title"
            >
              Start Setup →
            </Button>

            <button
              onClick={handleSkipForNow}
              className="text-gray-400 hover:text-gray-300 text-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-[#0E0E0E] rounded px-4 py-2 hover:bg-gray-800/50"
            >
              I'll do this later
            </button>
          </div>
        </div>

        {/* Screen reader only status updates */}
        <div
          className="sr-only"
          aria-live="polite"
          aria-atomic="true"
        >
          {isOpen ? 'Welcome modal is now open' : 'Welcome modal is now closed'}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WelcomeModal;