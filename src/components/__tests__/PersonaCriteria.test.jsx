// src/components/__tests__/PersonaCriteria.test.jsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import PersonaCriteria from '../PersonaCriteria';

// Mock CSS import to avoid CSS-in-JS issues
jest.mock('../PersonaCriteria.css', () => ({}));

// Mock MultiSelectField component
jest.mock('../ui/MultiSelectField', () => {
  return function MockMultiSelectField({ 
    label, 
    options, 
    value, 
    onChange, 
    placeholder, 
    required, 
    disabled, 
    error, 
    allowCustom 
  }) {
    return (
      <div data-testid={`multiselect-${label.toLowerCase().replace(/\s+/g, '-')}`}>
        <label>{label}{required && '*'}</label>
        <div data-options={JSON.stringify(options)}>
          {options.map(option => (
            <div key={option.value}>
              <input
                type="checkbox"
                checked={value?.includes(option.value) || false}
                onChange={() => onChange([...(value || []), option.value])}
                disabled={disabled}
              />
              <span>{option.label}</span>
            </div>
          ))}
        </div>
        {placeholder && <div className="placeholder">{placeholder}</div>}
        {error && <div className="error">{error}</div>}
        {allowCustom && <button>Add Custom</button>}
      </div>
    );
  };
});

describe('PersonaCriteria Component', () => {
  const mockOnChange = jest.fn();
  const defaultProps = {
    persona: {
      targetRoles: [],
      decisionPriorities: [],
      valuePropositions: []
    },
    onChange: mockOnChange,
    disabled: false,
    errors: {}
  };

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  describe('Rendering', () => {
    it('renders with title and description', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      expect(screen.getByText('Persona Criteria')).toBeInTheDocument();
      expect(screen.getByText('Define your target audience and their key characteristics to personalize your outreach strategy.')).toBeInTheDocument();
    });

    it('renders all 3 persona criteria fields', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      expect(screen.getByTestId('multiselect-target-roles')).toBeInTheDocument();
      expect(screen.getByTestId('multiselect-decision-priorities')).toBeInTheDocument();
      expect(screen.getByTestId('multiselect-value-propositions')).toBeInTheDocument();
    });

    it('renders with required indicators for required fields', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      expect(screen.getByText('Target Roles*')).toBeInTheDocument();
      expect(screen.getByText('Decision Priorities*')).toBeInTheDocument();
      expect(screen.getByText('Value Propositions*')).toBeInTheDocument();
    });

    it('renders with disabled state when disabled is true', () => {
      render(<PersonaCriteria {...defaultProps} disabled={true} />);
      
      const targetRolesField = screen.getByTestId('multiselect-target-roles');
      const checkboxes = targetRolesField.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(checkbox => {
        expect(checkbox).toBeDisabled();
      });
    });

    it('renders with error messages when errors are provided', () => {
      const errorProps = {
        ...defaultProps,
        errors: {
          targetRoles: 'Target roles are required',
          decisionPriorities: 'Decision priorities are required'
        }
      };
      
      render(<PersonaCriteria {...errorProps} />);
      
      expect(screen.getByText('Target roles are required')).toBeInTheDocument();
      expect(screen.getByText('Decision priorities are required')).toBeInTheDocument();
    });
  });

  describe('Functionality', () => {
    it('handles target roles selection', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      const targetRolesField = screen.getByTestId('multiselect-target-roles');
      const cLevelCheckbox = targetRolesField.querySelector('input[value="c-level"]');
      
      fireEvent.click(cLevelCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.persona,
        targetRoles: ['c-level']
      });
    });

    it('handles decision priorities selection', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      const decisionPrioritiesField = screen.getByTestId('multiselect-decision-priorities');
      const costSavingsCheckbox = decisionPrioritiesField.querySelector('input[value="cost-savings"]');
      
      fireEvent.click(costSavingsCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.persona,
        decisionPriorities: ['cost-savings']
      });
    });

    it('handles value propositions selection', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      const valuePropositionsField = screen.getByTestId('multiselect-value-propositions');
      const automationCheckbox = valuePropositionsField.querySelector('input[value="automation"]');
      
      fireEvent.click(automationCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.persona,
        valuePropositions: ['automation']
      });
    });

    it('handles multiple selections in same field', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      const targetRolesField = screen.getByTestId('multiselect-target-roles');
      const cLevelCheckbox = targetRolesField.querySelector('input[value="c-level"]');
      const vpDirectorCheckbox = targetRolesField.querySelector('input[value="vp-director"]');
      
      fireEvent.click(cLevelCheckbox);
      fireEvent.click(vpDirectorCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.persona,
        targetRoles: ['c-level', 'vp-director']
      });
    });

    it('handles selection across multiple fields', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      const targetRolesField = screen.getByTestId('multiselect-target-roles');
      const decisionPrioritiesField = screen.getByTestId('multiselect-decision-priorities');
      
      const cLevelCheckbox = targetRolesField.querySelector('input[value="c-level"]');
      const costSavingsCheckbox = decisionPrioritiesField.querySelector('input[value="cost-savings"]');
      
      fireEvent.click(cLevelCheckbox);
      fireEvent.click(costSavingsCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.persona,
        targetRoles: ['c-level'],
        decisionPriorities: ['cost-savings']
      });
    });

    it('does not call onChange when disabled', () => {
      const disabledProps = { ...defaultProps, disabled: true };
      render(<PersonaCriteria {...disabledProps} />);
      
      const targetRolesField = screen.getByTestId('multiselect-target-roles');
      const cLevelCheckbox = targetRolesField.querySelector('input[value="c-level"]');
      
      fireEvent.click(cLevelCheckbox);
      
      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  describe('Data Structure', () => {
    it('passes correct options to MultiSelectField components', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      const targetRolesField = screen.getByTestId('multiselect-target-roles');
      const optionsData = JSON.parse(targetRolesField.getAttribute('data-options'));
      
      expect(optionsData).toEqual([
        { value: 'c-level', label: 'C-Level Executives' },
        { value: 'vp-director', label: 'VP/Director Level' },
        { value: 'manager', label: 'Managers' },
        { value: 'individual-contributor', label: 'Individual Contributors' },
        { value: 'business-owner', label: 'Business Owners' },
        { value: 'decision-maker', label: 'Decision Makers' },
        { value: 'influencer', label: 'Influencers' },
        { value: 'technical-stakeholder', label: 'Technical Stakeholders' }
      ]);
    });

    it('passes correct value prop to MultiSelectField components', () => {
      const propsWithValues = {
        ...defaultProps,
        persona: {
          targetRoles: ['c-level', 'vp-director'],
          decisionPriorities: ['cost-savings'],
          valuePropositions: []
        }
      };
      
      render(<PersonaCriteria {...propsWithValues} />);
      
      const targetRolesField = screen.getByTestId('multiselect-target-roles');
      const cLevelCheckbox = targetRolesField.querySelector('input[value="c-level"]');
      const vpDirectorCheckbox = targetRolesField.querySelector('input[value="vp-director"]');
      
      expect(cLevelCheckbox).toBeChecked();
      expect(vpDirectorCheckbox).toBeChecked();
    });
  });

  describe('Accessibility', () => {
    it('has proper semantic structure', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      const container = screen.getByTestId('persona-criteria-container');
      expect(container).toBeInTheDocument();
    });

    it('maintains proper disabled state accessibility', () => {
      render(<PersonaCriteria {...defaultProps} disabled={true} />);
      
      const targetRolesField = screen.getByTestId('multiselect-target-roles');
      const checkboxes = targetRolesField.querySelectorAll('input[type="checkbox"]');
      
      checkboxes.forEach(checkbox => {
        expect(checkbox).toHaveAttribute('disabled');
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles undefined persona gracefully', () => {
      const undefinedPersonaProps = {
        ...defaultProps,
        persona: undefined
      };
      
      render(<PersonaCriteria {...undefinedPersonaProps} />);
      
      expect(screen.getByText('Persona Criteria')).toBeInTheDocument();
    });

    it('handles null persona gracefully', () => {
      const nullPersonaProps = {
        ...defaultProps,
        persona: null
      };
      
      render(<PersonaCriteria {...nullPersonaProps} />);
      
      expect(screen.getByText('Persona Criteria')).toBeInTheDocument();
    });

    it('handles empty persona object', () => {
      const emptyPersonaProps = {
        ...defaultProps,
        persona: {}
      };
      
      render(<PersonaCriteria {...emptyPersonaProps} />);
      
      expect(screen.getByText('Persona Criteria')).toBeInTheDocument();
    });

    it('handles missing onChange function', () => {
      const noOnChangeProps = {
        ...defaultProps,
        onChange: undefined
      };
      
      render(<PersonaCriteria {...noOnChangeProps} />);
      
      expect(screen.getByText('Persona Criteria')).toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('applies responsive CSS classes', () => {
      render(<PersonaCriteria {...defaultProps} />);
      
      const container = screen.getByTestId('persona-criteria-container');
      expect(container).toHaveClass('persona-criteria');
    });
  });
});