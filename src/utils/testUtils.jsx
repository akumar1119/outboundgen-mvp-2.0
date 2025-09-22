// src/utils/testUtils.jsx
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import { AppProvider, useAppContext } from '../context/AppContext.jsx';
import { useFeatureFlags } from '../hooks/useFeatureFlags.jsx';
import { useMigration } from './migrationUtils.jsx';

// Mock localStorage for testing
const mockLocalStorage = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = String(value);
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

// Replace global localStorage with mock
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
});

// Test wrapper component
export const TestWrapper = ({ children, features = {} }) => {
  // Mock feature flags
  const mockUseFeatureFlags = () => ({
    featureStates: features,
    isLoading: false,
    error: null,
    isFeatureEnabled: (featureName) => features[featureName]?.isEnabled || false,
    getFeatureInfo: (featureName) => features[featureName] || null,
    getEnabledFeatures: () => Object.entries(features)
      .filter(([_, state]) => state.isEnabled)
      .map(([name, _]) => name),
    getFeaturesByCategory: (category) => Object.entries(features)
      .filter(([name, state]) => state.config?.category === category)
      .reduce((acc, [name, state]) => {
        acc[name] = state;
        return acc;
      }, {}),
    enableFeature: jest.fn(),
    disableFeature: jest.fn(),
    resetFeature: jest.fn(),
    setRolloutPercentage: jest.fn(),
    FEATURES: {},
    FEATURE_CONFIG: {}
  });

  // Mock the useFeatureFlags hook
  jest.mock('../hooks/useFeatureFlags.jsx', () => ({
    useFeatureFlags: mockUseFeatureFlags
  }));

  return (
    <AppProvider>
      {children}
    </AppProvider>
  );
};

// Test data generators
export const testData = {
  // Legacy research criteria (9 fields)
  legacyCriteria: {
    industry: 'Software as a Service (SaaS)',
    companySize: '500-1000 employees',
    geographicRegion: 'North America',
    businessModel: 'B2B subscription-based',
    targetAudience: 'Enterprise CTOs and IT directors',
    valueProposition: 'AI-powered customer support automation',
    competitiveLandscape: 'Competing with Zendesk and Intercom',
    recentDevelopments: 'Recent $50M Series C funding',
    specificGoals: 'Reduce customer support costs by 40%'
  },

  // New research criteria (4 fields)
  newCriteria: {
    businessContext: 'Software as a Service (SaaS) company with 500-1000 employees in North America',
    researchPriority: 'Enterprise CTOs and IT directors. Reduce customer support costs by 40%',
    solutionRelevance: 'B2B subscription-based AI-powered customer support automation',
    additionalContext: 'Competing with Zendesk and Intercom. Recent $50M Series C funding'
  },

  // Invalid test data
  invalidCriteria: {
    businessContext: '', // Required field missing
    researchPriority: 'Too short', // Too short
    solutionRelevance: 'Valid solution relevance',
    additionalContext: 'Valid additional context'
  },

  // Migration test data
  migrationData: {
    source: {
      industry: 'Healthcare Technology',
      companySize: '200-500 employees',
      geographicRegion: 'Europe',
      businessModel: 'B2B healthcare platform',
      targetAudience: 'Hospital administrators',
      valueProposition: 'AI-powered diagnostic tools',
      competitiveLandscape: 'Competing with IBM Watson Health',
      recentDevelopments: 'FDA approval for new AI diagnostic',
      specificGoals: 'Improve diagnostic accuracy by 30%'
    },
    expectedTarget: {
      businessContext: 'Healthcare Technology 200-500 employees Europe',
      researchPriority: 'Hospital administrators. Improve diagnostic accuracy by 30%',
      solutionRelevance: 'B2B healthcare platform AI-powered diagnostic tools',
      additionalContext: 'Competing with IBM Watson Health. FDA approval for new AI diagnostic'
    }
  }
};

// Test helpers
export const testHelpers = {
  // Simulate user input
  async fillResearchCriteria(form, data) {
    Object.entries(data).forEach(([field, value]) => {
      const input = form.querySelector(`[name="${field}"]`) || 
                   form.querySelector(`[data-testid="${field}"]`) ||
                   screen.getByLabelText(field);
      
      if (input) {
        fireEvent.change(input, { target: { value } });
      }
    });
  },

  // Simulate form submission
  async submitForm(form) {
    const submitButton = form.querySelector('button[type="submit"]') ||
                        screen.getByRole('button', { name: /submit|save|generate/i });
    
    if (submitButton) {
      fireEvent.click(submitButton);
    }
  },

  // Wait for async operations
  async waitForAsync(ms = 100) {
    await new Promise(resolve => setTimeout(resolve, ms));
  },

  // Check if element has error state
  hasError(element) {
    return element.classList.contains('error') ||
           element.getAttribute('aria-invalid') === 'true' ||
           element.getAttribute('data-error') === 'true';
  },

  // Get validation messages
  getValidationMessages(form) {
    const errorElements = form.querySelectorAll('[data-error], .error-message, [aria-invalid="true"]');
    return Array.from(errorElements).map(el => el.textContent || el.getAttribute('data-error'));
  },

  // Simulate feature flag toggle
  async toggleFeatureFlag(featureName, isEnabled) {
    const toggle = screen.getByTestId(`feature-toggle-${featureName}`) ||
                   screen.getByRole('switch', { name: featureName });
    
    if (toggle) {
      const currentState = toggle.getAttribute('aria-checked') === 'true';
      if (currentState !== isEnabled) {
        fireEvent.click(toggle);
      }
    }
  }
};

