#!/usr/bin/env node

/**
 * Debug Architect Agent
 * 
 * A specialized agent for debugging complex React applications,
 * particularly those with infinite render loops, useEffect dependencies,
 * context synchronization issues, and state management problems.
 * 
 * Usage: 
 * - Import in your Claude Code session: import('./agents/debug-architect.js')
 * - Or require directly: require('./agents/debug-architect.js')
 */

class DebugArchitectAgent {
  constructor() {
    this.name = 'debug-architect';
    this.description = 'Specialized agent for debugging complex React applications';
    this.version = '1.0.0';
    this.patterns = this.initializePatterns();
  }

  initializePatterns() {
    return {
      // Common React issue patterns
      infiniteRender: {
        symptoms: ['infinite loop', 'infinite render', 'too many re-renders', 'maximum depth exceeded'],
        causes: ['useEffect dependency array', 'state updates in render', 'circular dependencies'],
        solutions: ['useCallback/useMemo', 'proper dependency management', 'state lifting']
      },
      useEffectIssues: {
        symptoms: ['useEffect dependency', 'cleanup function', 'missing dependency', 'stale closure'],
        causes: ['incorrect dependency arrays', 'missing cleanup', 'state mutation in effects'],
        solutions: ['review dependency arrays', 'add cleanup functions', 'use functional updates']
      },
      contextProblems: {
        symptoms: ['context synchronization', 'provider issues', 'consumer not updating', 'state not propagating'],
        causes: ['context structure issues', 'memoization problems', 'selector patterns'],
        solutions: ['context splitting', 'useContext optimization', 'custom hooks']
      },
      stateManagement: {
        symptoms: ['state management', 'reducer issues', 'action dispatch', 'state not updating'],
        causes: ['immutable updates', 'action types', 'reducer logic', 'state structure'],
        solutions: ['immutable patterns', 'action type constants', 'reducer composition']
      }
    };
  }

  /**
   * Analyze a React component for potential issues
   */
  analyzeComponent(componentCode, context = {}) {
    const analysis = {
      issues: [],
      recommendations: [],
      patterns: [],
      severity: 'low'
    };

    // Check for common patterns
    if (this.hasInfiniteRenderRisk(componentCode)) {
      analysis.issues.push({
        type: 'infinite-render',
        severity: 'high',
        description: 'Potential infinite render loop detected',
        code: this.extractProblematicCode(componentCode, 'render-loop')
      });
    }

    if (this.hasUseEffectIssues(componentCode)) {
      analysis.issues.push({
        type: 'useeffect-dependency',
        severity: 'medium',
        description: 'Potential useEffect dependency issues',
        code: this.extractProblematicCode(componentCode, 'useeffect')
      });
    }

    if (this.hasContextIssues(componentCode, context)) {
      analysis.issues.push({
        type: 'context-synchronization',
        severity: 'medium',
        description: 'Potential context synchronization issues',
        code: this.extractProblematicCode(componentCode, 'context')
      });
    }

    // Generate recommendations
    analysis.recommendations = this.generateRecommendations(analysis.issues);
    analysis.severity = this.calculateSeverity(analysis.issues);

    return analysis;
  }

  /**
   * Check for infinite render risks
   */
  hasInfiniteRenderRisk(code) {
    // Check for patterns that commonly cause infinite renders
    const riskyPatterns = [
      /setState.*\(\s*[^,)]+[^,)]*\)/g, // setState with complex objects
      /useEffect.*\(\s*\(\)\s*=>.*setState/s, // setState in useEffect without proper deps
      /const.*=.*useState.*\(\);.*\n.*\1.*=/g, // state that depends on itself
      /useMemo.*\(\s*\(\)\s*=>.*useState/s // useState inside useMemo
    ];

    return riskyPatterns.some(pattern => pattern.test(code));
  }

