// src/components/EditableResearch.jsx
import React, { useState, useEffect } from 'react';

const EditableResearch = ({ 
  isVisible, 
  initialResearch, 
  onSave, 
  onCancel 
}) => {
  const [researchText, setResearchText] = useState('');

  useEffect(() => {
    if (initialResearch) {
      const text = `Overview: ${initialResearch.overview}\nIndustry: ${initialResearch.industry}\nRevenue: ${initialResearch.revenue}\nHeadcount: ${initialResearch.headcount}\nKey Challenges: ${initialResearch.challenges}`;
      setResearchText(text);
    }
  }, [initialResearch]);

  if (!isVisible) return null;

  const handleSave = () => {
    // Parse the text back to an object
    const lines = researchText.split('\n');
    const parsedData = {
      overview: '',
      industry: '',
      revenue: '',
      headcount: '',
      challenges: ''
    };

    lines.forEach(line => {
      if (line.startsWith('Overview:')) {
        parsedData.overview = line.replace('Overview:', '').trim();
      } else if (line.startsWith('Industry:')) {
        parsedData.industry = line.replace('Industry:', '').trim();
      } else if (line.startsWith('Revenue:')) {
        parsedData.revenue = line.replace('Revenue:', '').trim();
      } else if (line.startsWith('Headcount:')) {
        parsedData.headcount = line.replace('Headcount:', '').trim();
      } else if (line.startsWith('Key Challenges:')) {
        parsedData.challenges = line.replace('Key Challenges:', '').trim();
      }
    });

    onSave(parsedData);
  };

  return (
    <div className="mb-8">
      <div className="bg-gray-800 rounded-2xl p-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-semibold text-white">Edit Research</h3>
          <div className="flex gap-2">
            <button className="text-gray-400 hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
              </svg>
            </button>
          </div>
        </div>
        <textarea 
          value={researchText}
          onChange={(e) => setResearchText(e.target.value)}
          className="w-full h-64 px-4 py-3 rounded-xl bg-gray-700 text-white placeholder-gray-500 outline-none resize-none"
          placeholder="Edit the research summary..."
        />
        <div className="flex justify-end mt-4 gap-3">
          <button 
            onClick={onCancel}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium text-white transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-medium text-white"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditableResearch;