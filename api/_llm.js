// api/_llm.js — shared Z.ai (Anthropic-compatible) gateway for Vercel functions
// Routes to Z.ai when ZAI_API_KEY is set; otherwise throws a clear error.

export const generateContent = async (prompt, maxTokens = 1000, temperature = 0.7) => {
  if (!process.env.ZAI_API_KEY) {
    throw new Error('ZAI_API_KEY environment variable is not set');
  }

  const zaiModel = process.env.ZAI_MODEL || 'glm-5-turbo';
  const zaiBaseUrl = process.env.ZAI_BASE_URL || 'https://api.z.ai/api/anthropic';
  const url = `${zaiBaseUrl}/v1/messages`;

  // GLM-5 reasoning models consume tokens for internal reasoning — reserve headroom
  // so the visible reply isn't starved. Boost small requests, leave large ones alone.
  const safeMaxTokens = maxTokens < 800 ? 800 : maxTokens;

  console.log(`📡 [Z.ai] Generating via ${zaiModel} (max_tokens=${safeMaxTokens}, temp=${temperature})`);
  console.log(`Prompt length: ${prompt.length}`);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ZAI_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: zaiModel,
      max_tokens: safeMaxTokens,
      temperature,
      messages: [{ role: 'user', content: prompt }]
    })
  });

  const responseText = await response.text();
  let data;
  try {
    data = JSON.parse(responseText);
  } catch (parseError) {
    throw new Error(`Invalid JSON response from Z.ai: ${responseText}`);
  }

  if (!response.ok) {
    console.error('Z.ai API error:', data);
    if (response.status === 401) {
      throw new Error('Invalid Z.ai API key or authentication failed');
    } else if (response.status === 429) {
      throw new Error('Z.ai rate limit exceeded. Please try again later.');
    } else {
      throw new Error(`Z.ai API error ${response.status}: ${response.statusText} - ${JSON.stringify(data)}`);
    }
  }

  const generatedText = data.content?.[0]?.text || '';

  if (!generatedText || generatedText.trim() === '') {
    console.warn('⚠️  Z.ai returned empty content');
    throw new Error('No content received from Z.ai');
  }

  console.log(`✅ [Z.ai] Content generated: ${generatedText.length} chars`);
  return generatedText;
};
