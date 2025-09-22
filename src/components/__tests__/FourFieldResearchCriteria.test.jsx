// src/components/__tests__/FourFieldResearchCriteria.test.jsx
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import FourFieldResearchCriteria from '../FourFieldResearchCriteria.jsx';
import { jest } from '@jest/globals';

// Mock the dependent components
jest.mock('../ui/TokenInput.jsx', () => {
  return function MockTokenInput({ value, onChange, placeholder, maxTokens }) {
    return (
      <div data-testid="token-input">
        <input
          data-testid="token-input-field"
          placeholder={placeholder}
          value={value ? value.join(', ') : ''}
          onChange={(e) => onChange(e.target.value.split(',').map(v => v.trim()))}
        />
        {maxTokens && <div data-testid="max-tokens">{maxTokens}</div>}
      </div>
    );
  };
});

jest.mock('../ui/MultiSelectDropdown.jsx', () => {
  return function MockMultiSelectDropdown({ value, onChange, placeholder, options }) {
    return (
      <div data-testid="multi-select-dropdown">
        <select
          data-testid="multi-select-field"
          value={value ? value[0] || '' : ''}
          onChange={(e) => onChange([e.target.value])}
        >
          <option value="">Select an option</option>
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  };
});

jest.mock('../ui/PersonaRoleTreeSelector.jsx', () => {
  return function MockPersonaRoleTreeSelector({ value, onChange, placeholder }) {
    return (
      <div data-testid="persona-role-selector">
        <input
          data-testid="persona-role-input"
          placeholder={placeholder}
          value={value ? value.join(', ') : ''}
          onChange={(e) => onChange(e.target.value.split(',').map(v => v.trim()))}
        />
      </div>
    );
  };
});

jest.mock('../ui/card.jsx', () => ({
  Card: ({ children, className }) => <div className={className} data-testid="card">{children}</div>,
  CardContent: ({ children }) => <div data-testid="card-content">{children}</div>,
  CardHeader: ({ children }) => <div data-testid="card-header">{children}</div>,
  CardTitle: ({ children }) => <div data-testid="card-title">{children}</div>,
}));

describe('FourFieldResearchCriteria Component', () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  describe('Component Rendering', () => {
    test('should render with default empty criteria', () => {
      render(<FourFieldResearchCriteria criteria={null} onChange={mockOnChange} />);

      expect(screen.getAllByTestId('card')).toHaveLength(4);
      expect(screen.getByText('What are you selling?')).toBeInTheDocument();
      expect(screen.getByText('Who are you targeting?')).toBeInTheDocument();
      expect(screen.getByText('What value does your solution provide?')).toBeInTheDocument();
      expect(screen.getByText('Who are your competitors?')).toBeInTheDocument();
    });

    test('should render with provided criteria', () => {
      const criteria = {
        productSolution: ['CRM Software'],
        targetPersonas: ['Sales Managers'],
        valueFocus: ['cost-reduction'],
        competitiveContext: ['Salesforce']
      };

      render(<FourFieldResearchCriteria criteria={criteria} onChange={mockOnChange} />);

      expect(screen.getByText('What are you selling?')).toBeInTheDocument();
      expect(screen.getByText('Who are you targeting?')).toBeInTheDocument();
      expect(screen.getByText('What value does your solution provide?')).toBeInTheDocument();
      expect(screen.getByText('Who are your competitors?')).toBeInTheDocument();
    });

    test('should render all four field sections', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      const cards = screen.getAllByTestId('card');
      expect(cards).toHaveLength(4);

      const cardHeaders = screen.getAllByTestId('card-header');
      expect(cardHeaders).toHaveLength(4);

      const cardTitles = screen.getAllByTestId('card-title');
      expect(cardTitles).toHaveLength(4);
    });
  });

  describe('Field Interactions', () => {
    test('should handle productSolution field change', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      const tokenInput = screen.getByTestId('token-input-field');
      fireEvent.change(tokenInput, { target: { value: 'New Product' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        productSolution: ['New Product'],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: []
      });
    });

    test('should handle targetPersonas field change', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      const personaInput = screen.getByTestId('persona-role-input');
      fireEvent.change(personaInput, { target: { value: 'New Role' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        productSolution: [],
        targetPersonas: ['New Role'],
        valueFocus: [],
        competitiveContext: []
      });
    });

    test('should handle valueFocus field change', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      const multiSelect = screen.getByTestId('multi-select-field');
      fireEvent.change(multiSelect, { target: { value: 'cost-reduction' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        productSolution: [],
        targetPersonas: [],
        valueFocus: ['cost-reduction'],
        competitiveContext: []
      });
    });

    test('should handle competitiveContext field change', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      const tokenInputs = screen.getAllByTestId('token-input-field');
      const competitiveInput = tokenInputs[3]; // Fourth field (competitive context)
      fireEvent.change(competitiveInput, { target: { value: 'Competitor A, Competitor B' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        productSolution: [],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: ['Competitor A', 'Competitor B']
      });
    });
  });

  describe('Form Completion Logic', () => {
    test('should show incomplete status when no fields are filled', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      expect(screen.queryByText('All fields completed')).not.toBeInTheDocument();
      expect(screen.getByText('0/4 fields completed')).toBeInTheDocument();
    });

    test('should show partial completion status when some fields are filled', () => {
      const criteria = {
        productSolution: ['CRM Software'],
        targetPersonas: ['Sales Managers'],
        valueFocus: [],
        competitiveContext: []
      };

      render(<FourFieldResearchCriteria criteria={criteria} onChange={mockOnChange} />);

      expect(screen.queryByText('All fields completed')).not.toBeInTheDocument();
      expect(screen.getByText('2/4 fields completed')).toBeInTheDocument();
    });

    test('should show complete status when all fields are filled', () => {
      const criteria = {
        productSolution: ['CRM Software'],
        targetPersonas: ['Sales Managers'],
        valueFocus: ['cost-reduction'],
        competitiveContext: ['Salesforce']
      };

      render(<FourFieldResearchCriteria criteria={criteria} onChange={mockOnChange} />);

      expect(screen.getByText('All fields completed')).toBeInTheDocument();
      expect(screen.queryByText(/\/4 fields completed/)).not.toBeInTheDocument();
    });

    test('should handle empty arrays in completion logic', () => {
      const criteria = {
        productSolution: [],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: []
      };

      render(<FourFieldResearchCriteria criteria={criteria} onChange={mockOnChange} />);

      expect(screen.queryByText('All fields completed')).not.toBeInTheDocument();
      expect(screen.getByText('0/4 fields completed')).toBeInTheDocument();
    });
  });

  describe('Preview Section', () => {
    test('should not show preview when no fields are filled', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      expect(screen.queryByText('Configuration Preview')).not.toBeInTheDocument();
    });

    test('should show preview with product solution when only product solution is filled', () => {
      const criteria = {
        productSolution: ['CRM Software'],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: []
      };

      render(<FourFieldResearchCriteria criteria={criteria} onChange={mockOnChange} />);

      expect(screen.getByText('Configuration Preview')).toBeInTheDocument();
      expect(screen.getByText('Product/Solution')).toBeInTheDocument();
      expect(screen.getByText('CRM Software')).toBeInTheDocument();
    });

    test('should show preview with multiple fields when multiple are filled', () => {
      const criteria = {
        productSolution: ['CRM Software'],
        targetPersonas: ['Sales Managers', 'Marketing Directors'],
        valueFocus: ['cost-reduction', 'efficiency-improvement'],
        competitiveContext: ['Salesforce']
      };

      render(<FourFieldResearchCriteria criteria={criteria} onChange={mockOnChange} />);

      expect(screen.getByText('Configuration Preview')).toBeInTheDocument();
      expect(screen.getByText('Product/Solution')).toBeInTheDocument();
      expect(screen.getByText('Target Personas')).toBeInTheDocument();
      expect(screen.getByText('Value Focus')).toBeInTheDocument();
      expect(screen.getByText('Competitive Context')).toBeInTheDocument();
      expect(screen.getByText('Sales Managers, Marketing Directors')).toBeInTheDocument();
      expect(screen.getByText('cost-reduction, efficiency-improvement')).toBeInTheDocument();
    });
  });

  describe('Input Validation', () => {
    test('should handle empty product solution gracefully', () => {
      const criteria = {
        productSolution: [''],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: []
      };

      render(<FourFieldResearchCriteria criteria={criteria} onChange={mockOnChange} />);

      expect(screen.getByText('0/4 fields completed')).toBeInTheDocument();
    });

    test('should handle undefined criteria', () => {
      render(<FourFieldResearchCriteria criteria={undefined} onChange={mockOnChange} />);

      expect(screen.getByText('What are you selling?')).toBeInTheDocument();
      expect(screen.getByText('0/4 fields completed')).toBeInTheDocument();
    });

    test('should handle null criteria', () => {
      render(<FourFieldResearchCriteria criteria={null} onChange={mockOnChange} />);

      expect(screen.getByText('What are you selling?')).toBeInTheDocument();
      expect(screen.getByText('0/4 fields completed')).toBeInTheDocument();
    });
  });

  describe('Field Value Transformations', () => {
    test('should handle comma-separated values in competitive context', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      const tokenInputs = screen.getAllByTestId('token-input-field');
      const competitiveInput = tokenInputs[3];
      fireEvent.change(competitiveInput, { target: { value: 'Competitor A, Competitor B, Competitor C' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        productSolution: [],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: ['Competitor A', 'Competitor B', 'Competitor C']
      });
    });

    test('should handle empty strings in arrays', () => {
      const criteria = {
        productSolution: ['CRM Software', ''],
        targetPersonas: ['Sales Managers', ''],
        valueFocus: ['cost-reduction', ''],
        competitiveContext: ['Competitor A', '']
      };

      render(<FourFieldResearchCriteria criteria={criteria} onChange={mockOnChange} />);

      expect(screen.getByText('4/4 fields completed')).toBeInTheDocument();
    });
  });

  describe('Component Structure', () => {
    test('should render TokenInput with correct maxTokens for product solution', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      const tokenInputs = screen.getAllByTestId('token-input');
      const productSolutionInput = tokenInputs[0];
      expect(productSolutionInput).toBeInTheDocument();
      expect(productSolutionInput.querySelector('[data-testid="max-tokens"]')).toHaveTextContent('1');
    });

    test('should render PersonaRoleTreeSelector for target personas', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      expect(screen.getByTestId('persona-role-selector')).toBeInTheDocument();
    });

    test('should render MultiSelectDropdown for value focus', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      expect(screen.getByTestId('multi-select-dropdown')).toBeInTheDocument();
    });

    test('should render TokenInput without maxTokens for competitive context', () => {
      render(<FourFieldResearchCriteria criteria={{}} onChange={mockOnChange} />);

      const tokenInputs = screen.getAllByTestId('token-input');
      const competitiveInput = tokenInputs[3];
      expect(competitiveInput).toBeInTheDocument();
      expect(competitiveInput.querySelector('[data-testid="max-tokens"]')).toBeNull();
    });
  });
});