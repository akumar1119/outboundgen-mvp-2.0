// src/prompts/__tests__/promptTestSuite.test.js
// Comprehensive test suite for all modular prompts

import {
  SINGLE_EMAIL_PROMPT,
  CALL_SCRIPT_PROMPT,
  LINKEDIN_INMAIL_PROMPT,
  CADENCE_EMAIL_PROMPT
} from '../index.js';

// Test data
const testData = {
  companyResearch: `Acme Corporation is a mid-sized manufacturing company specializing in industrial automation solutions.
They recently expanded their operations to three new facilities and are experiencing challenges with inventory management
and supply chain coordination. The company has been growing at 25% annually but is struggling to maintain efficiency
across their distributed operations. They use traditional ERP systems but lack modern automation capabilities.`,

  prospectInfo: {
    name: 'Sarah Johnson',
    title: 'Operations Director',
    company: 'Acme Corporation',
    linkedinProfile: 'https://linkedin.com/in/sarahjohnson'
  },

  userPersona: {
    name: 'Mike Chen',
    role: 'Senior Solutions Consultant',
    company: 'TechFlow Systems'
  },

  tone: 'Direct & Concise',

  researchCriteria: {
    productSolution: ['Cloud-based inventory management platform'],
    targetPersonas: ['Operations Directors', 'Supply Chain Managers', 'IT Directors'],
    valueFocus: ['cost-reduction', 'efficiency-improvement', 'scalability'],
    competitiveContext: ['Traditional ERP systems', 'Manual processes', 'Legacy software']
  },

  companyResearch: `Acme Corporation is a mid-sized manufacturing company specializing in industrial automation solutions.
They recently expanded their operations to three new facilities and are experiencing challenges with inventory management
and supply chain coordination. The company has been growing at 25% annually but is struggling to maintain efficiency
across their distributed operations.`,

  toneInstructions: 'Direct, professional, and consultative tone focusing on business outcomes'
};

