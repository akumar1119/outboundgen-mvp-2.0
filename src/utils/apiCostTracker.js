// src/utils/apiCostTracker.js
class APICostTracker {
  constructor() {
    this.sessionData = this.loadSessionData();
    this.callHistory = [];
    // Load model info dynamically from configuration
    this.loadModelInfo();
  }

  loadModelInfo() {
    this.modelInfo = {};

    // Try to load from models.json configuration
    try {
      if (typeof window !== 'undefined') {
        // For browser environment, try to fetch models.json
        fetch('/models.json')
          .then(response => response.json())
          .then(data => {
            if (data.availableModels) {
              data.availableModels.forEach(model => {
                this.modelInfo[model.value] = {
                  name: model.name
                };
              });
            }
          })
          .catch(error => {
            console.warn('Could not load models.json, using fallback:', error);
            this.useFallbackModelInfo();
          });
      } else {
        this.useFallbackModelInfo();
      }
    } catch (error) {
      this.useFallbackModelInfo();
    }
  }

  useFallbackModelInfo() {
    this.modelInfo = {
      'deepseek/deepseek-r1': {
        name: 'DeepSeek R1'
      },
      'perplexity/sonar': {
        name: 'Perplexity Sonar'
      },
      'perplexity/sonar-pro': {
        name: 'Perplexity Sonar Pro'
      },
      'perplexity/sonar-deep-research': {
        name: 'Perplexity Sonar Deep Research'
      },
      'qwen/qwen3-vl-235b-a22b-instruct': {
        name: 'Qwen3 VL 235B'
      },
      'meta-llama/llama-3.3-70b-instruct:free': {
        name: 'Llama 3.3 70B'
      }
    };
  }

  loadSessionData() {
    try {
      const data = localStorage.getItem('outboundgen_api_tracker');
      return data ? JSON.parse(data) : {
        sessionId: this.generateSessionId(),
        startTime: Date.now(),
        totalCalls: 0,
        successfulCalls: 0,
        failedCalls: 0,
        totalInputTokens: 0,
        totalOutputTokens: 0,
        totalTokens: 0,
        callsByModel: {},
        callsByEndpoint: {},
        reliabilityByModel: {}
      };
    } catch (error) {
      console.error('Error loading session data:', error);
      return this.getDefaultSessionData();
    }
  }

  getDefaultSessionData() {
    return {
      sessionId: this.generateSessionId(),
      startTime: Date.now(),
      totalCalls: 0,
      successfulCalls: 0,
      failedCalls: 0,
      totalInputTokens: 0,
      totalOutputTokens: 0,
      totalTokens: 0,
      callsByModel: {},
      callsByEndpoint: {},
      reliabilityByModel: {}
    };
  }

  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  saveSessionData() {
    try {
      localStorage.setItem('outboundgen_api_tracker', JSON.stringify(this.sessionData));
    } catch (error) {
      console.error('Error saving session data:', error);
    }
  }

  // Simple token estimation (in a real implementation, use a proper tokenizer)
  estimateTokens(text) {
    if (!text) return 0;

    // If the text is in the format [operation_input] or [operation_output],
    // it's a placeholder and we should return a reasonable estimate
    if (text.startsWith('[') && text.endsWith(']')) {
      return 100; // Reasonable estimate for generation operations
    }

    // Rough estimate: 1 token ≈ 4 characters for English text
    return Math.ceil(text.length / 4);
  }

