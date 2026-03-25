# Agent Onboarding Guide

## Purpose
Quick start guide for new agents working on Outboundgen MVP 2.0 project. Get productive within 5 minutes by following this onboarding checklist.

## Quick Start Checklist

### First 5 Minutes (Essential)
- [ ] Read `PROJECT_OVERVIEW.md` - Understand project structure
- [ ] Read `AGENT_ONBOARDING.md` - This file (current file)
- [ ] Check `CONTEXT_INDEX.md` - Find relevant context files
- [ ] Identify your role-specific context files
- [ ] Read role-specific context files

### Next 5-10 Minutes (Role-Specific)
- [ ] Read relevant context files for your role
- [ ] Review key architectural patterns
- [ ] Understand component organization
- [ ] Know API contracts (if working with APIs)
- [ ] Review state management patterns

### Before Starting Work
- [ ] Review all relevant context files
- [ ] Check existing patterns and conventions
- [ ] Identify files you'll be working with
- [ ] Understand integration points
- [ ] Know error handling patterns

## Essential Files to Understand

### Must Read First
1. **`PROJECT_OVERVIEW.md`** - Start here, always read this first
   - Project structure and overview
   - Technology stack
   - Entry points
   - Critical files list

2. **`CONTEXT_INDEX.md`** - Quick reference to all context
   - What context files exist
   - When to use each file
   - Cross-references between files

### Role-Specific Files

#### For Orchestrator (Jarvis)
- **ALL CONTEXT FILES** - Need to understand everything
- **AGENT_ONBOARDING.md** - Onboarding guide
- **agent-communication-protocol.md** - Communication rules
- **agent-handoff-checklist.md** - Handoff process

#### For Architect (Iron Man)
- **ARCHITECTURE.md** - System architecture and design patterns
- **API_CONTRACTS.md** - API endpoints and contracts
- **STATE_MANAGEMENT.md** - State management patterns
- **COMPONENT_PATTERNS.md** - Component organization

#### For Designer (Vision)
- **COMPONENT_PATTERNS.md** - Component organization and patterns
- **ARCHITECTURE.md** - System architecture for integration
- **STATE_MANAGEMENT.md** - State management in components
- **PROJECT_OVERVIEW.md** - Project structure

#### For Backend Dev (Friday)
- **API_CONTRACTS.md** - All API endpoints documented
- **ARCHITECTURE.md** - API integration points
- **AUTHENTICATION_FLOW.md** - Authentication system
- **TESTING_STRATEGY.md** - API testing patterns

#### For Frontend Dev (Spiderman)
- **COMPONENT_PATTERNS.md** - Component patterns and organization
- **STATE_MANAGEMENT.md** - State management patterns
- **API_CONTRACTS.md** - API integration patterns
- **TESTING_STRATEGY.md** - Component testing patterns

#### For QA Engineer (Shuri)
- **TESTING_STRATEGY.md** - Testing patterns and strategies
- **API_CONTRACTS.md** - API endpoints to test
- **COMPONENT_PATTERNS.md** - Component testing
- **ARCHITECTURE.md** - System architecture for integration tests

#### For Code Reviewer (Black Panther)
- **REVIEW_TEMPLATES.md** - Review templates and checkpoints
- **COMPONENT_PATTERNS.md** - Component patterns to review against
- **ARCHITECTURE.md** - Architecture compliance to review
- **API_CONTRACTS.md** - API contracts to review

#### For Researcher (Doctor Strange)
- **ARCHITECTURE.md** - System architecture for exploration
- **COMPONENT_PATTERNS.md** - Component patterns to understand
- **PROJECT_OVERVIEW.md** - Overall project structure
- **All context files** - Comprehensive understanding needed

## How to Explore Codebase

### Using Glob Tool
**Purpose**: Find files by pattern matching
**Examples**:
```
Find all component files:
Glob: src/components/*.jsx

Find all API files:
Glob: src/api/*.js

Find all test files:
Glob: src/**/__tests__/*.test.*
```

### Using Grep Tool
**Purpose**: Search for specific code patterns
**Examples**:
```
Search for useState usage:
Grep: "useState" --type js --type jsx

Search for API endpoints:
Grep: "apiCall" --type js

Search for context usage:
Grep: "useContext" --type jsx
```

### Following Import Chains
**Purpose**: Understand dependencies and relationships
**Process**:
1. Start with entry point (`src/App.jsx`)
2. Follow imports to understand components
3. Follow context imports to understand state
4. Follow API imports to understand backend
5. Map out the dependency graph

