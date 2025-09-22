// src/utils/systemValidation.js - System health and validation utilities
import { config } from '../config/index.js';

export class SystemValidator {
  constructor() {
    this.validationResults = new Map();
    this.monitoringInterval = null;
  }

  /**
   * Validate the entire system configuration
   */
  validateSystem() {
    const results = {
      config: this.validateConfig(),
      models: this.validateModels(),
      api: this.validateApi(),
      ui: this.validateUi(),
      overall: true
    };

    results.overall = Object.values(results).every(result =>
      typeof result === 'boolean' ? result : result.valid
    );

    this.validationResults.set('system', results);
    return results;
  }

  /**
   * Validate configuration system
   */
  validateConfig() {
    try {
      const hasConfig = typeof config !== 'undefined';
      const hasGetModel = typeof config.getModel === 'function';
      const hasGetSafeModel = typeof config.getSafeModel === 'function';
      const hasValidators = typeof config.validators === 'object';

      const valid = hasConfig && hasGetModel && hasGetSafeModel && hasValidators;

      if (!valid) {
        console.error('❌ Configuration system validation failed:', {
          hasConfig,
          hasGetModel,
          hasGetSafeModel,
          hasValidators
        });
      }

      return { valid, issues: [] };
    } catch (error) {
      console.error('❌ Configuration system error:', error);
      return { valid: false, issues: [error.message] };
    }
  }

  /**
   * Validate model configurations
   */
  validateModels() {
    const issues = [];

    try {
      // Test research model
      const researchModel = config.getModel('research');
      if (!researchModel || typeof researchModel !== 'string') {
        issues.push('Invalid research model configuration');
      }

      // Test content model
      const contentModel = config.getModel('content');
      if (!contentModel || typeof contentModel !== 'string') {
        issues.push('Invalid content model configuration');
      }

      // Test model validation
      const isValidTest = config.isValidModel('test_model', 'content');
      const isValidReal = config.isValidModel(researchModel, 'research');

      if (typeof isValidTest !== 'boolean' || typeof isValidReal !== 'boolean') {
        issues.push('Model validation not working correctly');
      }

      // Test safe model fallback
      const fallbackModel = config.getSafeModel(null, 'content');
      if (!fallbackModel || fallbackModel === 'test_model') {
        issues.push('Safe model fallback not working');
      }

      const valid = issues.length === 0;

      if (!valid) {
        console.error('❌ Model validation failed:', issues);
      } else {
        console.log('✅ Model validation passed');
      }

      return { valid, issues };
    } catch (error) {
      console.error('❌ Model validation error:', error);
      return { valid: false, issues: [error.message] };
    }
  }

  /**
   * Validate API configuration
   */
  validateApi() {
    const issues = [];

    try {
      // Test endpoint configuration
      const generateEndpoint = config.getEndpoint('generate');
      const researchEndpoint = config.getEndpoint('research');

      if (!generateEndpoint || !generateEndpoint.startsWith('/')) {
        issues.push('Invalid generate endpoint configuration');
      }

      if (!researchEndpoint || !researchEndpoint.startsWith('/')) {
        issues.push('Invalid research endpoint configuration');
      }

      // Test API URL construction
      const generateUrl = config.getApiUrl('generate');
      const researchUrl = config.getApiUrl('research');

      if (!generateUrl || !generateUrl.startsWith('http')) {
        issues.push('Invalid generate URL construction');
      }

      if (!researchUrl || !researchUrl.startsWith('http')) {
        issues.push('Invalid research URL construction');
      }

      const valid = issues.length === 0;

      if (!valid) {
        console.error('❌ API validation failed:', issues);
      } else {
        console.log('✅ API validation passed');
      }

      return { valid, issues };
    } catch (error) {
      console.error('❌ API validation error:', error);
      return { valid: false, issues: [error.message] };
    }
  }

  /**
   * Validate UI configuration
   */
  validateUi() {
    const issues = [];

    try {
      // Test tone instructions
      const tones = config.getToneInstructions();
      if (!tones || typeof tones !== 'object') {
        issues.push('Invalid tone instructions configuration');
      }

      // Test feature flags
      const hasResearchHistory = config.isFeatureEnabled('researchHistory');
      const hasAnalytics = config.isFeatureEnabled('analytics');

      if (typeof hasResearchHistory !== 'boolean' || typeof hasAnalytics !== 'boolean') {
        issues.push('Feature flags not working correctly');
      }

      // Test limits
      const limits = config.getLimits();
      if (!limits || typeof limits !== 'object') {
        issues.push('Invalid limits configuration');
      }

      const valid = issues.length === 0;

      if (!valid) {
        console.error('❌ UI validation failed:', issues);
      } else {
        console.log('✅ UI validation passed');
      }

      return { valid, issues };
    } catch (error) {
      console.error('❌ UI validation error:', error);
      return { valid: false, issues: [error.message] };
    }
  }

  /**
   * Get system health report
   */
  getHealthReport() {
    const results = this.validateSystem();

    return {
      timestamp: new Date().toISOString(),
      status: results.overall ? 'healthy' : 'unhealthy',
      details: results,
      recommendations: this.generateRecommendations(results)
    };
  }

  /**
   * Generate recommendations based on validation results
   */
  generateRecommendations(results) {
    const recommendations = [];

    if (!results.config.valid) {
      recommendations.push('Check configuration system initialization');
    }

    if (!results.models.valid) {
      recommendations.push('Verify model configurations in settings page');
    }

    if (!results.api.valid) {
      recommendations.push('Check API endpoint configurations');
    }

    if (!results.ui.valid) {
      recommendations.push('Review UI feature configurations');
    }

    return recommendations;
  }

  /**
   * Run continuous monitoring (for development)
   */
  startMonitoring(interval = 30000) {
    if (import.meta.env.MODE !== 'development') {
      console.warn('System monitoring only available in development mode');
      return;
    }

    // Clear any existing interval to prevent memory leaks
    this.stopMonitoring();

    console.log('🔍 Starting system health monitoring...');

    this.monitoringInterval = setInterval(() => {
      const health = this.getHealthReport();

      if (health.status === 'unhealthy') {
        console.warn('⚠️ System health check failed:', health);
      } else {
        console.log('✅ System health check passed');
      }
    }, interval);
  }

  /**
   * Stop monitoring to prevent memory leaks
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      console.log('🛑 System health monitoring stopped');
    }
  }
}

// Create singleton instance
export const systemValidator = new SystemValidator();

// Run initial validation
if (import.meta.env.MODE === 'development') {
  const health = systemValidator.getHealthReport();
  console.log('🏥 Initial system health check:', health.status);

  if (health.status === 'unhealthy') {
    console.warn('⚠️ System issues detected:', health.recommendations);
  }

  // Start monitoring in development
  systemValidator.startMonitoring();
}

// Export for debugging
window.__SYSTEM_VALIDATOR__ = systemValidator;

// Global cleanup to prevent memory leaks when page unloads
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    systemValidator.stopMonitoring();
  });

  // Also cleanup on page visibility change (when user switches tabs)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Page is hidden, pause monitoring to save resources
      systemValidator.stopMonitoring();
    } else if (import.meta.env.MODE === 'development') {
      // Page is visible again, restart monitoring if in development
      systemValidator.startMonitoring();
    }
  });
}