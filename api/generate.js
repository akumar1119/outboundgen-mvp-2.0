// api/generate.js (fixed exports)
import express from 'express';
import { readFileSync } from 'fs';
import { join } from 'path';
const router = express.Router();

// Load model configuration
const loadModelConfig = () => {
  try {
    const modelsPath = join(process.cwd(), 'public', 'models.json');
    const modelsData = readFileSync(modelsPath, 'utf8');
    const modelsConfig = JSON.parse(modelsData);
    return modelsConfig.availableModels.map(model => model.value);
  } catch (error) {
    console.error('Error loading model configuration:', error);
    // Fallback to basic models if config can't be loaded
    return [
      'deepseek/deepseek-r1:free',
      'deepseek/deepseek-chat-v3.1:free',
      'perplexity/sonar',
      'qwen/qwen3-235b-a22b:free',
      'meta-llama/llama-3.3-70b-instruct:free'
    ];
  }
};

// Get default model from configuration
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

// Function to generate content using OpenRouter directly
export const generateContentDirect = async (prompt, model = 'deepseek/deepseek-chat-v3.1:free', maxTokens = 1000, temperature = 0.7) => {
  const openRouterTotalStart = performance.now();
  console.log('=== generateContentDirect in generate.js called ===');
  console.log('Timestamp:', new Date().toISOString());
  console.log('Model:', model);
  console.log('Max Tokens:', maxTokens);
  console.log('Temperature:', temperature);
  console.log('Prompt length:', prompt.length);
  console.log('Prompt preview:', prompt.substring(0, 100) + '...');

  if (model?.includes('perplexity') || model?.includes('sonar')) {
    console.log('� WEB SEARCH MODEL DETECTED - Perplexity Sonar will use real-time web data');
  }

  // Validate model parameter
  const validModels = loadModelConfig();
  console.log('Available models:', validModels);

  if (!validModels.includes(model)) {
    const defaultModel = getDefaultModel();
    console.warn(`⚠️ Invalid model '${model}', falling back to '${defaultModel}'`);
    model = defaultModel;
  }

  // Get API key from environment variables
  const apiKey = process.env.OPENROUTER_API_KEY;
  console.log('API key present:', !!apiKey);
  console.log('API key length:', apiKey?.length);
  console.log('API key format valid:', apiKey?.startsWith('sk-or-'));
  console.log('API key preview:', apiKey?.substring(0, 10) + '...');

  if (!apiKey) {
    throw new Error('OpenRouter API key not configured');
  }

  // Check API key format
  const isValidFormat = apiKey.startsWith('sk-or-');
  if (!isValidFormat) {
    console.error('Invalid API key format. Expected format: sk-or-...');
    throw new Error('Invalid API key format');
  }
  
  // Prepare request body for OpenRouter
  const requestBody = {
    model: model,
    messages: [
      { role: "user", content: prompt }
    ],
    max_tokens: maxTokens,
    temperature: temperature,
  };

  // Add web search plugin support for Perplexity Sonar
  if (model.includes('perplexity') || model.includes('sonar')) {
    // Load plugin configuration from models.json
    try {
      const modelsPath = join(process.cwd(), 'public', 'models.json');
      const modelsData = readFileSync(modelsPath, 'utf8');
      const modelsConfig = JSON.parse(modelsData);

      const pluginConfig = modelsConfig.pluginConfigs?.[model];
      if (pluginConfig && pluginConfig.plugins) {
        requestBody.plugins = pluginConfig.plugins;
        console.log('Added web search plugins for Perplexity Sonar:', requestBody.plugins);
      }
    } catch (error) {
      console.warn('Could not load plugin configuration, proceeding without plugins:', error.message);
    }
  }
  
  console.log('Request body:', JSON.stringify(requestBody, null, 2));
  
  // Prepare headers
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`,
    'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
    'X-Title': process.env.APP_NAME || 'Outboundgen'
  };
  
  console.log('🚀 Making request to OpenRouter API...');

  try {
    const fetchStartTime = performance.now();

    // Make request to OpenRouter
    const response = await fetch(process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(requestBody)
    });

    const fetchEndTime = performance.now();
    const fetchDuration = fetchEndTime - fetchStartTime;

    console.log('📡 OpenRouter response status:', response.status);
    console.log(`⏱️  Network fetch time: ${fetchDuration.toFixed(2)}ms`);
    
    // Get the response text first
    const responseText = await response.text();
    console.log('OpenRouter response text:', responseText);
    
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
    
    console.log('OpenRouter response data received');
    
    // Extract the generated text from the response
    const generatedText = data.choices?.[0]?.message?.content || '';
    const openRouterTotalEnd = performance.now();
    const openRouterTotalDuration = openRouterTotalEnd - openRouterTotalStart;

    console.log('📄 Generated text length:', generatedText.length);
    console.log('✅ Content generation successful');
    console.log(`⏱️  Total OpenRouter time: ${openRouterTotalDuration.toFixed(2)}ms`);
    console.log(`📈 Generation rate: ${(generatedText.length / openRouterTotalDuration * 1000).toFixed(2)} chars/sec`);

    if (model?.includes('perplexity')) {
      console.log('🌐 Perplexity Sonar completed web search + generation');
    }

    // Enhanced empty content handling
    if (!generatedText || generatedText.trim() === '') {
      console.warn('⚠️  OpenRouter returned empty content, using fallback');
      
      // Try a different model as a fallback
      const fallbackModels = loadModelConfig().filter(m => m !== model);
      const fallbackModel = fallbackModels.length > 0 ? fallbackModels[0] : getDefaultModel();
      
      console.log('Trying with fallback model:', fallbackModel);
      
      const fallbackRequestBody = {
        model: fallbackModel,
        messages: [
          { role: "user", content: prompt }
        ],
        max_tokens: Math.min(maxTokens, 500), // Reduce tokens for fallback
        temperature: temperature,
      };
      
      const fallbackResponse = await fetch(process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(fallbackRequestBody)
      });
      
      const fallbackResponseText = await fallbackResponse.text();
      const fallbackData = JSON.parse(fallbackResponseText);
      
      const fallbackText = fallbackData.choices?.[0]?.message?.content || '';
      
      if (!fallbackText || fallbackText.trim() === '') {
        // Last resort - provide a hardcoded fallback
        console.warn('Fallback model also returned empty content, using hardcoded fallback');
        
        if (prompt.includes('subject')) {
          return "Following up on our conversation";
        } else if (prompt.includes('email body')) {
          return "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this Tuesday or Wednesday?";
        } else if (prompt.includes('LinkedIn')) {
          return "Hi, I noticed your company is expanding. Our solution has helped similar companies achieve significant results. Would you be open to a discussion?";
        } else {
          return "I apologize, but I'm having trouble generating content right now. Please try again later.";
        }
      }
      
      console.log('Fallback successful, content length:', fallbackText.length);
      return fallbackText;
    }
    
    console.log('=== OpenRouter Response Complete ===');
    console.log('📊 Final content length:', generatedText.length);
    console.log('📋 Content preview:', generatedText.substring(0, 200) + '...');
    console.log('⏱️  Performance metrics:');
    console.log(`   ├─ Network fetch: ${fetchDuration.toFixed(2)}ms`);
    console.log(`   ├─ Total processing: ${openRouterTotalDuration.toFixed(2)}ms`);
    console.log(`   └─ Efficiency: ${(generatedText.length / openRouterTotalDuration * 1000).toFixed(2)} chars/sec`);
    console.log('=== End Response ===');

    return generatedText;
  } catch (fetchError) {
    const openRouterErrorEnd = performance.now();
    const openRouterErrorDuration = openRouterErrorEnd - openRouterTotalStart;

    console.error('❌ Fetch error:');
    console.error(`   ├─ Error type: ${fetchError.name}`);
    console.error(`   ├─ Error message: ${fetchError.message}`);
    console.error(`   ├─ Time to failure: ${openRouterErrorDuration.toFixed(2)}ms`);
    console.error(`   └─ Model attempted: ${model}`);

    throw fetchError;
  }
};

// Generate endpoint
router.post('/', async (req, res) => {
  console.log('Generate endpoint called with body:', req.body);
  
  try {
    const { prompt, model, maxTokens, temperature } = req.body;
    
    if (!prompt) {
      return res.status(400).json({
        error: 'Prompt is required'
      });
    }
    
    console.log(`Generating content with model: ${model || 'default'}`);
    
    // Generate content using LLM
    console.log('Generating content...');
    const defaultModel = getDefaultModel();
    const content = await generateContentDirect(
      prompt,
      model || defaultModel,
      maxTokens || 1000,
      temperature || 0.7
    );
    
    console.log('Content generated successfully');
    console.log('Content length:', content.length);
    console.log('Content preview:', content.substring(0, 100) + '...');
    
    // Return the generated content
    res.json({
      success: true,
      content: content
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