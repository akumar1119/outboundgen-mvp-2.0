#!/usr/bin/env node

/**
 * Agent Loader for OutboundGen MVP 2.0
 * 
 * This file makes it easy to load specialized agents in any Claude Code session.
 * Simply run: node load-agents.js or import('./load-agents.js')
 */

// Load the debug architect agent
const DebugArchitectAgent = require('./debug-architect.js');

// Create instances of all available agents
const agents = {
  debugArchitect: new DebugArchitectAgent(),
  
  // Add more agents here as you create them
  // example: codeReviewer: new CodeReviewerAgent(),
  // example: performanceAnalyzer: new PerformanceAnalyzerAgent(),
};

// Export functions for easy use
function getAgent(name) {
  return agents[name];
}

function getAllAgents() {
  return agents;
}

function getDebugArchitect() {
  return agents.debugArchitect;
}

// Create helper functions for common debugging tasks
function debugReactComponent(componentCode, context = {}) {
  return agents.debugArchitect.analyzeComponent(componentCode, context);
}

function debugError(error, code, context = {}) {
  return agents.debugArchitect.generateDebugStrategy(error, code, context);
}

function createDebugReport(error, code, context = {}) {
  const analysis = agents.debugArchitect.analyzeComponent(code, context);
  return agents.debugArchitect.createDebugReport(analysis, error, code);
}

// Export for CommonJS
module.exports = {
  agents,
  getAgent,
  getAllAgents,
  getDebugArchitect,
  debugReactComponent,
  debugError,
  createDebugReport,
  DebugArchitectAgent
};

// Make available globally for Claude Code
if (typeof global !== 'undefined') {
  global.OutboundGenAgents = {
    agents,
    getAgent,
    getAllAgents,
    getDebugArchitect,
    debugReactComponent,
    debugError,
    createDebugReport,
    DebugArchitectAgent
  };
  
  // Also add convenient shortcuts
  global.debugArchitect = getDebugArchitect();
  global.debugReact = debugReactComponent;
  global.debugError = debugError;
}

console.log('🚀 OutboundGen Agents loaded successfully!');
console.log('');
console.log('Available agents:');
console.log('- debugArchitect: Specialized React debugging');
console.log('');
console.log('Usage examples:');
console.log('- const agent = OutboundGenAgents.getDebugArchitect()');
console.log('- const analysis = OutboundGenAgents.debugReactComponent(componentCode)');
console.log('- const strategy = OutboundGenAgents.debugError(errorMessage, code)');
console.log('');
console.log('Global shortcuts available:');
console.log('- debugArchitect: Direct access to debug architect');
console.log('- debugReact: Quick component analysis');
console.log('- debugError: Quick error debugging');