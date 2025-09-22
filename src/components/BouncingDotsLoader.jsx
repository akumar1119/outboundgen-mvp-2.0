import React from 'react';
import { cn } from '../lib/utils';

/**
 * BouncingDotsLoader - A loading animation component with bouncing dots
 * Features:
 * - 3-5 dots that bounce/fade in sequence
 * - Customizable colors and sizes
 * - Accessible with ARIA attributes
 * - Smooth CSS animations
 */
const BouncingDotsLoader = ({
  dotCount = 3,
  size = 'medium',
  color = 'cyan',
  className,
  ariaLabel = 'Loading content'
}) => {
  // Size variants
  const sizeClasses = {
    small: 'w-2 h-2',
    medium: 'w-3 h-3',
    large: 'w-4 h-4'
  };

  // Color variants - using the app's cyan accent theme
  const colorClasses = {
    cyan: 'bg-cyan-400',
    white: 'bg-white',
    gray: 'bg-gray-400'
  };

  const dotClass = cn(
    'rounded-full animate-bounce',
    sizeClasses[size],
    colorClasses[color],
    className
  );

  // Create animation delays for sequential bouncing
  const delays = Array.from({ length: dotCount }, (_, i) => i * 0.15);

  return (
    <div
      className="flex items-center justify-center gap-2"
      role="status"
      aria-live="polite"
      aria-label={ariaLabel}
    >
      {delays.map((delay, index) => (
        <div
          key={index}
          className={dotClass}
          style={{
            animationDelay: `${delay}s`,
            animationDuration: '1.4s'
          }}
        />
      ))}
      {/* Screen reader text */}
      <span className="sr-only">{ariaLabel}</span>
    </div>
  );
};

export default BouncingDotsLoader;