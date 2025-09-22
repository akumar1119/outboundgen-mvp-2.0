// src/components/__tests__/ResearchCriteria.test.jsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ResearchCriteria from '../ResearchCriteria';

// Mock CSS import to avoid CSS-in-JS issues
jest.mock('../ResearchCriteria.css', () => ({}));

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

describe('ResearchCriteria Component', () => {
  const mockOnChange = jest.fn();
  const defaultProps = {
    criteria: {
      researchGoals: [],
      researchDepth: [],
      dataSources: [],
      geographicScope: [],
      industryFocus: []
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
      render(<ResearchCriteria {...defaultProps} />);
      
      expect(screen.getByText('Research Criteria')).toBeInTheDocument();
      expect(screen.getByText('Configure your research parameters to generate targeted insights and analysis.')).toBeInTheDocument();
    });

    it('renders all 5 research criteria fields', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      expect(screen.getByTestId('multiselect-research-goals')).toBeInTheDocument();
      expect(screen.getByTestId('multiselect-research-depth')).toBeInTheDocument();
      expect(screen.getByTestId('multiselect-data-sources')).toBeInTheDocument();
      expect(screen.getByTestId('multiselect-geographic-scope')).toBeInTheDocument();
      expect(screen.getByTestId('multiselect-industry-focus')).toBeInTheDocument();
    });

    it('renders with required indicators for required fields', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      expect(screen.getByText('Research Goals*')).toBeInTheDocument();
      expect(screen.getByText('Research Depth*')).toBeInTheDocument();
      expect(screen.getByText('Data Sources*')).toBeInTheDocument();
      expect(screen.getByText('Geographic Scope*')).toBeInTheDocument();
      expect(screen.getByText('Industry Focus*')).toBeInTheDocument();
    });

    it('renders with disabled state when disabled is true', () => {
      render(<ResearchCriteria {...defaultProps} disabled={true} />);
      
      const researchGoalsField = screen.getByTestId('multiselect-research-goals');
      const checkboxes = researchGoalsField.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(checkbox => {
        expect(checkbox).toBeDisabled();
      });
    });

    it('renders with error messages when errors are provided', () => {
      const errorProps = {
        ...defaultProps,
        errors: {
          researchGoals: 'Research goals are required',
          researchDepth: 'Research depth is required'
        }
      };
      
      render(<ResearchCriteria {...errorProps} />);
      
      expect(screen.getByText('Research goals are required')).toBeInTheDocument();
      expect(screen.getByText('Research depth is required')).toBeInTheDocument();
    });
  });

  describe('Functionality', () => {
    it('handles research goals selection', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      const researchGoalsField = screen.getByTestId('multiselect-research-goals');
      const marketAnalysisCheckbox = researchGoalsField.querySelector('input[value="market-analysis"]');
      
      fireEvent.click(marketAnalysisCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.criteria,
        researchGoals: ['market-analysis']
      });
    });

    it('handles research depth selection', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      const researchDepthField = screen.getByTestId('multiselect-research-depth');
      const basicOverviewCheckbox = researchDepthField.querySelector('input[value="basic-overview"]');
      
      fireEvent.click(basicOverviewCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.criteria,
        researchDepth: ['basic-overview']
      });
    });

    it('handles data sources selection', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      const dataSourcesField = screen.getByTestId('multiselect-data-sources');
      const academicPapersCheckbox = dataSourcesField.querySelector('input[value="academic-papers"]');
      
      fireEvent.click(academicPapersCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.criteria,
        dataSources: ['academic-papers']
      });
    });

    it('handles geographic scope selection', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      const geographicScopeField = screen.getByTestId('multiselect-geographic-scope');
      const globalCheckbox = geographicScopeField.querySelector('input[value="global"]');
      
      fireEvent.click(globalCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.criteria,
        geographicScope: ['global']
      });
    });

    it('handles industry focus selection', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      const industryFocusField = screen.getByTestId('multiselect-industry-focus');
      const technologyCheckbox = industryFocusField.querySelector('input[value="technology"]');
      
      fireEvent.click(technologyCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.criteria,
        industryFocus: ['technology']
      });
    });

    it('handles multiple selections in same field', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      const researchGoalsField = screen.getByTestId('multiselect-research-goals');
      const marketAnalysisCheckbox = researchGoalsField.querySelector('input[value="market-analysis"]');
      const competitorResearchCheckbox = researchGoalsField.querySelector('input[value="competitor-research"]');
      
      fireEvent.click(marketAnalysisCheckbox);
      fireEvent.click(competitorResearchCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.criteria,
        researchGoals: ['market-analysis', 'competitor-research']
      });
    });

    it('handles selection across multiple fields', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      const researchGoalsField = screen.getByTestId('multiselect-research-goals');
      const researchDepthField = screen.getByTestId('multiselect-research-depth');
      
      const marketAnalysisCheckbox = researchGoalsField.querySelector('input[value="market-analysis"]');
      const basicOverviewCheckbox = researchDepthField.querySelector('input[value="basic-overview"]');
      
      fireEvent.click(marketAnalysisCheckbox);
      fireEvent.click(basicOverviewCheckbox);
      
      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultProps.criteria,
        researchGoals: ['market-analysis'],
        researchDepth: ['basic-overview']
      });
    });

    it('does not call onChange when disabled', () => {
      const disabledProps = { ...defaultProps, disabled: true };
      render(<ResearchCriteria {...disabledProps} />);
      
      const researchGoalsField = screen.getByTestId('multiselect-research-goals');
      const marketAnalysisCheckbox = researchGoalsField.querySelector('input[value="market-analysis"]');
      
      fireEvent.click(marketAnalysisCheckbox);
      
      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  describe('Data Structure', () => {
    it('passes correct options to MultiSelectField components', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      const researchGoalsField = screen.getByTestId('multiselect-research-goals');
      const optionsData = JSON.parse(researchGoalsField.getAttribute('data-options'));
      
      expect(optionsData).toEqual([
        { value: 'market-analysis', label: 'Market Analysis' },
        { value: 'competitor-research', label: 'Competitor Research' },
        { value: 'industry-trends', label: 'Industry Trends' },
        { value: 'customer-insights', label: 'Customer Insights' },
        { value: 'technology-assessment', label: 'Technology Assessment' },
        { value: 'regulatory-compliance', label: 'Regulatory Compliance' },
        { value: 'best-practices', label: 'Best Practices' },
        { value: 'innovation-opportunities', label: 'Innovation Opportunities' }
      ]);
    });

    it('passes correct value prop to MultiSelectField components', () => {
      const propsWithValues = {
        ...defaultProps,
        criteria: {
          researchGoals: ['market-analysis', 'competitor-research'],
          researchDepth: ['basic-overview'],
          dataSources: [],
          geographicScope: [],
          industryFocus: []
        }
      };
      
      render(<ResearchCriteria {...propsWithValues} />);
      
      const researchGoalsField = screen.getByTestId('multiselect-research-goals');
      const marketAnalysisCheckbox = researchGoalsField.querySelector('input[value="market-analysis"]');
      const competitorResearchCheckbox = researchGoalsField.querySelector('input[value="competitor-research"]');
      
      expect(marketAnalysisCheckbox).toBeChecked();
      expect(competitorResearchCheckbox).toBeChecked();
    });
  });

  describe('Accessibility', () => {
    it('has proper semantic structure', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      const container = screen.getByTestId('research-criteria-container');
      expect(container).toBeInTheDocument();
    });

    it('maintains proper disabled state accessibility', () => {
      render(<ResearchCriteria {...defaultProps} disabled={true} />);
      
      const researchGoalsField = screen.getByTestId('multiselect-research-goals');
      const checkboxes = researchGoalsField.querySelectorAll('input[type="checkbox"]');
      
      checkboxes.forEach(checkbox => {
        expect(checkbox).toHaveAttribute('disabled');
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles undefined criteria gracefully', () => {
      const undefinedCriteriaProps = {
        ...defaultProps,
        criteria: undefined
      };
      
      render(<ResearchCriteria {...undefinedCriteriaProps} />);
      
      expect(screen.getByText('Research Criteria')).toBeInTheDocument();
    });

    it('handles null criteria gracefully', () => {
      const nullCriteriaProps = {
        ...defaultProps,
        criteria: null
      };
      
      render(<ResearchCriteria {...nullCriteriaProps} />);
      
      expect(screen.getByText('Research Criteria')).toBeInTheDocument();
    });

    it('handles empty criteria object', () => {
      const emptyCriteriaProps = {
        ...defaultProps,
        criteria: {}
      };
      
      render(<ResearchCriteria {...emptyCriteriaProps} />);
      
      expect(screen.getByText('Research Criteria')).toBeInTheDocument();
    });

    it('handles missing onChange function', () => {
      const noOnChangeProps = {
        ...defaultProps,
        onChange: undefined
      };
      
      render(<ResearchCriteria {...noOnChangeProps} />);
      
      expect(screen.getByText('Research Criteria')).toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('applies responsive CSS classes', () => {
      render(<ResearchCriteria {...defaultProps} />);
      
      const container = screen.getByTestId('research-criteria-container');
      expect(container).toHaveClass('research-criteria');
    });
  });
});