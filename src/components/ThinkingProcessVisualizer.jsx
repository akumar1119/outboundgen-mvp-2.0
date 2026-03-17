import React, { useEffect, useState } from 'react';
import { cn } from '../lib/utils';

/**
 * ThinkingProcessVisualizer - Visualizes AI thinking process with animated steps
 * Features:
 * - Step-by-step AI thinking process display
 * - Animated completion indicators
 * - Progress tracking through thinking phases
 * - Smooth transitions between steps
 * - Accessibility support
 */
const ThinkingProcessVisualizer = React.memo(({
  steps = [],
  currentStep = 0,
  isComplete = false,
  className,
  title = 'AI Thinking Process',
  showProgress = true,
  animated = true
}) => {
  const [completedSteps, setCompletedSteps] = useState([]);
  const [animatingStep, setAnimatingStep] = useState(null);

  // Update completed steps based on current step
  useEffect(() => {
    const newCompleted = steps.slice(0, currentStep);
    setCompletedSteps(newCompleted);

    if (animated && currentStep < steps.length && !isComplete) {
      setAnimatingStep(currentStep);
      const timer = setTimeout(() => setAnimatingStep(null), 600);
      return () => clearTimeout(timer);
    }
  }, [currentStep, steps, isComplete, animated]);

  const getStepStatus = (index) => {
    if (index < currentStep) {
return 'completed';
}
    if (index === currentStep && !isComplete) {
return 'current';
}
    return 'pending';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return (
          <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'current':
        return (
          <div className="flex gap-1">
            <div className="w-1 h-1 bg-cyan-400 rounded-full thinking-dot"></div>
            <div className="w-1 h-1 bg-cyan-400 rounded-full thinking-dot"></div>
            <div className="w-1 h-1 bg-cyan-400 rounded-full thinking-dot"></div>
          </div>
        );
      default:
        return <div className="w-2 h-2 bg-gray-600 rounded-full"></div>;
    }
  };

  const getStatusStyles = (status, index) => {
    const baseStyles = 'flex items-center gap-3 p-3 rounded-lg transition-all duration-300';

    switch (status) {
      case 'completed':
        return cn(
          baseStyles,
          'bg-green-500/10 border border-green-500/30 text-green-400',
          animatingStep === index && 'phase-complete'
        );
      case 'current':
        return cn(
          baseStyles,
          'bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 progress-pulse'
        );
      default:
        return cn(
          baseStyles,
          'bg-gray-800/50 border border-gray-700/50 text-gray-500'
        );
    }
  };

  const progressPercentage = steps.length > 0 ? Math.round((currentStep / steps.length) * 100) : 0;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header with title and progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-cyan-400 rounded-full thinking-dot"></div>
          <h3 className="text-sm font-medium text-gray-300 gradient-text">{title}</h3>
        </div>
        {showProgress && (
          <span className="text-xs text-gray-400 font-mono">
            {progressPercentage}% ({currentStep}/{steps.length})
          </span>
        )}
      </div>

      {/* Progress bar */}
      {showProgress && (
        <div className="w-full bg-[#2A2A2A] rounded-full h-2 overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500 progress-gradient',
              progressPercentage > 0 ? 'progress-wave' : ''
            )}
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      )}

      {/* Steps list */}
      <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          return (
            <div
              key={index}
              className={getStatusStyles(status, index)}
              role="listitem"
              aria-label={`Step ${index + 1}: ${step} (${status})`}
            >
              {/* Status indicator */}
              <div className="flex-shrink-0">
                {getStatusIcon(status)}
              </div>

              {/* Step content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium truncate">{step}</p>
                  <span className="text-xs text-gray-500 font-mono">
                    {index + 1}
                  </span>
                </div>

                {/* Step details (could be expanded for more info) */}
                {status === 'current' && (
                  <div className="mt-1 text-xs text-cyan-400/70">
                    Processing...
                  </div>
                )}
              </div>

              {/* Animation effects */}
              {status === 'current' && (
                <div className="flex-shrink-0">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full floating-dot"></div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Completion indicator */}
      {isComplete && (
        <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm text-green-400 font-medium">Thinking process completed</span>
          </div>
        </div>
      )}

      {/* Accessibility announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {isComplete && 'Thinking process completed successfully'}
        {currentStep > 0 && `Currently processing step ${currentStep} of ${steps.length}`}
      </div>
    </div>
  );
});

ThinkingProcessVisualizer.displayName = 'ThinkingProcessVisualizer';

export default ThinkingProcessVisualizer;