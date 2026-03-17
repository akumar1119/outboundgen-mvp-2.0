// src/components/AIModelPreferences.jsx
import React from 'react';
import { Bot, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import ModelSelector from './ui/ModelSelector.jsx';

const AIModelPreferences = ({ toneAndModels, onChange }) => {
  // Ensure toneAndModels is always properly structured
  const safeModels = toneAndModels || {
    researchModel: 'openai/gpt-4o-mini:online',
    contentGenerationModel: 'deepseek/deepseek-chat-v3.1:free'
  };

  const handleModelChange = (field, value) => {
    onChange({
      ...safeModels,
      [field]: value
    });
  };

  return (
    <div className="space-y-6">
      {/* AI Model Preferences Card */}
      <Card className="bg-[#252525] border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Bot className="w-5 h-5 text-cyan-500" />
            AI Model Preferences
          </CardTitle>
          <p className="text-sm text-gray-400">
            Choose your preferred AI models for research and content generation
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Research Model */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <Info className="w-4 h-4 text-cyan-400" />
              <label className="text-sm font-medium text-gray-300">Research Model</label>
            </div>
            <div className="p-3 bg-[#1A1A1A] border border-white/10 rounded-lg">
              <ModelSelector
                type="research"
                value={safeModels.researchModel}
                onChange={(value) => handleModelChange('researchModel', value)}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Used for company research, information gathering, and competitive analysis
            </p>
          </div>

          {/* Content Generation Model */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <Info className="w-4 h-4 text-cyan-400" />
              <label className="text-sm font-medium text-gray-300">Content Generation Model</label>
            </div>
            <div className="p-3 bg-[#1A1A1A] border border-white/10 rounded-lg">
              <ModelSelector
                type="content"
                value={safeModels.contentGenerationModel}
                onChange={(value) => handleModelChange('contentGenerationModel', value)}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Used for generating emails, scripts, and outbound content
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIModelPreferences;
