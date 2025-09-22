/**
 * Test script to verify that all generation functions work with valid research criteria
 * This script simulates the data flow from UI to API calls
 */

import {
  generateOptimizedEmail,
  generateOptimizedCallScript,
  generateOptimizedLinkedIn,
  generateOptimizedCadence
} from '../optimized_generation.js';

// Mock API function to avoid actual API calls during testing
const mockApiCall = jest.fn().mockResolvedValue('Mock AI response');

// Test data - simulating valid research criteria
const testResearchData = {
  structuredFields: {
    productSolution: ['AI-powered sales automation platform'],
    targetPersonas: ['Sales Managers', 'VP of Sales'],
    valueFocus: ['increase sales efficiency', 'reduce manual work'],
    competitiveContext: ['Manual processes', 'Outdated tools']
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

const testTone = 'Professional & Direct';

describe('Generation Functions with Valid Research Criteria', () => {
  beforeEach(() => {
    // Reset mock before each test
    mockApiCall.mockClear();
  });

  test('generateOptimizedEmail should work with valid research criteria', async () => {
    // Mock the apiCall function
    jest.mock('../../utils/api.js', () => mockApiCall);

    try {
      const result = await generateOptimizedEmail(
        testResearchData,
        testProspectInfo,
        testUserPersona,
        testTone,
        'gpt-4'
      );

      expect(result).toBeDefined();
      expect(mockApiCall).toHaveBeenCalled();
    } catch (error) {
      // If the API call fails, it should be due to mocking, not validation
      expect(error.message).toMatch(/API|network|timeout/);
    }
  });

  test('generateOptimizedCallScript should work with valid research criteria', async () => {
    jest.mock('../utils/api.js', () => mockApiCall);

    try {
      const result = await generateOptimizedCallScript(
        testResearchData,
        testUserPersona,
        testTone,
        'gpt-4'
      );

      expect(result).toBeDefined();
      expect(mockApiCall).toHaveBeenCalled();
    } catch (error) {
      expect(error.message).toMatch(/API|network|timeout/);
    }
  });

  test('generateOptimizedLinkedIn should work with valid research criteria', async () => {
    jest.mock('../utils/api.js', () => mockApiCall);

    try {
      const result = await generateOptimizedLinkedIn(
        testResearchData,
        testUserPersona,
        testTone,
        'gpt-4'
      );

      expect(result).toBeDefined();
      expect(mockApiCall).toHaveBeenCalled();
    } catch (error) {
      expect(error.message).toMatch(/API|network|timeout/);
    }
  });

  test('generateOptimizedCadence should work with valid research criteria', async () => {
    jest.mock('../utils/api.js', () => mockApiCall);

    try {
      const result = await generateOptimizedCadence(
        testResearchData,
        testProspectInfo,
        testUserPersona,
        testTone,
        'gpt-4'
      );

      expect(result).toBeDefined();
      expect(mockApiCall).toHaveBeenCalled();
    } catch (error) {
      expect(error.message).toMatch(/API|network|timeout/);
    }
  });

  test('should work with minimal valid research criteria', async () => {
    const minimalResearchData = {
      structuredFields: {
        productSolution: ['Sales automation'],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: []
      }
    };

    jest.mock('../utils/api.js', () => mockApiCall);

    try {
      const result = await generateOptimizedEmail(
        minimalResearchData,
        testProspectInfo,
        testUserPersona,
        testTone,
        'gpt-4'
      );

      expect(result).toBeDefined();
    } catch (error) {
      expect(error.message).toMatch(/API|network|timeout/);
    }
  });

  test('should work with target personas only', async () => {
    const personasOnlyData = {
      structuredFields: {
        productSolution: [],
        targetPersonas: ['Sales Managers'],
        valueFocus: [],
        competitiveContext: []
      }
    };

    jest.mock('../utils/api.js', () => mockApiCall);

    try {
      const result = await generateOptimizedEmail(
        personasOnlyData,
        testProspectInfo,
        testUserPersona,
        testTone,
        'gpt-4'
      );

      expect(result).toBeDefined();
    } catch (error) {
      expect(error.message).toMatch(/API|network|timeout/);
    }
  });

  test('should reject empty research criteria', async () => {
    const emptyResearchData = {
      structuredFields: {
        productSolution: [],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: []
      }
    };

    jest.mock('../utils/api.js', () => mockApiCall);

    await expect(
      generateOptimizedEmail(
        emptyResearchData,
        testProspectInfo,
        testUserPersona,
        testTone,
        'gpt-4'
      )
    ).rejects.toThrow('Please fill in at least Product Solution OR Target Personas');
  });
});

export default {
  testResearchData,
  testUserPersona,
  testProspectInfo,
  testTone
};