describe('Prompt System Test Suite', () => {

  describe('Single Email Prompt', () => {
    test('should generate a valid prompt with all required components', () => {
      const prompt = SINGLE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      // Check that prompt contains required sections
      expect(prompt).toContain('**YOUR CONTEXT:**');
      expect(prompt).toContain('**PROSPECT RESEARCH:**');
      expect(prompt).toContain('**PROSPECT DETAILS:**');
      expect(prompt).toContain('**SIMPLIFIED RESEARCH CRITERIA:**');
      expect(prompt).toContain('**EMAIL GENERATION INSTRUCTIONS:**');
      expect(prompt).toContain('**CRITICAL OUTPUT FORMAT REQUIREMENTS:**');

      // Check 4-field integration
      expect(prompt).toContain('Product/Solution:');
      expect(prompt).toContain('Target Personas:');
      expect(prompt).toContain('Value Focus:');
      expect(prompt).toContain('Competitive Context:');

      // Check personalization
      expect(prompt).toContain(testData.prospectInfo.name);
      expect(prompt).toContain(testData.prospectInfo.company);
      expect(prompt).toContain(testData.userPersona.name);
      expect(prompt).toContain(testData.userPersona.company);
    });

    test('should handle missing prospect info gracefully', () => {
      const prompt = SINGLE_EMAIL_PROMPT(
        testData.companyResearch,
        {},
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      expect(prompt).toContain('[Prospect Name]');
      expect(prompt).toContain('Not specified');
    });

    test('should include specific formatting requirements', () => {
      const prompt = SINGLE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      expect(prompt).toContain('Subject: [3-4 word subject');
      expect(prompt).toContain('Hi ${prospectInfo.name');
      expect(prompt).toContain('3 paragraphs separated by double line breaks');
      expect(prompt).toContain('under 150 words');
    });
  });

  describe('Call Script Prompt', () => {
    test('should generate a structured call script prompt', () => {
      const prompt = CALL_SCRIPT_PROMPT(
        testData.companyResearch,
        testData.userPersona,
        testData.researchCriteria,
        testData.toneInstructions
      );

      // Check for natural language section headers
      expect(prompt).toContain('=== CALL SCRIPT ===');
      expect(prompt).toContain('=== OPENING ===');
      expect(prompt).toContain('=== DISCOVERY QUESTIONS ===');
      expect(prompt).toContain('=== VALUE PROPOSITION ===');
      expect(prompt).toContain('=== OBJECTION HANDLING ===');
      expect(prompt).toContain('=== CLOSING ===');
      expect(prompt).toContain('=== KEY TALKING POINTS ===');

      // Check 4-field integration
      expect(prompt).toContain(testData.researchCriteria.productSolution[0]);
      expect(prompt).toContain(testData.researchCriteria.targetPersonas.join(', '));
      expect(prompt).toContain(testData.researchCriteria.valueFocus.join(', '));
      expect(prompt).toContain(testData.researchCriteria.competitiveContext.join(', '));
    });

    test('should include objection handling scenarios', () => {
      const prompt = CALL_SCRIPT_PROMPT(
        testData.companyResearch,
        testData.userPersona,
        testData.researchCriteria,
        testData.toneInstructions
      );

      expect(prompt).toContain('Budget Concerns:');
      expect(prompt).toContain('Timing:');
      expect(prompt).toContain('Competition:');
      expect(prompt).toContain('ROI Concerns:');
    });

    test('should maintain conversational tone guidelines', () => {
      const prompt = CALL_SCRIPT_PROMPT(
        testData.companyResearch,
        testData.userPersona,
        testData.researchCriteria,
        testData.toneInstructions
      );

      expect(prompt).toContain('conversational and consultative');
      expect(prompt).toContain('not scripted');
      expect(prompt).toContain('natural language');
    });
  });

  describe('LinkedIn InMail Prompt', () => {
    test('should generate a mobile-optimized InMail prompt', () => {
      const prompt = LINKEDIN_INMAIL_PROMPT(
        testData.companyResearch,
        testData.userPersona,
        testData.researchCriteria,
        testData.toneInstructions
      );

      // Check for mobile optimization requirements
      expect(prompt).toContain('Under 200 characters total');
      expect(prompt).toContain('mobile optimization');

      // Check structure
      expect(prompt).toContain('=== LINKEDIN INMAIL ===');
      expect(prompt).toContain('=== SUBJECT LINE ===');
      expect(prompt).toContain('=== OPENING HOOK ===');
      expect(prompt).toContain('=== VALUE PROPOSITION ===');
      expect(prompt).toContain('=== CREDIBILITY BRIEF ===');
      expect(prompt).toContain('=== CALL TO ACTION ===');
      expect(prompt).toContain('=== SIGNATURE ===');

      // Check meeting-focused approach
      expect(prompt).toContain('15-minute call');
      expect(prompt).toContain('permission-based');
      expect(prompt).toContain('Would you be open to');
    });

    test('should focus on "you/your" language', () => {
      const prompt = LINKEDIN_INMAIL_PROMPT(
        testData.companyResearch,
        testData.userPersona,
        testData.researchCriteria,
        testData.toneInstructions
      );

      expect(prompt).toContain('Focus on "you/your"');
      expect(prompt).toContain('not "I/we/my"');
    });

    test('should include clear success factors', () => {
      const prompt = LINKEDIN_INMAIL_PROMPT(
        testData.companyResearch,
        testData.userPersona,
        testData.researchCriteria,
        testData.toneInstructions
      );

      expect(prompt).toContain('**CRITICAL SUCCESS FACTORS:**');
      expect(prompt).toContain('Single clear call-to-action');
      expect(prompt).toContain('No multiple asks');
    });
  });

  describe('Cadence Email Prompt', () => {
    test('should generate a complete 6-email cadence prompt', () => {
      const prompt = CADENCE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      // Check for all 6 email days
      expect(prompt).toContain('=== DAY 1: INTRODUCTION ===');
      expect(prompt).toContain('=== DAY 2: FOLLOW-UP (UNDER 50 WORDS) ===');
      expect(prompt).toContain('=== DAY 4: SOCIAL PROOF ===');
      expect(prompt).toContain('=== DAY 5: VALUE-ADD ===');
      expect(prompt).toContain('=== DAY 6: REMINDER (UNDER 50 WORDS) ===');
      expect(prompt).toContain('=== DAY 8: FINAL CHECK-IN ===');

      // Check slip-by email requirements
      expect(prompt).toContain('under 50 words total');
      expect(prompt).toContain('slip by format');
    });

    test('should include progressive engagement guidelines', () => {
      const prompt = CADENCE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      expect(prompt).toContain('Progressive Engagement');
      expect(prompt).toContain('build on previous emails');
      expect(prompt).toContain('reveal new value');
    });

    test('should specify word count limits for different email types', () => {
      const prompt = CADENCE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      expect(prompt).toContain('Keep Days 1, 4, 5, 8 under 150 words each');
      expect(prompt).toContain('Keep Days 2 & 6 under 50 words each');
    });

    test('should include behavioral guidelines for cadence', () => {
      const prompt = CADENCE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      expect(prompt).toContain('**BEHAVIORAL GUIDELINES:**');
      expect(prompt).toContain('consultative, not sales-focused');
      expect(prompt).toContain('genuine professional connection');
    });
  });

  describe('4-Field Research Criteria Integration', () => {
    test('should properly integrate all 4 fields across all prompts', () => {
      const singleEmailPrompt = SINGLE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      const callScriptPrompt = CALL_SCRIPT_PROMPT(
        testData.companyResearch,
        testData.userPersona,
        testData.researchCriteria,
        testData.toneInstructions
      );

      const linkedinPrompt = LINKEDIN_INMAIL_PROMPT(
        testData.companyResearch,
        testData.userPersona,
        testData.researchCriteria,
        testData.toneInstructions
      );

      const cadencePrompt = CADENCE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      // All prompts should reference the 4 fields
      [singleEmailPrompt, callScriptPrompt, linkedinPrompt, cadencePrompt].forEach(prompt => {
        expect(prompt).toContain(testData.researchCriteria.productSolution[0]);
        expect(prompt).toContain(testData.researchCriteria.targetPersonas.join(', '));
        expect(prompt).toContain(testData.researchCriteria.valueFocus.join(', '));
        expect(prompt).toContain(testData.researchCriteria.competitiveContext.join(', '));
      });
    });

    test('should handle empty research criteria gracefully', () => {
      const emptyCriteria = {
        productSolution: [],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: []
      };

      const prompt = SINGLE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        emptyCriteria
      );

      expect(prompt).toContain('Not specified');
      expect(prompt).not.toContain('undefined');
    });
  });

  describe('Prompt Structure and Formatting', () => {
    test('should maintain consistent formatting across all prompts', () => {
      const prompts = [
        SINGLE_EMAIL_PROMPT(testData.companyResearch, testData.prospectInfo, testData.userPersona, testData.tone, testData.researchCriteria),
        CALL_SCRIPT_PROMPT(testData.companyResearch, testData.userPersona, testData.researchCriteria, testData.toneInstructions),
        LINKEDIN_INMAIL_PROMPT(testData.companyResearch, testData.userPersona, testData.researchCriteria, testData.toneInstructions),
        CADENCE_EMAIL_PROMPT(testData.companyResearch, testData.prospectInfo, testData.userPersona, testData.tone, testData.researchCriteria)
      ];

      prompts.forEach(prompt => {
        // Check for proper markdown formatting
        expect(prompt).toContain('**'); // Bold headers

        // Check for proper line breaks
        expect(prompt).toContain('\n');

        // Check that prompt doesn't contain template artifacts
        expect(prompt).not.toContain('${}');
      });
    });

    test('should include quality guidelines in all prompts', () => {
      const singleEmailPrompt = SINGLE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      const callScriptPrompt = CALL_SCRIPT_PROMPT(
        testData.companyResearch,
        testData.userPersona,
        testData.researchCriteria,
        testData.toneInstructions
      );

      expect(singleEmailPrompt).toContain('**QUALITY CHECKS:**');
      expect(callScriptPrompt).toContain('**IMPORTANT:**');
    });
  });

  describe('Edge Cases and Error Handling', () => {
    test('should handle missing user persona information', () => {
      const emptyPersona = {};

      const prompt = SINGLE_EMAIL_PROMPT(
        testData.companyResearch,
        testData.prospectInfo,
        emptyPersona,
        testData.tone,
        testData.researchCriteria
      );

      expect(prompt).toContain('Not specified');
      expect(prompt).not.toContain('undefined');
    });

    test('should handle missing research data', () => {
      const prompt = SINGLE_EMAIL_PROMPT(
        '',
        testData.prospectInfo,
        testData.userPersona,
        testData.tone,
        testData.researchCriteria
      );

      expect(prompt).toContain('**PROSPECT RESEARCH:**');
      expect(prompt).not.toThrow();
    });

    test('should handle special characters in input data', () => {
      const specialCharData = {
        ...testData,
        companyResearch: 'Company with special chars: áéíóú, ©®, ™, &quot;',
        prospectInfo: {
          ...testData.prospectInfo,
          name: 'José María González'
        }
      };

      const prompt = SINGLE_EMAIL_PROMPT(
        specialCharData.companyResearch,
        specialCharData.prospectInfo,
        specialCharData.userPersona,
        specialCharData.tone,
        specialCharData.researchCriteria
      );

      expect(prompt).toContain(specialCharData.prospectInfo.name);
      expect(prompt).toContain(specialCharData.companyResearch);
    });
  });
});

