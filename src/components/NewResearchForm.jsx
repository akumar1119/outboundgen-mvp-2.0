// src/components/NewResearchForm.jsx
import React, { useState } from 'react';
import { Building2, Target, Lightbulb, FileText, Save, RotateCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';
import { useAppContext } from '../context/AppContext.jsx';
import BouncingDotsLoader from './BouncingDotsLoader.jsx';

const NewResearchForm = ({ onGenerate, isLoading }) => {
  const { 
    state: { 
      researchCriteria, 
      validation 
    },
    updateResearchCriteria, 
    validateResearchCriteria, 
    resetResearchCriteria,
    formatForAPI 
  } = useAppContext();

  const [touched, setTouched] = useState({
    businessContext: false,
    researchPriority: false,
    solutionRelevance: false,
    additionalContext: false
  });

  const handleFieldChange = (field, value) => {
    updateResearchCriteria(field, value);
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleGenerate = () => {
    const isValid = validateResearchCriteria();
    if (isValid) {
      const apiData = formatForAPI();
      onGenerate(apiData.criteria, apiData.formattedPrompt);
    }
  };

  const handleReset = () => {
    resetResearchCriteria();
    setTouched({
      businessContext: false,
      researchPriority: false,
      solutionRelevance: false,
      additionalContext: false
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Research Criteria
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Research Goals */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            Research Goals
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 'company-strategy', label: 'Company Strategy' },
              { value: 'market-position', label: 'Market Position' },
              { value: 'partnerships', label: 'Partnerships' },
              { value: 'product-portfolio', label: 'Product Portfolio' }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => handleFieldChange('researchGoals', 
                  researchCriteria.researchGoals?.includes(option.value)
                    ? researchCriteria.researchGoals.filter(g => g !== option.value)
                    : [...(researchCriteria.researchGoals || []), option.value]
                )}
                className={`p-2 text-sm rounded border transition-colors ${
                  researchCriteria.researchGoals?.includes(option.value)
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border hover:bg-accent'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Research Depth */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Research Depth
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 'basic', label: 'Basic' },
              { value: 'detailed', label: 'Detailed' },
              { value: 'comprehensive', label: 'Comprehensive' },
              { value: 'strategic', label: 'Strategic' }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => handleFieldChange('researchDepth', 
                  researchCriteria.researchDepth?.includes(option.value)
                    ? researchCriteria.researchDepth.filter(d => d !== option.value)
                    : [...(researchCriteria.researchDepth || []), option.value]
                )}
                className={`p-2 text-sm rounded border transition-colors ${
                  researchCriteria.researchDepth?.includes(option.value)
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border hover:bg-accent'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4">
          <Button
            onClick={handleGenerate}
            disabled={isLoading}
            className="flex-1"
          >
            {isLoading ? (
              <BouncingDotsLoader dotCount={3} size="small" color="white" />
            ) : (
              <Target className="h-4 w-4 mr-2" />
            )}
            Generate Research
          </Button>
          <Button
            variant="outline"
            onClick={handleReset}
            disabled={isLoading}
          >
            <RotateCw className="h-4 w-4 mr-2" />
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default NewResearchForm;