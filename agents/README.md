# OutboundGen MVP 2.0 - Agent System

## Overview

This directory contains specialized debugging agents designed to help you debug and maintain the OutboundGen MVP 2.0 application. These agents are particularly useful for complex React debugging scenarios.

## Available Agents

### Debug Architect Agent (`debug-architect.js`)

A specialized agent for debugging complex React applications, particularly those with:
- Infinite render loops
- useEffect dependency issues  
- Context synchronization problems
- State management architectural flaws

**Features:**
- Component analysis for common React issues
- Error pattern recognition
- Debugging strategy generation
- Recommendation engine

## Quick Start

### Method 1: Direct Loading (Recommended for Claude Code)

```javascript
// Load all agents in your Claude Code session
const agents = require('./agents/load-agents.js');

// Use the debug architect
const analysis = agents.debugReactComponent(componentCode);
const strategy = agents.debugError(errorMessage, code);
```

### Method 2: Individual Agent Loading

```javascript
// Load just the debug architect
const DebugArchitectAgent = require('./agents/debug-architect.js');
const agent = new DebugArchitectAgent();

// Analyze a component
const analysis = agent.analyzeComponent(componentCode, context);
```

### Method 3: Global Shortcuts (After Loading)

```javascript
// After loading load-agents.js, you have global shortcuts:
const analysis = debugReactComponent(componentCode);
const strategy = debugError(errorMessage, code);
```

## Usage Examples

### Debugging React Components

```javascript
const componentCode = `
const MyComponent = () => {
  const [state, setState] = useState({});
  
  useEffect(() => {
    setState({ updated: true }); // Potential issue
  }, []); // Missing dependency
  
  return <div>{state.value}</div>;
};
`;

const analysis = debugReactComponent(componentCode);
console.log(analysis.issues);
console.log(analysis.recommendations);
```

### Debugging Specific Errors

```javascript
const errorMessage = "Cannot read properties of undefined (reading 'researchModel')";
const code = "const { state: { model: { researchModel } } } = useAppContext();";

const strategy = debugError(errorMessage, code);
console.log(strategy.steps);
console.log(strategy.patterns);
```

### Full Debug Report

```javascript
const report = createDebugReport(errorMessage, componentCode, context);
console.log(report.analysis);
console.log(report.nextSteps);
```

## Agent Capabilities

### Issue Detection
- **Infinite Render Loops**: Detects patterns that commonly cause infinite re-renders
- **useEffect Dependencies**: Identifies missing or incorrect dependencies
- **Context Problems**: Finds context structure and synchronization issues
- **State Management**: Analyzes reducer patterns and state updates

### Debugging Strategies
- **Error Analysis**: Breaks down error messages and suggests debugging steps
- **Pattern Recognition**: Identifies common React anti-patterns
- **Solution Generation**: Provides specific recommendations for each issue

### Severity Assessment
- **High**: Issues that will break the application
- **Medium**: Issues that may cause performance problems
- **Low**: Code quality and maintainability issues

## Making Agents Available in New Sessions

### Option 1: Auto-load (Recommended)

Add this to your project's `.claude.json` or create a startup script:

```json
{
  "scripts": {
    "start": "node agents/load-agents.js && react-scripts start"
  }
}
```

### Option 2: Manual Load

In any new Claude Code session, simply run:

```javascript
// Load agents
const agents = require('./agents/load-agents.js');

// Or use the shortcut
const { debugArchitect, debugReact, debugError } = require('./agents/load-agents.js');
```

### Option 3: Global Installation

To make agents available across projects, you can:

1. Add the agents directory to your global npm modules
2. Create a symbolic link in your project
3. Use a package.json script to load them

## Agent Development

### Creating New Agents

To create a new agent:

1. Create a new file in the `agents/` directory
2. Extend the base agent pattern
3. Add it to `load-agents.js`
4. Update the documentation

```javascript
// Example new agent
class MySpecializedAgent {
  constructor() {
    this.name = 'my-specialized-agent';
    this.description = 'Specialized for specific tasks';
  }
  
  analyze(code, context) {
    // Your analysis logic here
    return { issues: [], recommendations: [] };
  }
}

module.exports = MySpecializedAgent;
```

### Adding to Loader

```javascript
// In load-agents.js
const MySpecializedAgent = require('./my-specialized-agent.js');

const agents = {
  debugArchitect: new DebugArchitectAgent(),
  mySpecialized: new MySpecializedAgent(), // Add this
};
```

## Troubleshooting

### Common Issues

**Agent not found**: Ensure the path is correct and the file exists
**Context issues**: Make sure you're passing the correct context object
**Module errors**: Check that you're using the correct require/import syntax

**Debugging Tips:**
- Use console.log to verify agents are loaded
- Check the agents directory structure
- Verify file permissions and paths

## Contributing

When adding new agents:
1. Follow the existing code patterns
2. Add comprehensive documentation
3. Include usage examples
4. Test with various code scenarios
5. Update the main README

## License

This agent system is part of the OutboundGen MVP 2.0 project and follows the same license terms.