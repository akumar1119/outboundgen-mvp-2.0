// src/components/ResearchSummary.jsx
import React from 'react';

const ResearchSummary = ({ 
  researchData, 
  isVisible, 
  onEdit, 
  onRefresh, 
  showRefresh 
}) => {
  if (!isVisible) return null;

  return (
    <div className="mb-12">
      <div className="bg-gray-800 rounded-2xl p-8 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-semibold text-white">Company Research</h3>
          <div className="flex gap-2">
            <button 
              onClick={onEdit}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
              </svg>
            </button>
            {showRefresh && (
              <button 
                onClick={onRefresh}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 014.586 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2A15.003 15.003 0 014.586-9H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2"></path>
                </svg>
              </button>
            )}
          </div>
        </div>
        <div className="text-gray-300 space-y-4">
          {researchData && (
            <>
              <p><strong>Overview:</strong> {researchData.overview}</p>
              <p><strong>Industry:</strong> {researchData.industry}</p>
              <p><strong>Revenue:</strong> {researchData.revenue}</p>
              <p><strong>Headcount:</strong> {researchData.headcount}</p>
              <p><strong>Key Challenges:</strong> {researchData.challenges}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResearchSummary;