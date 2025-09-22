// src/components/ui/MultiSelectField.jsx
import React, { useState } from 'react';
import PropTypes from 'prop-types';

const MultiSelectField = ({
  label,
  options,
  value = [],
  onChange,
  placeholder,
  required = false,
  allowCustom = true,
  disabled = false,
  error = null,
  className = '',
  id
}) => {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customValue, setCustomValue] = useState('');
  
  const handleOptionChange = (optionValue) => {
    if (disabled) return;
    
    const currentValue = value || [];
    const newValue = currentValue.includes(optionValue)
      ? currentValue.filter(v => v !== optionValue)
      : [...currentValue, optionValue];
    
    onChange(newValue);
  };
  
  const handleAddCustom = () => {
    if (disabled || !customValue.trim()) return;
    
    const trimmedValue = customValue.trim();
    const currentValue = value || [];
    
    // Don't add duplicate values
    if (!currentValue.includes(trimmedValue)) {
      onChange([...currentValue, trimmedValue]);
    }
    
    setCustomValue('');
    setShowCustomInput(false);
  };
  
  const handleRemoveCustom = (customValueToRemove) => {
    if (disabled) return;
    
    const currentValue = value || [];
    const newValue = currentValue.filter(v => v !== customValueToRemove);
    onChange(newValue);
  };
  
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustom();
    } else if (e.key === 'Escape') {
      setShowCustomInput(false);
      setCustomValue('');
    }
  };
  
  const isOptionSelected = (optionValue) => {
    return value?.includes(optionValue) || false;
  };
  
  const customOptions = value?.filter(v => 
    !options.some(opt => opt.value === v)
  ) || [];
  
  const fieldId = id || `multiselect-${label.replace(/\s+/g, '-').toLowerCase()}`;
  
  return (
    <div className={`multi-select-field ${className} ${disabled ? 'disabled' : ''} ${error ? 'has-error' : ''}`}>
      <label htmlFor={fieldId} className="field-label">
        {label}
        {required && <span className="required" aria-label="required">*</span>}
      </label>
      
      <div 
        className="options-grid" 
        role="group" 
        aria-labelledby={fieldId}
      >
        {options.map((option) => (
          <label 
            key={option.value}
            className={`checkbox-option ${isOptionSelected(option.value) ? 'selected' : ''}`}
          >
            <input
              type="checkbox"
              id={`${fieldId}-${option.value}`}
              name={fieldId}
              value={option.value}
              checked={isOptionSelected(option.value)}
              onChange={() => handleOptionChange(option.value)}
              disabled={disabled}
              aria-checked={isOptionSelected(option.value)}
            />
            <span className="checkbox-label">{option.label}</span>
          </label>
        ))}
        
        {/* Render custom options */}
        {customOptions.map((customOption, index) => (
          <label 
            key={`custom-${customOption}`}
            className={`checkbox-option custom-option selected`}
          >
            <input
              type="checkbox"
              id={`${fieldId}-custom-${customOption}`}
              name={fieldId}
              value={customOption}
              checked={true}
              onChange={() => handleRemoveCustom(customOption)}
              disabled={disabled}
              aria-checked={true}
            />
            <span className="checkbox-label">{customOption}</span>
            {!disabled && (
              <button
                type="button"
                className="remove-custom"
                onClick={() => handleRemoveCustom(customOption)}
                aria-label={`Remove ${customOption}`}
              >
                ×
              </button>
            )}
          </label>
        ))}
      </div>
      
      {allowCustom && !disabled && (
        <div className="custom-input-section">
          {!showCustomInput ? (
            <button
              type="button"
              onClick={() => setShowCustomInput(true)}
              className="add-custom-btn"
              aria-label="Add custom option"
            >
              + Add Custom
            </button>
          ) : (
            <div className="custom-input-group">
              <input
                type="text"
                value={customValue}
                onChange={(e) => setCustomValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter custom option..."
                className="custom-input"
                aria-label="Custom option input"
                autoFocus
              />
              <button
                type="button"
                onClick={handleAddCustom}
                disabled={!customValue.trim()}
                className="add-btn"
                aria-label="Add custom option"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCustomInput(false);
                  setCustomValue('');
                }}
                className="cancel-btn"
                aria-label="Cancel custom option"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
      
      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}
      
      {placeholder && (
        <div className="helper-text">
          {placeholder}
        </div>
      )}
    </div>
  );
};

MultiSelectField.propTypes = {
  label: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  ).isRequired,
  value: PropTypes.arrayOf(PropTypes.string),
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  required: PropTypes.bool,
  allowCustom: PropTypes.bool,
  disabled: PropTypes.bool,
  error: PropTypes.string,
  className: PropTypes.string,
  id: PropTypes.string
};

export default MultiSelectField;