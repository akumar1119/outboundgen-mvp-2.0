import React, { useState, useEffect } from 'react';
import { Copy, RefreshCw, Download, ArrowLeft, FileText, Phone } from 'lucide-react';
import { Button } from './ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Badge } from './ui/badge.jsx';
import { Separator } from './ui/separator.jsx';
import RegenerationReasonPopover from './RegenerationReasonPopover.jsx';
import BouncingDotsLoader from './BouncingDotsLoader.jsx';
import { safeGet } from '../utils/apiResponseFormatter.js';

// Enhanced email formatting function with strict content filtering
const formatEmailBody = (emailBody) => {
  // Ensure emailBody is a string
  if (typeof emailBody !== 'string') {
    // Silently convert non-string emailBody to string
    return typeof emailBody === 'object' ? JSON.stringify(emailBody, null, 2) : String(emailBody);
  }

  // Clean the email body to remove unwanted content
  const cleanedBody = cleanEmailContent(emailBody);

  // Split by double newlines and map to paragraph elements
  return cleanedBody.split('\n\n').map((paragraph, index) => {
    const trimmedParagraph = paragraph.trim();
    // Skip empty paragraphs
    if (!trimmedParagraph) return null;

    return (
      <p key={index} className="mb-4 last:mb-0">
        {trimmedParagraph}
      </p>
    );
  }).filter(Boolean); // Remove null entries
};

/**
 * Clean email content by removing unwanted text and formatting
 */
