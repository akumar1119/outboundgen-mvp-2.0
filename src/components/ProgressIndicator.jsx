import React, { useEffect, useState } from 'react';
import { cn } from '../lib/utils';

/**
 * ProgressIndicator - Enhanced progress indicator for long-running operations
 * Features:
 * - Real-time progress updates
 * - Time remaining estimates
 * - Phase-specific messaging
 * - Timeout warnings
 * - Cancel capability
 */
const ProgressIndicator = ({
  isProgress = false,
  operation = 'Processing',
  startTime = null,
  estimatedDuration = null,
  timeoutWarning = 75000, // Show warning at 75 seconds
  timeoutLimit = 90000, // 90 seconds
  phases = [],
  currentPhase = 0,
  onCancel = null,
  className
}) => {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [progress, setProgress] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    let interval;

    if (isProgress && startTime) {
      interval = setInterval(() => {
        const now = Date.now();
        const elapsed = now - startTime;
        setElapsedTime(elapsed);

        // Calculate progress based on estimated duration
        if (estimatedDuration) {
          const calculatedProgress = Math.min((elapsed / estimatedDuration) * 100, 95);
          setProgress(calculatedProgress);
          setTimeRemaining(Math.max(estimatedDuration - elapsed, 0));
        }

        // Show timeout warning
        if (elapsed > timeoutWarning && !showWarning) {
          setShowWarning(true);
        }

        // Auto-progress based on phases
        if (phases.length > 0 && currentPhase < phases.length) {
          const phaseProgress = ((currentPhase + 1) / phases.length) * 100;
          setProgress(Math.min(phaseProgress, 90));
        }
      }, 100);
    } else {
      setElapsedTime(0);
      setProgress(0);
      setTimeRemaining(null);
      setShowWarning(false);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isProgress, startTime, estimatedDuration, phases, currentPhase, timeoutWarning, showWarning]);

  if (!isProgress) {
    return null;
  }

  const formatTime = (ms) => {
    if (ms < 1000) {
return `${Math.round(ms)}ms`;
}
    if (ms < 60000) {
return `${(ms / 1000).toFixed(1)}s`;
}
    return `${(ms / 60000).toFixed(1)}min`;
  };

  const getCurrentPhase = () => {
    if (phases.length === 0) {
return operation;
}
    return phases[currentPhase] || operation;
  };

  const getProgressColor = () => {
    if (showWarning) {
return 'from-amber-500 to-orange-500';
}
    if (progress > 80) {
return 'from-yellow-500 to-amber-500';
}
    return 'from-cyan-500 to-blue-500';
  };

  return (
    <div className={cn(
      'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50',
      className
    )}>
      <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-white">{operation}</h3>
          {onCancel && (
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
              title="Cancel operation"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-400">
              {getCurrentPhase()}
            </span>
            <span className="text-sm text-gray-400">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="w-full bg-[#2A2A2A] rounded-full h-3 overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300 bg-gradient-to-r',
                getProgressColor()
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Timing Information */}
        <div className="space-y-3 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Time elapsed:</span>
            <span className="text-white font-mono">{formatTime(elapsedTime)}</span>
          </div>

          {timeRemaining !== null && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Estimated remaining:</span>
              <span className="text-white font-mono">{formatTime(timeRemaining)}</span>
            </div>
          )}

          {showWarning && (
            <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
              <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.667 0 0-.96 2.667-1.732 4l-6.364 12c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span className="text-amber-400 text-sm">
                Taking longer than expected. Complex requests may take up to 90 seconds.
              </span>
            </div>
          )}
        </div>

        {/* Phase Information */}
        {phases.length > 1 && (
          <div className="space-y-2">
            <span className="text-sm text-gray-400">Progress phases:</span>
            <div className="flex flex-wrap gap-2">
              {phases.map((phase, index) => (
                <div
                  key={index}
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-medium transition-all',
                    index <= currentPhase
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      : 'bg-[#2A2A2A] text-gray-500'
                  )}
                >
                  {phase}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="mt-6 p-4 bg-blue-500/5 border border-blue-500/20 rounded-lg">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm text-gray-400">
              <p className="font-medium text-gray-300 mb-1">Tip:</p>
              <p>
                Complex research and generation operations can take 60-90 seconds.
                The system is processing your request with multiple AI models for the best results.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressIndicator;