// src/components/GenerateButton.jsx
import React from 'react';

const GenerateButton = ({ onClick, disabled, isLoading }) => {
  return (
    <div className="flex justify-center mt-8">
      <button
        onClick={onClick}
        disabled={disabled}
        className={`px-8 py-4 rounded-xl font-bold text-lg transition-all ${
          disabled
            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-purple-600 to-indigo-700 text-white hover:from-purple-500 hover:to-indigo-600 transform hover:-translate-y-0.5'
        }`}
      >
        {isLoading ? (
          <div className="flex items-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating...
          </div>
        ) : (
          'Generate Outreach Messages'
        )}
      </button>
    </div>
  );
};

export default GenerateButton;