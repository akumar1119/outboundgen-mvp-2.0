// src/utils/openrouter.js (with enhanced debugging)
import apiCall from './api.js';
const API_BASE_URL = import.meta.env.NODE_ENV === 'production'
  ? '/api'
  : 'http://localhost:5001/api'; // Updated to use port 5001
export const generateContent = async (prompt, model = null, maxTokens = 1000, temperature = 0.7) => {
  // Load default model from configuration
  const getDefaultModel = () => {
    try {
      const modelsPath = '/models.json';
      const response = await fetch(modelsPath);
      if (!response.ok) {
        throw new Error('Failed to load models configuration');
      }
      const modelsData = await response.json();
      return modelsData.defaults.content || 'deepseek/deepseek-chat-v3.1:free';
    } catch (error) {
      console.error('Error loading default model:', error);
      return 'deepseek/deepseek-chat-v3.1:free';
    }
  };

  const effectiveModel = model || await getDefaultModel();
  try {
    console.log('=== OpenRouter Request Start ===');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Model:', model);
    console.log('Max Tokens:', maxTokens);
    console.log('Temperature:', temperature);
    console.log('Prompt length:', prompt.length);
    console.log('Full prompt:', prompt); // Added full prompt logging
    console.log('=== End Request ===');
    
    // Validate required parameters
    if (!prompt) {
      throw new Error('Prompt is required');
    }
    
    if (!model) {
      throw new Error('Model is required');
    }
    
    // Use the apiCall function for consistent API handling
    const response = await apiCall('/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt,
        model,
        maxTokens,
        temperature
      })
    });
    
    console.log('API Response received');
    console.log('Response data:', JSON.stringify(response, null, 2));
    
    if (!response.content) {
      console.error('No content in response:', response);
      throw new Error('No content received from server');
    }
    
    console.log('Content received:', response.content.substring(0, 100) + '...');
    
    return response.content;
  } catch (error) {
    console.error('=== OpenRouter Error ===');
    console.error('Timestamp:', new Date().toISOString());
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('=== End Error Details ===');
    throw error;
  }
};