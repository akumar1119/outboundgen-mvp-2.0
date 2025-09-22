// src/components/__tests__/Phase1.test.jsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { TestWrapper, testData } from '../../utils/testUtils.jsx';
import { useAppContext } from '../../context/AppContext.jsx';
import { useFeatureToggle } from '../../hooks/useFeatureToggle.jsx';
import { useMigration } from '../../utils/migrationUtils.jsx';

// Test component for ResearchCriteriaContext
const TestResearchCriteria = () => {
  const { 
    state: { 
      researchCriteria, 
      researchValidation: validation,
      currentSystem
    },
    actions: { 
      updateResearchCriteria, 
      validateResearchCriteria, 
      switchSystem,
      formatForAPI
    }
  } = useAppContext();

  return (
    <div data-testid="research-criteria-test">
      <div data-testid="current-system">{currentSystem}</div>
      <div data-testid="business-context">{researchCriteria.businessContext}</div>
      <div data-testid="validation-status">{validation.businessContext.isValid ? 'valid' : 'invalid'}</div>
      <div data-testid="api-formatted">{JSON.stringify(formatForAPI())}</div>
      
      <input
        data-testid="business-context-input"
        value={researchCriteria.businessContext}
        onChange={(e) => updateResearchCriteria('businessContext', e.target.value)}
        placeholder="Business Context"
      />
      
      <button
        data-testid="validate-button"
        onClick={validateResearchCriteria}
      >
        Validate
      </button>
      
      <button
        data-testid="switch-system-button"
        onClick={() => switchSystem(currentSystem === 'legacy' ? 'new' : 'legacy')}
      >
        Switch System
      </button>
    </div>
  );
};

// Test component for Feature Toggles
const TestFeatureToggles = () => {
  const { 
    isFeatureEnabled, 
    enableFeature, 
    disableFeature,
    toggleFeature,
    getEnabledFeatures 
  } = useFeatureToggle();

  return (
    <div data-testid="feature-toggles-test">
      <div data-testid="enabled-features">{getEnabledFeatures().join(',')}</div>
      <div data-testid="new-research-enabled">
        {isFeatureEnabled('newResearchCriteria') ? 'enabled' : 'disabled'}
      </div>
      
      <button
        data-testid="enable-new-research"
        onClick={() => enableFeature('newResearchCriteria')}
      >
        Enable New Research
      </button>
      
      <button
        data-testid="disable-new-research"
        onClick={() => disableFeature('newResearchCriteria')}
      >
        Disable New Research
      </button>

      <button
        data-testid="toggle-new-research"
        onClick={() => toggleFeature('newResearchCriteria')}
      >
        Toggle New Research
      </button>
    </div>
  );
};

// Test component for Migration
const TestMigration = () => {
  const { 
    backupInfo, 
    createBackup, 
    migrationHistory,
    isMigrating 
  } = useMigration();

  return (
    <div data-testid="migration-test">
      <div data-testid="has-backup">{backupInfo?.hasBackup ? 'yes' : 'no'}</div>
      <div data-testid="migration-count">{migrationHistory.length}</div>
      <div data-testid="is-migrating">{isMigrating ? 'yes' : 'no'}</div>
      
      <button
        data-testid="create-backup-button"
        onClick={createBackup}
        disabled={isMigrating}
      >
        Create Backup
      </button>
    </div>
  );
};

