// src/components/BatchProcessor.jsx
"use client";
import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, XCircle, AlertCircle, Download, RotateCw } from 'lucide-react';
import BouncingDotsLoader from './BouncingDotsLoader.jsx';

const BatchProcessor = ({ onBatchGenerate, isGenerating }) => {
  const [companies, setCompanies] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState([]);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle'); // idle, processing, completed, error
  const fileInputRef = useRef(null);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim() !== '');
        
        // Skip header if present
        const hasHeader = lines[0].toLowerCase().includes('company');
        const companyLines = hasHeader ? lines.slice(1) : lines;
        
        const companyList = companyLines.map((line, index) => {
          const columns = line.split(',');
          return {
            id: index,
            name: columns[0] || `Company ${index + 1}`,
            status: 'pending',
            result: null
          };
        });
        
        setCompanies(companyList);
        setResults([]);
        setStatus('idle');
      } catch (error) {
        console.error('Error parsing CSV:', error);
        setStatus('error');
      }
    };
    reader.readAsText(file);
  };

  const handleBatchGenerate = async () => {
    if (companies.length === 0) return;
    
    setIsProcessing(true);
    setStatus('processing');
    setProgress(0);
    
    const newResults = [];
    const updatedCompanies = [...companies];
    
    try {
      for (let i = 0; i < companies.length; i++) {
        const company = companies[i];
        updatedCompanies[i] = { ...company, status: 'processing' };
        setCompanies([...updatedCompanies]);
        
        try {
          // Generate outreach for this company
          const result = await onBatchGenerate(company.name);
          
          updatedCompanies[i] = { ...company, status: 'completed' };
          newResults.push({
            ...result,
            companyName: company.name,
            wordCountCompliant: result.versionA?.validation?.valid && result.versionB?.validation?.valid
          });
          
          setResults(newResults);
        } catch (error) {
          console.error(`Error processing ${company.name}:`, error);
          updatedCompanies[i] = { ...company, status: 'error' };
          newResults.push({
            companyName: company.name,
            error: error.message,
            wordCountCompliant: false
          });
          setResults(newResults);
        }
        
        setProgress(Math.round(((i + 1) / companies.length) * 100));
        setCompanies([...updatedCompanies]);
      }
      
      setStatus('completed');
    } catch (error) {
      console.error('Batch processing error:', error);
      setStatus('error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setCompanies([]);
    setResults([]);
    setStatus('idle');
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExportResults = () => {
    const csvContent = [
      ['Company Name', 'Status', 'Word Count Compliant', 'Email A Word Count', 'Email B Word Count', 'Error'].join(','),
      ...(results || []).map(result => [
        result.companyName,
        result.error ? 'Error' : 'Success',
        result.wordCountCompliant ? 'Yes' : 'No',
        result.versionA?.emailBodyWordCount || '',
        result.versionB?.emailBodyWordCount || '',
        result.error || ''
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'batch_results.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'processing':
        return <BouncingDotsLoader dotCount={3} size="small" color="blue" />;
      default:
        return <FileText className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'error':
        return 'Error';
      case 'processing':
        return 'Processing...';
      default:
        return 'Pending';
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 mb-8">
      <h2 className="text-2xl font-bold text-white mb-6">Batch Processing</h2>
      
      <div className="space-y-6">
        {/* File Upload Section */}
        <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-300 mb-4">Upload a CSV file with company names</p>
          <p className="text-sm text-gray-500 mb-4">First column should contain company names</p>
          
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            ref={fileInputRef}
            className="hidden"
            id="csv-upload"
          />
          
          <label
            htmlFor="csv-upload"
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-medium text-white cursor-pointer inline-block"
          >
            Choose CSV File
          </label>
        </div>
        
        {/* Companies List */}
        {companies.length > 0 && (
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Companies to Process</h3>
              <span className="text-sm text-gray-400">{companies.length} companies</span>
            </div>
            
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(companies || []).map((company) => (
                <div key={company.id} className="flex items-center justify-between p-3 bg-gray-600 rounded-lg">
                  <span className="text-white">{company.name}</span>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(company.status)}
                    <span className="text-sm text-gray-300">{getStatusText(company.status)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Progress Bar */}
        {status === 'processing' && (
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-white font-medium">Processing...</span>
              <span className="text-sm text-gray-400">{progress}%</span>
            </div>
            <div className="w-full bg-gray-600 rounded-full h-2.5">
              <div 
                className="bg-gradient-to-r from-cyan-500 to-blue-600 h-2.5 rounded-full" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}
        
        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button
            onClick={handleBatchGenerate}
            disabled={companies.length === 0 || isProcessing || status === 'processing'}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? 'Processing...' : 'Generate All'}
          </button>
          
          <button
            onClick={handleReset}
            disabled={isProcessing || status === 'processing'}
            className="px-6 py-3 bg-gray-700 rounded-lg font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Reset
          </button>
        </div>
        
        {/* Results Summary */}
        {results.length > 0 && (
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Results Summary</h3>
              <button
                onClick={handleExportResults}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-600 rounded-lg text-white"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-600 rounded-lg p-4">
                <div className="text-2xl font-bold text-white">{results.length}</div>
                <div className="text-sm text-gray-400">Total Processed</div>
              </div>
              
              <div className="bg-gray-600 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-500">
                  {(results || []).filter(r => r.wordCountCompliant).length}
                </div>
                <div className="text-sm text-gray-400">Word Count Compliant</div>
              </div>
              
              <div className="bg-gray-600 rounded-lg p-4">
                <div className="text-2xl font-bold text-red-500">
                  {(results || []).filter(r => !r.wordCountCompliant).length}
                </div>
                <div className="text-sm text-gray-400">Non-Compliant</div>
              </div>
            </div>
            
            {/* Word Count Distribution */}
            <div className="mt-6">
              <h4 className="text-md font-medium text-white mb-3">Word Count Distribution</h4>
              <div className="space-y-2">
                {(results || []).map((result, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-600 rounded">
                    <span className="text-white text-sm">{result.companyName}</span>
                    <div className="flex space-x-4">
                      <span className="text-sm text-gray-300">
                        A: {result.versionA?.emailBodyWordCount || 'N/A'} words
                      </span>
                      <span className="text-sm text-gray-300">
                        B: {result.versionB?.emailBodyWordCount || 'N/A'} words
                      </span>
                      <span className={`text-sm ${result.wordCountCompliant ? 'text-green-500' : 'text-red-500'}`}>
                        {result.wordCountCompliant ? 'Compliant' : 'Non-Compliant'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* Error Message */}
        {status === 'error' && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 flex items-start">
            <AlertCircle className="w-6 h-6 text-red-500 mr-3 mt-0.5" />
            <div>
              <h3 className="text-red-500 font-medium mb-1">Processing Error</h3>
              <p className="text-red-400 text-sm">There was an error processing your batch. Please try again.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BatchProcessor;