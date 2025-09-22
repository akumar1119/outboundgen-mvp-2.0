// src/utils/apiHelpers.js - Updated to use centralized config
import { config } from '../config/index.js';

export const generateContent = async (prompt, model = null, maxTokens = 1000, temperature = 0.7) => {
  // Use safe model from config to prevent hardcoded values
  const safeModel = config.getSafeModel(model, 'content');
  console.log('=== generateContent called ===');
  console.log('Timestamp:', new Date().toISOString());
  console.log('Model:', safeModel);
  console.log('Max Tokens:', maxTokens);
  console.log('Temperature:', temperature);
  console.log('Prompt length:', prompt.length);
  console.log('Prompt preview:', prompt.substring(0, 100) + '...');
  
  // Get API key from environment variables
  const apiKey = process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    throw new Error('OpenRouter API key not configured');
  }
  
  // Check API key format
  const isValidFormat = apiKey.startsWith('sk-or-');
  if (!isValidFormat) {
    console.error('Invalid API key format. Expected format: sk-or-...');
    throw new Error('Invalid API key format');
  }
  
  // API URL should be configurable through environment variables
  const OPENROUTER_API_URL = process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1/chat/completions';
  
  // Prepare request body for OpenRouter
  const requestBody = {
    model: safeModel,
    messages: [
      { role: "user", content: prompt }
    ],
    max_tokens: maxTokens,
    temperature: temperature,
  };
  
  // Prepare headers
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`,
    'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
    'X-Title': process.env.APP_NAME || 'Outboundgen'
  };
  
  try {
    // Make request to OpenRouter
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(requestBody)
    });
    
    // Get the response text first
    const responseText = await response.text();
    
    // Parse the response as JSON
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Failed to parse response as JSON:', parseError);
      throw new Error(`Invalid JSON response from OpenRouter: ${responseText}`);
    }
    
    // Handle API response
    if (!response.ok) {
      console.error('OpenRouter API error:', data);
      
      // Provide more specific error messages based on status code
      if (response.status === 401) {
        throw new Error('Invalid API key or authentication failed');
      } else if (response.status === 402) {
        throw new Error('Payment required. Please check your OpenRouter account balance.');
      } else if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please try again later.');
      } else {
        throw new Error(`OpenRouter API error: ${response.statusText} - ${JSON.stringify(data)}`);
      }
    }
    
    // Extract the generated text from the response
    const generatedText = data.choices?.[0]?.message?.content || '';
    if (!generatedText) {
      throw new Error('No content received from OpenRouter');
    }
    
    return generatedText;
  } catch (fetchError) {
    console.error('Fetch error:', fetchError);
    throw fetchError;
  }
};