// src/utils/errorHandler.js
class ErrorHandler {
  constructor() {
    this.errorTypes = {
      NETWORK_ERROR: 'NETWORK_ERROR',
      API_ERROR: 'API_ERROR',
      VALIDATION_ERROR: 'VALIDATION_ERROR',
      TIMEOUT_ERROR: 'TIMEOUT_ERROR',
      RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
      AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
      UNKNOWN_ERROR: 'UNKNOWN_ERROR'
    };
  }

  // Classify and handle errors
  handleError(error, context = {}) {
    const classifiedError = this.classifyError(error);
    
    // Log error with context
    this.logError(classifiedError, context);
    
    // Track error metrics
    this.trackError(classifiedError);
    
    // Return user-friendly error message
    return this.getUserFriendlyMessage(classifiedError);
  }

  // Classify error type
  classifyError(error) {
    const errorMessage = error.message?.toLowerCase() || '';
    const errorName = error.name?.toLowerCase() || '';
    
    // Network errors
    if (errorMessage.includes('network') || 
        errorMessage.includes('fetch') ||
        errorName.includes('networkerror') ||
        errorName.includes('typeerror')) {
      return {
        type: this.errorTypes.NETWORK_ERROR,
        severity: 'high',
        message: 'Network connection error',
        originalError: error
      };
    }
    
    // Timeout errors
    if (errorMessage.includes('timeout') || 
        errorName.includes('timeouterror')) {
      return {
        type: this.errorTypes.TIMEOUT_ERROR,
        severity: 'medium',
        message: 'Request timeout',
        originalError: error
      };
    }
    
    // Rate limit errors
    if (errorMessage.includes('rate limit') || 
        errorMessage.includes('too many requests') ||
        error.message?.includes('429')) {
      return {
        type: this.errorTypes.RATE_LIMIT_ERROR,
        severity: 'medium',
        message: 'Rate limit exceeded',
        originalError: error
      };
    }
    
    // Authentication errors
    if (errorMessage.includes('unauthorized') ||
        errorMessage.includes('authentication') ||
        errorMessage.includes('api key') ||
        error.message?.includes('401')) {
      return {
        type: this.errorTypes.AUTHENTICATION_ERROR,
        severity: 'high',
        message: 'Authentication failed',
        originalError: error
      };
    }
    
    // Validation errors
    if (errorMessage.includes('validation') ||
        errorMessage.includes('invalid') ||
        errorName.includes('validationerror')) {
      return {
        type: this.errorTypes.VALIDATION_ERROR,
        severity: 'low',
        message: 'Validation error',
        originalError: error
      };
    }
    
    // API errors
    if (errorMessage.includes('api') ||
        errorName.includes('apierror') ||
        error.message?.includes('500')) {
      return {
        type: this.errorTypes.API_ERROR,
        severity: 'medium',
        message: 'API error',
        originalError: error
      };
    }
    
    // Unknown errors
    return {
      type: this.errorTypes.UNKNOWN_ERROR,
      severity: 'medium',
      message: 'An unexpected error occurred',
      originalError: error
    };
  }

  // Log error with context
  logError(classifiedError, context) {
    const timestamp = new Date().toISOString();
    
    console.error(
      `%cERROR: ${classifiedError.type} | Severity: ${classifiedError.severity} | Context: ${JSON.stringify(context)} | Time: ${timestamp}`,
      'color: #ef4444; font-weight: bold;'
    );
    
    console.error('Error details:', classifiedError.originalError);
  }

  // Track error metrics
  trackError(classifiedError) {
    try {
      const errorStats = JSON.parse(localStorage.getItem('outboundgen_error_stats') || '{}');
      
      errorStats[classifiedError.type] = (errorStats[classifiedError.type] || 0) + 1;
      errorStats.total = (errorStats.total || 0) + 1;
      errorStats.lastUpdated = new Date().toISOString();
      
      localStorage.setItem('outboundgen_error_stats', JSON.stringify(errorStats));
    } catch (e) {
      console.error('Error tracking error metrics:', e);
    }
  }

  // Get user-friendly error message
  getUserFriendlyMessage(classifiedError) {
    const messages = {
      [this.errorTypes.NETWORK_ERROR]: 'Network connection error. Please check your internet connection and try again.',
      [this.errorTypes.TIMEOUT_ERROR]: 'Request timed out. Please try again in a moment.',
      [this.errorTypes.RATE_LIMIT_ERROR]: 'Rate limit exceeded. Please wait a moment and try again.',
      [this.errorTypes.AUTHENTICATION_ERROR]: 'Authentication failed. Please check your API key configuration.',
      [this.errorTypes.VALIDATION_ERROR]: 'Invalid data provided. Please check your input and try again.',
      [this.errorTypes.API_ERROR]: 'Service error. Please try again later.',
      [this.errorTypes.UNKNOWN_ERROR]: 'An unexpected error occurred. Please try again.'
    };
    
    return {
      message: messages[classifiedError.type] || messages[this.errorTypes.UNKNOWN_ERROR],
      type: classifiedError.type,
      severity: classifiedError.severity
    };
  }

  // Get error statistics
  getErrorStats() {
    try {
      return JSON.parse(localStorage.getItem('outboundgen_error_stats') || '{}');
    } catch (e) {
      return {};
    }
  }

  // Clear error statistics
  clearErrorStats() {
    localStorage.removeItem('outboundgen_error_stats');
    console.log('Error statistics cleared');
  }
}

// Create singleton instance
const errorHandler = new ErrorHandler();
export default errorHandler;