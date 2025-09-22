// src/components/ResearchPromptGeneratorDialog.jsx
import React, { useState, useEffect } from 'react';
import { FileText, X, Copy, ChevronDown, ChevronUp, AlertCircle, Zap, Settings, Sparkles, Clipboard, Check } from 'lucide-react';

const ResearchPromptGeneratorDialog = ({ isOpen, onClose, onGenerateResearch, isGenerating = false }) => {
  const [researchMode, setResearchMode] = useState('basic'); // 'basic' or 'advanced'
  const [showPromptSection, setShowPromptSection] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  // Basic mode inputs
  const [companyName, setCompanyName] = useState('');
  const [productService, setProductService] = useState('');

  // Advanced mode inputs
  const [advancedInputs, setAdvancedInputs] = useState({
    companyName: '',
    productService: '',
    industry: '',
    geography: '',
    solutionType: '',
    targetStakeholder: '',
    dealContext: '',
    companySize: '',
    specificChallenges: '',
    competitiveContext: ''
  });

  // Reset all inputs when dialog opens/closes
  useEffect(() => {
    if (isOpen) {
      // Reset all inputs when dialog opens - batch state updates to prevent multiple re-renders
      const resetAdvancedInputs = {
        companyName: '',
        productService: '',
        industry: '',
        geography: '',
        solutionType: '',
        targetStakeholder: '',
        dealContext: '',
        companySize: '',
        specificChallenges: '',
        competitiveContext: ''
      };

      // Batch all state updates together
      setCompanyName('');
      setProductService('');
      setAdvancedInputs(resetAdvancedInputs);
      setCopied(false);
      setResearchMode('basic');
      setShowPromptSection(false);
    }
  }, [isOpen]);

  const getBasicPrompt = () => {
    const company = companyName || '[COMPANY NAME]';
    const product = productService || '[YOUR PRODUCT/SERVICE]';

    return `You are a senior Business Analyst and Market Researcher supporting B2B sales professionals. You specialize in deep account research for companies, identifying opportunities for personalized outreach.

Your audience includes business leaders and decision-makers. The value proposition angle to emphasize is: ${product}

Research ${company} and provide your findings in the following EXACT format. Do not deviate from this structure:

# ${company} - Company Research

## Company Overview
- **Business Type & Revenue Model**: [1 concise sentence]
- **Headquarters**: [City, State, Country]
- **Employee Count**: [Number or range]
- **Annual Revenue**: [Amount or range]
- **Industry/Sub-sector**: [Specific industry]
- **Market Position**: [Brief position description]

## Key Information
- [3-5 concise bullets, 15-25 words each]

## Business Areas Analysis
Analyze all major business areas
- **IT / Technology**: [1-2 concise sentences]
- **Finance**: [1-2 concise sentences]
- **Operations**: [1-2 concise sentences]
- **Sales & Marketing**: [1-2 concise sentences]
- **HR / People**: [1-2 concise sentences]
- **Customer Experience**: [1-2 concise sentences]
- **Other Areas**: [1-2 concise sentences if relevant]

## Core Challenges
Identify major business challenges
- **Challenge 1**: [1-2 concise sentences, most significant]
- **Challenge 2**: [1-2 concise sentences, second most significant]
- **Challenge 3**: [1-2 concise sentences, third most significant]

## Recent Developments & Triggers
Identify recent developments that could create opportunities
- **Recent News**: [1-2 concise sentences]
- **Leadership Changes**: [1-2 concise sentences]
- **Strategic Moves**: [1-2 concise sentences]
- **Market Shifts**: [1-2 concise sentences]

## Value Alignment Analysis
Analyze how solutions might align with company needs
- **Alignment Point 1**: [1-2 concise sentences]
- **Alignment Point 2**: [1-2 concise sentences]
- **Alignment Point 3**: [1-2 concise sentences]

## Decision-Maker Insights
- **Target Persona**: Business leaders and decision-makers
- **Priorities**: Strategic objectives and operational excellence
- **Potential Motivations**: [1-2 concise sentences]
- **Potential Objections**: [1-2 concise sentences]

## Research Notes
- **Key Insights**: [2-3 concise bullets, 15-25 words each]
- **Opportunity Areas**: [2-3 concise bullets, 15-25 words each]
- **Engagement Strategy**: [1-2 concise sentences]

IMPORTANT INSTRUCTIONS:
1. Provide accurate, up-to-date information based on real research
2. Focus specifically on the areas indicated in the input fields above
3. LENGTH CONTROL:
   - Each bullet point must be 1-2 concise sentences maximum
   - Each section should have no more than 3-5 bullet points
   - Total response should not exceed 800 words
   - Focus only on the most critical information that directly relates to the input criteria
4. PRIORITIZATION:
   - Only include information that directly relates to the specified business areas, challenges, and triggers
   - For each section, rank information by importance and include only the top 3-5 items
   - Omit general information that doesn't specifically address the input criteria
   - When multiple data points exist, choose the most recent or most relevant
5. FORMATTING RULES:
   - Use telegraphic style (remove unnecessary words)
   - Each bullet point should be concise to the point, without fluff
   - Avoid adjectives and adverbs that don't add factual information
   - Use abbreviations where appropriate (e.g., "Q1" instead of "first quarter")
   - Combine related points into single bullets when possible
6. Do not make up information, speculate, or fabricate details
7. Maintain this exact formatting structure with all headers left-aligned and consistent spacing
8. Emphasize information relevant to the target persona and their priorities`;
  };

  const getAdvancedPrompt = () => {
    const inputs = advancedInputs;
    const company = inputs.companyName || '[COMPANY NAME]';
    const product = inputs.productService || '[YOUR PRODUCT/SERVICE]';

    return `You are a senior Business Analyst and Market Researcher supporting B2B sales professionals. You specialize in deep account research for companies, identifying opportunities for personalized outreach.

Your audience includes business leaders and decision-makers. The value proposition angle to emphasize is: ${product}

TARGET COMPANY: ${company}
INDUSTRY: ${inputs.industry || '[INDUSTRY]'}
GEOGRAPHY: ${inputs.geography || '[GEOGRAPHY]'}
SOLUTION TYPE: ${inputs.solutionType || '[SOLUTION TYPE]'}
TARGET STAKEHOLDER: ${inputs.targetStakeholder || '[TARGET STAKEHOLDER]'}
DEAL CONTEXT: ${inputs.dealContext || '[DEAL CONTEXT]'}
COMPANY SIZE: ${inputs.companySize || '[COMPANY SIZE]'}
SPECIFIC CHALLENGES: ${inputs.specificChallenges || '[SPECIFIC CHALLENGES]'}
COMPETITIVE CONTEXT: ${inputs.competitiveContext || '[COMPETITIVE CONTEXT]'}

Research ${company} and provide your findings in the following EXACT format. Do not deviate from this structure:

# ${company} - Company Research

## Company Overview
- **Business Type & Revenue Model**: [1 concise sentence]
- **Headquarters**: [City, State, Country]
- **Employee Count**: [Number or range]
- **Annual Revenue**: [Amount or range]
- **Industry/Sub-sector**: [Specific industry]
- **Market Position**: [Brief position description]

## Key Information
- [3-5 concise bullets, 15-25 words each]

## Business Areas Analysis
Analyze all major business areas
- **IT / Technology**: [1-2 concise sentences]
- **Finance**: [1-2 concise sentences]
- **Operations**: [1-2 concise sentences]
- **Sales & Marketing**: [1-2 concise sentences]
- **HR / People**: [1-2 concise sentences]
- **Customer Experience**: [1-2 concise sentences]
- **Other Areas**: [1-2 concise sentences if relevant]

## Core Challenges
Identify major business challenges
- **Challenge 1**: [1-2 concise sentences, most significant]
- **Challenge 2**: [1-2 concise sentences, second most significant]
- **Challenge 3**: [1-2 concise sentences, third most significant]

## Recent Developments & Triggers
${inputs.dealContext ? `Focus on triggers related to: ${inputs.dealContext}` : 'Identify recent developments that could create opportunities'}
- **Recent News**: [1-2 concise sentences]
- **Leadership Changes**: [1-2 concise sentences]
- **Strategic Moves**: [1-2 concise sentences]
- **Market Shifts**: [1-2 concise sentences]

## Value Alignment Analysis
${inputs.competitiveContext ? `Focus on: ${inputs.competitiveContext}` : 'Analyze how solutions might align with company needs'}
- **Alignment Point 1**: [1-2 concise sentences]
- **Alignment Point 2**: [1-2 concise sentences]
- **Alignment Point 3**: [1-2 concise sentences]

## Decision-Maker Insights
- **Target Persona**: ${inputs.targetStakeholder || 'Business leaders and decision-makers'}
- **Priorities**: Strategic objectives and operational excellence
- **Potential Motivations**: [1-2 concise sentences]
- **Potential Objections**: [1-2 concise sentences]

## Research Notes
- **Key Insights**: [2-3 concise bullets, 15-25 words each]
- **Opportunity Areas**: [2-3 concise bullets, 15-25 words each]
- **Engagement Strategy**: ${inputs.dealContext ? `Focus on ${inputs.dealContext} approach` : '[1-2 concise sentences]'}

IMPORTANT INSTRUCTIONS:
1. Provide accurate, up-to-date information based on real research
2. Focus specifically on the areas indicated in the input fields above
3. LENGTH CONTROL:
   - Each bullet point must be 1-2 concise sentences maximum
   - Each section should have no more than 3-5 bullet points
   - Total response should not exceed 800 words
   - Focus only on the most critical information that directly relates to the input criteria
4. PRIORITIZATION:
   - Only include information that directly relates to the specified business areas, challenges, and triggers
   - For each section, rank information by importance and include only the top 3-5 items
   - Omit general information that doesn't specifically address the input criteria
   - When multiple data points exist, choose the most recent or most relevant
5. FORMATTING RULES:
   - Use telegraphic style (remove unnecessary words)
   - Each bullet point should be concise to the point, without fluff
   - Avoid adjectives and adverbs that don't add factual information
   - Use abbreviations where appropriate (e.g., "Q1" instead of "first quarter")
   - Combine related points into single bullets when possible
6. Do not make up information, speculate, or fabricate details
7. Maintain this exact formatting structure with all headers left-aligned and consistent spacing
8. Emphasize information relevant to the target persona and their priorities`;
  };

  const getCurrentPrompt = () => {
    return researchMode === 'basic' ? getBasicPrompt() : getAdvancedPrompt();
  };

  const handleCopyPrompt = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(getCurrentPrompt());

        // Start the success animation sequence
        setCopied(true);
        setTimeout(() => {
          setShowSuccess(true);
          setTimeout(() => {
            setIsClosing(true);
            setTimeout(() => {
              onClose();
              // Reset all states for next open
              setCopied(false);
              setShowSuccess(false);
              setIsClosing(false);
            }, 300); // Wait for fade out animation
          }, 1500); // Show success for 1.5 seconds
        }, 200); // Brief delay to show button state change
      }
    } catch (err) {
      console.error('Failed to copy prompt: ', err);
    }
  };

  const handleGenerateResearch = () => {
    const prompt = getCurrentPrompt();
    onGenerateResearch(prompt);
    onClose();
  };

  const isFormValid = () => {
    if (researchMode === 'basic') {
      return companyName.trim() && productService.trim();
    } else {
      return advancedInputs.companyName.trim() && advancedInputs.productService.trim();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Dialog Container - Same dimensions and styling as original */}
      <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl w-full max-w-5xl min-h-[85vh] max-h-[95vh] flex flex-col shadow-2xl ring-1 ring-white/5">
        {/* Header - Same styling as original */}
        <div className="flex justify-between items-center p-3 border-b border-white/10 flex-shrink-0 bg-gradient-to-r from-cyan-500/5 to-purple-500/5">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-cyan-500/20 to-purple-500/20 p-2 rounded-lg ring-1 ring-cyan-500/20">
              <Zap className="text-cyan-400" size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Generate Research Prompt</h2>
              <p className="text-gray-400 text-xs mt-1">Create structured research prompts for AI generation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-all duration-300 hover:bg-white/10 p-1.5 rounded-lg group"
          >
            <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          {/* Fixed Research Mode Selection */}
          <div className="flex-shrink-0">
            <div className="p-4 border-b border-white/10">
              <div className="flex gap-4">
                <button
                  onClick={() => setResearchMode('basic')}
                  className={`flex items-center gap-3 px-6 py-4 rounded-lg border-2 transition-all duration-300 ${
                    researchMode === 'basic'
                      ? 'border-cyan-500 bg-cyan-500/10 text-white'
                      : 'border-white/10 bg-[#0E0E0E] text-gray-300 hover:border-white/20'
                  }`}
                >
                  <Zap className={researchMode === 'basic' ? 'text-cyan-400' : 'text-gray-400'} size={20} />
                  <div className="text-left">
                    <div className="font-semibold">Quick Research</div>
                    <div className="text-sm opacity-80">Fast & simple - just company and solution</div>
                  </div>
                </button>

                <button
                  onClick={() => setResearchMode('advanced')}
                  className={`flex items-center gap-3 px-6 py-4 rounded-lg border-2 transition-all duration-300 ${
                    researchMode === 'advanced'
                      ? 'border-purple-500 bg-purple-500/10 text-white'
                      : 'border-white/10 bg-[#0E0E0E] text-gray-300 hover:border-white/20'
                  }`}
                >
                  <Settings className={researchMode === 'advanced' ? 'text-purple-400' : 'text-gray-400'} size={20} />
                  <div className="text-left">
                    <div className="font-semibold">Advanced Research</div>
                    <div className="text-sm opacity-80">Detailed context for precision targeting</div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto custom-scrollbar pb-4">
            {/* Input Fields */}
            <div className="p-6 border-b border-white/10 bg-gradient-to-r from-cyan-500/5 to-purple-500/5">
              {researchMode === 'basic' ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-4 sm:gap-6">
                    <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 p-3 rounded-xl ring-1 ring-cyan-500/20 flex-shrink-0">
                      <Sparkles className="text-cyan-400" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-white mb-2 tracking-tight">Quick Research Generator</h3>
                      <p className="text-gray-300 text-sm mb-4 leading-relaxed">AI will automatically adapt to the company's industry and context</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Company Name *
                          </label>
                          <input
                            type="text"
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            placeholder="Enter company name..."
                            className="w-full px-4 py-2 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Your Product/Service *
                          </label>
                          <input
                            type="text"
                            value={productService}
                            onChange={(e) => setProductService(e.target.value)}
                            placeholder="Describe your product or service..."
                            className="w-full px-4 py-2 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-300"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start gap-4 sm:gap-6">
                    <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 p-3 rounded-xl ring-1 ring-purple-500/20 flex-shrink-0">
                      <Settings className="text-purple-400" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-white mb-2 tracking-tight">Advanced Research Generator</h3>
                      <p className="text-gray-300 text-sm mb-4 leading-relaxed">Provide detailed context for more targeted research results</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Company Name *
                          </label>
                          <input
                            type="text"
                            value={advancedInputs.companyName}
                            onChange={(e) => setAdvancedInputs(prev => ({ ...prev, companyName: e.target.value }))}
                            placeholder="Enter company name..."
                            className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Your Product/Service *
                          </label>
                          <input
                            type="text"
                            value={advancedInputs.productService}
                            onChange={(e) => setAdvancedInputs(prev => ({ ...prev, productService: e.target.value }))}
                            placeholder="Describe your product or service..."
                            className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Industry
                          </label>
                          <input
                            type="text"
                            value={advancedInputs.industry}
                            onChange={(e) => setAdvancedInputs(prev => ({ ...prev, industry: e.target.value }))}
                            placeholder="e.g., SaaS, Healthcare, Finance..."
                            className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Geography
                          </label>
                          <input
                            type="text"
                            value={advancedInputs.geography}
                            onChange={(e) => setAdvancedInputs(prev => ({ ...prev, geography: e.target.value }))}
                            placeholder="e.g., North America, Europe, Global..."
                            className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Solution Type
                          </label>
                          <input
                            type="text"
                            value={advancedInputs.solutionType}
                            onChange={(e) => setAdvancedInputs(prev => ({ ...prev, solutionType: e.target.value }))}
                            placeholder="e.g., Software, Consulting, Platform..."
                            className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Target Stakeholder
                          </label>
                          <input
                            type="text"
                            value={advancedInputs.targetStakeholder}
                            onChange={(e) => setAdvancedInputs(prev => ({ ...prev, targetStakeholder: e.target.value }))}
                            placeholder="e.g., CIO, VP of Sales, HR Director..."
                            className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Deal Context
                          </label>
                          <input
                            type="text"
                            value={advancedInputs.dealContext}
                            onChange={(e) => setAdvancedInputs(prev => ({ ...prev, dealContext: e.target.value }))}
                            placeholder="e.g., New logo, expansion, renewal, competitive displacement..."
                            className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Company Size
                          </label>
                          <input
                            type="text"
                            value={advancedInputs.companySize}
                            onChange={(e) => setAdvancedInputs(prev => ({ ...prev, companySize: e.target.value }))}
                            placeholder="e.g., Enterprise, Mid-market, Startup..."
                            className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Specific Challenges
                          </label>
                          <input
                            type="text"
                            value={advancedInputs.specificChallenges}
                            onChange={(e) => setAdvancedInputs(prev => ({ ...prev, specificChallenges: e.target.value }))}
                            placeholder="e.g., Digital transformation, cost optimization..."
                            className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Competitive Context
                          </label>
                          <input
                            type="text"
                            value={advancedInputs.competitiveContext}
                            onChange={(e) => setAdvancedInputs(prev => ({ ...prev, competitiveContext: e.target.value }))}
                            placeholder="e.g., Replacing legacy systems, competitive differentiation..."
                            className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Generated Prompt Section */}
            <div className="border-b border-white/10">
              <button
                onClick={() => setShowPromptSection(!showPromptSection)}
                className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors duration-300"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 p-2 rounded-xl ring-1 ring-green-500/20">
                    <FileText className="text-green-400" size={20} />
                  </div>
                  <div className="text-left">
                    <h3 className="text-base font-semibold text-white">Generated Research Prompt</h3>
                    <p className="text-gray-300 text-sm">
                      {researchMode === 'basic' ? 'Basic' : 'Advanced'} research prompt ready for AI generation
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`text-gray-400 transition-transform duration-300 ${showPromptSection ? 'rotate-180' : ''}`}
                  size={20}
                />
              </button>
            </div>

            {showPromptSection && (
              <div className="flex-1 overflow-hidden flex flex-col px-6 pb-6 min-h-0">
                <div className="mb-4 flex-shrink-0">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <span className="bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">
                      📋 {researchMode === 'basic' ? 'Basic' : 'Advanced'} Research Prompt
                    </span>
                  </h3>
                </div>

                <div className="flex-1 min-h-0">
                  <div className="bg-[#0E0E0E] border border-white/10 rounded-xl relative h-full overflow-y-auto hover:border-cyan-500/30 transition-all duration-300 shadow-lg hover:shadow-cyan-500/10 custom-scrollbar">
                    <pre className="p-4 text-sm text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">
                      {getCurrentPrompt()}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer - Same styling as original */}
        <div className="border-t border-white/10 bg-[#1A1A1A] flex-shrink-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-4">
            <div className="text-xs text-gray-400 bg-gradient-to-r from-cyan-500/5 to-purple-500/5 p-2 rounded-lg border border-white/5 w-full sm:w-auto">
              💡 <span className="text-cyan-300 font-medium">Pro tip:</span> Fill in the required fields above to generate a targeted research prompt. The prompt will be used by AI to conduct comprehensive research.
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button
                onClick={onClose}
                className="flex-1 sm:flex-none px-4 py-2 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-white/5 border border-white/10 hover:border-white/20 font-medium text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleCopyPrompt}
                disabled={!isFormValid()}
                className="flex-1 sm:flex-none px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg shadow-cyan-500/20 hover:shadow-xl hover:shadow-cyan-500/30 disabled:shadow-none border border-cyan-400/30 hover:border-cyan-400/50 text-sm"
              >
                {copied ? 'Copied!' : 'Copy Prompt'}
              </button>
            </div>
          </div>
        </div>

        {/* Success Overlay - Professional Minimalist Design */}
        {showSuccess && (
          <div className={`absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300 ${
            isClosing ? 'opacity-0' : 'opacity-100'
          }`}>
            <div className={`transform transition-all duration-300 ${
              isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
            }`}>
              <div className="bg-[#1A1A1A] border border-white/10 rounded-xl p-8 shadow-2xl max-w-sm mx-4 text-center">
                {/* Simple checkmark icon */}
                <div className={`w-12 h-12 mx-auto mb-4 rounded-full bg-green-500/10 flex items-center justify-center transition-all duration-300 ${
                  isClosing ? 'scale-75' : 'scale-100'
                }`}>
                  <Check className="text-green-400" size={24} strokeWidth={2.5} />
                </div>

                {/* Clean typography */}
                <div className={`transition-all duration-300 delay-100 ${
                  isClosing ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
                }`}>
                  <h3 className="text-lg font-semibold text-white mb-1">Copied to Clipboard</h3>
                  <p className="text-sm text-gray-400">Research prompt is ready to use</p>
                </div>

                {/* Subtle progress indicator */}
                <div className={`mt-4 overflow-hidden transition-all duration-300 delay-200 ${
                  isClosing ? 'opacity-0 max-h-0' : 'opacity-100 max-h-6'
                }`}>
                  <div className="w-full bg-gray-700 rounded-full h-1">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-purple-500 h-1 rounded-full transition-all duration-1000"
                      style={{ width: isClosing ? '0%' : '100%' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Custom scrollbar styles - Same as original
const customScrollbarStyles = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 8px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(6, 182, 212, 0.5);
    border-radius: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(6, 182, 212, 0.7);
  }
  .custom-scrollbar::-webkit-scrollbar-corner {
    background: transparent;
  }
`;

// Inject custom styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = customScrollbarStyles;
  document.head.appendChild(styleElement);
}

export default ResearchPromptGeneratorDialog;