const cleanEmailContent = (content) => {
  if (!content || typeof content !== 'string') {
    return '';
  }

  let cleaned = content.trim();

  // Remove common unwanted patterns and prefixes
  const unwantedPatterns = [
    /^(Subject|Body|Email|Here is|The|This)[^\n]*:/im,
    /^\*\*Subject:\*\*\s*/im,
    /^\*\*Body:\*\*\s*/im,
    /^\*\*Email Body:\*\*\s*/im,
    /^(I|Here)[^\n]*(have|generated|created|written)[^\n]*[:\n]/im,
    /^Your email[^\n]*[:\n]/im,
    /^The following[^\n]*[:\n]/im,
    /^Below is[^\n]*[:\n]/im,
    /^As requested[^\n]*[:\n]/im,
    /^I have created[^\n]*[:\n]/im,
    /^Here is[^\n]*[:\n]/im,
    /^[\s\-]*$/m, // Remove lines with only whitespace or dashes
    /^[\s]*[•\-\*][\s]*/gm // Remove bullet points at start of lines
  ];

  for (const pattern of unwantedPatterns) {
    cleaned = cleaned.replace(pattern, '').trim();
  }

  // Remove markdown and formatting
  cleaned = cleaned
    .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove bold
    .replace(/\*([^*]+)\*/g, '$1')     // Remove italic
    .replace(/`([^`]+)`/g, '$1')        // Remove inline code
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove markdown links
    .replace(/^#+\s*/gm, '')           // Remove headers
    .replace(/^\s*[-*+]\s+/gm, '')     // Remove list items
    .replace(/\n{3,}/g, '\n\n')        // Normalize line breaks
    .trim();

  // Remove any remaining explanatory text that might be at the beginning or end
  const explanatoryPatterns = [
    /^[^\n]*?(?=\n\n|$)/m // Look for patterns that might be introductory text
  ];

  for (const pattern of explanatoryPatterns) {
    const match = cleaned.match(pattern);
    if (match && match[0] && (match[0].includes('email') || match[0].includes('generated') || match[0].includes('created'))) {
      cleaned = cleaned.replace(match[0], '').trim();
    }
  }

  return cleaned;
};

/**
 * Clean subject line by removing unwanted formatting
 */
const cleanSubjectContent = (subject) => {
  if (!subject || typeof subject !== 'string') {
    return 'Generated Email Subject';
  }

  let cleaned = subject.trim();

  // Remove markdown and unwanted formatting
  cleaned = cleaned
    .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove bold
    .replace(/\*([^*]+)\*/g, '$1')     // Remove italic
    .replace(/`([^`]+)`/g, '$1')        // Remove inline code
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove markdown links
    .replace(/^#+\s*/gm, '')           // Remove headers
    .replace(/\n+/g, ' ')              // Convert newlines to spaces
    .replace(/\s+/g, ' ')              // Normalize whitespace
    .trim();

  // Limit subject length
  if (cleaned.length > 100) {
    cleaned = cleaned.substring(0, 100).trim();
  }

  return cleaned || 'Generated Email Subject';
};

// Enhanced call script parser that handles both structured objects and free text
const parseCallScript = (callScript) => {
  if (!callScript) {
    return {
      opening: '',
      discoveryQuestions: [],
      valueProposition: '',
      objectionHandling: {},
      closing: '',
      estimatedDuration: '',
      keyTalkingPoints: [],
      rawSections: []
    };
  }

  // If callScript is already a structured object (new format), extract data directly
  if (typeof callScript === 'object' && !Array.isArray(callScript)) {
    return {
      opening: callScript.opening || '',
      discoveryQuestions: Array.isArray(callScript.questions) ? callScript.questions : [],
      valueProposition: callScript.valueProp || callScript.valueProposition || '',
      objectionHandling: Array.isArray(callScript.objectionHandlers)
        ? callScript.objectionHandlers.reduce((acc, handler, index) => {
            acc[`Common objection ${index + 1}`] = handler;
            return acc;
          }, {})
        : {},
      closing: callScript.close || callScript.closing || '',
      estimatedDuration: callScript.estimatedDuration || '5-7 minutes',
      keyTalkingPoints: Array.isArray(callScript.keyTalkingPoints) ? callScript.keyTalkingPoints : [],
      rawSections: [{
        type: 'structured',
        content: callScript.formatted || JSON.stringify(callScript)
      }]
    };
  }

  // If callScript is a string, use the existing free text parser
  if (typeof callScript === 'string') {
    return parseFreeTextCallScript(callScript);
  }

  // Fallback for any other format
  return {
    opening: '',
    discoveryQuestions: [],
    valueProposition: '',
    objectionHandling: {},
    closing: '',
    estimatedDuration: '',
    keyTalkingPoints: [],
    rawSections: []
  };
};

// Free text call script parser with basic pattern detection (original logic)
const parseFreeTextCallScript = (callScript) => {
  if (!callScript || typeof callScript !== 'string') {
    return {
      opening: '',
      discoveryQuestions: [],
      valueProposition: '',
      objectionHandling: {},
      closing: '',
      estimatedDuration: '',
      keyTalkingPoints: [],
      rawSections: []
    };
  }

  // Normalize line endings and split into sections
  const normalizedText = callScript.replace(/\r\n/g, '\n').trim();
  const lines = normalizedText.split('\n');

  const result = {
    opening: '',
    discoveryQuestions: [],
    valueProposition: '',
    objectionHandling: {},
    closing: '',
    estimatedDuration: '',
    keyTalkingPoints: [],
    rawSections: []
  };

  // Pattern detection for different sections
  let currentSection = 'opening';
  let currentContent = [];

  const sectionPatterns = {
    introduction: ['introduction', 'opening', 'greeting', 'hello', 'hi'],
    discovery: ['discovery', 'questions', 'qualifying', 'research'],
    value: ['value', 'proposition', 'benefits', 'solution'],
    objections: ['objections', 'handling', 'concerns', 'rebuttals'],
    closing: ['closing', 'next steps', 'wrap up', 'conclusion'],
    duration: ['duration', 'time', 'length', 'minutes'],
    talking: ['talking points', 'key points', 'main points']
  };

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    // Detect section headers
    const lowerLine = trimmedLine.toLowerCase();
    let newSection = null;

    for (const [section, keywords] of Object.entries(sectionPatterns)) {
      if (keywords.some(keyword => lowerLine.includes(keyword))) {
        newSection = section;
        break;
      }
    }

    // If we found a new section, save the previous one and start fresh
    if (newSection) {
      if (currentContent.length > 0) {
        result.rawSections.push({
          type: currentSection,
          content: currentContent.join('\n').trim()
        });
      }
      currentSection = newSection;
      currentContent = [];
      continue;
    }

    // Add line to current section
    currentContent.push(trimmedLine);
  }

  // Save the last section
  if (currentContent.length > 0) {
    result.rawSections.push({
      type: currentSection,
      content: currentContent.join('\n').trim()
    });
  }

  // Process raw sections into structured data
  result.rawSections.forEach(section => {
    const content = section.content;

    switch (section.type) {
      case 'introduction':
        result.opening = content;
        break;
      case 'discovery':
        // Extract questions (lines ending with ? or numbered items)
        result.discoveryQuestions = content
          .split('\n')
          .filter(line => line.trim().endsWith('?') || /^\d+\./.test(line.trim()))
          .map(line => line.replace(/^\d+\.\s*/, '').trim());
        break;
      case 'value':
        result.valueProposition = content;
        break;
      case 'objections':
        // Try to parse objection/response pairs
        const objectionLines = content.split('\n');
        for (let i = 0; i < objectionLines.length; i++) {
          const line = objectionLines[i].trim();
          if (line && !line.startsWith('-') && !line.startsWith('•')) {
            const nextLine = objectionLines[i + 1];
            if (nextLine && (nextLine.startsWith('-') || nextLine.startsWith('•'))) {
              result.objectionHandling[line] = nextLine.substring(1).trim();
              i++; // Skip the response line
            } else {
              result.objectionHandling[line] = '';
            }
          }
        }
        break;
      case 'closing':
        result.closing = content;
        break;
      case 'duration':
        // Extract duration numbers
        const durationMatch = content.match(/(\d+)\s*(minutes?|mins?)/i);
        if (durationMatch) {
          result.estimatedDuration = durationMatch[1] + ' minutes';
        }
        break;
      case 'talking':
        // Extract bullet points or numbered items
        result.keyTalkingPoints = content
          .split('\n')
          .filter(line => line.trim())
          .map(line => line.replace(/^[-•]\s*/, '').replace(/^\d+\.\s*/, '').trim());
        break;
      default:
        // If content doesn't fit a section, use it as opening
        if (!result.opening) {
          result.opening = content;
        }
    }
  });

  // If no structured sections found, use the raw text as opening
  if (result.rawSections.length === 0 && normalizedText) {
    result.opening = normalizedText;
  }

  return result;
};


