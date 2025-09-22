// api/generate.js
import express from 'express';
import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { join } from 'path';

const router = express.Router();
console.log('Generate router initialized');

// OpenRouter API endpoint
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Load default model from configuration
const getDefaultModel = () => {
  try {
    const modelsPath = join(process.cwd(), 'public', 'models.json');
    const modelsData = readFileSync(modelsPath, 'utf8');
    const modelsConfig = JSON.parse(modelsData);
    return modelsConfig.defaults.content || 'deepseek/deepseek-chat-v3.1:free';
  } catch (error) {
    console.error('Error loading default model:', error);
    return 'deepseek/deepseek-chat-v3.1:free';
  }
};

// Function to generate content using OpenRouter
export const generateContent = async (prompt, model = null, maxTokens = 1000) => {
  const effectiveModel = model || getDefaultModel();
  console.log('=== OpenRouter Request ===');
  console.log('Model:', effectiveModel);
  console.log('Max Tokens:', maxTokens);
  console.log('Prompt length:', prompt.length);
  console.log('Prompt preview:', prompt.substring(0, 100) + '...');
  console.log('=== End Request ===');

  // Get API key from environment variables
  const apiKey = process.env.OPENROUTER_API_KEY;
  console.log('API key present:', !!apiKey);

  if (!apiKey) {
    throw new Error('OpenRouter API key not configured');
  }

  // Prepare request body for OpenRouter
  const requestBody = {
    model: effectiveModel,
    messages: [
      { role: "user", content: prompt }
    ],
    max_tokens: maxTokens,
    temperature: 0.7,
  };
  
  // Make request to OpenRouter
  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
      'X-Title': process.env.APP_NAME || 'Outboundgen'
    },
    body: JSON.stringify(requestBody)
  });
  
  console.log('OpenRouter response status:', response.status);
  
  // Handle API response
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error('OpenRouter API error:', errorData);
    throw new Error(`OpenRouter API error: ${response.statusText}`);
  }
  
  const data = await response.json();
  console.log('OpenRouter response data received');
  
  // Extract the generated text from the response
  const generatedText = data.choices?.[0]?.message?.content || '';
  if (!generatedText) {
    throw new Error('No content received from OpenRouter');
  }
  
  console.log('=== OpenRouter Response ===');
  console.log('Content length:', generatedText.length);
  console.log('Content preview:', generatedText.substring(0, 200) + '...');
  console.log('=== End Response ===');
  
  return generatedText;
};

// POST endpoint to generate content using OpenRouter
router.post('/', async (req, res) => {
  console.log('Generate endpoint called with body:', req.body);
  
  try {
    const { prompt, model, maxTokens = 1000 } = req.body;
    
    // Validate required fields
    if (!prompt || !model) {
      console.log('Missing prompt or model');
      return res.status(400).json({
        error: 'Prompt and model are required'
      });
    }
    
    // Generate content
    const content = await generateContent(prompt, model, maxTokens);
    
    // Return the generated content
    res.json({
      success: true,
      content: content,
      model: model
    });
  } catch (error) {
    console.error('Error in generate endpoint:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: error.message
    });
  }
});

console.log('Generate router setup complete');
export default router;