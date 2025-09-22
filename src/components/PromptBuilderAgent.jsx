import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';
import { Separator } from './ui/separator.jsx';
import { RefreshCw, FileText, User, MessageSquare } from 'lucide-react';

const PromptBuilderAgent = ({ 
  companyContext = '', 
  personaInfo = '', 
  onPromptGenerated,
  initialTone = 'conversational'
}) => {
  // Convert props to strings if they're objects
  const [context, setContext] = useState(typeof companyContext === 'object' ? JSON.stringify(companyContext) : companyContext);
  const [persona, setPersona] = useState(typeof personaInfo === 'object' ? JSON.stringify(personaInfo) : personaInfo);
  const [tone, setTone] = useState(initialTone);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  const availableTones = [
    { value: 'conversational', label: 'Conversational', description: 'Friendly and approachable' },
    { value: 'direct', label: 'Direct', description: 'Straight to the point' },
    { value: 'mandate-driven', label: 'Mandate-Driven', description: 'Authoritative and decisive' },
    { value: 'consultative', label: 'Consultative', description: 'Advisory and helpful' },
    { value: 'formal', label: 'Formal', description: 'Professional and respectful' }
  ];

  const generateEngineeredPrompt = () => {
    setIsGenerating(true);
    
    // Simulate prompt generation (in a real implementation, this would call an API)
    setTimeout(() => {
      const toneInstructions = {
        conversational: "Use a friendly, approachable tone with casual language. Avoid jargon and write as if speaking to a colleague.",
        direct: "Be concise and straightforward. Get to the point quickly without unnecessary pleasantries.",
        'mandate-driven': "Use authoritative language that conveys urgency and importance. Focus on outcomes and requirements.",
        consultative: "Position yourself as an advisor. Ask thoughtful questions and provide insights that demonstrate expertise.",
        formal: "Use professional language with proper structure. Maintain a respectful distance while being clear and persuasive."
      };
      
      const engineeredPrompt = `**SALES OUTREACH PROMPT**
**TARGET AUDIENCE:**
${context || '[Company context will appear here]'}
**PERSONA CONTEXT:**
${persona || '[Persona information will appear here]'}
**TONE REQUIREMENTS:**
${toneInstructions[tone]}
**EMAIL GENERATION INSTRUCTIONS:**
1. Create a personalized email that addresses specific pain points mentioned in the company context
2. Reference the prospect's role and responsibilities from the persona information
3. Maintain a ${tone} tone throughout the message
4. Include a clear, concise call-to-action
5. Keep the email under 150 words
6. Subject line should be 3-5 words and attention-grabbing
7. Personalize the opening line based on the prospect's background
**OUTPUT FORMAT:**
Subject: [3-5 word subject line]
Body: [Personalized email body]
**ADDITIONAL NOTES:**
- Focus on value proposition rather than product features
- Use the prospect's company name and specific details from the context
- Avoid generic sales language; make it feel like a 1:1 conversation
- Include social proof if relevant to the prospect's industry`;
      
      setGeneratedPrompt(engineeredPrompt);
      setIsGenerating(false);
      
      // Notify parent component of the generated prompt
      if (onPromptGenerated) {
        onPromptGenerated(engineeredPrompt);
      }
    }, 1500); // Simulate API delay
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedPrompt);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="text-purple-600" size={20} />
          Prompt Builder Agent
        </CardTitle>
        <p className="text-sm text-gray-600">
          Engineer the perfect prompt by combining company context with persona information
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Company Context Input */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <FileText size={16} className="text-blue-600" />
            <label className="text-sm font-medium text-gray-700">Company Context</label>
          </div>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-sm"
            placeholder="Paste company research data here..."
          />
          <p className="text-xs text-gray-500 mt-1">
            Include: Company overview, industry, challenges, technology stack, etc.
          </p>
        </div>

        {/* Persona Information Input */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <User size={16} className="text-green-600" />
            <label className="text-sm font-medium text-gray-700">Persona Information</label>
          </div>
          <textarea
            value={persona}
            onChange={(e) => setPersona(e.target.value)}
            className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-sm"
            placeholder="Describe your sales persona..."
          />
          <p className="text-xs text-gray-500 mt-1">
            Include: Your role, company, value proposition, target audience, etc.
          </p>
        </div>

        {/* Tone Selection */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Select Tone</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {availableTones.map((toneOption) => (
              <div
                key={toneOption.value}
                onClick={() => setTone(toneOption.value)}
                className={`p-3 border rounded-lg cursor-pointer transition-all ${
                  tone === toneOption.value
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm">{toneOption.label}</span>
                  {tone === toneOption.value && (
                    <Badge variant="default" className="text-xs">Selected</Badge>
                  )}
                </div>
                <p className="text-xs text-gray-600">{toneOption.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex justify-center pt-2">
          <Button
            onClick={generateEngineeredPrompt}
            disabled={isGenerating || (!context.trim() && !persona.trim())}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 flex items-center gap-2"
          >
            {isGenerating ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Generating Prompt...
              </>
            ) : (
              <>
                <RefreshCw size={18} />
                Regenerate Prompt
              </>
            )}
          </Button>
        </div>

        <Separator />

        {/* Prompt Preview */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-medium text-gray-900">Engineered Prompt Preview</h3>
            {generatedPrompt && (
              <Button
                onClick={copyToClipboard}
                size="sm"
                variant="outline"
                className="text-xs"
              >
                Copy Prompt
              </Button>
            )}
          </div>
          
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 min-h-64">
            {generatedPrompt ? (
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                {generatedPrompt}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <FileText size={48} className="text-gray-300 mb-3" />
                <p className="text-center">
                  Your engineered prompt will appear here after clicking "Regenerate Prompt"
                </p>
              </div>
            )}
          </div>
          
          {generatedPrompt && (
            <div className="mt-3 text-xs text-gray-500 flex items-center gap-2">
              <Badge variant="outline">{tone.charAt(0).toUpperCase() + tone.slice(1)} Tone</Badge>
              <span>•</span>
              <span>Generated just now</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PromptBuilderAgent;