describe('Prompt System Integration Tests', () => {

  describe('Export and Import Functionality', () => {
    test('should export all prompts correctly from index.js', () => {
      // Test that all required exports are available
      expect(typeof SINGLE_EMAIL_PROMPT).toBe('function');
      expect(typeof CALL_SCRIPT_PROMPT).toBe('function');
      expect(typeof LINKEDIN_INMAIL_PROMPT).toBe('function');
      expect(typeof CADENCE_EMAIL_PROMPT).toBe('function');
    });

    test('should provide consistent function signatures', () => {
      // Test that all prompt functions have the expected signature patterns
      const singleEmailSignature = SINGLE_EMAIL_PROMPT.length;
      const callScriptSignature = CALL_SCRIPT_PROMPT.length;
      const linkedinSignature = LINKEDIN_INMAIL_PROMPT.length;
      const cadenceSignature = CADENCE_EMAIL_PROMPT.length;

      // All functions should accept the required number of parameters
      expect(singleEmailSignature).toBe(5); // researchData, prospectInfo, userPersona, tone, researchCriteria
      expect(callScriptSignature).toBe(4); // companyResearch, userPersona, researchCriteria, toneInstructions
      expect(linkedinSignature).toBe(4); // companyResearch, userPersona, researchCriteria, toneInstructions
      expect(cadenceSignature).toBe(5); // researchData, prospectInfo, userPersona, tone, researchCriteria
    });
  });

  describe('Cross-Prompt Consistency', () => {
    test('should maintain consistent tone integration across all prompts', () => {
      const testTone = 'Friendly & Casual';

      const prompts = [
        SINGLE_EMAIL_PROMPT(testData.companyResearch, testData.prospectInfo, testData.userPersona, testTone, testData.researchCriteria),
        CADENCE_EMAIL_PROMPT(testData.companyResearch, testData.prospectInfo, testData.userPersona, testTone, testData.researchCriteria)
      ];

      prompts.forEach(prompt => {
        expect(prompt).toContain(testTone);
      });
    });

    test('should reference company information consistently', () => {
      const prompts = [
        SINGLE_EMAIL_PROMPT(testData.companyResearch, testData.prospectInfo, testData.userPersona, testData.tone, testData.researchCriteria),
        CALL_SCRIPT_PROMPT(testData.companyResearch, testData.userPersona, testData.researchCriteria, testData.toneInstructions),
        LINKEDIN_INMAIL_PROMPT(testData.companyResearch, testData.userPersona, testData.researchCriteria, testData.toneInstructions),
        CADENCE_EMAIL_PROMPT(testData.companyResearch, testData.prospectInfo, testData.userPersona, testData.tone, testData.researchCriteria)
      ];

      prompts.forEach(prompt => {
        expect(prompt).toContain(testData.userPersona.company);
      });
    });
  });
});