  /**
   * Check for useEffect dependency issues
   */
  hasUseEffectIssues(code) {
    const useEffectPattern = /useEffect\s*\(\s*\([^)]*\)\s*=>\s*{([^}]+)}\s*,\s*\[([^\]]*)\]\s*\)/g;
    const matches = code.matchAll(useEffectPattern);
    
    for (const match of matches) {
      const effectBody = match[1];
      const dependencies = match[2];
      
      // Check for state setters without proper dependencies
      if (effectBody.includes('setState') && !dependencies.includes('setState')) {
        return true;
      }
      
      // Check for complex objects in dependencies
      if (dependencies.includes('{}') || dependencies.includes('[]')) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Check for context-related issues
   */
  hasContextIssues(code, context) {
    // Check for context destructuring mismatches
    const destructuringPattern = /state:\s*{([^}]+)}/g;
    const matches = code.matchAll(destructuringPattern);
    
    for (const match of matches) {
      const destructuredProps = match[1];
      
      // Check for common context structure issues
      if (destructuredProps.includes('model') && context.models) {
        return true; // Potential model vs models mismatch
      }
    }
    
    return false;
  }

  /**
   * Extract problematic code sections
   */
  extractProblematicCode(code, type) {
    const lines = code.split('\n');
    const problematicLines = [];
    
    switch (type) {
      case 'render-loop':
        lines.forEach((line, index) => {
          if (line.includes('setState') || line.includes('useEffect')) {
            problematicLines.push(`${index + 1}: ${line.trim()}`);
          }
        });
        break;
      case 'useeffect':
        lines.forEach((line, index) => {
          if (line.includes('useEffect')) {
            problematicLines.push(`${index + 1}: ${line.trim()}`);
            // Include next few lines for context
            for (let i = 1; i <= 3 && index + i < lines.length; i++) {
              problematicLines.push(`${index + i + 1}: ${lines[index + i].trim()}`);
            }
          }
        });
        break;
      case 'context':
        lines.forEach((line, index) => {
          if (line.includes('state:') || line.includes('useAppContext')) {
            problematicLines.push(`${index + 1}: ${line.trim()}`);
          }
        });
        break;
    }
    
    return problematicLines.join('\n');
  }

  /**
   * Generate recommendations based on issues found
   */
  generateRecommendations(issues) {
    const recommendations = [];
    
    issues.forEach(issue => {
      switch (issue.type) {
        case 'infinite-render':
          recommendations.push({
            priority: 'high',
            action: 'Review useEffect dependency arrays',
            description: 'Ensure all state setters and external values are properly included in dependency arrays'
          });
          recommendations.push({
            priority: 'high',
            action: 'Use useCallback/useMemo',
            description: 'Wrap callback functions and computed values in useCallback/useMemo to prevent unnecessary re-renders'
          });
          break;
        case 'useeffect-dependency':
          recommendations.push({
            priority: 'medium',
            action: 'Fix useEffect dependencies',
            description: 'Include all dependencies used in the effect, or use useCallback to memoize functions'
          });
          break;
        case 'context-synchronization':
          recommendations.push({
            priority: 'medium',
            action: 'Verify context structure',
            description: 'Ensure destructuring matches the actual context provider structure'
          });
          break;
      }
    });
    
    return recommendations;
  }

  /**
   * Calculate overall severity
   */
  calculateSeverity(issues) {
    if (issues.some(issue => issue.severity === 'high')) {
      return 'high';
    }
    if (issues.some(issue => issue.severity === 'medium')) {
      return 'medium';
    }
    return 'low';
  }

  /**
   * Generate a debugging strategy for a given error
   */
  generateDebugStrategy(error, code, context = {}) {
    const strategy = {
      error,
      steps: [],
      patterns: [],
      estimatedTime: '15-30 minutes'
    };

    // Analyze error type
    if (error.includes('undefined') && error.includes('reading')) {
      strategy.steps.push(
        '1. Identify the undefined property access',
        '2. Check context/state structure',
        '3. Verify destructuring patterns',
        '4. Add null checks where appropriate'
      );
      strategy.patterns.push('undefined-property-access');
    }

    if (error.includes('infinite') || error.includes('loop')) {
      strategy.steps.push(
        '1. Locate the render cycle',
        '2. Check useEffect dependencies',
        '3. Look for state updates in render',
        '4. Add memoization where needed'
      );
      strategy.patterns.push('infinite-render-loop');
    }

    if (error.includes('context')) {
      strategy.steps.push(
        '1. Verify context provider structure',
        '2. Check consumer implementation',
        '3. Review memoization patterns',
        '4. Test context value updates'
      );
      strategy.patterns.push('context-issues');
    }

    return strategy;
  }

  /**
   * Create a debugging report
   */
  createDebugReport(analysis, error, code) {
    return {
      timestamp: new Date().toISOString(),
      error,
      analysis,
      recommendations: analysis.recommendations,
      nextSteps: this.generateDebugStrategy(error, code),
      patterns: this.patterns
    };
  }
}

// Export the agent
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DebugArchitectAgent;
}

if (typeof window !== 'undefined') {
  window.DebugArchitectAgent = DebugArchitectAgent;
}

// For ES6 modules
if (typeof exports !== 'undefined') {
  exports.default = DebugArchitectAgent;
  exports.DebugArchitectAgent = DebugArchitectAgent;
}

// Export as a function for easy use in Claude Code
function createDebugArchitect() {
  return new DebugArchitectAgent();
}

// Make it available globally for Claude Code
globalThis.DebugArchitect = createDebugArchitect();

// Also export for CommonJS
if (typeof global !== 'undefined') {
  global.DebugArchitectAgent = DebugArchitectAgent;
}

console.log('Debug Architect Agent loaded successfully');
console.log('Usage: const agent = new DebugArchitectAgent()');
console.log('Or: const agent = DebugArchitect()');