const OutputViewer = ({
  generatedContent,
  mode,
  companyName,
  onCopyAll,
  onRegenerate,
  onExport,
  onBack,
  regenerationCounts,
  isCustomResearch,
  isRegenerating = false,
  regeneratingPart = null,
  // eslint-disable-next-line no-unused-vars
  researchData = '',  // Reserved for enhanced regeneration
  // eslint-disable-next-line no-unused-vars
  context = {}       // Reserved for enhanced regeneration
}) => {
  const [activeTab, setActiveTab] = useState('email');
  const [activeEmailIndex, setActiveEmailIndex] = useState(0);
  const [showRegenerationReason, setShowRegenerationReason] = useState(false);
  const [currentRegenerationType, setCurrentRegenerationType] = useState(null);
  const [currentEmailIndex, setCurrentEmailIndex] = useState(null);

  // Auto-tab selection based on mode
  useEffect(() => {
    switch (mode) {
      case 'Single Email':
        setActiveTab('email');
        break;
      case 'LinkedIn':
        setActiveTab('linkedin');
        break;
      case 'Call Script':
        setActiveTab('callScript');
        break;
      case 'Cadence':
        setActiveTab('email');
        break;
      default:
        setActiveTab('email');
    }
  }, [mode]);
  
  // Mode-specific data structure to handle separate API calls
  const getDefaultStructure = (mode) => {
    const baseStructure = {
      qualityScore: 80,
      personalizationLevel: 'medium',
      personalizationInsights: {
        personalizationLevel: 'medium',
        primaryTrigger: 'Business optimization',
        targetPersonas: [],
        valueFocus: [],
        productSolution: [],
        competitiveContext: [],
        extractedPainPoints: []
      },
      painPoints: []
    };

    switch (mode) {
      case 'Single Email':
        return {
          ...baseStructure,
          subject: '',
          emailBody: ''
        };
      case 'LinkedIn':
        return {
          ...baseStructure,
          subject: '',
          linkedin: ''
        };
      case 'Call Script':
        return {
          ...baseStructure,
          callScript: ''
        };
      case 'Cadence':
        return {
          ...baseStructure,
          cadence: []
        };
      default:
        return {
          ...baseStructure,
          subject: '',
          emailBody: '',
          linkedin: '',
          cadence: []
        };
    }
  };

  // Get mode-specific content, handling both old monolithic and new separate API structures
  const getContent = () => {
    if (generatedContent?.versionA) {
      // Old monolithic structure - filter by mode
      const versionA = generatedContent.versionA;
      const defaultStruct = getDefaultStructure(mode);

      return {
        ...defaultStruct,
        qualityScore: versionA.qualityScore || defaultStruct.qualityScore,
        personalizationLevel: versionA.personalizationLevel || defaultStruct.personalizationLevel,
        personalizationInsights: {
          ...defaultStruct.personalizationInsights,
          ...versionA.personalizationInsights,
          extractedPainPoints: versionA.personalizationInsights?.extractedPainPoints ||
                               versionA.painPoints ||
                               defaultStruct.personalizationInsights.extractedPainPoints
        },
        subject: versionA.subject || defaultStruct.subject,
        emailBody: versionA.emailBody || defaultStruct.emailBody,
        linkedin: versionA.linkedin || defaultStruct.linkedin,
        cadence: versionA.cadence || defaultStruct.cadence,
        callScript: versionA.callScript || defaultStruct.callScript
      };
    } else {
      // Fallback structure
      return {
        ...getDefaultStructure(mode),
        ...generatedContent,
        personalizationInsights: {
          ...getDefaultStructure(mode).personalizationInsights,
          ...generatedContent?.personalizationInsights
        }
      };
    }
  };

  const content = getContent();

  // Parse call script for both structured object and free text handling
  const parsedCallScript = parseCallScript(content.callScript);

  // Available pain points from the generated content - support both old and new structure
  const availablePainPoints = content.personalizationInsights?.extractedPainPoints ||
                            content.painPoints ||
                            [];

  // Get personalization insights with fallback for different data structures
  const personalizationInsights = content.personalizationInsights || {
    personalizationLevel: content.personalizationLevel || 'medium',
    primaryTrigger: content.primaryTrigger || '',
    targetPersonas: content.targetPersonas || [],
    valueFocus: content.valueFocus || [],
    productSolution: content.productSolution || [],
    competitiveContext: content.competitiveContext || [],
    extractedPainPoints: content.painPoints || []
  };
  
  // Context for enhanced regeneration (reserved for future use)
  // const regenerationContext = {
  //   userPersona: context.userPersona || {},
  //   researchCriteria: context.researchCriteria || {},
  //   researchData: researchData || '',
  //   companyName: companyName || ''
  // };
  
  // Handle regeneration reason selection
  const handleRegenerationReasonSelect = (reason) => {
    if (currentRegenerationType) {
      // Call the enhanced regeneration function with reason
      onRegenerate(currentRegenerationType, reason, currentEmailIndex);
    }
    setShowRegenerationReason(false);
    setCurrentRegenerationType(null);
    setCurrentEmailIndex(null);
  };
  
  // Handle regeneration button click
  const handleRegenerateClick = (type, emailIndex = null) => {
    setCurrentRegenerationType(type);
    setCurrentEmailIndex(emailIndex);
    setShowRegenerationReason(true);
  };
  
  // Check if optimized generation was used (has qualityScore)
  const isOptimized = content.qualityScore !== undefined;
  
  return (
    <div className="bg-[#0E0E0E] rounded-xl border border-white/10 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-white/10">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center">
            <Button 
              onClick={onBack} 
              variant="outline" 
              className="mr-4 hover:bg-[#2A2A2A] transition-colors duration-300"
            >
              <ArrowLeft size={16} className="mr-2" />
              Back
            </Button>
            <h2 className="text-2xl font-bold text-white">Generated Content</h2>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button 
              onClick={() => onCopyAll(content)} 
              variant="outline"
              className="hover:bg-[#2A2A2A] transition-colors duration-300"
            >
              <Copy size={16} className="mr-2" />
              Copy All
            </Button>
            <Button 
              onClick={() => onExport('A')} 
              variant="outline"
              className="hover:bg-[#2A2A2A] transition-colors duration-300"
            >
              <Download size={16} className="mr-2" />
              Export
            </Button>
          </div>
        </div>
        
        {/* Company and Custom Research Info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <h3 className="text-lg font-semibold text-white mr-2">Company:</h3>
            <p className="text-gray-300">{companyName}</p>
          </div>
          
          {isCustomResearch && (
            <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
              Custom Research
            </Badge>
          )}
        </div>
        
        {/* Quality Score Display - Only shown for optimized generation */}
        {isOptimized && (
          <div className="mt-3 p-3 bg-cyan-500/10 rounded-lg border border-cyan-500/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <span className="text-sm font-medium text-cyan-400 mr-2">Quality Score:</span>
                <span className="text-sm font-bold text-white">{content.qualityScore}/100</span>
              </div>
              <div className="flex items-center">
                <span className="text-sm font-medium text-cyan-400 mr-2">Personalization:</span>
                <span className="text-sm font-bold text-white">{personalizationInsights.personalizationLevel}</span>
              </div>
            </div>
            {personalizationInsights.primaryTrigger && (
              <div className="mt-2">
                <span className="text-sm font-medium text-cyan-400 mr-2">Primary Trigger:</span>
                <span className="text-sm text-white">{personalizationInsights.primaryTrigger}</span>
              </div>
            )}
            {personalizationInsights.targetPersonas && personalizationInsights.targetPersonas.length > 0 && (
              <div className="mt-1">
                <span className="text-sm font-medium text-cyan-400 mr-2">Target Personas:</span>
                <span className="text-sm text-white">{personalizationInsights.targetPersonas.join(', ')}</span>
              </div>
            )}
            {personalizationInsights.valueFocus && personalizationInsights.valueFocus.length > 0 && (
              <div className="mt-1">
                <span className="text-sm font-medium text-cyan-400 mr-2">Value Focus:</span>
                <span className="text-sm text-white">{personalizationInsights.valueFocus.join(', ')}</span>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Tabs */}
      <div className="flex border-b border-white/10">
        {/* Email Tab - Show for Single Email and Cadence modes */}
        {(mode === 'Single Email' || mode === 'Cadence') && (
          <button
            onClick={() => setActiveTab('email')}
            className={`px-6 py-3 font-medium text-sm transition-colors duration-300 ${
              activeTab === 'email'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Email Outreach
          </button>
        )}

        {/* LinkedIn Tab - Show for LinkedIn mode only */}
        {mode === 'LinkedIn' && (
          <button
            onClick={() => setActiveTab('linkedin')}
            className={`px-6 py-3 font-medium text-sm transition-colors duration-300 ${
              activeTab === 'linkedin'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            LinkedIn Message
          </button>
        )}

        {/* Call Script Tab - Show for Call Script mode only */}
        {mode === 'Call Script' && (
          <button
            onClick={() => setActiveTab('callScript')}
            className={`px-6 py-3 font-medium text-sm transition-colors duration-300 ${
              activeTab === 'callScript'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Call Script
          </button>
        )}
      </div>
      
      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'email' && (
          <div>
            {mode === 'Single Email' ? (
              // Single Email Mode
              <div className="space-y-6">
                <Card className="bg-[#1A1A1A] border-white/10">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg">Email Subject</CardTitle>
                      <Button
                        onClick={() => handleRegenerateClick('subject')}
                        disabled={regenerationCounts.subject >= 3 || isRegenerating}
                        variant="ghost"
                        size="sm"
                        className="text-cyan-400 hover:text-cyan-300 hover:bg-[#2A2A2A] transition-colors duration-300 relative"
                      >
                        {isRegenerating && regeneratingPart === 'subject' ? (
                          <BouncingDotsLoader dotCount={3} size="small" color="cyan" />
                        ) : (
                          <RefreshCw size={16} />
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-white">{cleanSubjectContent(content.subject)}</p>
                  </CardContent>
                </Card>
                
                <Card className="bg-[#1A1A1A] border-white/10">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg">Email Body</CardTitle>
                      <Button
                        onClick={() => handleRegenerateClick('emailBody')}
                        disabled={regenerationCounts.emailBody >= 3 || isRegenerating}
                        variant="ghost"
                        size="sm"
                        className="text-cyan-400 hover:text-cyan-300 hover:bg-[#2A2A2A] transition-colors duration-300 relative"
                      >
                        {isRegenerating && regeneratingPart === 'emailBody' ? (
                          <BouncingDotsLoader dotCount={3} size="small" color="cyan" />
                        ) : (
                          <RefreshCw size={16} />
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-white">
                      {formatEmailBody(content.emailBody)}
                    </div>
                  </CardContent>
                </Card>
                
                <div className="flex justify-center">
                  <Button
                    onClick={() => handleRegenerateClick('fullEmail')}
                    disabled={regenerationCounts.fullEmail >= 3 || isRegenerating}
                    variant="outline"
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white border-0 px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed relative"
                  >
                    {isRegenerating && regeneratingPart === 'fullEmail' ? (
                      <BouncingDotsLoader dotCount={3} size="small" color="white" />
                    ) : (
                      <>
                        <RefreshCw size={16} className="mr-2" />
                        Regenerate Email
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              // Cadence Mode - Multiple Emails
              <div className="space-y-6">
                {/* Email Toggle */}
                <div className="flex space-x-2 overflow-x-auto pb-2">
                  {(content.cadence || []).map((email, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveEmailIndex(index)}
                      className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors duration-300 ${
                        activeEmailIndex === index
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg'
                          : 'bg-[#2A2A2A] text-gray-300 hover:bg-[#3A3A3A]'
                      }`}
                    >
                      {email.title || `Email ${index + 1}`}
                    </button>
                  ))}
                </div>
                
                {/* Active Email */}
                {(content.cadence || [])[activeEmailIndex] && (
                  <div className="space-y-6">
                    <Card className="bg-[#1A1A1A] border-white/10">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-lg">
                            {(content.cadence || [])[activeEmailIndex]?.title || `Email ${activeEmailIndex + 1}`}
                          </CardTitle>
                          <Button
                            onClick={() => handleRegenerateClick('subject', activeEmailIndex)}
                            disabled={regenerationCounts.subject >= 3 || isRegenerating}
                            variant="ghost"
                            size="sm"
                            className="text-cyan-400 hover:text-cyan-300 hover:bg-[#2A2A2A] transition-colors duration-300 relative"
                          >
                            {isRegenerating && regeneratingPart === 'subject' ? (
                              <BouncingDotsLoader dotCount={3} size="small" color="cyan" />
                            ) : (
                              <RefreshCw size={16} />
                            )}
                          </Button>
                        </div>
                        <p className="text-sm text-gray-400">
                          {(content.cadence || [])[activeEmailIndex]?.description || ''}
                        </p>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="text-sm font-medium text-gray-400 mb-1">Subject</h4>
                            <p className="text-white">
                              {cleanSubjectContent((content.cadence || [])[activeEmailIndex]?.subject || '')}
                            </p>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-400 mb-1">Body</h4>
                            <div className="text-white">
                              {formatEmailBody((content.cadence || [])[activeEmailIndex]?.body || '')}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <div className="flex justify-center">
                      <Button
                        onClick={() => handleRegenerateClick('fullEmail', activeEmailIndex)}
                        disabled={regenerationCounts.fullEmail >= 3 || isRegenerating}
                        variant="outline"
                        className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white border-0 px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed relative"
                      >
                        {isRegenerating && regeneratingPart === 'fullEmail' ? (
                          <BouncingDotsLoader dotCount={3} size="small" color="white" />
                        ) : (
                          <>
                            <RefreshCw size={16} className="mr-2" />
                            Regenerate Email
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'linkedin' && (
          <Card className="bg-[#1A1A1A] border-white/10">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">LinkedIn Message</CardTitle>
                <Button
                  onClick={() => handleRegenerateClick('linkedin')}
                  disabled={regenerationCounts.linkedin >= 3 || isRegenerating}
                  variant="ghost"
                  size="sm"
                  className="text-cyan-400 hover:text-cyan-300 hover:bg-[#2A2A2A] transition-colors duration-300 relative"
                >
                  {isRegenerating && regeneratingPart === 'linkedin' ? (
                    <BouncingDotsLoader dotCount={3} size="small" color="cyan" />
                  ) : (
                    <RefreshCw size={16} />
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {content.subject && (
                <div className="mb-4">
                  <div className="text-sm text-gray-400 mb-1">Subject:</div>
                  <div className="text-white font-medium">
                    {cleanSubjectContent(content.subject)}
                  </div>
                </div>
              )}
              <div className="text-white whitespace-pre-line">
                {content.linkedin}
              </div>
            </CardContent>
          </Card>
        )}
        
        {activeTab === 'callScript' && (
          <div className="space-y-6">
            <Card className="bg-[#1A1A1A] border-white/10">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Call Script</CardTitle>
                  <Button
                    onClick={() => handleRegenerateClick('callScript')}
                    disabled={regenerationCounts.callScript >= 3 || isRegenerating}
                    variant="ghost"
                    size="sm"
                    className="text-cyan-400 hover:text-cyan-300 hover:bg-[#2A2A2A] transition-colors duration-300 relative"
                  >
                    {isRegenerating && regeneratingPart === 'callScript' ? (
                      <BouncingDotsLoader dotCount={3} size="small" color="cyan" />
                    ) : (
                      <RefreshCw size={16} />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {parsedCallScript.rawSections.length > 0 || parsedCallScript.opening ? (
                  <div className="space-y-6">
                    {/* Opening */}
                    {parsedCallScript.opening && (
                      <div>
                        <h4 className="text-white font-medium mb-2">Opening & Rapport Building</h4>
                        <div className="text-gray-300 whitespace-pre-line">{parsedCallScript.opening}</div>
                      </div>
                    )}

                    {/* Discovery Questions */}
                    {parsedCallScript.discoveryQuestions.length > 0 && (
                      <div>
                        <h4 className="text-white font-medium mb-2">Discovery Questions</h4>
                        <ul className="space-y-2">
                          {parsedCallScript.discoveryQuestions.map((question, index) => (
                            <li key={index} className="text-gray-300">• {question}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Value Proposition */}
                    {parsedCallScript.valueProposition && (
                      <div>
                        <h4 className="text-white font-medium mb-2">Value Proposition</h4>
                        <div className="text-gray-300 whitespace-pre-line">{parsedCallScript.valueProposition}</div>
                      </div>
                    )}

                    {/* Objection Handling */}
                    {Object.keys(parsedCallScript.objectionHandling).length > 0 && (
                      <div>
                        <h4 className="text-white font-medium mb-2">Objection Handling</h4>
                        <div className="space-y-3">
                          {Object.entries(parsedCallScript.objectionHandling).map(([objection, response], index) => (
                            <div key={index} className="space-y-2">
                              <p className="text-cyan-400 font-medium">Objection: {objection}</p>
                              {response && <p className="text-gray-300">Response: {response}</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Closing */}
                    {parsedCallScript.closing && (
                      <div>
                        <h4 className="text-white font-medium mb-2">Closing</h4>
                        <div className="text-gray-300 whitespace-pre-line">{parsedCallScript.closing}</div>
                      </div>
                    )}

                    {/* Estimated Duration */}
                    {parsedCallScript.estimatedDuration && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Estimated Duration:</span>
                        <span className="text-white font-medium">{parsedCallScript.estimatedDuration}</span>
                      </div>
                    )}

                    {/* Key Talking Points */}
                    {parsedCallScript.keyTalkingPoints.length > 0 && (
                      <div>
                        <h4 className="text-white font-medium mb-2">Key Talking Points</h4>
                        <ul className="space-y-1">
                          {parsedCallScript.keyTalkingPoints.map((point, index) => (
                            <li key={index} className="text-gray-300 text-sm">• {point}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Fallback: Show raw sections if no structured content */}
                    {parsedCallScript.rawSections.length > 0 && !parsedCallScript.opening && !parsedCallScript.valueProposition && (
                      <div>
                        <h4 className="text-white font-medium mb-2">Call Script Content</h4>
                        <div className="text-gray-300 whitespace-pre-line">
                          {parsedCallScript.rawSections.map(section => section.content).join('\n\n')}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-gray-400">
                    No call script available. Please generate content first.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Regenerate Call Script Button */}
            <div className="flex justify-center">
              <Button
                onClick={() => handleRegenerateClick('callScript')}
                disabled={regenerationCounts.callScript >= 3 || isRegenerating}
                variant="outline"
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white border-0 px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed relative"
              >
                {isRegenerating && regeneratingPart === 'callScript' ? (
                  <BouncingDotsLoader dotCount={3} size="small" color="white" />
                ) : (
                  <>
                    <RefreshCw size={16} className="mr-2" />
                    Regenerate Call Script
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
      
      {/* Regeneration Reason Popover */}
      <RegenerationReasonPopover
        isVisible={showRegenerationReason}
        onClose={() => {
          setShowRegenerationReason(false);
          setCurrentRegenerationType(null);
          setCurrentEmailIndex(null);
        }}
        onReasonSelect={handleRegenerationReasonSelect}
        availablePainPoints={availablePainPoints}
        position="bottom"
      />
    </div>
  );
};

export default OutputViewer;