  logAPICall(endpoint, model, prompt, response, success = true, error = null) {
    const timestamp = Date.now();
    const inputTokens = this.estimateTokens(prompt);
    const outputTokens = response ? this.estimateTokens(response) : 0;
    const totalTokens = inputTokens + outputTokens;
    
    const modelDisplayName = this.modelInfo[model]?.name || model;
    
    const callRecord = {
      timestamp,
      endpoint,
      model,
      modelDisplayName,
      inputTokens,
      outputTokens,
      totalTokens,
      success,
      error: error ? error.message : null,
      duration: 0 // Will be set if timing info is available
    };
    
    // Update session data
    this.sessionData.totalCalls++;
    if (success) {
      this.sessionData.successfulCalls++;
    } else {
      this.sessionData.failedCalls++;
    }
    
    this.sessionData.totalInputTokens += inputTokens;
    this.sessionData.totalOutputTokens += outputTokens;
    this.sessionData.totalTokens += totalTokens;
    
    // Update by model
    if (!this.sessionData.callsByModel[model]) {
      this.sessionData.callsByModel[model] = {
        count: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        successful: 0,
        failed: 0
      };
    }
    
    this.sessionData.callsByModel[model].count++;
    this.sessionData.callsByModel[model].inputTokens += inputTokens;
    this.sessionData.callsByModel[model].outputTokens += outputTokens;
    this.sessionData.callsByModel[model].totalTokens += totalTokens;
    
    if (success) {
      this.sessionData.callsByModel[model].successful++;
    } else {
      this.sessionData.callsByModel[model].failed++;
    }
    
    // Update by endpoint
    if (!this.sessionData.callsByEndpoint[endpoint]) {
      this.sessionData.callsByEndpoint[endpoint] = {
        count: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        successful: 0,
        failed: 0
      };
    }
    
    this.sessionData.callsByEndpoint[endpoint].count++;
    this.sessionData.callsByEndpoint[endpoint].inputTokens += inputTokens;
    this.sessionData.callsByEndpoint[endpoint].outputTokens += outputTokens;
    this.sessionData.callsByEndpoint[endpoint].totalTokens += totalTokens;
    
    if (success) {
      this.sessionData.callsByEndpoint[endpoint].successful++;
    } else {
      this.sessionData.callsByEndpoint[endpoint].failed++;
    }
    
    // Update reliability tracking
    if (!this.sessionData.reliabilityByModel[model]) {
      this.sessionData.reliabilityByModel[model] = {
        totalCalls: 0,
        successfulCalls: 0,
        reliabilityRate: 0
      };
    }
    
    this.sessionData.reliabilityByModel[model].totalCalls++;
    if (success) {
      this.sessionData.reliabilityByModel[model].successfulCalls++;
    }
    this.sessionData.reliabilityByModel[model].reliabilityRate = 
      (this.sessionData.reliabilityByModel[model].successfulCalls / 
       this.sessionData.reliabilityByModel[model].totalCalls) * 100;
    
    // Add to call history
    this.callHistory.push(callRecord);
    
    // Keep only last 100 calls in history
    if (this.callHistory.length > 100) {
      this.callHistory = this.callHistory.slice(-100);
    }
    
    // Save session data
    this.saveSessionData();
    
    // Log to console with visual indicators
    this.logToConsole(callRecord);
    
    return callRecord;
  }

  logToConsole(callRecord) {
    const { 
      endpoint, 
      modelDisplayName, 
      inputTokens, 
      outputTokens, 
      totalTokens, 
      success, 
      error 
    } = callRecord;
    
    const statusIcon = success ? '✅' : '❌';
    const statusColor = success ? 'color: #4ade80' : 'color: #f87171';
    
    console.log(
      `%c${statusIcon} API Call: ${endpoint} | Model: ${modelDisplayName} | Tokens: ${inputTokens}↓/${outputTokens}↑ | Total: ${totalTokens}`,
      `${statusColor}; font-weight: bold;`
    );
    
    if (error) {
      console.log(
        `%c❌ Error: ${error}`,
        'color: #f87171; font-weight: bold;'
      );
    }
  }

  logGenerationAttempt(endpoint, model, prompt, response, success = true, error = null) {
    return this.logAPICall(endpoint, model, prompt, response, success, error);
  }

  getSessionSummary() {
    const { 
      sessionId, 
      startTime, 
      totalCalls, 
      successfulCalls, 
      failedCalls, 
      totalInputTokens,
      totalOutputTokens,
      totalTokens,
      callsByModel,
      callsByEndpoint,
      reliabilityByModel
    } = this.sessionData;
    
    const sessionDuration = Date.now() - startTime;
    const sessionDurationMinutes = (sessionDuration / 60000).toFixed(2);
    
    const reliabilityRate = totalCalls > 0 ? (successfulCalls / totalCalls * 100).toFixed(2) : 0;
    
    return {
      sessionId,
      sessionDuration,
      sessionDurationMinutes,
      totalCalls,
      successfulCalls,
      failedCalls,
      reliabilityRate,
      totalInputTokens,
      totalOutputTokens,
      totalTokens,
      callsByModel,
      callsByEndpoint,
      reliabilityByModel
    };
  }

  printSessionSummary() {
    const summary = this.getSessionSummary();
    
    console.log(
      `%c=== OutboundGen API Session Summary ===`,
      'color: #60a5fa; font-weight: bold; font-size: 14px;'
    );
    
    console.log(
      `%cSession ID: ${summary.sessionId}`,
      'color: #d1d5db;'
    );
    
    console.log(
      `%cDuration: ${summary.sessionDurationMinutes} minutes`,
      'color: #d1d5db;'
    );
    
    console.log(
      `%cTotal Calls: ${summary.totalCalls} | Success: ${summary.successfulCalls} | Failed: ${summary.failedCalls} | Reliability: ${summary.reliabilityRate}%`,
      'color: #d1d5db;'
    );
    
    console.log(
      `%cTotal Tokens: ${summary.totalTokens.toLocaleString()} (Input: ${summary.totalInputTokens.toLocaleString()}↓, Output: ${summary.totalOutputTokens.toLocaleString()}↑)`,
      'color: #d1d5db;'
    );
    
    console.log(
      `%c--- By Model ---`,
      'color: #9ca3af; font-weight: bold;'
    );
    
    Object.entries(summary.callsByModel).forEach(([model, data]) => {
      const reliability = summary.reliabilityByModel[model]?.reliabilityRate || 0;
      console.log(
        `%c${model}: ${data.count} calls | ${data.totalTokens.toLocaleString()} tokens (${data.inputTokens.toLocaleString()}↓/${data.outputTokens.toLocaleString()}↑) | Reliability: ${reliability.toFixed(2)}%`,
        'color: #d1d5db;'
      );
    });
    
    console.log(
      `%c--- By Endpoint ---`,
      'color: #9ca3af; font-weight: bold;'
    );
    
    Object.entries(summary.callsByEndpoint).forEach(([endpoint, data]) => {
      console.log(
        `%c${endpoint}: ${data.count} calls | ${data.totalTokens.toLocaleString()} tokens (${data.inputTokens.toLocaleString()}↓/${data.outputTokens.toLocaleString()}↑)`,
        'color: #d1d5db;'
      );
    });
    
    console.log(
      `%c=== End Summary ===`,
      'color: #60a5fa; font-weight: bold; font-size: 14px;'
    );
  }

