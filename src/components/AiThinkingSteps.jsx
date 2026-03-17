// src/components/AiThinkingSteps.jsx
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { cn } from '../lib/utils.js';

// Custom animation styles
const animationStyles = `
  @keyframes pulse-dot {
    0%, 80%, 100% {
      transform: scale(1);
      opacity: 1;
    }
    40% {
      transform: scale(1.2);
      opacity: 0.7;
    }
  }

  @keyframes gradient-shift {
    0% {
      background-position: 0% 50%;
    }
    50% {
      background-position: 100% 50%;
    }
    100% {
      background-position: 0% 50%;
    }
  }

  .pulse-dot {
    animation: pulse-dot 1.4s ease-in-out infinite;
  }

  .gradient-animate {
    background-size: 200% 200%;
    animation: gradient-shift 3s ease infinite;
  }
`;

// Inject styles into document
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = animationStyles;
  document.head.appendChild(styleSheet);
}

const AiThinkingSteps = ({
  steps = ['Thinking', 'Searching', 'Summarizing'],
  currentStep = 0,
  isComplete = false,
  className = '',
  autoAdvance = false,
  stepDuration = 2000,
  isProgress = false
}) => {
  const [internalStep, setInternalStep] = useState(0);
  const [isAdvancing, setIsAdvancing] = useState(false);

  // Determine the effective current step
  const effectiveStep = isProgress ? Math.min(currentStep, steps.length - 1) : internalStep;
  const effectiveComplete = isProgress ? isComplete : effectiveStep >= steps.length - 1;

  // Auto-advance demo mode
  useEffect(() => {
    if (!autoAdvance || isProgress) {
return;
}

    const advanceStep = () => {
      setIsAdvancing(true);
      setTimeout(() => {
        setInternalStep(prev => {
          const nextStep = prev + 1;
          if (nextStep >= steps.length) {
            return prev; // Stay at final step
          }
          return nextStep;
        });
        setIsAdvancing(false);
      }, 300); // Transition duration
    };

    if (effectiveStep < steps.length - 1 && !isAdvancing) {
      const timer = setTimeout(advanceStep, stepDuration);
      return () => clearTimeout(timer);
    }
  }, [effectiveStep, steps.length, autoAdvance, isProgress, isAdvancing, stepDuration]);

  // Step state renderer
  const renderStep = (step, index) => {
    const isActive = index === effectiveStep && !effectiveComplete;
    const isCompleted = index < effectiveStep || effectiveComplete;

    let stepContent;
    if (isCompleted) {
      stepContent = (
        <>
          <Check className="w-4 h-4 text-green-500 mr-2" />
          <span className="text-gray-500">{step}</span>
        </>
      );
    } else if (isActive) {
      stepContent = (
        <>
          <div className="flex items-center mr-2">
            <div className="w-2 h-2 bg-cyan-400 rounded-full pulse-dot" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-cyan-400 rounded-full pulse-dot ml-1" style={{ animationDelay: '200ms' }} />
            <div className="w-2 h-2 bg-cyan-400 rounded-full pulse-dot ml-1" style={{ animationDelay: '400ms' }} />
          </div>
          <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent font-bold gradient-animate">
            {step}
          </span>
        </>
      );
    } else {
      stepContent = (
        <>
          <div className="w-2 h-2 bg-gray-600 rounded-full mr-2 opacity-50" />
          <span className="text-gray-500 italic">{step}</span>
        </>
      );
    }

    return (
      <div
        key={index}
        className={cn(
          'flex items-center py-2 px-3 rounded-lg transition-all duration-300 ease-in-out',
          'min-h-[2.5rem] opacity-0 transform translate-y-2',
          isActive && 'opacity-100 translate-y-0 scale-105 bg-cyan-400/10 border border-cyan-400/30 shadow-lg shadow-cyan-400/10',
          isCompleted && 'opacity-80 translate-y-0',
          !isActive && !isCompleted && 'opacity-60 translate-y-0'
        )}
        style={{
          transitionDelay: `${index * 100}ms`
        }}
      >
        {stepContent}
      </div>
    );
  };

  if (!isProgress && effectiveStep === 0 && !autoAdvance) {
    return null;
  }

  return (
    <div className={cn('w-full max-w-sm', className)}>
      <div className="space-y-1">
        {steps.map((step, index) => (
          <div key={index}>
            {renderStep(step, index)}
            {index < steps.length - 1 && (
              <div className="flex justify-center">
                <div className={cn(
                  'w-px h-4 transition-all duration-300',
                  effectiveStep > index ? 'bg-cyan-400/30' : 'bg-gray-700/30'
                )} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Demo component for testing
export const AiThinkingStepsDemo = () => {
  const [isProgress, setIsProgress] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const startDemo = () => {
    setIsProgress(true);
    setCurrentStep(0);
    setIsComplete(false);

    // Simulate progress
    const timer1 = setTimeout(() => setCurrentStep(1), 2000);
    const timer2 = setTimeout(() => setCurrentStep(2), 4000);
    const timer3 = setTimeout(() => setIsComplete(true), 6000);
    const timer4 = setTimeout(() => {
      setIsProgress(false);
      setCurrentStep(0);
      setIsComplete(false);
    }, 8000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  };

  return (
    <div className="p-6 space-y-4">
      <h3 className="text-lg font-semibold text-white mb-4">Progress Indicator Demo</h3>

      <div className="flex items-center space-x-4 mb-6">
        <AiThinkingSteps
          steps={['Thinking', 'Searching', 'Summarizing']}
          autoAdvance={true}
          stepDuration={2000}
        />
      </div>

      <div className="flex items-center space-x-4 mb-6">
        <AiThinkingSteps
          steps={['Initializing', 'Processing', 'Finalizing']}
          currentStep={currentStep}
          isComplete={isComplete}
          isProgress={isProgress}
        />
      </div>

      <button
        onClick={startDemo}
        className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
      >
        Start Manual Demo
      </button>
    </div>
  );
};

export default AiThinkingSteps;