// Performance and utility tests
describe('Prompt Performance and Utility', () => {

  test('should generate prompts efficiently', () => {
    const startTime = performance.now();

    // Generate all prompts
    SINGLE_EMAIL_PROMPT(testData.companyResearch, testData.prospectInfo, testData.userPersona, testData.tone, testData.researchCriteria);
    CALL_SCRIPT_PROMPT(testData.companyResearch, testData.userPersona, testData.researchCriteria, testData.toneInstructions);
    LINKEDIN_INMAIL_PROMPT(testData.companyResearch, testData.userPersona, testData.researchCriteria, testData.toneInstructions);
    CADENCE_EMAIL_PROMPT(testData.companyResearch, testData.prospectInfo, testData.userPersona, testData.tone, testData.researchCriteria);

    const endTime = performance.now();
    const duration = endTime - startTime;

    // All prompts should generate in under 100ms
    expect(duration).toBeLessThan(100);
  });

  test('should produce reasonable prompt lengths', () => {
    const singleEmailPrompt = SINGLE_EMAIL_PROMPT(
      testData.companyResearch,
      testData.prospectInfo,
      testData.userPersona,
      testData.tone,
      testData.researchCriteria
    );

    const callScriptPrompt = CALL_SCRIPT_PROMPT(
      testData.companyResearch,
      testData.userPersona,
      testData.researchCriteria,
      testData.toneInstructions
    );

    // Prompts should be substantial but not excessively long
    expect(singleEmailPrompt.length).toBeGreaterThan(1000);
    expect(singleEmailPrompt.length).toBeLessThan(10000);
    expect(callScriptPrompt.length).toBeGreaterThan(1000);
    expect(callScriptPrompt.length).toBeLessThan(8000);
  });
});