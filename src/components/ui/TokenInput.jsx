// src/components/ui/TokenInput.jsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import Token from './Token.jsx';
import { cn } from '../../lib/utils.js';

const TokenInput = ({
  value = [],
  onChange,
  placeholder = "e.g., Direct competitors, Market leaders, In-house solutions...",
  disabled = false,
  className = "",
  maxTokens = Infinity,
  ...props
}) => {
  const [inputValue, setInputValue] = useState('');
  const [tokens, setTokens] = useState(() => {
    // Handle migration from string to array for productSolution field
    if (typeof value === 'string') {
      return value.trim() ? [value.trim()] : [];
    }
    return value || [];
  });
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Sync external value changes
  useEffect(() => {
    // Handle migration from string to array for productSolution field
    if (typeof value === 'string') {
      setTokens(value.trim() ? [value.trim()] : []);
    } else {
      setTokens(value || []);
    }
  }, [value]);

  // Handle token creation from current input
  const createToken = useCallback((text) => {
    const trimmedText = text.trim();
    if (trimmedText && !tokens.includes(trimmedText) && tokens.length < maxTokens) {
      const newTokens = [...tokens, trimmedText];
      setTokens(newTokens);
      onChange(newTokens);
      setInputValue('');
      return true;
    }
    return false;
  }, [tokens, onChange, maxTokens]);

  // Handle token removal
  const removeToken = useCallback((tokenToRemove) => {
    const newTokens = tokens.filter(token => token !== tokenToRemove);
    setTokens(newTokens);
    onChange(newTokens);
  }, [tokens, onChange]);

  // Handle input key events
  const handleKeyDown = useCallback((e) => {
    if (disabled) return;

    // Handle comma key (both standard and Arabic comma)
    if (e.key === ',' || e.key === '،') {
      e.preventDefault();
      createToken(inputValue);
    }
    // Handle backspace on empty input to remove last token
    else if (e.key === 'Backspace' && !inputValue && tokens.length > 0) {
      e.preventDefault();
      removeToken(tokens[tokens.length - 1]);
    }
    // Handle Enter key to create token
    else if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      createToken(inputValue);
    }
  }, [inputValue, tokens, disabled, createToken, removeToken]);

  // Handle input change
  const handleInputChange = useCallback((e) => {
    if (disabled) return;
    setInputValue(e.target.value);
  }, [disabled]);

  // Handle input blur
  const handleBlur = useCallback(() => {
    if (disabled) return;
    // Create token from remaining input on blur
    if (inputValue.trim()) {
      createToken(inputValue);
    }
  }, [inputValue, disabled, createToken]);

  // Handle container click to focus input
  const handleContainerClick = useCallback(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled]);

  // Handle paste events
  const handlePaste = useCallback((e) => {
    if (disabled) return;

    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');

    // Split by commas and create tokens
    const pastedItems = pastedText
      .split(/[,،]/) // Split on both comma types
      .map(item => item.trim())
      .filter(item => item.length > 0 && !tokens.includes(item));

    if (pastedItems.length > 0) {
      const availableSlots = maxTokens - tokens.length;
      const limitedItems = pastedItems.slice(0, Math.max(0, availableSlots));
      const newTokens = [...tokens, ...limitedItems];
      setTokens(newTokens);
      onChange(newTokens);
    }
  }, [tokens, disabled, onChange, maxTokens]);

  return (
    <div
      ref={containerRef}
      onClick={handleContainerClick}
      className={cn(
        "flex flex-wrap gap-1.5 p-2 min-h-[42px] border rounded-md bg-transparent",
        "border-white/10 text-white placeholder:text-gray-400",
        "focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/40",
        disabled && "opacity-50 cursor-not-allowed",
        "cursor-text",
        className
      )}
      {...props}
    >
      {/* Render existing tokens */}
      {Array.isArray(tokens) && tokens.map((token, index) => (
        <Token
          key={`${token}-${index}`}
          value={token}
          onRemove={() => removeToken(token)}
          disabled={disabled}
        />
      ))}

      {/* Text input for new tokens - only show if under maxTokens limit */}
      {Array.isArray(tokens) && tokens.length < maxTokens && (
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onPaste={handlePaste}
          placeholder={Array.isArray(tokens) && tokens.length === 0 ? placeholder : ""}
          disabled={disabled}
          className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-white placeholder:text-gray-400 text-sm"
          style={{ minWidth: inputValue ? '120px' : 'auto' }}
        />
      )}
    </div>
  );
};

export default TokenInput;