# Prompt System Documentation

## Overview

This modular prompt system provides easy-to-edit, centralized prompt management for all sales outreach content generation types. The system uses a simplified 4-field research criteria approach for consistency and maintainability.

## Architecture

### File Structure
```
src/prompts/
├── index.js                    # Centralized exports and utilities
├── singleEmailPrompt.js        # Single email generation prompt
├── callScriptPrompt.js        # Call script generation prompt
├── linkedinInMailPrompt.js    # LinkedIn InMail generation prompt
├── cadenceEmailPrompt.js      # 6-email cadence generation prompt
└── README.md                   # This documentation
```

## 4-Field Research Criteria System

All prompts use a consistent 4-field research criteria structure:

1. **Product/Solution**: What you're selling or offering
2. **Target Personas**: Who you're targeting (roles, departments)
3. **Value Focus**: Primary benefits and value propositions
4. **Competitive Context**: Competitors and alternatives prospects consider

## Available Prompts

### 1. Single Email Prompt (`SINGLE_EMAIL_PROMPT`)

**File**: `singleEmailPrompt.js`
**Purpose**: Generate personalized single outreach emails
**Features**:
- 3-paragraph structure (Intro → Value → CTA)
- Under 150 words total
- Research-driven personalization
- Consultative, non-salesy tone

**Usage**:
```javascript
import { SINGLE_EMAIL_PROMPT } from '../prompts/index.js';

const prompt = SINGLE_EMAIL_PROMPT(
  researchData,      // Company research text
  prospectInfo,      // Prospect details (name, title, company)
  userPersona,       // User persona (name, role, company)
  tone,              // Communication style
  researchCriteria   // 4-field criteria object
);
```

### 2. Call Script Prompt (`CALL_SCRIPT_PROMPT`)

**File**: `callScriptPrompt.js`
**Purpose**: Generate natural language call scripts for sales calls
**Features**:
- Natural language format with section headers
- Structured sections: Opening, Discovery Questions, Value Proposition, Objection Handling, Closing
- Consultative approach focus
- Conversation-ready format

**Usage**:
```javascript
import { CALL_SCRIPT_PROMPT } from '../prompts/index.js';

const prompt = CALL_SCRIPT_PROMPT(
  companyResearch,   // Company research text
  userPersona,       // User persona details
  researchCriteria,  // 4-field criteria object
  toneInstructions   // Tone and style guidelines
);
```

### 3. LinkedIn InMail Prompt (`LINKEDIN_INMAIL_PROMPT`)

**File**: `linkedinInMailPrompt.js`
**Purpose**: Generate meeting-focused LinkedIn InMails
**Features**:
- Mobile-optimized (under 200 characters)
- Permission-based call-to-action
- "You/your" focused language
- Meeting booking oriented

**Usage**:
```javascript
import { LINKEDIN_INMAIL_PROMPT } from '../prompts/index.js';

const prompt = LINKEDIN_INMAIL_PROMPT(
  companyResearch,   // Company research text
  userPersona,       // User persona details
  researchCriteria,  // 4-field criteria object
  toneInstructions   // Tone and style guidelines
);
```

### 4. Cadence Email Prompt (`CADENCE_EMAIL_PROMPT`)

**File**: `cadenceEmailPrompt.js`
**Purpose**: Generate 6-email outreach sequences
**Features**:
- Progressive engagement across 6 emails
- Slip-by emails (Days 2 & 6) under 50 words
- Strategic timing and value building
- Natural conversation flow

**Email Structure**:
- **Day 1**: Introduction with relevance
- **Day 2**: Slip-by follow-up (under 50 words)
- **Day 4**: Social proof and meeting request
- **Day 5**: Value-add educational content
- **Day 6**: Slip-by reminder (under 50 words)
- **Day 8**: Final check-in with referral ask

**Usage**:
```javascript
import { CADENCE_EMAIL_PROMPT } from '../prompts/index.js';

const prompt = CADENCE_EMAIL_PROMPT(
  researchData,      // Company research text
  prospectInfo,      // Prospect details
  userPersona,       // User persona details
  tone,              // Communication style
  researchCriteria   // 4-field criteria object
);
```

## Centralized Exports

### Import Options