  resetSession() {
    this.sessionData = this.getDefaultSessionData();
    this.saveSessionData();
    console.log('API tracker session reset');
  }

  /**
   * Track API usage - convenience method for tracking usage with token counts
   * @param {string} operation - The operation being tracked (e.g., 'email_generation')
   * @param {Object} options - Options object containing model, inputTokens, outputTokens, duration, etc.
   */
  trackUsage(operation, options = {}) {
    const {
      model,
      inputTokens,
      outputTokens,
      duration = 0,
      success = true,
      error = null
    } = options;

    // Create a timestamp for this call
    const timestamp = Date.now();

    // Use provided token counts or estimate them
    const inputTokenCount = inputTokens || 0;
    const outputTokenCount = outputTokens || 0;
    const totalTokenCount = inputTokenCount + outputTokenCount;

    // Get model display name
    const modelDisplayName = this.modelInfo[model]?.name || model;

    const callRecord = {
      timestamp,
      endpoint: operation,
      model: model || 'unknown',
      modelDisplayName,
      inputTokens: inputTokenCount,
      outputTokens: outputTokenCount,
      totalTokens: totalTokenCount,
      success,
      error: error ? error.message : null,
      duration
    };

    // Update session data
    this.sessionData.totalCalls++;
    if (success) {
      this.sessionData.successfulCalls++;
    } else {
      this.sessionData.failedCalls++;
    }

    this.sessionData.totalInputTokens += inputTokenCount;
    this.sessionData.totalOutputTokens += outputTokenCount;
    this.sessionData.totalTokens += totalTokenCount;

    // Update by model
    if (!this.sessionData.callsByModel[model]) {
      this.sessionData.callsByModel[model] = {
        count: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        successful: 0,
        failed: 0
      };
    }

    this.sessionData.callsByModel[model].count++;
    this.sessionData.callsByModel[model].inputTokens += inputTokenCount;
    this.sessionData.callsByModel[model].outputTokens += outputTokenCount;
    this.sessionData.callsByModel[model].totalTokens += totalTokenCount;

    if (success) {
      this.sessionData.callsByModel[model].successful++;
    } else {
      this.sessionData.callsByModel[model].failed++;
    }

    // Update by endpoint
    if (!this.sessionData.callsByEndpoint[operation]) {
      this.sessionData.callsByEndpoint[operation] = {
        count: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        successful: 0,
        failed: 0
      };
    }

    this.sessionData.callsByEndpoint[operation].count++;
    this.sessionData.callsByEndpoint[operation].inputTokens += inputTokenCount;
    this.sessionData.callsByEndpoint[operation].outputTokens += outputTokenCount;
    this.sessionData.callsByEndpoint[operation].totalTokens += totalTokenCount;

    if (success) {
      this.sessionData.callsByEndpoint[operation].successful++;
    } else {
      this.sessionData.callsByEndpoint[operation].failed++;
    }

    // Update reliability tracking
    if (!this.sessionData.reliabilityByModel[model]) {
      this.sessionData.reliabilityByModel[model] = {
        totalCalls: 0,
        successfulCalls: 0,
        reliabilityRate: 0
      };
    }

    this.sessionData.reliabilityByModel[model].totalCalls++;
    if (success) {
      this.sessionData.reliabilityByModel[model].successfulCalls++;
    }
    this.sessionData.reliabilityByModel[model].reliabilityRate =
      (this.sessionData.reliabilityByModel[model].successfulCalls /
       this.sessionData.reliabilityByModel[model].totalCalls) * 100;

    // Add to call history
    this.callHistory.push(callRecord);

    // Keep only last 100 calls in history
    if (this.callHistory.length > 100) {
      this.callHistory = this.callHistory.slice(-100);
    }

    // Save session data
    this.saveSessionData();

    // Log to console with visual indicators
    this.logToConsole(callRecord);

    return callRecord;
  }
}

// Create singleton instance
const apiTracker = new APICostTracker();

export default apiTracker;