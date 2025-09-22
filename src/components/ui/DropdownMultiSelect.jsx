// src/components/ui/DropdownMultiSelect.jsx
import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import './DropdownMultiSelect.css';

const DropdownMultiSelect = ({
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
  const [isOpen, setIsOpen] = useState(false);
  const [customValue, setCustomValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  
  const fieldId = id || `dropdown-multiselect-${label.replace(/\s+/g, '-').toLowerCase()}`;
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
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
    
    if (!currentValue.includes(trimmedValue)) {
      onChange([...currentValue, trimmedValue]);
    }
    
    setCustomValue('');
    setSearchTerm('');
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
      setIsOpen(false);
      setSearchTerm('');
      setCustomValue('');
    }
  };
  
  const isOptionSelected = (optionValue) => {
    return value?.includes(optionValue) || false;
  };
  
  const customOptions = value?.filter(v => 
    !options.some(opt => opt.value === v)
  ) || [];
  
  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const selectedCount = value?.length || 0;
  
  return (
    <div className={`dropdown-multiselect ${className} ${disabled ? 'disabled' : ''} ${error ? 'has-error' : ''}`} ref={dropdownRef}>
      <label htmlFor={fieldId} className="field-label">
        {label}
        {required && <span className="required" aria-label="required">*</span>}
      </label>
      
      <div className="dropdown-trigger">
        <button
          type="button"
          id={fieldId}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className="dropdown-button"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <div className="dropdown-display">
            {selectedCount === 0 ? (
              <span className="placeholder">{placeholder || `Select ${label.toLowerCase()}...`}</span>
            ) : (
              <span className="selected-count">{selectedCount} selected</span>
            )}
          </div>
          <div className={`dropdown-arrow ${isOpen ? 'open' : ''}`}>
            <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </button>
      </div>
      
      {isOpen && (
        <div className="dropdown-menu">
          {/* Search Input */}
          <div className="search-section">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search options..."
              className="search-input"
              autoFocus
            />
          </div>
          
          {/* Options List */}
          <div className="options-list" role="listbox">
            {filteredOptions.map((option) => (
              <div
                key={option.value}
                role="option"
                aria-selected={isOptionSelected(option.value)}
                className={`option-item ${isOptionSelected(option.value) ? 'selected' : ''}`}
                onClick={() => handleOptionChange(option.value)}
              >
                <input
                  type="checkbox"
                  checked={isOptionSelected(option.value)}
                  onChange={() => handleOptionChange(option.value)}
                  disabled={disabled}
                />
                <span className="option-label">{option.label}</span>
              </div>
            ))}
            
            {filteredOptions.length === 0 && (
              <div className="no-options">No options found</div>
            )}
          </div>
          
          {/* Custom Input Section */}
          {allowCustom && !disabled && (
            <div className="custom-section">
              <div className="custom-input-group">
                <input
                  type="text"
                  value={customValue}
                  onChange={(e) => setCustomValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Add custom option..."
                  className="custom-input"
                />
                <button
                  type="button"
                  onClick={handleAddCustom}
                  disabled={!customValue.trim()}
                  className="add-custom-btn"
                >
                  Add
                </button>
              </div>
            </div>
          )}
          
          {/* Selected Items */}
          {customOptions.length > 0 && (
            <div className="selected-items">
              <div className="selected-items-header">Custom Options:</div>
              {customOptions.map((customOption) => (
                <div key={customOption} className="selected-item">
                  <span className="selected-item-label">{customOption}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCustom(customOption)}
                    className="remove-item-btn"
                    aria-label={`Remove ${customOption}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}
      
      {placeholder && !error && (
        <div className="helper-text">
          {placeholder}
        </div>
      )}
    </div>
  );
};

DropdownMultiSelect.propTypes = {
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

export default DropdownMultiSelect;