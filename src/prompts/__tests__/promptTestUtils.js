// src/prompts/__tests__/promptTestUtils.js
// Utility functions for prompt testing

/**
 * Test data factory for creating consistent test data across prompt tests
 */
export const createTestData = (overrides = {}) => {
  const defaultData = {
    companyResearch: `TechCorp Inc. is a rapidly growing software company specializing in cloud-based solutions.
They recently secured $50M in Series C funding and are expanding their engineering team.
The company is facing challenges with developer productivity and code deployment processes.
They use legacy systems that are becoming difficult to scale with their growth trajectory.`,

    prospectInfo: {
      name: 'Alex Rodriguez',
      title: 'VP of Engineering',
      company: 'TechCorp Inc.',
      linkedinProfile: 'https://linkedin.com/in/alexrodriguez'
    },

    userPersona: {
      name: 'Jordan Smith',
      role: 'Solutions Engineer',
      company: 'DevFlow Solutions'
    },

    tone: 'Consultative & Professional',

    researchCriteria: {
      productSolution: ['AI-powered code review platform'],
      targetPersonas: ['VP of Engineering', 'CTO', 'DevOps Managers'],
      valueFocus: ['efficiency-improvement', 'scalability', 'quality-improvement'],
      competitiveContext: ['Manual code reviews', 'Legacy tools', 'In-house solutions']
    },

    companyResearch: `TechCorp Inc. is a rapidly growing software company with 500+ employees.
They specialize in cloud-based enterprise solutions and recently secured $50M in funding.
The engineering team is growing rapidly and facing scaling challenges.`,

    toneInstructions: 'Professional, consultative, and results-oriented tone'
  };

  return mergeDeep(defaultData, overrides);
};

/**
 * Deep merge utility for combining test data objects
 */
function mergeDeep(target, source) {
  const output = Object.assign({}, target);
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target))
          Object.assign(output, { [key]: source[key] });
        else
          output[key] = mergeDeep(target[key], source[key]);
      } else {
        Object.assign(output, { [key]: source[key] });
      }
    });
  }
  return output;
}

function isObject(item) {
  return item && typeof item === 'object' && !Array.isArray(item);
}

/**
 * Expected content validators for different prompt types
 */
export const PromptValidators = {
  singleEmail: {
    requiredSections: [
      '**YOUR CONTEXT:**',
      '**PROSPECT RESEARCH:**',
      '**PROSPECT DETAILS:**',
      '**SIMPLIFIED RESEARCH CRITERIA:**',
      '**EMAIL GENERATION INSTRUCTIONS:**',
      '**CRITICAL OUTPUT FORMAT REQUIREMENTS:**'
    ],
    formatRequirements: [
      'Subject: [3-4 word subject',
      'Hi ${prospectInfo.name}',
      '3 paragraphs separated by double line breaks',
      'under 150 words'
    ],
    fourFieldIntegration: [
      'Product/Solution:',
      'Target Personas:',
      'Value Focus:',
      'Competitive Context:'
    ]
  },

  callScript: {
    requiredSections: [
      '=== CALL SCRIPT ===',
      '=== OPENING ===',
      '=== DISCOVERY QUESTIONS ===',
      '=== VALUE PROPOSITION ===',
      '=== OBJECTION HANDLING ===',
      '=== CLOSING ===',
      '=== KEY TALKING POINTS ==='
    ],
    objectionHandling: [
      'Budget Concerns:',
      'Timing:',
      'Competition:',
      'ROI Concerns:'
    ],
    toneGuidelines: [
      'conversational and consultative',
      'not scripted',
      'natural language'
    ]
  },

  linkedinInMail: {
    requiredSections: [
      '=== LINKEDIN INMAIL ===',
      '=== SUBJECT LINE ===',
      '=== OPENING HOOK ===',
      '=== VALUE PROPOSITION ===',
      '=== CREDIBILITY BRIEF ===',
      '=== CALL TO ACTION ===',
      '=== SIGNATURE ==='
    ],
    mobileOptimization: [
      'Under 200 characters total',
      'mobile optimization'
    ],
    meetingFocus: [
      '15-minute call',
      'permission-based',
      'Would you be open to'
    ]
  },

  cadenceEmail: {
    requiredSections: [
      '=== DAY 1: INTRODUCTION ===',
      '=== DAY 2: FOLLOW-UP (UNDER 50 WORDS) ===',
      '=== DAY 4: SOCIAL PROOF ===',
      '=== DAY 5: VALUE-ADD ===',
      '=== DAY 6: REMINDER (UNDER 50 WORDS) ===',
      '=== DAY 8: FINAL CHECK-IN ==='
    ],
    slipByEmailRequirements: [
      'under 50 words total',
      'slip by format'
    ],
    progressiveEngagement: [
      'Progressive Engagement',
      'build on previous emails',
      'reveal new value'
    ]
  }
};

