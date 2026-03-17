import React, { useCallback, useEffect, useState } from 'react';
import { cn } from '../lib/utils';

/**
 * TypewriterProgressIndicator - Enhanced typewriter effect for streaming text
 * Features:
 * - Real-time text streaming with configurable speed
 * - Cursor animation with customizable styling
 * - Progress tracking for streaming operations
 * - Performance optimized with React.memo
 * - Accessibility support with proper ARIA labels
 */
const TypewriterProgressIndicator = React.memo(({
  text = '',
  speed = 30,
  isComplete = false,
  showCursor = true,
  cursorChar = '|',
  className,
  onTypingComplete,
  onStartTyping,
  progress = 0,
  showProgress = false,
  label = 'AI Response'
}) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Optimized typing effect with useCallback
  const typeText = useCallback(() => {
    if (currentIndex < text.length && !isComplete) {
      setIsTyping(true);
      setHasStarted(true);

      if (currentIndex === 0 && onStartTyping) {
        onStartTyping();
      }

      const timer = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, speed);

      return () => clearTimeout(timer);
    } else if (currentIndex >= text.length && isTyping) {
      setIsTyping(false);
      if (onTypingComplete) {
        onTypingComplete();
      }
    }
  }, [currentIndex, text, speed, isComplete, isTyping, onStartTyping, onTypingComplete]);

  useEffect(() => {
    typeText();
  }, [typeText]);

  // Reset when text changes
  useEffect(() => {
    setDisplayText('');
    setCurrentIndex(0);
    setIsTyping(false);
    setHasStarted(false);
  }, [text]);

  // Calculate typing progress
  const typingProgress = text.length > 0 ? Math.round((currentIndex / text.length) * 100) : 0;

  return (
    <div className={cn('relative', className)}>
      {/* Progress bar (optional) */}
      {showProgress && (
        <div className="mb-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-gray-400 font-medium">{label}</span>
            <span className="text-xs text-gray-400">{typingProgress}%</span>
          </div>
          <div className="w-full bg-[#2A2A2A] rounded-full h-1.5 overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300 progress-gradient',
                typingProgress > 80 ? 'w-full' : ''
              )}
              style={{ width: `${typingProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Typing display area */}
      <div className="relative">
        {/* Main text content */}
        <div className="font-mono text-sm leading-relaxed text-gray-100 whitespace-pre-wrap break-words">
          {displayText}

          {/* Animated cursor */}
          {showCursor && !isComplete && (
            <span
              className={cn(
                'typewriter-cursor inline-block w-2 h-4 bg-cyan-400 align-middle ml-0.5',
                isTyping ? 'opacity-100' : 'opacity-50'
              )}
              aria-hidden="true"
            >
              {cursorChar}
            </span>
          )}
        </div>

        {/* Status indicator */}
        <div className="mt-2 flex items-center gap-2">
          {/* Typing status dots */}
          <div className="flex items-center gap-1">
            {isTyping && (
              <>
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full thinking-dot"></div>
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full thinking-dot"></div>
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full thinking-dot"></div>
              </>
            )}
          </div>

          {/* Status text */}
          <span className="text-xs text-gray-500">
            {isTyping ? 'Typing...' : isComplete ? 'Complete' : hasStarted ? 'Paused' : 'Ready'}
          </span>
        </div>
      </div>

      {/* Accessibility announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {isTyping && `Typing in progress: ${typingProgress}% complete`}
        {isComplete && 'Typing completed'}
      </div>
    </div>
  );
});

TypewriterProgressIndicator.displayName = 'TypewriterProgressIndicator';

export default TypewriterProgressIndicator;