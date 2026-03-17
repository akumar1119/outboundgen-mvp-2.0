import React, { useCallback, useEffect, useState } from 'react';
import { cn } from '../lib/utils';
import TypewriterProgressIndicator from './TypewriterProgressIndicator';
import ThinkingProcessVisualizer from './ThinkingProcessVisualizer';

/**
 * EnhancedProgressIndicator - Modern, ChatGPT-style progress tracking
 * Features:
 * - Real-time streaming progress with animations
 * - AI thinking process visualization
 * - Enhanced visual effects and animations
 * - Phase-based progress tracking
 * - Modern UI with gradient animations
 * - Performance optimized with React.memo
 * - Full accessibility support
 */
const EnhancedProgressIndicator = React.memo(({
  isProgress = false,
  operation = 'Processing',
  startTime = null,
  estimatedDuration = null,
  timeoutWarning = 75000,
  timeoutLimit = 90000,
  phases = [],
  currentPhase = 0,
  thinkingSteps = [],
  currentThinkingStep = 0,
  streamingText = '',
  isStreaming = false,
  isComplete = false,
  onCancel = null,
  className,
  showThinking = true,
  showStreaming = false,
  showPhases = true,
  showAdvancedStats = true
}) => {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [progress, setProgress] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [showWarning, setShowWarning] = useState(false);
  const [animationPhase, setAnimationPhase] = useState(0);

  // Enhanced progress calculation
  useEffect(() => {
    let interval;

    if (isProgress && startTime) {
      interval = setInterval(() => {
        const now = Date.now();
        const elapsed = now - startTime;
        setElapsedTime(elapsed);

        // Calculate progress based on estimated duration and phases
        let calculatedProgress = 0;
        if (estimatedDuration) {
          calculatedProgress = Math.min((elapsed / estimatedDuration) * 100, 95);
        } else if (phases.length > 0) {
          const phaseProgress = ((currentPhase + 1) / phases.length) * 100;
          calculatedProgress = Math.min(phaseProgress, 95);
        }

        setProgress(calculatedProgress);
        setTimeRemaining(estimatedDuration ? Math.max(estimatedDuration - elapsed, 0) : null);

        // Show timeout warning
        if (elapsed > timeoutWarning && !showWarning) {
          setShowWarning(true);
        }

        // Animation cycling
        setAnimationPhase(prev => (prev + 1) % 4);
      }, 100);
    } else {
      setElapsedTime(0);
      setProgress(0);
      setTimeRemaining(null);
      setShowWarning(false);
      setAnimationPhase(0);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isProgress, startTime, estimatedDuration, phases.length, currentPhase, timeoutWarning, showWarning]);

  // Format time helper
  const formatTime = useCallback((ms) => {
    if (ms < 1000) {
return `${Math.round(ms)}ms`;
}
    if (ms < 60000) {
return `${(ms / 1000).toFixed(1)}s`;
}
    return `${(ms / 60000).toFixed(1)}min`;
  }, []);

  // Get progress color based on progress percentage
  const getProgressColor = useCallback(() => {
    if (showWarning) {
return 'from-amber-500 to-orange-500';
}
    if (progress > 80) {
return 'from-yellow-500 to-amber-500';
}
    if (progress > 60) {
return 'from-blue-500 to-cyan-500';
}
    return 'from-cyan-500 to-blue-500';
  }, [progress, showWarning]);

  // Get current operation status
  const getCurrentOperation = useCallback(() => {
    if (isStreaming) {
return 'AI Streaming Response';
}
    if (thinkingSteps.length > 0 && currentThinkingStep < thinkingSteps.length) {
      return 'AI Thinking Process';
    }
    if (phases.length > 0 && currentPhase < phases.length) {
      return phases[currentPhase];
    }
    return operation;
  }, [isStreaming, thinkingSteps, currentThinkingStep, phases, currentPhase, operation]);

  // Enhanced animation dots
  const renderAnimationDots = () => (
    <div className="flex gap-1 ml-2">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className={cn(
            'w-1.5 h-1.5 bg-cyan-400 rounded-full transition-all duration-300',
            animationPhase >= i ? 'opacity-100' : 'opacity-30'
          )}
        />
      ))}
    </div>
  );

  if (!isProgress) {
    return null;
  }

  return (
    <div className={cn(
      'fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50',
      className
    )}>
      <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl glow-effect">
        {/* Header with enhanced styling */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            {getCurrentOperation()}
            {renderAnimationDots()}
          </h3>
          {onCancel && (
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-white transition-all duration-300 p-2 hover:bg-white/10 rounded-lg"
              title="Cancel operation"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Enhanced progress bar with wave effect */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-medium text-gray-300">
              {getCurrentOperation()}
            </span>
            <span className="text-sm text-gray-400 font-mono">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="w-full bg-[#2A2A2A] rounded-full h-3 overflow-hidden progress-wave">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300 progress-gradient progress-bar',
                getProgressColor()
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Thinking Process Visualization */}
        {showThinking && thinkingSteps.length > 0 && (
          <div className="mb-6">
            <ThinkingProcessVisualizer
              steps={thinkingSteps}
              currentStep={currentThinkingStep}
              isComplete={isComplete}
              title="AI Thinking Process"
              animated={true}
            />
          </div>
        )}

        {/* Streaming Text Display */}
        {showStreaming && isStreaming && streamingText && (
          <div className="mb-6 p-4 bg-[#2A2A2A] rounded-lg border border-white/5">
            <TypewriterProgressIndicator
              text={streamingText}
              speed={20}
              isComplete={isComplete}
              showCursor={true}
              label="AI Response"
              showProgress={true}
            />
          </div>
        )}

        {/* Phase Indicators */}
        {showPhases && phases.length > 1 && (
          <div className="mb-6">
            <span className="text-sm text-gray-400 mb-3 block">Progress Phases</span>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {phases.map((phase, index) => (
                <div
                  key={index}
                  className={cn(
                    'px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-300',
                    index === currentPhase
                      ? 'bg-cyan-500 text-white progress-pulse glow-effect'
                      : index < currentPhase
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30 phase-complete'
                        : 'bg-[#2A2A2A] text-gray-500'
                  )}
                >
                  {phase}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Enhanced Statistics Panel */}
        {showAdvancedStats && (
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-[#2A2A2A] rounded-lg p-4 border border-white/5">
              <div className="text-xs text-gray-400 mb-1">Elapsed Time</div>
              <div className="text-sm font-mono text-white gradient-text">
                {formatTime(elapsedTime)}
              </div>
            </div>
            <div className="bg-[#2A2A2A] rounded-lg p-4 border border-white/5">
              <div className="text-xs text-gray-400 mb-1">Estimated Remaining</div>
              <div className="text-sm font-mono text-white">
                {timeRemaining !== null ? formatTime(timeRemaining) : 'Calculating...'}
              </div>
            </div>
          </div>
        )}

        {/* Enhanced timeout warning */}
        {showWarning && (
          <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg glow-effect">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.667 0 0-.96 2.667-1.732 4l-6.364 12c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div className="text-sm text-amber-400">
                <p className="font-medium text-amber-300 mb-1">Taking longer than expected</p>
                <p>
                  Complex requests may take up to 90 seconds. The AI is processing your request with multiple models for the best results.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced tips section */}
        <div className="bg-gradient-to-r from-blue-500/5 to-cyan-500/5 border border-blue-500/20 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0 bounce-gentle" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm text-gray-400">
              <p className="font-medium text-gray-300 mb-1">AI Processing Status</p>
              <p>
                The system is actively processing your request using multiple AI models.
                Complex operations typically take 60-90 seconds for optimal results.
                {showThinking && ' You can see the AI thinking process in real-time above.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

EnhancedProgressIndicator.displayName = 'EnhancedProgressIndicator';

export default EnhancedProgressIndicator;