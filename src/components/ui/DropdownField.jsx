// src/components/ui/DropdownField.jsx
import React from 'react';
import PropTypes from 'prop-types';

const DropdownField = ({
  label,
  options,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error = null,
  className = '',
  id
}) => {
  const fieldId = id || `dropdown-${label.replace(/\s+/g, '-').toLowerCase()}`;
  
  const handleChange = (e) => {
    onChange(e.target.value);
  };
  
  return (
    <div className={`dropdown-field ${className} ${disabled ? 'disabled' : ''} ${error ? 'has-error' : ''}`}>
      <label htmlFor={fieldId} className="field-label">
        {label}
        {required && <span className="required" aria-label="required">*</span>}
      </label>
      
      <div className="dropdown-wrapper">
        <select
          id={fieldId}
          value={value || ''}
          onChange={handleChange}
          disabled={disabled}
          className="dropdown-select"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${fieldId}-error` : undefined}
        >
          <option value="">{placeholder || `Select ${label.toLowerCase()}...`}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        
        <div className="dropdown-arrow">
          <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
      
      {error && (
        <div id={`${fieldId}-error`} className="error-message" role="alert">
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

DropdownField.propTypes = {
  label: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  ).isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  error: PropTypes.string,
  className: PropTypes.string,
  id: PropTypes.string
};

export default DropdownField;