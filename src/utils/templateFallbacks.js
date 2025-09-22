// src/utils/templateFallbacks.js
import { TONE_INSTRUCTIONS } from './sharedConstants.js';

// Basic fallback templates for different tones
const FALLBACK_TEMPLATES = {
  "Direct & Concise": {
    subject: "Following up",
    body: "Hi there,\n\nI wanted to follow up regarding our solution. Many companies in your industry use it to improve efficiency.\n\nWould you be available for a call this Tuesday or Wednesday?"
  },
  "Consultative / Value-Driven": {
    subject: "Quick question",
    body: "I've noticed your company might be facing operational challenges. Our solution has helped similar organizations improve their efficiency significantly.\n\nWould you be open to a brief discussion this Tuesday or Wednesday?"
  },
  "Curious / Question-Based": {
    subject: "Your approach?",
    body: "I'm curious about your current approach to operational challenges. Our solution has helped similar companies optimize their processes.\n\nWould you have 15 minutes to explore this Tuesday or Wednesday?"
  },
  "Social Proof / Case Study": {
    subject: "Success story",
    body: "We recently helped a company similar to yours achieve significant results. Their operational efficiency improved by over 40%.\n\nCould we discuss how this might apply to your company this Tuesday or Wednesday?"
  },
  "Industry-Specific Insights": {
    subject: "Industry insights",
    body: "Given your company's position in your industry, our solution addresses key challenges that many companies are currently facing.\n\nWould you be available to discuss industry-specific solutions this Tuesday or Wednesday?"
  },
  "Problem-Agitation": {
    subject: "Challenges",
    body: "Companies like yours often face operational challenges that impact growth. Our solution directly addresses these common issues.\n\nWould you have time to discuss solutions this Tuesday or Wednesday?"
  },
  "Warm Introduction": {
    subject: "Connecting",
    body: "I've been following your company's progress and believe our solution might be valuable for your current business initiatives.\n\nWould you be open to a conversation this Tuesday or Wednesday?"
  }
};

// Generate intelligent fallback based on research data, persona, and tone
export function generateIntelligentFallback(researchData, persona, tone) {
  // Get the template for the specified tone
  const template = FALLBACK_TEMPLATES[tone] || FALLBACK_TEMPLATES["Direct & Concise"];
  
  // Extract company name from research data
  const companyName = extractCompanyName(researchData);
  
  // Replace placeholders in the template
  const subject = template.subject.replace(/{{company}}/g, companyName || "your company");
  const body = template.body.replace(/{{company}}/g, companyName || "your company");
  
  return {
    subject,
    emailBody: body,
    linkedin: `Hi, I noticed ${companyName || "your company"} is growing. Would love to connect and share how our solution helps companies like yours.`,
    qualityScore: 50, // Lower score for fallback
    personalizationInsights: {
      primaryTrigger: null,
      industryFocus: null,
      personalizationLevel: "Basic"
    }
  };
}

// Extract company name from research data
function extractCompanyName(researchData) {
  if (!researchData) return null;
  
  // If researchData is a string, try to extract company name
  if (typeof researchData === 'string') {
    // Try to find company name in the first few lines
    const lines = researchData.split('\n').slice(0, 10);
    for (const line of lines) {
      // Look for patterns that might indicate a company name
      const companyMatch = line.match(/(?:Company:|Name:)\s*([^\n]+)/i);
      if (companyMatch) {
        return companyMatch[1].trim();
      }
      
      // If no pattern found, use the first line as company name
      if (line.trim() && !line.toLowerCase().includes('research')) {
        return line.trim();
      }
    }
  }
  
  // If researchData is an object, try to get company name
  if (typeof researchData === 'object' && researchData.company) {
    return researchData.company.name || null;
  }
  
  return null;
}