### Reading Component Files
**Purpose**: Understand component structure and patterns
**Process**:
1. Start with main components (App.jsx, ResearchCriteria.jsx)
2. Read component implementation
3. Note patterns used (hooks, state, props)
4. Identify similar components for consistency

### Understanding Data Flow
**Purpose**: Track how data moves through system
**Process**:
1. Find component where data originates
2. Follow state updates through context
3. Trace API calls and responses
4. Understand persistence to localStorage

## How to Reference Context Files

### General Approach
1. **Always check CONTEXT_INDEX.md first** - Find relevant files
2. **Read PROJECT_OVERVIEW.md** - Get high-level understanding
3. **Read role-specific context** - Deep dive into your area
4. **Cross-reference between files** - Connect related concepts

### Context File Selection
```
Task Type                              → Primary Context
─────────────────────────────────────────────────────────────
Architecture Planning                   → ARCHITECTURE.md + PROJECT_OVERVIEW.md
Component Development                 → COMPONENT_PATTERNS.md + STATE_MANAGEMENT.md
API Integration                       → API_CONTRACTS.md + ARCHITECTURE.md
Authentication Work                   → AUTHENTICATION_FLOW.md + API_CONTRACTS.md
Testing and Quality                  → TESTING_STRATEGY.md + COMPONENT_PATTERNS.md
Code Review                          → REVIEW_TEMPLATES.md + COMPONENT_PATTERNS.md
Codebase Exploration                   → All context files
```

### Context Reading Checklist
Before any task:
- [ ] Check CONTEXT_INDEX.md for relevant files
- [ ] Read PROJECT_OVERVIEW.md (always)
- [ ] Read role-specific context files
- [ ] Note cross-references between files
- [ ] Identify patterns to follow

## How to Work with Other Agents

### Communication Protocol
**Model**: Corporate Communication Model
**Direct Communication**: Agents can communicate directly for work
**Orchestrator Involvement**: Only for approvals and decisions
**Example**:
```
Spiderman (Frontend Dev) communicates directly with:
- Friday (Backend Dev) - For API contracts and integration
- Iron Man (Architect) - For architecture questions
- Vision (Designer) - For UI/UX coordination

Spiderman communicates with Orchestrator (Jarvis) for:
- Task delegation
- Progress updates
- Approval requests
- Handoff completion
```

### Handoff Process
**Checklist**: Complete Universal Knowledge Sharing before handoff
**Process**:
1. Complete your work
2. Document any new patterns discovered
3. Update relevant context files
4. Update CONTEXT_INDEX.md if needed
5. Log handoff in agent-communication-log.md
6. Notify Orchestrator of completion
7. Provide deliverable with clear summary

### Collaboration Guidelines
- **Be Explicit**: Clearly state what you're delivering
- **Provide Context**: Include background and constraints
- **Reference Files**: List all files modified
- **Document Decisions**: Explain why you made certain choices
- **Flag Issues**: Clearly identify any blockers or concerns

## Common Patterns and Conventions

### File Naming
- **Components**: PascalCase (PersonaCriteria.jsx)
- **Utilities**: camelCase (api.js, sharedConstants.js)
- **Hooks**: camelCase with 'use' prefix (useUserPersona)
- **Contexts**: PascalCase with 'Context' suffix (AppContext.jsx)
- **Tests**: Same as file with '.test' extension (ComponentName.test.jsx)

### Code Organization
- **Group by Function**: Related files in same directory
- **Clear Separation**: Components, API, Utils, Hooks separate
- **Logical Grouping**: UI components in `components/ui/`
- **Consistent Structure**: Same pattern across directories

### State Management
- **Context-based**: Use React Context for global state
- **Local State**: Use useState for component-local state
- **Auto-save**: State changes automatically saved to localStorage
- **Clear Updates**: Use dispatch actions for state changes

### Component Patterns
- **Controlled Components**: Parent controls state via props
- **Validation**: Props-based validation with error display
- **Loading States**: Show loading indicators during async operations
- **Error Handling**: Catch and display errors gracefully
- **Reusable UI**: Use components from `components/ui/`

### API Integration
- **Centralized API**: Use `src/utils/api.js` for all API calls
- **Auth Injection**: Automatic JWT token in headers
- **Error Handling**: Consistent error categorization
- **Logging**: Log API requests and responses

