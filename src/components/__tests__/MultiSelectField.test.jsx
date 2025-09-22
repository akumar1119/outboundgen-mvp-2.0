// src/components/__tests__/MultiSelectField.test.jsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import MultiSelectField from '../ui/MultiSelectField';

// Mock CSS import to avoid CSS-in-JS issues
jest.mock('../ui/MultiSelectField.css', () => ({}));

describe('MultiSelectField Component', () => {
  const mockOnChange = jest.fn();
  const defaultProps = {
    label: 'Test Field',
    options: [
      { value: 'option1', label: 'Option 1' },
      { value: 'option2', label: 'Option 2' },
      { value: 'option3', label: 'Option 3' },
    ],
    value: [],
    onChange: mockOnChange,
  };

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  describe('Rendering', () => {
    it('renders with label and options', () => {
      render(<MultiSelectField {...defaultProps} />);
      
      expect(screen.getByText('Test Field')).toBeInTheDocument();
      expect(screen.getByLabelText('Option 1')).toBeInTheDocument();
      expect(screen.getByLabelText('Option 2')).toBeInTheDocument();
      expect(screen.getByLabelText('Option 3')).toBeInTheDocument();
    });

    it('renders with required indicator when required is true', () => {
      render(<MultiSelectField {...defaultProps} required />);
      
      const label = screen.getByText('Test Field');
      expect(label).toBeInTheDocument();
      expect(label.querySelector('.required')).toBeInTheDocument();
    });

    it('renders without required indicator when required is false', () => {
      render(<MultiSelectField {...defaultProps} required={false} />);
      
      const label = screen.getByText('Test Field');
      expect(label).toBeInTheDocument();
      expect(label.querySelector('.required')).not.toBeInTheDocument();
    });

    it('renders with placeholder text when provided', () => {
      render(<MultiSelectField {...defaultProps} placeholder="Select options..." />);
      
      expect(screen.getByText('Select options...')).toBeInTheDocument();
    });

    it('renders with error message when error is provided', () => {
      render(<MultiSelectField {...defaultProps} error="This field is required" />);
      
      expect(screen.getByText('This field is required')).toBeInTheDocument();
      expect(screen.getByText('⚠ This field is required')).toBeInTheDocument();
    });
  });

  describe('Functionality', () => {
    it('allows selecting options', () => {
      render(<MultiSelectField {...defaultProps} />);
      
      const option1Checkbox = screen.getByLabelText('Option 1');
      fireEvent.click(option1Checkbox);
      
      expect(mockOnChange).toHaveBeenCalledWith(['option1']);
    });

    it('allows deselecting options', () => {
      render(<MultiSelectField {...defaultProps} value={['option1']} />);
      
      const option1Checkbox = screen.getByLabelText('Option 1');
      fireEvent.click(option1Checkbox);
      
      expect(mockOnChange).toHaveBeenCalledWith([]);
    });

    it('allows selecting multiple options', () => {
      render(<MultiSelectField {...defaultProps} />);
      
      const option1Checkbox = screen.getByLabelText('Option 1');
      const option2Checkbox = screen.getByLabelText('Option 2');
      
      fireEvent.click(option1Checkbox);
      fireEvent.click(option2Checkbox);
      
      expect(mockOnChange).toHaveBeenCalledWith(['option1', 'option2']);
    });

    it('shows custom input when "Add Custom" is clicked', () => {
      render(<MultiSelectField {...defaultProps} />);
      
      const addCustomButton = screen.getByText('+ Add Custom');
      fireEvent.click(addCustomButton);
      
      expect(screen.getByPlaceholderText('Enter custom option...')).toBeInTheDocument();
      expect(screen.getByText('Add')).toBeInTheDocument();
      expect(screen.getByText('Cancel')).toBeInTheDocument();
    });

    it('allows adding custom options', async () => {
      render(<MultiSelectField {...defaultProps} />);
      
      const addCustomButton = screen.getByText('+ Add Custom');
      fireEvent.click(addCustomButton);
      
      const customInput = screen.getByPlaceholderText('Enter custom option...');
      fireEvent.change(customInput, { target: { value: 'Custom Option' } });
      
      const addButton = screen.getByText('Add');
      fireEvent.click(addButton);
      
      await waitFor(() => {
        expect(mockOnChange).toHaveBeenCalledWith(['Custom Option']);
      });
    });

    it('prevents adding duplicate custom options', () => {
      render(<MultiSelectField {...defaultProps} value={['Existing Option']} />);
      
      const addCustomButton = screen.getByText('+ Add Custom');
      fireEvent.click(addCustomButton);
      
      const customInput = screen.getByPlaceholderText('Enter custom option...');
      fireEvent.change(customInput, { target: { value: 'Existing Option' } });
      
      const addButton = screen.getByText('Add');
      fireEvent.click(addButton);
      
      // Should not call onChange since it's a duplicate
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('allows removing custom options', () => {
      render(<MultiSelectField {...defaultProps} value={['Custom Option']} />);
      
      const removeButton = screen.getByLabelText('Remove Custom Option');
      fireEvent.click(removeButton);
      
      expect(mockOnChange).toHaveBeenCalledWith([]);
    });

    it('hides custom input when cancel is clicked', () => {
      render(<MultiSelectField {...defaultProps} />);
      
      const addCustomButton = screen.getByText('+ Add Custom');
      fireEvent.click(addCustomButton);
      
      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);
      
      expect(screen.queryByPlaceholderText('Enter custom option...')).not.toBeInTheDocument();
    });

    it('handles keyboard navigation for custom input', () => {
      render(<MultiSelectField {...defaultProps} />);
      
      const addCustomButton = screen.getByText('+ Add Custom');
      fireEvent.click(addCustomButton);
      
      const customInput = screen.getByPlaceholderText('Enter custom option...');
      fireEvent.change(customInput, { target: { value: 'Custom Option' } });
      
      // Press Enter to add
      fireEvent.keyDown(customInput, { key: 'Enter' });
      
      expect(mockOnChange).toHaveBeenCalledWith(['Custom Option']);
      expect(screen.queryByPlaceholderText('Enter custom option...')).not.toBeInTheDocument();
    });

    it('hides custom input when Escape is pressed', () => {
      render(<MultiSelectField {...defaultProps} />);
      
      const addCustomButton = screen.getByText('+ Add Custom');
      fireEvent.click(addCustomButton);
      
      const customInput = screen.getByPlaceholderText('Enter custom option...');
      fireEvent.change(customInput, { target: { value: 'Custom Option' } });
      
      // Press Escape to cancel
      fireEvent.keyDown(customInput, { key: 'Escape' });
      
      expect(mockOnChange).not.toHaveBeenCalled();
      expect(screen.queryByPlaceholderText('Enter custom option...')).not.toBeInTheDocument();
    });
  });

  describe('Disabled State', () => {
    it('disables all interactions when disabled', () => {
      render(<MultiSelectField {...defaultProps} disabled />);
      
      const option1Checkbox = screen.getByLabelText('Option 1');
      expect(option1Checkbox).toBeDisabled();
      
      const addCustomButton = screen.getByText('+ Add Custom');
      expect(addCustomButton).toHaveStyle('pointer-events: none');
    });

    it('does not call onChange when disabled', () => {
      render(<MultiSelectField {...defaultProps} disabled />);
      
      const option1Checkbox = screen.getByLabelText('Option 1');
      fireEvent.click(option1Checkbox);
      
      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  describe('Custom Options', () => {
    it('displays custom options with remove button', () => {
      render(<MultiSelectField {...defaultProps} value={['Custom Option']} />);
      
      expect(screen.getByText('Custom Option')).toBeInTheDocument();
      expect(screen.getByLabelText('Remove Custom Option')).toBeInTheDocument();
    });

    it('does not show remove button when disabled', () => {
      render(<MultiSelectField {...defaultProps} value={['Custom Option']} disabled />);
      
      expect(screen.getByText('Custom Option')).toBeInTheDocument();
      expect(screen.queryByLabelText('Remove Custom Option')).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes', () => {
      render(<MultiSelectField {...defaultProps} />);
      
      const optionsGrid = screen.getByRole('group');
      expect(optionsGrid).toBeInTheDocument();
      expect(optionsGrid).toHaveAttribute('aria-labelledby');
    });

    it('maintains checked state correctly', () => {
      render(<MultiSelectField {...defaultProps} value={['option1']} />);
      
      const option1Checkbox = screen.getByLabelText('Option 1');
      const option2Checkbox = screen.getByLabelText('Option 2');
      
      expect(option1Checkbox).toBeChecked();
      expect(option2Checkbox).not.toBeChecked();
    });

    it('has proper focus management', () => {
      render(<MultiSelectField {...defaultProps} />);
      
      const addCustomButton = screen.getByText('+ Add Custom');
      fireEvent.click(addCustomButton);
      
      const customInput = screen.getByPlaceholderText('Enter custom option...');
      expect(customInput).toHaveFocus();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty options array', () => {
      render(<MultiSelectField {...defaultProps} options={[]} />);
      
      expect(screen.getByText('Test Field')).toBeInTheDocument();
      expect(screen.queryByLabelText('Option 1')).not.toBeInTheDocument();
    });

    it('handles undefined value', () => {
      render(<MultiSelectField {...defaultProps} value={undefined} />);
      
      const option1Checkbox = screen.getByLabelText('Option 1');
      fireEvent.click(option1Checkbox);
      
      expect(mockOnChange).toHaveBeenCalledWith(['option1']);
    });

    it('handles null value', () => {
      render(<MultiSelectField {...defaultProps} value={null} />);
      
      const option1Checkbox = screen.getByLabelText('Option 1');
      fireEvent.click(option1Checkbox);
      
      expect(mockOnChange).toHaveBeenCalledWith(['option1']);
    });

    it('disables custom option functionality when allowCustom is false', () => {
      render(<MultiSelectField {...defaultProps} allowCustom={false} />);
      
      expect(screen.queryByText('+ Add Custom')).not.toBeInTheDocument();
    });
  });

  describe('Styling and Classes', () => {
    it('applies custom className', () => {
      render(<MultiSelectField {...defaultProps} className="custom-class" />);
      
      const container = screen.getByText('Test Field').closest('.multi-select-field');
      expect(container).toHaveClass('custom-class');
    });

    it('applies disabled class when disabled', () => {
      render(<MultiSelectField {...defaultProps} disabled />);
      
      const container = screen.getByText('Test Field').closest('.multi-select-field');
      expect(container).toHaveClass('disabled');
    });

    it('applies error class when error is provided', () => {
      render(<MultiSelectField {...defaultProps} error="Error message" />);
      
      const container = screen.getByText('Test Field').closest('.multi-select-field');
      expect(container).toHaveClass('has-error');
    });
  });
});