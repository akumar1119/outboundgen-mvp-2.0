// src/api/research.js - Consolidated research handling with security
import apiCall from '../utils/api.js';
import apiTracker from '../utils/apiCostTracker.js';
import { MODEL_NAMES, API_ENDPOINTS } from '../utils/sharedConstants.js';

// Timing measurement utilities
const measureTime = {
  start: (label) => {
    const id = `${label}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const startTime = performance.now();
    console.log(`⏱️  TIMING: [${label}] START at ${new Date().toISOString()} (ID: ${id})`);
    return { id, startTime, label };
  },

  end: (measurement, phase = '') => {
    const endTime = performance.now();
    const duration = endTime - measurement.startTime;
    const phaseLabel = phase ? ` [${phase}]` : '';
    console.log(`⏱️  TIMING: [${measurement.label}]${phaseLabel} END - Duration: ${duration.toFixed(2)}ms (ID: ${measurement.id})`);
    return { ...measurement, endTime, duration, phase };
  },

  logSummary: (measurements) => {
    const apiCallTime = measurements.find(m => m.phase === 'api_call')?.duration || 0;
    const toolProcessingTime = measurements.find(m => m.phase === 'tool_processing')?.duration || 0;
    const totalTime = measurements.find(m => !m.phase)?.duration || 0;

    console.log('\n🔍 TIMING SUMMARY:');
    console.log(`├─ API Call Time: ${(apiCallTime / 1000).toFixed(3)} seconds`);
    console.log(`├─ Tool Processing Time: ${(toolProcessingTime / 1000).toFixed(3)} seconds`);
    console.log(`├─ Total Time: ${(totalTime / 1000).toFixed(3)} seconds`);
    console.log(`└─ API Percentage: ${totalTime > 0 ? ((apiCallTime / totalTime) * 100).toFixed(1) : 0}%`);
  }
};

// Simple token estimation
const estimateTokens = (text) => {
  if (!text || typeof text !== 'string') return 0;
  return Math.ceil(text.length / 4);
};

// Enhanced debugging logger for research API calls
const logResearchAPICall = (operation, data, duration = null, success = null, error = null) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    operation,
    duration,
    success: success !== null ? success : undefined,
    error: error ? error.message : undefined,
    data: {
      companyName: data?.companyName || 'N/A',
      selectedModel: data?.selectedModel || 'default',
      criteriaKeys: data?.criteria ? Object.keys(data.criteria) : [],
      hasPersona: !!(data?.persona && Object.keys(data.persona).length > 0),
      contentLength: data?.researchContent ? data.researchContent.length : 0,
      autoSummarize: data?.autoSummarize || false
    }
  };

  console.log(`🔍 Research API Debug [${operation.toUpperCase()}]:`, logEntry);

  // Store in localStorage for persistence
  const debugLogs = JSON.parse(localStorage.getItem('researchDebugLogs') || '[]');
  debugLogs.push(logEntry);

  // Keep only last 50 logs
  if (debugLogs.length > 50) {
    debugLogs.shift();
  }

  localStorage.setItem('researchDebugLogs', JSON.stringify(debugLogs));
};

const shouldSummarize = (researchData, threshold = 2000) => {
  const tokenCount = estimateTokens(researchData);
  return tokenCount > threshold;
};

// Main research processing function - OPTIMIZED: Single API call
export const processResearch = async (companyName, researchCriteria, userPersona, selectedModel, existingResearch = null, isQuickResearch = false) => {
  const totalMeasurement = measureTime.start('Total_Research_Process');
  const toolProcessingMeasurement = measureTime.start('Tool_Processing');

  try {
    const callData = {
      companyName,
      researchCriteria,
      userPersona,
      selectedModel,
      existingResearch: !!existingResearch
    };

    console.log(`🚀 Starting ${existingResearch ? 'existing' : 'new'} research for: ${companyName}`);
    console.log(`📊 Model selected: ${selectedModel || 'default'}`);
    if (selectedModel?.includes('perplexity')) {
      console.log(`🌐 Web search enabled for Perplexity Sonar`);
    }

    logResearchAPICall('start', callData);

    // If we have existing research, process it directly
    if (existingResearch) {
      console.log('Processing existing research data');
      const result = await processExistingResearch(existingResearch, companyName, selectedModel);
      const existingDuration = Math.round(performance.now() - totalMeasurement.startTime);
      const tokensUsed = estimateTokens(result.content || '');

      // Log to console with system information
      console.log(
        `%cResearch: SUCCESS | Time: ${existingDuration}ms | Tokens: ${tokensUsed} | System: 4-Field`,
        'color: #4ade80'
      );

      logResearchAPICall('existing_research_complete', callData, existingDuration, true);
      return result;
    }

    // Otherwise, fetch new research using optimized endpoint
    console.log('Fetching OPTIMIZED research for:', companyName);
    console.log(`🎯 Research type: ${isQuickResearch ? 'QUICK' : 'STANDARD'} (${isQuickResearch ? '500 words' : '800 words'})`);
    const researchData = await fetchCompanyResearchOptimized(companyName, researchCriteria, userPersona, selectedModel, isQuickResearch);

    // Return the optimized response (may include pre-computed summary)
    const result = await processOptimizedResearchResponse(researchData);

    const totalDuration = measureTime.end(totalMeasurement);
    const toolProcessingDuration = measureTime.end(toolProcessingMeasurement, 'tool_processing');

    const tokensUsed = estimateTokens(result.content || '');

    // Log to console with system information
    console.log(
      `%cResearch: SUCCESS | Time: ${totalDuration.duration.toFixed(2)}ms | Tokens: ${tokensUsed} | System: 4-Field`,
      'color: #4ade80'
    );

    // Detailed timing analysis
    console.log('\n📈 Performance Analysis:');
    console.log(`├─ Research Type: ${existingResearch ? 'Existing Data' : 'New API Call'}`);
    console.log(`├─ Model Used: ${selectedModel || 'default'}`);
    console.log(`├─ Content Length: ${result.content?.length || 0} chars`);
    console.log(`├─ Estimated Tokens: ${tokensUsed}`);
    console.log(`├─ Tokens/Second: ${(tokensUsed / (totalDuration.duration / 1000)).toFixed(2)}`);
    console.log(`└─ Was Optimized: ${result.wasOptimized || false}`);

    logResearchAPICall('new_research_complete', callData, totalDuration.duration, true);
    return result;

  } catch (error) {
    const totalDuration = measureTime.end(totalMeasurement);
    const toolProcessingDuration = measureTime.end(toolProcessingMeasurement, 'tool_processing');

    // Log to console with system information
    console.log(
      `%cResearch: FAILURE | Time: ${totalDuration.duration.toFixed(2)}ms | Tokens: 0 | System: 4-Field`,
      'color: #f87171'
    );

    console.error(`❌ Research failed for ${companyName}:`, error.message);
    console.log(`⚡ Model used: ${selectedModel || 'default'}`);
    console.log(`⚡ Total time: ${totalDuration.duration.toFixed(2)}ms`);

    logResearchAPICall('error', { companyName, selectedModel }, totalDuration.duration, false, error);
    console.error('Error in optimized processResearch:', error);
    throw error;
  }
};

// Process existing research data (hybrid logic)
const processExistingResearch = async (researchData, companyName, selectedModel) => {
  const researchText = typeof researchData === 'string' ? researchData : JSON.stringify(researchData);
  
  if (shouldSummarize(researchText)) {
    console.log('Research data exceeds threshold, summarizing...');
    return await summarizeResearch(researchText, companyName, selectedModel);
  }
  
  console.log('Research data within threshold, using as-is');
  return {
    content: researchText,
    wasSummarized: false,
    tokenCount: estimateTokens(researchText)
  };
};

// Fetch company research from backend using optimized endpoint
const fetchCompanyResearchOptimized = async (companyName, researchCriteria, userPersona, selectedModel, isQuickResearch = false) => {
  const apiMeasurement = measureTime.start('API_Call_To_OpenRouter');

  try {
    console.log('📡 fetchCompanyResearchOptimized called with:', {
      companyName,
      selectedModel: selectedModel || 'default',
      hasWebSearch: true
    });

    if (!companyName || companyName.trim() === '') {
      throw new Error('Company name is required');
    }

    const callData = {
      companyName: companyName.trim(),
      criteria: researchCriteria,
      persona: userPersona,
      selectedModel: selectedModel || MODEL_NAMES.RESEARCH,
      autoSummarize: true,
      isQuickResearch: isQuickResearch
    };

    console.log(`🎯 Sending API request to: ${API_ENDPOINTS.RESEARCH}`);
    console.log(`🎯 Request payload size: ${JSON.stringify(callData).length} chars`);

    logResearchAPICall('api_call_start', callData);

    const response = await apiCall(API_ENDPOINTS.RESEARCH, {
      method: 'POST',
      body: JSON.stringify(callData)
    });

    const apiDuration = measureTime.end(apiMeasurement, 'api_call');

    console.log(`✅ API Response received - Status: ${response?.success ? 'SUCCESS' : 'FAILED'}`);
    console.log(`📊 Response processing time: ${apiDuration.duration.toFixed(2)}ms`);

    if (!response || !response.success || !response.data) {
      logResearchAPICall('api_call_invalid_response', callData, apiDuration.duration, false, new Error('Invalid response from optimized research API'));
      throw new Error('Invalid response from optimized research API');
    }

    console.log(`📋 Response data size: ${JSON.stringify(response.data).length} chars`);
    console.log(`🔍 Model used in backend: ${selectedModel || 'default'}`);

    logResearchAPICall('api_call_success', callData, apiDuration.duration, true);
    return response.data;

  } catch (error) {
    const apiDuration = measureTime.end(apiMeasurement, 'api_call');

    logResearchAPICall('api_call_error', { companyName, selectedModel }, apiDuration.duration, false, error);
    console.error('❌ Error fetching optimized company research:', error);

    console.log(`🚨 API Call failed - Duration: ${apiDuration.duration.toFixed(2)}ms`);
    console.log(`🚨 Error type: ${error.name}`);
    console.log(`🚨 Error message: ${error.message}`);

    if (error.message.includes('rate limit') || error.message.includes('429')) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }

    if (error.message.includes('API key') || error.message.includes('401')) {
      throw new Error('Authentication error. Please check your API configuration.');
    }

    if (error.message.includes('network') || error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.');
    }

    if (error.message.includes('500')) {
      throw new Error('Server error. Please try again later.');
    }

    throw new Error(`Failed to fetch optimized research: ${error.message}`);
  }
};

// Process optimized research response (may include pre-computed summary)
const processOptimizedResearchResponse = async (researchData) => {
  try {
    console.log('Processing optimized research response');

    const { rawContent, summary, wasOptimized, autoSummarized, companyName } = researchData;

    // If summary was pre-computed, use it
    if (autoSummarized && summary) {
      console.log('Using pre-computed summary from optimized endpoint');
      return {
        content: summary,
        wasSummarized: true,
        wasOptimized: true,
        tokenCount: estimateTokens(summary),
        originalTokenCount: estimateTokens(rawContent)
      };
    }

    // Otherwise, process raw content as before
    return await processExistingResearch(rawContent, companyName, MODEL_NAMES.RESEARCH);

  } catch (error) {
    console.error('Error processing optimized research response:', error);
    throw error;
  }
};

// Legacy function for backward compatibility
const fetchCompanyResearch = async (companyName, researchCriteria, userPersona, selectedModel) => {
  console.warn('Using legacy fetchCompanyResearch - consider migrating to optimized version');
  return await fetchCompanyResearchOptimized(companyName, researchCriteria, userPersona, selectedModel);
};

// Summarize research via backend (secure)
const summarizeResearch = async (researchContent, companyName, selectedModel) => {
  const startTime = performance.now();

  try {
    console.log('summarizeResearch called for:', companyName);

    if (!researchContent || !companyName) {
      throw new Error('Research content and company name are required');
    }

    const callData = {
      researchContent,
      companyName,
      tier: 'medium',
      selectedModel: selectedModel || MODEL_NAMES.RESEARCH
    };

    logResearchAPICall('summarize_start', callData);

    const response = await apiCall(API_ENDPOINTS.SUMMARIZE, {
      method: 'POST',
      body: JSON.stringify(callData)
    });

    const duration = Math.round(performance.now() - startTime);

    if (!response || !response.success || !response.data) {
      logResearchAPICall('summarize_invalid_response', callData, duration, false, new Error('Invalid response from summary API'));
      throw new Error('Invalid response from summary API');
    }

    const summary = response.data.summary;
    const tokenCount = estimateTokens(summary);

    console.log('Research summary generated successfully:', {
      originalTokens: estimateTokens(researchContent),
      summaryTokens: tokenCount
    });

    // Log to console with system information
    console.log(
      `%cResearch Summary: SUCCESS | Time: ${duration}ms | Tokens: ${tokenCount} | System: 4-Field`,
      'color: #4ade80'
    );

    logResearchAPICall('summarize_complete', callData, duration, true);

    apiTracker.logGenerationAttempt(
      API_ENDPOINTS.SUMMARIZE,
      selectedModel || MODEL_NAMES.RESEARCH,
      researchContent.substring(0, 100) + '...',
      summary,
      true,
      null
    );

    return {
      content: summary,
      wasSummarized: true,
      tokenCount: tokenCount,
      originalTokenCount: estimateTokens(researchContent)
    };

  } catch (error) {
    const duration = Math.round(performance.now() - startTime);

    // Log to console with system information
    console.log(
      `%cResearch Summary: FAILURE | Time: ${duration}ms | Tokens: 0 | System: 4-Field`,
      'color: #f87171'
    );

    logResearchAPICall('summarize_error', { companyName, selectedModel }, duration, false, error);
    console.error('Error generating research summary:', error);

    if (error.message.includes('rate limit') || error.message.includes('429')) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }

    if (error.message.includes('API key') || error.message.includes('401')) {
      throw new Error('Authentication error. Please check your API configuration.');
    }

    if (error.message.includes('network') || error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.');
    }

    if (error.message.includes('500')) {
      throw new Error('Server error. Please try again later.');
    }

    throw new Error(`Failed to generate summary: ${error.message}`);
  }
};

export default processResearch;