### Code Style
- **Modern React**: Use hooks, avoid class components
- **Arrow Functions**: Use arrow functions for callbacks
- **Destructuring**: Use object/array destructuring for clarity
- **Template Literals**: Use backticks for multi-line strings
- **Consistent Indentation**: 2 spaces for JSX/JS

## Quick Reference by Task Type

### Architecture Tasks
**Context Files**: ARCHITECTURE.md, PROJECT_OVERVIEW.md
**Key Sections**: System architecture, component hierarchy, data flow
**Focus**: Design patterns, integration points, scalability

### Component Development Tasks
**Context Files**: COMPONENT_PATTERNS.md, STATE_MANAGEMENT.md
**Key Sections**: Component organization, props conventions, state patterns
**Focus**: Reusable components, controlled patterns, hooks

### API Integration Tasks
**Context Files**: API_CONTRACTS.md, AUTHENTICATION_FLOW.md
**Key Sections**: All endpoints, request/response formats, auth requirements
**Focus**: Error handling, rate limiting, token management

### Testing Tasks
**Context Files**: TESTING_STRATEGY.md, COMPONENT_PATTERNS.md
**Key Sections**: Testing patterns, organization, mocking strategies
**Focus**: Coverage goals, integration testing, accessibility

### Code Review Tasks
**Context Files**: REVIEW_TEMPLATES.md, COMPONENT_PATTERNS.md, ARCHITECTURE.md
**Key Sections**: Review templates, pattern compliance, architecture review
**Focus**: Code quality, best practices, security

### Debugging Tasks
**Context Files**: All relevant context files based on issue area
**Key Sections**: Architecture, component patterns, API contracts, state management
**Focus**: Understanding system behavior, data flow, error handling

### Codebase Exploration Tasks
**Context Files**: All context files
**Key Sections**: Comprehensive understanding
**Focus**: File structure, dependencies, patterns, integration points

## Onboarding Checklist

### Complete Before Starting First Task
- [ ] Read PROJECT_OVERVIEW.md
- [ ] Read AGENT_ONBOARDING.md
- [ ] Check CONTEXT_INDEX.md
- [ ] Identify role-specific context files
- [ ] Read role-specific context files
- [ ] Understand key architectural patterns
- [ ] Know component organization
- [ ] Understand state management
- [ ] Know API contracts (if applicable)
- [ ] Review testing strategies (if applicable)

### Complete During First Week
- [ ] Explore key components in your area
- [ ] Understand existing patterns
- [ ] Follow at least one full workflow
- [ ] Document any new patterns discovered
- [ ] Share discoveries with team
- [ ] Update relevant context files
- [ ] Provide feedback on onboarding process

## Troubleshooting Onboarding Issues

### If You Can't Find Information
1. **Check CONTEXT_INDEX.md** - Look for related topics
2. **Use Glob/Grep tools** - Search codebase directly
3. **Ask Orchestrator** - Request guidance on where to find information
4. **Explore similar components** - Look at related files for patterns

### If Context Seems Outdated
1. **Verify file dates** - Check when files were last updated
2. **Check codebase** - Verify if code matches documentation
3. **Update context** - Document discrepancies
4. **Notify team** - Share outdated information discovery

### If Patterns Don't Make Sense
1. **Check multiple sources** - Verify against other context files
2. **Look at actual code** - See what's implemented
3. **Ask relevant agents** - Clarify with agents in that area
4. **Document the issue** - Record for future reference

## Success Indicators

### Onboarding Complete When
- You can locate relevant files quickly
- You understand the project structure
- You know patterns and conventions to follow
- You can start work within 5 minutes
- You know which context files to reference
- You understand your role's responsibilities

### First Week Complete When
- You've completed tasks following established patterns
- You've collaborated with other agents effectively
- You've documented any new discoveries
- You've updated relevant context files
- You've provided feedback on the onboarding process

## When to Read This File

**Agents should read this file when:**
- ✅ **Starting work on this project** - Essential first step
- ✅ **New to this codebase** - Get started quickly
- ✅ **Unsure where to find information** - Use exploration strategies
- ✅ **First week on project** - Establish productive patterns

**Essential for**: ALL agents (especially new agents)

## Cross-References

- **CONTEXT_INDEX.md** - Quick reference to all context files
- **PROJECT_OVERVIEW.md** - Project structure and overview
- **agent-communication-protocol.md** - How to work with other agents
- **agent-handoff-checklist.md** - Handoff process and knowledge sharing

---
*Agent Onboarding Guide - Quick start guide for new agents on Outboundgen MVP 2.0*