**Individual Imports**:
```javascript
import { SINGLE_EMAIL_PROMPT } from '../prompts/index.js';
import { CALL_SCRIPT_PROMPT } from '../prompts/index.js';
import { LINKEDIN_INMAIL_PROMPT } from '../prompts/index.js';
import { CADENCE_EMAIL_PROMPT } from '../prompts/index.js';
```

**Default Object Import**:
```javascript
import prompts from '../prompts/index.js';
// Use: prompts.singleEmail, prompts.callScript, etc.
```

**Convenience Exports**:
```javascript
import { PROMPTS, PROMPT_TYPES } from '../prompts/index.js';
// Use: PROMPTS.SINGLE_EMAIL, PROMPT_TYPES.SINGLE_EMAIL
```

**Helper Function**:
```javascript
import { getPrompt } from '../prompts/index.js';
const prompt = getPrompt(PROMPT_TYPES.SINGLE_EMAIL);
```

## Type Constants

```javascript
PROMPT_TYPES = {
  SINGLE_EMAIL: 'singleEmail',
  CALL_SCRIPT: 'callScript',
  LINKEDIN_INMAIL: 'linkedinInMail',
  CADENCE_EMAIL: 'cadenceEmail'
}
```

## Integration Guide

### 1. Using Prompts in Generation Functions

```javascript
import { SINGLE_EMAIL_PROMPT } from '../prompts/index.js';

async function generateEmail(researchData, prospectInfo, userPersona, tone, researchCriteria) {
  const prompt = SINGLE_EMAIL_PROMPT(researchData, prospectInfo, userPersona, tone, researchCriteria);
  const response = await callAIModel(prompt);
  return parseResponse(response);
}
```

### 2. Adding New Prompt Types

1. Create new file in `src/prompts/` following naming convention
2. Export prompt function with consistent signature
3. Add to `src/prompts/index.js` exports
4. Update type constants if needed
5. Add tests and documentation

### 3. Modifying Existing Prompts

Each prompt file is self-contained for easy editing:
- Update prompt text directly in the template literal
- Modify formatting rules and guidelines
- Adjust tone and style instructions
- Change output structure requirements

## Best Practices

### Prompt Design
- **Consistency**: All prompts use similar structure and 4-field integration
- **Natural Language**: Avoid JSON parsing when possible
- **Clear Instructions**: Provide explicit formatting requirements
- **Quality Focus**: Include guidelines for tone and personalization

### 4-Field Integration
- **Product/Solution**: Reference naturally throughout content
- **Target Personas**: Address appropriate roles and decision-makers
- **Value Focus**: Rotate benefits across multi-touch sequences
- **Competitive Context**: Differentiate where relevant

### Maintenance
- **Modular**: Each prompt type in separate file
- **Centralized**: Single import point for all prompts
- **Documented**: Clear usage examples and guidelines
- **Testable**: Consistent structure enables automated testing

## Migration from Legacy System

### Key Changes
- **Removed**: Embedded `SALES_AGNOSTIC_PROMPT_TEMPLATE` from `optimized_generation.js`
- **Added**: Modular prompt files with 4-field integration
- **Updated**: Enhanced prompt builder to support call scripts
- **Simplified**: Consistent 4-field criteria across all prompt types

### Backward Compatibility
The system maintains backward compatibility with existing data structures while encouraging migration to the 4-field system.

## Testing

### Manual Testing
```javascript
// Test prompt generation
const prompt = SINGLE_EMAIL_PROMPT(testData, testProspect, testPersona, testTone, testCriteria);
console.log(prompt);
```

### Automated Testing
Prompts can be tested by:
1. Verifying output structure matches requirements
2. Checking 4-field integration is working
3. Ensuring tone and style guidelines are followed
4. Validating formatting rules are applied

## Future Enhancements

### Planned Features
- **A/B Testing**: Multiple prompt variants for optimization
- **Performance Analytics**: Track prompt effectiveness
- **Dynamic Prompt Selection**: Choose prompts based on context
- **Custom Prompt Builder**: UI for creating custom prompts

### Extensibility
- **New Prompt Types**: Easy to add SMS, social media, etc.
- **Industry-Specific**: Vertical-specific prompt variations
- **Localization**: Multi-language prompt support
- **Integration**: CRM and marketing automation integration

## Support

For questions or issues with the prompt system:
1. Check this documentation
2. Review existing prompt files for patterns
3. Test with sample data
4. Contact development team for complex changes

---

**Last Updated**: September 20, 2025
**Version**: 2.0.0
**Maintainers**: Development Team