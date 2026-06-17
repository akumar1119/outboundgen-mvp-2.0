// src/components/NewResearchForm.jsx
import React, { useState, useMemo } from 'react';
import { Building2, Target, Lightbulb, FileText, Save, RotateCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';
import { useAppContext } from '../context/AppContext.jsx';
import BouncingDotsLoader from './BouncingDotsLoader.jsx';

/**
 * NewResearchForm Component
 *
 * @description
 * This component demonstrates correct context usage pattern:
 * - Uses AppContext for business data (researchCriteria)
 * - Implements validation inline (simple checks)
 * - Implements formatting inline (prepare data for API)
 *
 * NOTE: This component is currently not used in the main app but serves
 * as an example of proper context boundaries and separation of concerns.
 */

const NewResearchForm = ({ onGenerate, isLoading }) => {
  const {
    state: { researchCriteria },
    updateResearchCriteria,
    resetResearchCriteria
  } = useAppContext();

  // Local validation state
  const [touched, setTouched] = useState({
    researchGoals: false,
    researchDepth: false,
    dataSources: false,
    geographicScope: false
  });

  // Simple validation - check if at least one option is selected in each category
  const validateResearchCriteria = () => {
    const hasGoals = researchCriteria.researchGoals && researchCriteria.researchGoals.length > 0;
    const hasDepth = researchCriteria.researchDepth && researchCriteria.researchDepth.length > 0;
    const hasSources = researchCriteria.dataSources && researchCriteria.dataSources.length > 0;
    const hasGeography = researchCriteria.geographicScope && researchCriteria.geographicScope.length > 0;

    return hasGoals && hasDepth && hasSources && hasGeography;
  };

  // Format research criteria for API consumption
  const formatForAPI = () => {
    return {
      criteria: researchCriteria,
      formattedPrompt: `Research goals: ${researchCriteria.researchGoals?.join(', ')}. ` +
                      `Research depth: ${researchCriteria.researchDepth?.join(', ')}. ` +
                      `Data sources: ${researchCriteria.dataSources?.join(', ')}. ` +
                      `Geographic scope: ${researchCriteria.geographicScope?.join(', ')}.`
    };
  };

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
      researchGoals: false,
      researchDepth: false,
      dataSources: false,
      geographicScope: false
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