// src/stores/__tests__/UnifiedSettingsStore.test.js
import { act } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Mock localStorage for testing
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Import the store after mocking localStorage
import { useUnifiedSettingsStore } from '../UnifiedSettingsStore.js';

describe('UnifiedSettingsStore', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  describe('Initial State', () => {
    test('should initialize with default settings', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      expect(result.current.settings).toEqual({
        research: {
          structuredFields: {
            productSolution: [],
            targetPersonas: [],
            valueFocus: [],
            competitiveContext: []
          },
          customResearch: '',
          useCustomResearch: false
        },
        persona: {
          name: '',
          company: '',
          industry: '',
          targetAudience: '',
          goals: '',
          keyPoints: '',
          targetRoles: [],
          decisionPriorities: [],
          valuePropositions: []
        },
        toneAndModels: {
          tone: 'Direct & Concise',
          researchModel: 'openai/gpt-4o-mini:online',
          contentGenerationModel: 'deepseek/deepseek-chat-v3.1:free'
        }
      });

      expect(result.current.hasUnsavedChanges).toBe(false);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.tabCompletion).toEqual({
        research: false,
        personal: false,
        tone: false,
        models: false
      });
    });
  });

  describe('Research Tab Validation', () => {
    test('should validate research tab correctly when all fields are filled', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: ['CRM Software'],
            targetPersonas: ['Sales Managers'],
            valueFocus: ['cost-reduction'],
            competitiveContext: ['Salesforce']
          }
        });
      });

      expect(result.current.tabCompletion.research).toBe(true);
    });

    test('should validate research tab correctly when some fields are empty', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: ['CRM Software'],
            targetPersonas: ['Sales Managers'],
            valueFocus: [],
            competitiveContext: ['Salesforce']
          }
        });
      });

      expect(result.current.tabCompletion.research).toBe(false);
    });

    test('should validate research tab correctly when all fields are empty', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: [],
            targetPersonas: [],
            valueFocus: [],
            competitiveContext: []
          }
        });
      });

      expect(result.current.tabCompletion.research).toBe(false);
    });

    test('should handle empty strings in arrays correctly', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: ['CRM Software', ''],
            targetPersonas: ['Sales Managers', ''],
            valueFocus: ['cost-reduction', ''],
            competitiveContext: ['Salesforce', '']
          }
        });
      });

      expect(result.current.tabCompletion.research).toBe(true);
    });

    test('should handle undefined structuredFields gracefully', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateResearch({
          structuredFields: undefined
        });
      });

      expect(result.current.tabCompletion.research).toBe(false);
    });
  });

  describe('Personal Tab Validation', () => {
    test('should validate personal tab correctly with name, company, and role', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updatePersona({
          name: 'John Doe',
          company: 'Tech Corp',
          role: 'Sales Manager'
        });
      });

      expect(result.current.tabCompletion.personal).toBe(true);
    });

    test('should validate personal tab correctly with name, company, and targetRoles', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updatePersona({
          name: 'John Doe',
          company: 'Tech Corp',
          targetRoles: ['Sales Managers', 'Marketing Directors']
        });
      });

      expect(result.current.tabCompletion.personal).toBe(true);
    });

    test('should validate personal tab correctly with missing name', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updatePersona({
          name: '',
          company: 'Tech Corp',
          role: 'Sales Manager'
        });
      });

      expect(result.current.tabCompletion.personal).toBe(false);
    });

    test('should validate personal tab correctly with missing company', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updatePersona({
          name: 'John Doe',
          company: '',
          role: 'Sales Manager'
        });
      });

      expect(result.current.tabCompletion.personal).toBe(false);
    });

    test('should validate personal tab correctly with missing both role and targetRoles', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updatePersona({
          name: 'John Doe',
          company: 'Tech Corp',
          role: '',
          targetRoles: []
        });
      });

      expect(result.current.tabCompletion.personal).toBe(false);
    });
  });

  describe('Tone and Models Tab Validation', () => {
    test('should validate tone tab correctly when tone is set', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateToneAndModels({
          tone: 'Professional',
          researchModel: 'openai/gpt-4o-mini:online',
          contentGenerationModel: 'deepseek/deepseek-chat-v3.1:free'
        });
      });

      expect(result.current.tabCompletion.tone).toBe(true);
    });

    test('should validate tone tab correctly when tone is empty', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateToneAndModels({
          tone: '',
          researchModel: 'openai/gpt-4o-mini:online',
          contentGenerationModel: 'deepseek/deepseek-chat-v3.1:free'
        });
      });

      expect(result.current.tabCompletion.tone).toBe(false);
    });

    test('should validate tone tab correctly when models are missing', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateToneAndModels({
          tone: 'Professional',
          researchModel: '',
          contentGenerationModel: ''
        });
      });

      expect(result.current.tabCompletion.tone).toBe(false);
    });
  });

  describe('Unsaved Changes Detection', () => {
    test('should detect unsaved changes when research is updated', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: ['CRM Software'],
            targetPersonas: ['Sales Managers'],
            valueFocus: ['cost-reduction'],
            competitiveContext: ['Salesforce']
          }
        });
      });

      expect(result.current.hasUnsavedChanges).toBe(true);
    });

    test('should detect unsaved changes when persona is updated', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updatePersona({
          name: 'John Doe',
          company: 'Tech Corp',
          role: 'Sales Manager'
        });
      });

      expect(result.current.hasUnsavedChanges).toBe(true);
    });

    test('should detect unsaved changes when tone and models are updated', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateToneAndModels({
          tone: 'Professional',
          researchModel: 'openai/gpt-4o-mini:online',
          contentGenerationModel: 'deepseek/deepseek-chat-v3.1:free'
        });
      });

      expect(result.current.hasUnsavedChanges).toBe(true);
    });

    test('should reset unsaved changes when resetChanges is called', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: ['CRM Software'],
            targetPersonas: ['Sales Managers'],
            valueFocus: ['cost-reduction'],
            competitiveContext: ['Salesforce']
          }
        });
      });

      expect(result.current.hasUnsavedChanges).toBe(true);

      act(() => {
        result.current.resetChanges();
      });

      expect(result.current.hasUnsavedChanges).toBe(false);
    });

    test('should update original settings when updateOriginalSettings is called', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: ['CRM Software'],
            targetPersonas: ['Sales Managers'],
            valueFocus: ['cost-reduction'],
            competitiveContext: ['Salesforce']
          }
        });
      });

      expect(result.current.hasUnsavedChanges).toBe(true);

      act(() => {
        result.current.updateOriginalSettings();
      });

      expect(result.current.hasUnsavedChanges).toBe(false);
    });
  });

  describe('Settings Management', () => {
    test('should save settings correctly', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: ['CRM Software'],
            targetPersonas: ['Sales Managers'],
            valueFocus: ['cost-reduction'],
            competitiveContext: ['Salesforce']
          }
        });
      });

      expect(result.current.hasUnsavedChanges).toBe(true);

      act(() => {
        const savedSettings = result.current.saveSettings();
        expect(savedSettings).toEqual(result.current.settings);
        expect(result.current.hasUnsavedChanges).toBe(false);
      });
    });

    test('should load settings correctly', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      const newSettings = {
        research: {
          structuredFields: {
            productSolution: ['New Product'],
            targetPersonas: ['New Target'],
            valueFocus: ['New Value'],
            competitiveContext: ['New Competitor']
          },
          customResearch: 'Custom research',
          useCustomResearch: true
        },
        persona: {
          name: 'Jane Doe',
          company: 'New Company',
          industry: 'Tech',
          targetAudience: 'Developers',
          goals: 'Growth',
          keyPoints: 'Key points',
          targetRoles: ['Developer'],
          decisionPriorities: ['Cost'],
          valuePropositions: ['Value']
        },
        toneAndModels: {
          tone: 'New Tone',
          researchModel: 'new-model',
          contentGenerationModel: 'new-content-model'
        }
      };

      act(() => {
        result.current.loadSettings(newSettings);
      });

      expect(result.current.settings).toEqual(newSettings);
      expect(result.current.hasUnsavedChanges).toBe(false);
      expect(result.current.tabCompletion.research).toBe(true);
      expect(result.current.tabCompletion.personal).toBe(true);
      expect(result.current.tabCompletion.tone).toBe(true);
    });

    test('should reset to defaults correctly', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: ['CRM Software'],
            targetPersonas: ['Sales Managers'],
            valueFocus: ['cost-reduction'],
            competitiveContext: ['Salesforce']
          }
        });
      });

      expect(result.current.hasUnsavedChanges).toBe(true);

      act(() => {
        result.current.resetToDefaults();
      });

      expect(result.current.hasUnsavedChanges).toBe(false);
      expect(result.current.tabCompletion.research).toBe(false);
      expect(result.current.tabCompletion.personal).toBe(false);
      expect(result.current.tabCompletion.tone).toBe(false);
    });
  });

  describe('Utility Functions', () => {
    test('should check if all tabs are completed correctly', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      // Initially no tabs are completed
      expect(result.current.areAllTabsCompleted()).toBe(false);

      // Complete all tabs
      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: ['CRM Software'],
            targetPersonas: ['Sales Managers'],
            valueFocus: ['cost-reduction'],
            competitiveContext: ['Salesforce']
          }
        });
        result.current.updatePersona({
          name: 'John Doe',
          company: 'Tech Corp',
          role: 'Sales Manager'
        });
        result.current.updateToneAndModels({
          tone: 'Professional',
          researchModel: 'openai/gpt-4o-mini:online',
          contentGenerationModel: 'deepseek/deepseek-chat-v3.1:free'
        });
      });

      expect(result.current.areAllTabsCompleted()).toBe(true);
    });

    test('should recalculate tab completion correctly', () => {
      const { result } = renderHook(() => useUnifiedSettingsStore());

      expect(result.current.tabCompletion.research).toBe(false);

      act(() => {
        result.current.updateResearch({
          structuredFields: {
            productSolution: ['CRM Software'],
            targetPersonas: ['Sales Managers'],
            valueFocus: ['cost-reduction'],
            competitiveContext: ['Salesforce']
          }
        });
      });

      expect(result.current.tabCompletion.research).toBe(true);

      // Manually trigger recalculation
      act(() => {
        result.current.recalculateTabCompletion();
      });

      expect(result.current.tabCompletion.research).toBe(true);
    });
  });
});

// Helper function to render hooks for testing
function renderHook(callback) {
  let result;

  function TestComponent() {
    result = callback();
    return null;
  }

  // Create a simple test environment
  const testContainer = document.createElement('div');
  document.body.appendChild(testContainer);

  // Clean up
  return {
    result: { current: result },
    unmount: () => {
      document.body.removeChild(testContainer);
    }
  };
}