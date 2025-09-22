#!/usr/bin/env node

// Simple prompt validation script
import fs from 'fs';
import path from 'path';

// Import all prompts
import { SINGLE_EMAIL_PROMPT } from './singleEmailPrompt.js';
import { CALL_SCRIPT_PROMPT } from './callScriptPrompt.js';
import { LINKEDIN_INMAIL_PROMPT } from './linkedinInMailPrompt.js';
import { CADENCE_EMAIL_PROMPT } from './cadenceEmailPrompt.js';

// Test data
const testData = {
  companyResearch: `TechCorp Inc. is a rapidly growing software company specializing in cloud-based solutions.
They recently secured $50M in Series C funding and are expanding their engineering team.
The company is facing challenges with developer productivity and code deployment processes.`,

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

function validatePrompt(prompt, type, requirements) {
  console.log(`\n🔍 Validating ${type} Prompt...`);

  const errors = [];
  const passed = [];

  // Check basic requirements
  requirements.forEach(req => {
    if (prompt.includes(req)) {
      passed.push(`✅ Contains: ${req}`);
    } else {
      errors.push(`❌ Missing: ${req}`);
    }
  });

  // Check 4-field integration
  const fields = ['productSolution', 'targetPersonas', 'valueFocus', 'competitiveContext'];
  fields.forEach(field => {
    const value = Array.isArray(testData.researchCriteria[field])
      ? testData.researchCriteria[field].join(', ')
      : testData.researchCriteria[field];

    if (prompt.includes(value)) {
      passed.push(`✅ ${field} integration`);
    } else {
      errors.push(`❌ ${field} integration missing`);
    }
  });

  // Check for common issues
  if (prompt.includes('${}')) {
    errors.push('❌ Contains template artifacts: ${}');
  }

  if (prompt.includes('undefined')) {
    errors.push('❌ Contains undefined values');
  }

  // Check length
  if (prompt.length < 500) {
    errors.push('❌ Prompt too short (< 500 chars)');
  } else {
    passed.push(`✅ Good length (${prompt.length} chars)`);
  }

  // Display results
  passed.forEach(msg => console.log(`  ${msg}`));
  errors.forEach(msg => console.log(`  ${msg}`));

  return {
    isValid: errors.length === 0,
    errors,
    passed: passed.length
  };
}

function runTests() {
  console.log('🚀 Starting Prompt Validation Tests...\n');

  const results = [];

  // Test Single Email Prompt
  const singleEmailPrompt = SINGLE_EMAIL_PROMPT(
    testData.companyResearch,
    testData.prospectInfo,
    testData.userPersona,
    testData.tone,
    testData.researchCriteria
  );

  results.push({
    type: 'Single Email',
    ...validatePrompt(singleEmailPrompt, 'Single Email', [
      '**YOUR CONTEXT:**',
      '**PROSPECT RESEARCH:**',
      '**CRITICAL OUTPUT FORMAT REQUIREMENTS:**',
      'Subject: [3-4 word subject',
      'Hi ${prospectInfo.name}',
      '3 paragraphs'
    ])
  });

  // Test Call Script Prompt
  const callScriptPrompt = CALL_SCRIPT_PROMPT(
    testData.companyResearch,
    testData.userPersona,
    testData.researchCriteria,
    testData.toneInstructions
  );

  results.push({
    type: 'Call Script',
    ...validatePrompt(callScriptPrompt, 'Call Script', [
      '=== CALL SCRIPT ===',
      '=== OPENING ===',
      '=== DISCOVERY QUESTIONS ===',
      '=== VALUE PROPOSITION ===',
      'Budget Concerns:',
      'natural language'
    ])
  });

  // Test LinkedIn InMail Prompt
  const linkedinPrompt = LINKEDIN_INMAIL_PROMPT(
    testData.companyResearch,
    testData.userPersona,
    testData.researchCriteria,
    testData.toneInstructions
  );

  results.push({
    type: 'LinkedIn InMail',
    ...validatePrompt(linkedinPrompt, 'LinkedIn InMail', [
      '=== LINKEDIN INMAIL ===',
      'Under 200 characters',
      'permission-based',
      '15-minute call',
      'Focus on "you/your"'
    ])
  });

  // Test Cadence Email Prompt
  const cadencePrompt = CADENCE_EMAIL_PROMPT(
    testData.companyResearch,
    testData.prospectInfo,
    testData.userPersona,
    testData.tone,
    testData.researchCriteria
  );

  results.push({
    type: 'Cadence Email',
    ...validatePrompt(cadencePrompt, 'Cadence Email', [
      '=== DAY 1: INTRODUCTION ===',
      '=== DAY 2: FOLLOW-UP (UNDER 50 WORDS) ===',
      '=== DAY 4: SOCIAL PROOF ===',
      '=== DAY 8: FINAL CHECK-IN ===',
      'under 50 words',
      'Progressive Engagement'
    ])
  });

  // Summary
  console.log('\n📊 Test Summary:');
  console.log('='.repeat(50));

  results.forEach(result => {
    const status = result.isValid ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} ${result.type}: ${result.passed} passed, ${result.errors.length} errors`);
  });

  const totalErrors = results.reduce((sum, r) => sum + r.errors.length, 0);
  const totalPassed = results.reduce((sum, r) => sum + r.passed, 0);

  console.log('\n📈 Overall Results:');
  console.log(`✅ Total Passed: ${totalPassed}`);
  console.log(`❌ Total Errors: ${totalErrors}`);

  if (totalErrors === 0) {
    console.log('\n🎉 All prompts are working correctly!');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some issues found. Please review the errors above.');
    process.exit(1);
  }
}

// Check if we're running this file directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests();
}

export { runTests, validatePrompt };