describe('Phase 1 Implementation Tests', () => {
  
  describe('ResearchCriteriaContext', () => {
    test('should initialize with default state', () => {
      render(
        <TestWrapper>
          <TestResearchCriteria />
        </TestWrapper>
      );

      expect(screen.getByTestId('current-system')).toHaveTextContent('legacy');
      expect(screen.getByTestId('business-context')).toHaveTextContent('');
      expect(screen.getByTestId('validation-status')).toHaveTextContent('valid');
    });

    test('should update research criteria', () => {
      render(
        <TestWrapper>
          <TestResearchCriteria />
        </TestWrapper>
      );

      const input = screen.getByTestId('business-context-input');
      fireEvent.change(input, { target: { value: testData.newCriteria.businessContext } });

      expect(screen.getByTestId('business-context')).toHaveTextContent(testData.newCriteria.businessContext);
    });

    test('should validate research criteria', async () => {
      render(
        <TestWrapper>
          <TestResearchCriteria />
        </TestWrapper>
      );

      const input = screen.getByTestId('business-context-input');
      const validateButton = screen.getByTestId('validate-button');

      // Test with empty value (should be invalid)
      fireEvent.change(input, { target: { value: '' } });
      fireEvent.click(validateButton);

      await waitFor(() => {
        expect(screen.getByTestId('validation-status')).toHaveTextContent('invalid');
      });

      // Test with valid value
      fireEvent.change(input, { target: { value: testData.newCriteria.businessContext } });
      fireEvent.click(validateButton);

      await waitFor(() => {
        expect(screen.getByTestId('validation-status')).toHaveTextContent('valid');
      });
    });

    test('should switch between systems', () => {
      render(
        <TestWrapper>
          <TestResearchCriteria />
        </TestWrapper>
      );

      const switchButton = screen.getByTestId('switch-system-button');
      
      // Switch from legacy to new
      fireEvent.click(switchButton);
      expect(screen.getByTestId('current-system')).toHaveTextContent('new');

      // Switch back to legacy
      fireEvent.click(switchButton);
      expect(screen.getByTestId('current-system')).toHaveTextContent('legacy');
    });

    test('should format data for API correctly', () => {
      render(
        <TestWrapper>
          <TestResearchCriteria />
        </TestWrapper>
      );

      const input = screen.getByTestId('business-context-input');
      fireEvent.change(input, { target: { value: testData.newCriteria.businessContext } });

      const apiFormatted = JSON.parse(screen.getByTestId('api-formatted').textContent);
      expect(apiFormatted.system).toBe('legacy');
      expect(apiFormatted.criteria).toBeDefined();
    });
  });

  describe('Feature Toggles', () => {
    test('should initialize with default feature states', () => {
      render(
        <TestWrapper>
          <TestFeatureToggles />
        </TestWrapper>
      );

      expect(screen.getByTestId('new-research-enabled')).toHaveTextContent('disabled');
      expect(screen.getByTestId('enabled-features')).toHaveTextContent('');
    });

    test('should enable and disable features', () => {
      render(
        <TestWrapper>
          <TestFeatureToggles />
        </TestWrapper>
      );

      const enableButton = screen.getByTestId('enable-new-research');
      const disableButton = screen.getByTestId('disable-new-research');

      // Enable feature
      fireEvent.click(enableButton);
      expect(screen.getByTestId('new-research-enabled')).toHaveTextContent('enabled');

      // Disable feature
      fireEvent.click(disableButton);
      expect(screen.getByTestId('new-research-enabled')).toHaveTextContent('disabled');
    });

    test('should toggle features', () => {
      render(
        <TestWrapper>
          <TestFeatureToggles />
        </TestWrapper>
      );

      const toggleButton = screen.getByTestId('toggle-new-research');

      // Initially disabled
      expect(screen.getByTestId('new-research-enabled')).toHaveTextContent('disabled');

      // Toggle to enable
      fireEvent.click(toggleButton);
      expect(screen.getByTestId('new-research-enabled')).toHaveTextContent('enabled');

      // Toggle to disable
      fireEvent.click(toggleButton);
      expect(screen.getByTestId('new-research-enabled')).toHaveTextContent('disabled');
    });

    test('should track enabled features', () => {
      render(
        <TestWrapper>
          <TestFeatureToggles />
        </TestWrapper>
      );

      const enableButton = screen.getByTestId('enable-new-research');

      // Enable feature
      fireEvent.click(enableButton);
      expect(screen.getByTestId('enabled-features')).toHaveTextContent('newResearchCriteria');

      // Disable feature
      fireEvent.click(screen.getByTestId('disable-new-research'));
      expect(screen.getByTestId('enabled-features')).toHaveTextContent('');
    });
  });

  describe('Migration Utilities', () => {
    test('should initialize migration utilities', () => {
      render(
        <TestWrapper>
          <TestMigration />
        </TestWrapper>
      );

      expect(screen.getByTestId('has-backup')).toHaveTextContent('no');
      expect(screen.getByTestId('migration-count')).toHaveTextContent('0');
      expect(screen.getByTestId('is-migrating')).toHaveTextContent('no');
    });

    test('should create backup', async () => {
      render(
        <TestWrapper>
          <TestMigration />
        </TestWrapper>
      );

      const backupButton = screen.getByTestId('create-backup-button');
      
      // Initially no backup
      expect(screen.getByTestId('has-backup')).toHaveTextContent('no');

      // Create backup
      fireEvent.click(backupButton);

      // Wait for backup creation
      await waitFor(() => {
        expect(screen.getByTestId('has-backup')).toHaveTextContent('yes');
      }, { timeout: 2000 });
    });

    test('should track migration history', async () => {
      render(
        <TestWrapper>
          <TestMigration />
        </TestWrapper>
      );

      const backupButton = screen.getByTestId('create-backup-button');
      
      // Initially no migrations
      expect(screen.getByTestId('migration-count')).toHaveTextContent('0');

      // Create backup
      fireEvent.click(backupButton);

      // Wait for backup creation (backup doesn't create migration record, but we can check if backup exists)
      await waitFor(() => {
        expect(screen.getByTestId('has-backup')).toHaveTextContent('yes');
      }, { timeout: 2000 });

      // Migration count should remain 0 since backup creation doesn't create migration records
      expect(screen.getByTestId('migration-count')).toHaveTextContent('0');
    });

    test('should handle migration state correctly', async () => {
      render(
        <TestWrapper>
          <TestMigration />
        </TestWrapper>
      );

      const backupButton = screen.getByTestId('create-backup-button');
      
      // Initially not migrating
      expect(screen.getByTestId('is-migrating')).toHaveTextContent('no');

      // Start migration
      fireEvent.click(backupButton);

      // Should show migrating state
      expect(screen.getByTestId('is-migrating')).toHaveTextContent('yes');

      // Wait for completion
      await waitFor(() => {
        expect(screen.getByTestId('is-migrating')).toHaveTextContent('no');
      }, { timeout: 2000 });
    });
  });

  describe('Integration Tests', () => {
    test('should work with all systems together', async () => {
      const { container } = render(
        <TestWrapper>
          <div>
            <TestResearchCriteria />
            <TestFeatureToggles />
            <TestMigration />
          </div>
        </TestWrapper>
      );

      // Test research criteria
      const input = screen.getByTestId('business-context-input');
      fireEvent.change(input, { target: { value: testData.newCriteria.businessContext } });
      expect(screen.getByTestId('business-context')).toHaveTextContent(testData.newCriteria.businessContext);

      // Test feature flags
      const enableButton = screen.getByTestId('enable-new-research');
      fireEvent.click(enableButton);
      expect(screen.getByTestId('new-research-enabled')).toHaveTextContent('enabled');

      // Test migration
      const backupButton = screen.getByTestId('create-backup-button');
      fireEvent.click(backupButton);

      await waitFor(() => {
        expect(screen.getByTestId('has-backup')).toHaveTextContent('yes');
      }, { timeout: 2000 });

      // Verify all components are still working
      expect(screen.getByTestId('business-context')).toHaveTextContent(testData.newCriteria.businessContext);
      expect(screen.getByTestId('new-research-enabled')).toHaveTextContent('enabled');
      expect(screen.getByTestId('has-backup')).toHaveTextContent('yes');
    });
  });

  describe('Performance Tests', () => {
    test('should render components efficiently', () => {
      const startTime = performance.now();
      
      render(
        <TestWrapper>
          <div>
            <TestResearchCriteria />
            <TestFeatureToggles />
            <TestMigration />
          </div>
        </TestWrapper>
      );
      
      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Should render in under 100ms
      expect(renderTime).toBeLessThan(100);
    });

    test('should handle state updates efficiently', () => {
      const { container } = render(
        <TestWrapper>
          <TestResearchCriteria />
        </TestWrapper>
      );

      const input = screen.getByTestId('business-context-input');
      const startTime = performance.now();

      // Perform multiple rapid updates
      for (let i = 0; i < 10; i++) {
        fireEvent.change(input, { target: { value: `Test ${i}` } });
      }

      const endTime = performance.now();
      const update_time = endTime - startTime;

      // Should handle updates efficiently
      expect(update_time).toBeLessThan(50);
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid data gracefully', () => {
      render(
        <TestWrapper>
          <TestResearchCriteria />
        </TestWrapper>
      );

      const input = screen.getByTestId('business-context-input');
      const validateButton = screen.getByTestId('validate-button');

      // Test with invalid data
      fireEvent.change(input, { target: { value: '' } });
      fireEvent.click(validateButton);

      // Should handle invalid state without crashing
      expect(screen.getByTestId('validation-status')).toHaveTextContent('invalid');
      expect(screen.getByTestId('business-context')).toBeInTheDocument();
    });

    test('should handle feature toggle errors gracefully', () => {
      render(
        <TestWrapper>
          <TestFeatureToggles />
        </TestWrapper>
      );

      // Should handle feature toggle operations without crashing
      const enableButton = screen.getByTestId('enable-new-research');
      const disableButton = screen.getByTestId('disable-new-research');

      fireEvent.click(enableButton);
      fireEvent.click(disableButton);

      expect(screen.getByTestId('new-research-enabled')).toHaveTextContent('disabled');
    });
  });
});