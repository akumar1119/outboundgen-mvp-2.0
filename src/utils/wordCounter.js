// src/utils/wordCounter.js

export const countWords = (text) => {
  if (!text) return 0;
  
  // Remove extra whitespaces and split by spaces
  const words = text.trim().split(/\s+/);
  
  // Filter out empty strings
  return words.filter(word => word.length > 0).length;
};

export const countCharacters = (text) => {
  if (!text) return 0;
  return text.length;
};