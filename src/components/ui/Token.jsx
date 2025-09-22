// src/components/ui/Token.jsx
import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils.js';

const Token = ({
  value,
  onRemove,
  className = "",
  disabled = false
}) => {
  const handleKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ' || e.key === 'Delete') && !disabled) {
      e.preventDefault();
      onRemove();
    }
  };

  const handleClick = (e) => {
    e.stopPropagation();
    if (!disabled) {
      onRemove();
    }
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:ring-offset-2 border-transparent bg-cyan-500/20 text-cyan-300 border border-cyan-500/30",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      {value}
      {!disabled && (
        <div
          className="ml-1 hover:text-cyan-100 cursor-pointer rounded-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
          tabIndex={0}
          role="button"
          aria-label={`Remove ${value}`}
          onKeyDown={handleKeyDown}
          onClick={handleClick}
        >
          <X className="w-3 h-3" />
        </div>
      )}
    </span>
  );
};

export default Token;