// Test matchers
export const matchers = {
  // Check if object contains all expected properties
  toContainAllProperties(received, expected) {
    const missingProps = Object.keys(expected).filter(key => !(key in received));
    const pass = missingProps.length === 0;
    
    return {
      pass,
      message: () => `Expected object to contain all properties. Missing: ${missingProps.join(', ')}`
    };
  },

  // Check if validation errors are present
  toHaveValidationErrors(received, expectedErrors) {
    const actualErrors = Array.isArray(received) ? received : [received];
    const pass = expectedErrors.every(error => 
      actualErrors.some(actual => actual.includes(error))
    );
    
    return {
      pass,
      message: () => `Expected validation errors to include: ${expectedErrors.join(', ')}`
    };
  },

  // Check if feature is enabled
  toBeFeatureEnabled(received, featureName) {
    const pass = received.isFeatureEnabled(featureName);
    
    return {
      pass,
      message: () => `Expected feature "${featureName}" to be enabled`
    };
  }
};

// Add custom matchers to expect
expect.extend(matchers);

// Test suites
export const testSuites = {
  // Research Criteria Context Tests
  researchCriteriaContext: () => ({
    'should initialize with default state': () => {
      const { result } = renderHook(() => {
        const { state: { researchCriteria, currentSystem }, actions: { updateResearchCriteria, validateResearchCriteria } } = useAppContext();
        return { researchCriteria, currentSystem, updateResearchCriteria, validateResearchCriteria, validation: { businessContext: { isValid: true } } };
      }, {
        wrapper: TestWrapper
      });
      
      expect(result.current.researchCriteria).toEqual({
        businessContext: '',
        researchPriority: '',
        solutionRelevance: '',
        additionalContext: ''
      });
      expect(result.current.currentSystem).toBe('legacy');
      expect(result.current.isLoading).toBe(false);
    },

    'should update research criteria': () => {
      const { result } = renderHook(() => {
        const { state: { researchCriteria, currentSystem }, actions: { updateResearchCriteria, validateResearchCriteria } } = useAppContext();
        return { researchCriteria, currentSystem, updateResearchCriteria, validateResearchCriteria, validation: { businessContext: { isValid: true } } };
      }, {
        wrapper: TestWrapper
      });
      
      act(() => {
        result.current.updateResearchCriteria('businessContext', 'Test context');
      });
      
      expect(result.current.researchCriteria.businessContext).toBe('Test context');
    },

    'should validate research criteria': () => {
      const { result } = renderHook(() => {
        const { state: { researchCriteria, currentSystem }, actions: { updateResearchCriteria, validateResearchCriteria } } = useAppContext();
        return { researchCriteria, currentSystem, updateResearchCriteria, validateResearchCriteria, validation: { businessContext: { isValid: true } } };
      }, {
        wrapper: TestWrapper
      });
      
      // Test invalid data
      act(() => {
        result.current.updateResearchCriteria('businessContext', '');
        result.current.validateResearchCriteria();
      });
      
      expect(result.current.validation.businessContext.isValid).toBe(false);
      
      // Test valid data
      act(() => {
        result.current.updateResearchCriteria('businessContext', 'Valid business context with sufficient length');
        result.current.validateResearchCriteria();
      });
      
      expect(result.current.validation.businessContext.isValid).toBe(true);
    }
  }),

  // Feature Flags Tests
  featureFlags: () => ({
    'should initialize with default feature states': () => {
      const { result } = renderHook(() => useFeatureFlags(), {
        wrapper: TestWrapper
      });
      
      expect(result.current.featureStates).toBeDefined();
      expect(result.current.isLoading).toBe(false);
    },

    'should enable and disable features': () => {
      const { result } = renderHook(() => useFeatureFlags(), {
        wrapper: TestWrapper
      });
      
      act(() => {
        result.current.enableFeature('testFeature');
      });
      
      expect(result.current.isFeatureEnabled('testFeature')).toBe(true);
      
      act(() => {
        result.current.disableFeature('testFeature');
      });
      
      expect(result.current.isFeatureEnabled('testFeature')).toBe(false);
    }
  }),

  // Migration Tests
  migration: () => ({
    'should create backup of existing data': async () => {
      const { result } = renderHook(() => useMigration(), {
        wrapper: TestWrapper
      });
      
      const backup = await result.current.createBackup();
      
      expect(backup).toBeDefined();
      expect(backup.timestamp).toBeDefined();
      expect(backup.legacyResearchCriteria).toBeDefined();
    },

    'should migrate from legacy to new criteria': async () => {
      const { result } = renderHook(() => useMigration(), {
        wrapper: TestWrapper
      });
      
      const migrationResult = await result.current.migrateToNew(testData.legacyCriteria);
      
      expect(migrationResult.success).toBe(true);
      expect(migrationResult.data).toBeDefined();
      expect(migrationResult.data.businessContext).toContain('SaaS');
      expect(migrationResult.data.researchPriority).toContain('CTOs');
    },

    'should validate data during migration': async () => {
      const { result } = renderHook(() => useMigration(), {
        wrapper: TestWrapper
      });
      
      await expect(
        result.current.migrateToNew(testData.invalidCriteria)
      ).rejects.toThrow('validation failed');
    }
  })
};

