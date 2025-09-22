/**
 * Simple validation test to verify that the generation functions
 * properly validate research criteria without making actual API calls
 */

import {
  generateOptimizedEmail,
  generateOptimizedCallScript,
  generateOptimizedLinkedIn,
  generateOptimizedCadence
} from '../optimized_generation.js';

// Mock the API module to avoid actual network calls
jest.mock('../../utils/api.js', () =>
  jest.fn().mockImplementation(() => Promise.resolve('Mock AI response'))
);

// Mock the API tracker
jest.mock('../../utils/apiCostTracker.js', () => ({
  __esModule: true,
  default: {
    trackUsage: jest.fn()
  }
}));

describe('Research Criteria Validation', () => {
  test('should reject empty research criteria', async () => {
    const emptyResearchData = {
      structuredFields: {
        productSolution: [],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: []
      }
    };

    const testUserPersona = {
      name: 'John Smith',
      role: 'Account Executive',
      company: 'TechSolutions Inc.'
    };

    const testProspectInfo = {
      name: 'Sarah Johnson',
      title: 'Sales Director',
      company: 'Target Corp'
    };

    await expect(
      generateOptimizedEmail(
        emptyResearchData,
        testProspectInfo,
        testUserPersona,
        'Professional & Direct',
        'gpt-4'
      )
    ).rejects.toThrow('Please fill in at least Product Solution OR Target Personas');

    await expect(
      generateOptimizedCallScript(
        emptyResearchData,
        testUserPersona,
        'Professional & Direct',
        'gpt-4'
      )
    ).rejects.toThrow('Please fill in at least Product Solution OR Target Personas');
  });

  test('should accept valid research criteria with product solution', async () => {
    const validResearchData = {
      structuredFields: {
        productSolution: ['AI-powered sales automation'],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: []
      }
    };

    const testUserPersona = {
      name: 'John Smith',
      role: 'Account Executive',
      company: 'TechSolutions Inc.'
    };

    const testProspectInfo = {
      name: 'Sarah Johnson',
      title: 'Sales Director',
      company: 'Target Corp'
    };

    // These should not throw validation errors
    await expect(
      generateOptimizedEmail(
        validResearchData,
        testProspectInfo,
        testUserPersona,
        'Professional & Direct',
        'gpt-4'
      )
    ).resolves.not.toThrow();

    await expect(
      generateOptimizedCallScript(
        validResearchData,
        testUserPersona,
        'Professional & Direct',
        'gpt-4'
      )
    ).resolves.not.toThrow();
  });

  test('should accept valid research criteria with target personas', async () => {
    const validResearchData = {
      structuredFields: {
        productSolution: [],
        targetPersonas: ['Sales Managers'],
        valueFocus: [],
        competitiveContext: []
      }
    };

    const testUserPersona = {
      name: 'John Smith',
      role: 'Account Executive',
      company: 'TechSolutions Inc.'
    };

    const testProspectInfo = {
      name: 'Sarah Johnson',
      title: 'Sales Director',
      company: 'Target Corp'
    };

    // These should not throw validation errors
    await expect(
      generateOptimizedEmail(
        validResearchData,
        testProspectInfo,
        testUserPersona,
        'Professional & Direct',
        'gpt-4'
      )
    ).resolves.not.toThrow();

    await expect(
      generateOptimizedCallScript(
        validResearchData,
        testUserPersona,
        'Professional & Direct',
        'gpt-4'
      )
    ).resolves.not.toThrow();
  });
});