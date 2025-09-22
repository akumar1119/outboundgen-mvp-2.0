// src/utils/hybridProcessor.js
import { processResearch } from '../api/research.js';

// Simple wrapper around the consolidated research processing
export const processResearchData = async (companyName, researchCriteria, userPersona, model, existingResearchData = null) => {
  try {
    if (existingResearchData) {
      // If we have existing research data, just return it
      return existingResearchData;
    } else if (companyName) {
      // If we have a company name, process research for it
      const result = await processResearch(companyName, researchCriteria, userPersona, model);
      return result.content;
    } else {
      throw new Error('Either companyName or existingResearchData must be provided');
    }
  } catch (error) {
    console.error('Error processing research data:', error);
    throw error;
  }
};