// src/components/PasteResearchDialog.jsx
import React, { useState, useEffect } from 'react';
import { FileText, X, Copy, ChevronDown, ChevronUp, AlertCircle, Zap, Settings, Sparkles, Clipboard, Check } from 'lucide-react';
// Using native HTML elements for now to avoid build issues
// TODO: Re-enable Shadcn imports when build issues are resolved
// import { Tabs, TabsList, TabsTrigger, TabsContent } from './components/ui/tabs.jsx';
// import { Button } from './components/ui/button.jsx';
// import { Input } from './components/ui/input.jsx';
// import { Textarea } from './components/ui/textarea.jsx';
const PasteResearchDialog = ({ isOpen, onClose, onUseResearch }) => {
  const [researchText, setResearchText] = useState('');
  const [copied, setCopied] = useState(false);
  const [researchMode, setResearchMode] = useState('basic'); // 'basic' or 'advanced'
  const [activeTab, setActiveTab] = useState('paste'); // 'paste' or 'generate'
  const [pasteSuccess, setPasteSuccess] = useState(false);
  const [showPromptSection, setShowPromptSection] = useState(true);
  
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
      setResearchText('');
      setCopied(false);
      setActiveTab('paste');
      setPasteSuccess(false);
      setShowPromptSection(true);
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
8. Emphasize information relevant to the target persona and their priorities
9. Highlight any triggers or developments that create engagement opportunities
10. Focus on value alignment as specified in the input criteria`;
  };
  
  const getAdvancedPrompt = () => {
    const inputs = advancedInputs;
    const company = inputs.companyName || '[COMPANY NAME]';
    const product = inputs.productService || '[YOUR PRODUCT/SERVICE]';
    
    return `You are a senior Business Analyst and Market Researcher supporting B2B sales professionals. You specialize in deep account research for companies, identifying opportunities for personalized outreach.

Your audience includes the following target persona(s): ${inputs.targetStakeholder || 'Business leaders and decision-makers'}
Their decision priorities are: Strategic objectives and operational excellence
The value proposition angle to emphasize is: ${product}

${inputs.industry ? `Industry Focus: ${inputs.industry}` : ''}
${inputs.geography ? `Geographic Market: ${inputs.geography}` : ''}
${inputs.dealContext ? `Deal Context: ${inputs.dealContext}` : ''}
${inputs.companySize ? `Company Size: ${inputs.companySize}` : ''}
${inputs.competitiveContext ? `Competitive Context: ${inputs.competitiveContext}` : ''}
${inputs.specificChallenges ? `Known Challenges: ${inputs.specificChallenges}` : ''}

Research ${company} and provide your findings in the following EXACT format. Do not deviate from this structure:

# ${company} - Company Research

## Company Overview
- **Business Type & Revenue Model**: [1 concise sentence]
- **Headquarters**: [City, State, Country]
- **Employee Count**: [Number or range]${inputs.companySize ? ` - Focus on: ${inputs.companySize}` : ''}
- **Annual Revenue**: [Amount or range]
- **Industry/Sub-sector**: [Specific industry]${inputs.industry ? ` - Focus on: ${inputs.industry}` : ''}
- **Market Position**: [Brief position description]

## Key Information
${inputs.specificChallenges ? `Focus on: ${inputs.specificChallenges}` : ''}
- [3-5 concise bullets, 15-25 words each]

## Business Areas Analysis
${inputs.industry ? `Focus on ${inputs.industry} industry specifics` : 'Analyze all major business areas'}
- **IT / Technology**: [1-2 concise sentences]
- **Finance**: [1-2 concise sentences]
- **Operations**: [1-2 concise sentences]
- **Sales & Marketing**: [1-2 concise sentences]
- **HR / People**: [1-2 concise sentences]
- **Customer Experience**: [1-2 concise sentences]
- **Other Areas**: [1-2 concise sentences if relevant]

## Core Challenges
${inputs.specificChallenges ? `Focus on: ${inputs.specificChallenges}` : 'Identify major business challenges'}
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
8. Emphasize information relevant to the target persona and their priorities
9. Highlight any triggers or developments that create engagement opportunities
10. Focus on value alignment as specified in the input criteria`;
  };
  
  const getCurrentPrompt = () => {
    return researchMode === 'basic' ? getBasicPrompt() : getAdvancedPrompt();
  };
  
  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(getCurrentPrompt());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };
  
  const handleEasyPaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      if (clipboardText.trim()) {
        setResearchText(clipboardText.trim());
        setPasteSuccess(true);
        setTimeout(() => setPasteSuccess(false), 2000);
      }
    } catch (err) {
      console.error('Failed to paste from clipboard: ', err);
      // Fallback: you could add a manual paste instruction here
    }
  };

  const handleAdvancedInputChange = (field, value) => {
    setAdvancedInputs(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  const handleUseResearch = () => {
    if (researchText.trim()) {
      onUseResearch(researchText.trim());
      setResearchText('');
      onClose();
    }
  };
  
  const handleCancel = () => {
    setResearchText('');
    onClose();
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl w-full max-w-4xl max-h-[95vh] flex flex-col shadow-2xl ring-1 ring-white/5">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-white/10 flex-shrink-0 bg-gradient-to-r from-cyan-500/5 to-purple-500/5">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-cyan-500/20 to-purple-500/20 p-3 rounded-xl ring-1 ring-cyan-500/20">
              <FileText className="text-cyan-400" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Smart Research Import</h2>
              <p className="text-gray-400 text-sm mt-1">Get AI-powered research in the perfect format</p>
            </div>
          </div>
          <button
            onClick={handleCancel}
            className="text-gray-400 hover:text-white transition-all duration-300 hover:bg-white/10 p-2 rounded-lg group"
          >
            <X size={24} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-white/10 bg-[#0F0F0F]/50">
          {/* Custom Tab Implementation */}
          <div className="flex w-full border-b-0">
            <button
              onClick={() => setActiveTab('paste')}
              className={`flex-1 py-3 px-4 text-gray-400 hover:text-white transition-all duration-300 border-b-2 rounded-none relative overflow-hidden ${
                activeTab === 'paste'
                  ? 'text-cyan-400 border-cyan-500 bg-gradient-to-r from-cyan-500/10 to-transparent'
                  : 'border-transparent hover:bg-white/5'
              }`}
            >
              <span className="relative z-10 flex items-center justify-center gap-2 text-sm font-medium">
                📋 Paste Research
              </span>
              {activeTab === 'paste' && (
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-transparent animate-pulse" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('generate')}
              className={`flex-1 py-3 px-4 text-gray-400 hover:text-white transition-all duration-300 border-b-2 rounded-none relative overflow-hidden ${
                activeTab === 'generate'
                  ? 'text-purple-400 border-purple-500 bg-gradient-to-r from-purple-500/10 to-transparent'
                  : 'border-transparent hover:bg-white/5'
              }`}
            >
              <span className="relative z-10 flex items-center justify-center gap-2 text-sm font-medium">
                ✨ Generate Research Prompt
              </span>
              {activeTab === 'generate' && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent animate-pulse" />
              )}
            </button>
          </div>
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Tab 1: Paste Research */}
          {activeTab === 'paste' && (
            <div className="flex-1 overflow-hidden flex flex-col p-4 focus:outline-none">
              <div className="flex items-start gap-6 flex-shrink-0">
                <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 p-3 rounded-xl ring-1 ring-cyan-500/20 flex-shrink-0">
                  <Clipboard className="text-cyan-400" size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-white mb-2 tracking-tight">Paste Research Content</h3>
                  <p className="text-gray-300 text-xs mb-4 leading-relaxed">
                    If you already have research content from an AI tool, paste it here to use in your outreach.
                  </p>
                </div>
              </div>

              {/* Scrollable textarea area */}
              <div className="flex-1 overflow-hidden flex flex-col mt-2">
                <div className="relative flex-1 overflow-hidden">
                  {/* Easy Paste Button */}
                  <button
                    onClick={handleEasyPaste}
                    className={`absolute top-3 right-3 z-10 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 backdrop-blur-sm ${
                      pasteSuccess
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30 shadow-lg shadow-green-500/10'
                        : 'bg-black/60 hover:bg-black/80 text-gray-300 hover:text-white border border-white/10 hover:border-white/30 hover:shadow-lg hover:shadow-cyan-500/10'
                    }`}
                    title="Paste from clipboard"
                  >
                    {pasteSuccess ? <Check size={14} /> : <Clipboard size={14} />}
                    {pasteSuccess ? 'Pasted!' : 'Easy Paste'}
                  </button>

                  <textarea
                    value={researchText}
                    onChange={(e) => setResearchText(e.target.value)}
                    placeholder={`Paste your research content here...
You can also use the 'Easy Paste' button above to automatically paste from clipboard.`}
                    className="w-full h-full overflow-y-auto resize-none px-4 py-3 bg-[#0E0E0E] border-2 border-dashed border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-cyan-500/20 hover:border-cyan-500/50 hover:bg-cyan-500/5 custom-scrollbar"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Generate Research Prompt */}
          {activeTab === 'generate' && (
            <div className="flex-1 overflow-hidden flex flex-col p-4 focus:outline-none">
              {/* Fixed content sections */}
              <div className="space-y-6 flex-shrink-0">
                {/* Research Mode Selection */}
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
                        <div className="font-semibold">Basic Research</div>
                        <div className="text-sm opacity-80">Quick & simple - just company and solution</div>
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

                {/* Input Fields */}
                <div className="p-6 border-b border-white/10 bg-gradient-to-r from-cyan-500/5 to-purple-500/5">
                  {researchMode === 'basic' ? (
                    <div className="space-y-4">
                      <div className="flex items-start gap-4 sm:gap-6">
                        <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 p-3 rounded-xl ring-1 ring-cyan-500/20 flex-shrink-0">
                          <Sparkles className="text-cyan-400" size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-white mb-2 tracking-tight">Basic Research Generator</h3>
                          <p className="text-gray-300 text-sm mb-4 leading-relaxed">AI will automatically adapt to the company's industry and context</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Target Company Name *</label>
                              <input
                                type="text"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                placeholder="e.g., Salesforce, Toyota, NHS"
                                className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-cyan-500/20 hover:border-cyan-500/50 hover:bg-cyan-500/5"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Your Product/Service *</label>
                              <input
                                type="text"
                                value={productService}
                                onChange={(e) => setProductService(e.target.value)}
                                placeholder="e.g., CRM platform, inventory management software"
                                className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-cyan-500/20 hover:border-cyan-500/50 hover:bg-cyan-500/5"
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
                          <h3 className="text-lg font-semibold text-white mb-2 tracking-tight">Advanced Research Generator</h3>
                          <p className="text-gray-300 text-sm mb-4 leading-relaxed">Provide detailed context for highly targeted research</p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Target Company Name *</label>
                              <input
                                type="text"
                                value={advancedInputs.companyName}
                                onChange={(e) => handleAdvancedInputChange('companyName', e.target.value)}
                                placeholder="Target company name"
                                className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-purple-500/20 hover:border-purple-500/50 hover:bg-purple-500/5"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Your Product/Service *</label>
                              <input
                                type="text"
                                value={advancedInputs.productService}
                                onChange={(e) => handleAdvancedInputChange('productService', e.target.value)}
                                placeholder="What you're selling"
                                className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-purple-500/20 hover:border-purple-500/50 hover:bg-purple-500/5"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Industry Focus</label>
                              <input
                                type="text"
                                value={advancedInputs.industry}
                                onChange={(e) => handleAdvancedInputChange('industry', e.target.value)}
                                placeholder="e.g., Healthcare, Manufacturing, FinTech"
                                className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-purple-500/20 hover:border-purple-500/50 hover:bg-purple-500/5"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Geographic Market</label>
                              <input
                                type="text"
                                value={advancedInputs.geography}
                                onChange={(e) => handleAdvancedInputChange('geography', e.target.value)}
                                placeholder="e.g., North America, EU, APAC"
                                className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-purple-500/20 hover:border-purple-500/50 hover:bg-purple-500/5"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Target Stakeholder</label>
                              <input
                                type="text"
                                value={advancedInputs.targetStakeholder}
                                onChange={(e) => handleAdvancedInputChange('targetStakeholder', e.target.value)}
                                placeholder="e.g., CEO, CTO, Operations Director, CFO"
                                className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-purple-500/20 hover:border-purple-500/50 hover:bg-purple-500/5"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">Deal Context</label>
                              <input
                                type="text"
                                value={advancedInputs.dealContext}
                                onChange={(e) => handleAdvancedInputChange('dealContext', e.target.value)}
                                placeholder="e.g., New business, Expansion, Competitive replacement"
                                className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-purple-500/20 hover:border-purple-500/50 hover:bg-purple-500/5"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-sm font-medium text-gray-300 mb-2">Known Challenges/Pain Points</label>
                              <textarea
                                value={advancedInputs.specificChallenges}
                                onChange={(e) => handleAdvancedInputChange('specificChallenges', e.target.value)}
                                placeholder="Any known challenges, pain points, or specific needs..."
                                rows="2"
                                className="w-full px-4 py-3 bg-[#0E0E0E] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300 focus:shadow-lg focus:shadow-purple-500/20 hover:border-purple-500/50 hover:bg-purple-500/5 resize-none"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                </div>

              {/* Collapsible Section: Generated Prompt Display (scrollable when expanded) */}
              <div className="flex-1 overflow-hidden flex flex-col">
                <div className="border-b border-white/10 flex-shrink-0">
                  <button
                    onClick={() => setShowPromptSection(!showPromptSection)}
                    className="flex justify-between items-center w-full p-6 text-left hover:bg-[#1A1A1A]/50 transition-colors duration-300"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${showPromptSection ? 'bg-cyan-500/20' : 'bg-gray-700'}`}>
                        <FileText className={showPromptSection ? 'text-cyan-400' : 'text-gray-400'} size={20} />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">Generated Research Prompt</h3>
                        <p className="text-gray-400 text-sm">
                          {showPromptSection ? 'Hide the research prompt' : 'Show the research prompt to copy'}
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
                  <div className="flex-1 overflow-hidden flex flex-col px-6 pb-6">
                    <div className="flex justify-between items-center mb-4 flex-shrink-0">
                      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <span className="bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">
                          📋 {researchMode === 'basic' ? 'Basic' : 'Advanced'} Research Prompt
                        </span>
                      </h3>
                      <button
                        onClick={handleCopyPrompt}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg ${
                          copied
                            ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:shadow-green-500/20'
                            : 'bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white hover:shadow-cyan-500/30'
                        }`}
                      >
                        <Copy size={16} />
                        {copied ? 'Copied!' : 'Copy Prompt'}
                      </button>
                    </div>

                    <div className="flex-1 overflow-hidden">
                      <div className="bg-[#0E0E0E] border border-white/10 rounded-xl relative h-full overflow-y-auto hover:border-cyan-500/30 transition-all duration-300 shadow-lg hover:shadow-cyan-500/10 custom-scrollbar">
                        {/* Copy button in corner */}
                        <button
                          onClick={handleCopyPrompt}
                          className={`absolute top-3 right-3 z-10 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 backdrop-blur-sm ${
                            copied
                              ? 'bg-green-500/20 text-green-400 border border-green-500/30 shadow-lg shadow-green-500/10'
                              : 'bg-black/60 hover:bg-black/80 text-gray-300 hover:text-white border border-white/10 hover:border-white/30 hover:shadow-lg hover:shadow-cyan-500/10'
                          }`}
                          title="Copy prompt"
                        >
                          <Copy size={14} />
                          {copied ? 'Copied!' : 'Copy'}
                        </button>

                        <pre className="p-4 pr-20 text-sm text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">
                          {getCurrentPrompt()}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-4 border-t border-white/10 bg-[#1A1A1A] flex-shrink-0">
          <div className="text-sm text-gray-400 bg-gradient-to-r from-cyan-500/5 to-purple-500/5 p-3 rounded-lg border border-white/5 w-full sm:w-auto">
            {activeTab === 'paste' ? (
              <span>💡 <span className="text-cyan-300 font-medium">Pro tip:</span> Use the "Easy Paste" button to quickly paste from clipboard</span>
            ) : researchMode === 'basic' ? (
              <span>💡 <span className="text-cyan-300 font-medium">Pro tip:</span> Basic mode works great for most cases - AI adapts automatically</span>
            ) : (
              <span>💡 <span className="text-purple-300 font-medium">Pro tip:</span> The more context you provide, the more targeted your research will be</span>
            )}
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <button
              onClick={handleCancel}
              className="flex-1 sm:flex-none px-6 py-3 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-gray-300 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-white/5 border border-white/10 hover:border-white/20 font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleUseResearch}
              disabled={!researchText.trim() || activeTab === 'generate'}
              className="flex-1 sm:flex-none px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg shadow-cyan-500/20 hover:shadow-xl hover:shadow-cyan-500/30 disabled:shadow-none border border-cyan-400/30 hover:border-cyan-400/50"
            >
              Use This Research
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Custom scrollbar styles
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

export default PasteResearchDialog;