/**
 * Utility to validate prompt structure
 */
export const validatePromptStructure = (prompt, type) => {
  const validators = PromptValidators[type];
  const errors = [];

  if (!validators) {
    errors.push(`Unknown prompt type: ${type}`);
    return { isValid: false, errors };
  }

  // Check required sections
  if (validators.requiredSections) {
    validators.requiredSections.forEach(section => {
      if (!prompt.includes(section)) {
        errors.push(`Missing required section: ${section}`);
      }
    });
  }

  // Check specific requirements
  Object.keys(validators).forEach(key => {
    if (key !== 'requiredSections' && validators[key]) {
      validators[key].forEach(requirement => {
        if (!prompt.includes(requirement)) {
          errors.push(`Missing ${key}: ${requirement}`);
        }
      });
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Utility to check 4-field integration in prompts
 */
export const validateFourFieldIntegration = (prompt, researchCriteria) => {
  const errors = [];
  const fields = ['productSolution', 'targetPersonas', 'valueFocus', 'competitiveContext'];

  fields.forEach(field => {
    const fieldValue = Array.isArray(researchCriteria[field])
      ? researchCriteria[field].join(', ')
      : researchCriteria[field];

    if (fieldValue && !prompt.includes(fieldValue)) {
      errors.push(`Field '${field}' value not found in prompt: ${fieldValue}`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Performance measurement utilities
 */
export class PromptPerformanceTester {
  constructor() {
    this.results = [];
  }

  measurePromptGeneration(promptFn, ...args) {
    const startTime = performance.now();
    const result = promptFn(...args);
    const endTime = performance.now();
    const duration = endTime - startTime;

    const measurement = {
      functionName: promptFn.name || 'anonymous',
      duration,
      resultLength: result.length,
      timestamp: new Date().toISOString()
    };

    this.results.push(measurement);
    return measurement;
  }

  getAverageTime() {
    if (this.results.length === 0) return 0;
    const total = this.results.reduce((sum, result) => sum + result.duration, 0);
    return total / this.results.length;
  }

  getSummary() {
    return {
      totalTests: this.results.length,
      averageTime: this.getAverageTime(),
      totalTime: this.results.reduce((sum, result) => sum + result.duration, 0),
      minTime: Math.min(...this.results.map(r => r.duration)),
      maxTime: Math.max(...this.results.map(r => r.duration))
    };
  }

  reset() {
    this.results = [];
  }
}

/**
 * Edge case test data generators
 */
export const EdgeCaseData = {
  emptyPersona: () => createTestData({
    userPersona: {}
  }),

  emptyProspect: () => createTestData({
    prospectInfo: {}
  }),

  emptyResearch: () => createTestData({
    companyResearch: ''
  }),

  emptyCriteria: () => createTestData({
    researchCriteria: {
      productSolution: [],
      targetPersonas: [],
      valueFocus: [],
      competitiveContext: []
    }
  }),

  specialCharacters: () => createTestData({
    prospectInfo: {
      name: 'José María González',
      title: 'CEO & Founder',
      company: 'Éxito Solutions™'
    },
    companyResearch: 'Company with special chars: áéíóú, ©®, ™, "quoted text", &amp;'
  }),

  longContent: () => createTestData({
    companyResearch: 'A'.repeat(5000), // Very long research data
  }),

  minimalCriteria: () => createTestData({
    researchCriteria: {
      productSolution: ['Simple product'],
      targetPersonas: ['Decision makers'],
      valueFocus: ['cost-reduction'],
      competitiveContext: ['Competitors']
    }
  })
};

/**
 * Custom matchers for Jest testing
 */
export const PromptMatchers = {
  /**
   * Custom matcher to check if prompt contains all required sections
   */
  toHaveRequiredSections(received, sections) {
    const missingSections = sections.filter(section => !received.includes(section));
    const pass = missingSections.length === 0;

    return {
      message: () =>
        `Expected prompt to contain sections: ${sections.join(', ')}\n` +
        `Missing sections: ${missingSections.join(', ')}`,
      pass
    };
  },

  /**
   * Custom matcher to check if prompt follows 4-field integration
   */
  toIntegrateFourFields(received, researchCriteria) {
    const fields = ['productSolution', 'targetPersonas', 'valueFocus', 'competitiveContext'];
    const missingFields = fields.filter(field => {
      const value = Array.isArray(researchCriteria[field])
        ? researchCriteria[field].join(', ')
        : researchCriteria[field];
      return value && !received.includes(value);
    });

    const pass = missingFields.length === 0;

    return {
      message: () =>
        `Expected prompt to integrate all 4 fields\n` +
        `Missing field integrations: ${missingFields.join(', ')}`,
      pass
    };
  },

  /**
   * Custom matcher to check prompt length is within reasonable bounds
   */
  toHaveReasonableLength(received, minLength = 500, maxLength = 15000) {
    const length = received.length;
    const pass = length >= minLength && length <= maxLength;

    return {
      message: () =>
        `Expected prompt length to be between ${minLength} and ${maxLength} characters\n` +
        `Actual length: ${length} characters`,
      pass
    };
  }
};

/**
 * Test suite generator for different prompt types
 */
export class PromptTestGenerator {
  static generateSuite(promptName, promptFn, testData, customTests = {}) {
    const suite = describe(`${promptName} Prompt Tests`, () => {
      test('should generate valid prompt with required structure', () => {
        const prompt = promptFn(...this.getTestArguments(testData, promptName));

        // Basic validation
        expect(prompt).toBeDefined();
        expect(typeof prompt).toBe('string');
        expect(prompt.length).toBeGreaterThan(100);

        // Check for no template artifacts
        expect(prompt).not.toContain('${}');
        expect(prompt).not.toContain('undefined');
      });

      test('should integrate 4-field research criteria', () => {
        const prompt = promptFn(...this.getTestArguments(testData, promptName));

        const validationResult = validateFourFieldIntegration(prompt, testData.researchCriteria);
        expect(validationResult.isValid).toBe(true);
      });

      test('should handle missing data gracefully', () => {
        const edgeCaseData = EdgeCaseData.emptyPersona();
        const prompt = promptFn(...this.getTestArguments(edgeCaseData, promptName));

        expect(prompt).toBeDefined();
        expect(prompt).not.toContain('undefined');
      });

      test('should generate within performance limits', () => {
        const tester = new PromptPerformanceTester();
        const measurement = tester.measurePromptGeneration(promptFn, ...this.getTestArguments(testData, promptName));

        expect(measurement.duration).toBeLessThan(50); // Should generate in under 50ms
        expect(measurement.resultLength).toBeGreaterThan(200);
      });

      // Add custom tests
      Object.entries(customTests).forEach(([testName, testFn]) => {
        test(testName, () => testFn(promptFn, testData));
      });
    });

    return suite;
  }

  static getTestArguments(testData, promptName) {
    switch (promptName) {
      case 'Single Email':
        return [testData.companyResearch, testData.prospectInfo, testData.userPersona, testData.tone, testData.researchCriteria];
      case 'Call Script':
        return [testData.companyResearch, testData.userPersona, testData.researchCriteria, testData.toneInstructions];
      case 'LinkedIn InMail':
        return [testData.companyResearch, testData.userPersona, testData.researchCriteria, testData.toneInstructions];
      case 'Cadence Email':
        return [testData.companyResearch, testData.prospectInfo, testData.userPersona, testData.tone, testData.researchCriteria];
      default:
        throw new Error(`Unknown prompt type: ${promptName}`);
    }
  }
}

/**
 * Export all utilities for easy importing
 */
export {
  createTestData,
  validatePromptStructure,
  validateFourFieldIntegration,
  PromptPerformanceTester,
  EdgeCaseData,
  PromptMatchers,
  PromptTestGenerator
};