// Performance testing utilities
export const performanceTests = {
  // Measure render time
  async measureRenderTime(component, props = {}) {
    const start = performance.now();
    
    const { container } = render(
      <TestWrapper>
        {React.createElement(component, props)}
      </TestWrapper>
    );
    
    const end = performance.now();
    return {
      renderTime: end - start,
      component: container
    };
  },

  // Measure state update time
  async measureStateUpdate(hook, action) {
    const { result } = renderHook(hook, {
      wrapper: TestWrapper
    });
    
    const start = performance.now();
    await action(result.current);
    const end = performance.now();
    
    return end - start;
  },

  // Memory usage snapshot
  takeMemorySnapshot() {
    if (window.performance && window.performance.memory) {
      return {
        usedJSHeapSize: window.performance.memory.usedJSHeapSize,
        totalJSHeapSize: window.performance.memory.totalJSHeapSize,
        jsHeapSizeLimit: window.performance.memory.jsHeapSizeLimit
      };
    }
    return null;
  }
};

// Integration test helpers
export const integrationTests = {
  // Test complete user flow
  async testCompleteUserFlow() {
    // Setup
    const { result } = renderHook(() => {
      const { state: { researchCriteria }, actions: { updateResearchCriteria, validateResearchCriteria } } = useAppContext();
      const research = { researchCriteria, updateResearchCriteria, validateResearchCriteria };
      const features = useFeatureFlags();
      const migration = useMigration();
      return { research, features, migration };
    }, {
      wrapper: TestWrapper
    });

    // Step 1: Create backup
    await result.current.migration.createBackup();
    
    // Step 2: Enable new research criteria feature
    act(() => {
      result.current.features.enableFeature('newResearchCriteria');
    });
    
    // Step 3: Switch to new system
    act(() => {
      result.current.research.switchSystem('new');
    });
    
    // Step 4: Fill new criteria
    act(() => {
      result.current.research.updateResearchCriteria('businessContext', testData.newCriteria.businessContext);
      result.current.research.updateResearchCriteria('researchPriority', testData.newCriteria.researchPriority);
      result.current.research.updateResearchCriteria('solutionRelevance', testData.newCriteria.solutionRelevance);
      result.current.research.updateResearchCriteria('additionalContext', testData.newCriteria.additionalContext);
    });
    
    // Step 5: Validate
    const isValid = result.current.research.validateResearchCriteria();
    expect(isValid).toBe(true);
    
    // Step 6: Format for API
    const apiData = result.current.research.formatForAPI();
    expect(apiData.system).toBe('new');
    expect(apiData.criteria).toEqual(testData.newCriteria);
    
    return result.current;
  },

  // Test error scenarios
  async testErrorScenarios() {
    const { result } = renderHook(() => {
      const { state: { researchCriteria }, actions: { updateResearchCriteria, validateResearchCriteria } } = useAppContext();
      const research = { researchCriteria, updateResearchCriteria, validateResearchCriteria };
      const migration = useMigration();
      return { research, migration };
    }, {
      wrapper: TestWrapper
    });

    // Test validation errors
    act(() => {
      result.current.research.updateResearchCriteria('businessContext', '');
      result.current.research.validateResearchCriteria();
    });
    
    expect(result.current.research.validation.businessContext.isValid).toBe(false);
    
    // Test migration errors
    await expect(
      result.current.migration.migrateToNew({ invalid: 'data' })
    ).rejects.toThrow();
  }
};

// Export all testing utilities
export default {
  TestWrapper,
  testData,
  testHelpers,
  matchers,
  testSuites,
  performanceTests,
  integrationTests
};