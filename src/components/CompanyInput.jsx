import React, { useState } from 'react';
import { fetchCompanyResearch } from '../api/research';

const CompanyInput = ({ onResearch, onResearchStart, onResearchEnd }) => {
  const [companyName, setCompanyName] = useState('');
  const [isResearching, setIsResearching] = useState(false);

  const handleResearch = async () => {
    if (!companyName.trim()) return;

    setIsResearching(true);
    onResearchStart && onResearchStart();

    try {
      // Check if we have cached research for this company
      const cacheKey = `research_${companyName.toLowerCase().replace(/\s+/g, '_')}`;
      const cachedResearch = localStorage.getItem(cacheKey);

      if (cachedResearch) {
        const { data, timestamp } = JSON.parse(cachedResearch);
        const now = new Date().getTime();
        const ttl = 12 * 60 * 60 * 1000; // 12 hours in milliseconds

        // If cache is still valid
        if (now - timestamp < ttl) {
          onResearch(data);
          setIsResearching(false);
          onResearchEnd && onResearchEnd();
          return;
        }
      }

      // Call the research API function
      const researchData = await fetchCompanyResearch(companyName);

      // Cache the research data
      localStorage.setItem(cacheKey, JSON.stringify({
        data: researchData,
        timestamp: new Date().getTime()
      }));

      onResearch(researchData);
    } catch (error) {
      console.error('Error researching company:', error);
      // Handle error (e.g., show a toast notification)
      alert(`Error: ${error.message}`);
    } finally {
      setIsResearching(false);
      onResearchEnd && onResearchEnd();
    }
  };

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-white mb-4">Company Research</h2>
      <div className="flex gap-3">
        <input
          type="text"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="Enter company name..."
          className="flex-1 px-4 py-3 rounded-xl bg-gray-700 text-white placeholder-gray-500 outline-none"
        />
        <button
          onClick={handleResearch}
          disabled={isResearching || !companyName.trim()}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium text-white transition-colors disabled:opacity-50"
        >
          {isResearching ? 'Researching...' : 'Research'}
        </button>
      </div>
    </div>
  );
};

export default CompanyInput;