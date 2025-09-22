// src/context/OutputDataContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const OutputDataContext = createContext();

export const OutputDataProvider = ({ children }) => {
  const [outputData, setOutputData] = useState(null);
  const [savedOutputs, setSavedOutputs] = useState([]);
  const [error, setError] = useState(null);

  // Load saved outputs from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('savedOutputs');
    if (saved) {
      try {
        setSavedOutputs(JSON.parse(saved));
      } catch (error) {
        console.error('Error parsing saved outputs:', error);
      }
    }
  }, []);

  // Save outputs to localStorage whenever they change
  useEffect(() => {
    if (savedOutputs.length > 0) {
      localStorage.setItem('savedOutputs', JSON.stringify(savedOutputs));
    }
  }, [savedOutputs]);

  const saveOutput = (output) => {
    const newOutput = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      data: output
    };
    
    setSavedOutputs(prev => [...prev, newOutput]);
    return newOutput.id;
  };

  const deleteSavedOutput = (id) => {
    setSavedOutputs(prev => prev.filter(output => output.id !== id));
  };

  const clearError = () => {
    setError(null);
  };

  const value = {
    outputData,
    setOutputData,
    savedOutputs,
    saveOutput,
    deleteSavedOutput,
    error,
    setError,
    clearError
  };

  return (
    <OutputDataContext.Provider value={value}>
      {children}
    </OutputDataContext.Provider>
  );
};

export const useOutputData = () => {
  const context = useContext(OutputDataContext);
  if (!context) {
    throw new Error('useOutputData must be used within an OutputDataProvider');
  }
  return context;
};