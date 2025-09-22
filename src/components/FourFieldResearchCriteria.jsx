// src/components/FourFieldResearchCriteria.jsx
import React, { useCallback, useMemo } from 'react';
import { Package, Users, TrendingUp, Target, Briefcase, AlertCircle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Input } from './ui/input.jsx';
import MultiSelectDropdown from './ui/MultiSelectDropdown.jsx';
import PersonaRoleTreeSelector from './ui/PersonaRoleTreeSelector.jsx';
import TokenInput from './ui/TokenInput.jsx';

const FourFieldResearchCriteria = ({ criteria, onChange }) => {
  // Ensure criteria is always properly structured
  const safeCriteria = criteria || {
    productSolution: [],
    targetPersonas: [],
    valueFocus: [],
    competitiveContext: []
  };

  const handleFieldChange = useCallback((field, value) => {
    onChange({
      ...safeCriteria,
      [field]: value
    });
  }, [safeCriteria, onChange]);

  // Options for the fields
  const valueFocusOptions = [
    { value: 'cost-reduction', label: 'Cost Reduction' },
    { value: 'efficiency-improvement', label: 'Efficiency Improvement' },
    { value: 'revenue-growth', label: 'Revenue Growth' },
    { value: 'risk-mitigation', label: 'Risk Mitigation' },
    { value: 'customer-experience', label: 'Customer Experience' },
    { value: 'scalability', label: 'Scalability' },
    { value: 'compliance', label: 'Compliance & Security' },
    { value: 'innovation', label: 'Innovation' },
    { value: 'time-to-market', label: 'Time to Market' },
    { value: 'quality-improvement', label: 'Quality Improvement' }
  ];

  
  // Generate preview of user inputs
  const previewData = useMemo(() => {
    const data = [];

    if (Array.isArray(safeCriteria.productSolution) && safeCriteria.productSolution.length > 0 && safeCriteria.productSolution[0]) {
      data.push({
        label: 'Product/Solution',
        value: safeCriteria.productSolution[0],
        icon: Package
      });
    }

    if (Array.isArray(safeCriteria.targetPersonas) && safeCriteria.targetPersonas.length > 0) {
      data.push({
        label: 'Target Personas',
        value: safeCriteria.targetPersonas.join(', '),
        icon: Users
      });
    }

    if (Array.isArray(safeCriteria.valueFocus) && safeCriteria.valueFocus.length > 0) {
      data.push({
        label: 'Value Focus',
        value: safeCriteria.valueFocus.join(', '),
        icon: TrendingUp
      });
    }

    if (Array.isArray(safeCriteria.competitiveContext) && safeCriteria.competitiveContext.length > 0) {
      data.push({
        label: 'Competitive Context',
        value: safeCriteria.competitiveContext.join(', '),
        icon: Target
      });
    }

    return data;
  }, [safeCriteria]);

  // Check if form is complete
  const isFormComplete = useMemo(() => {
    return safeCriteria.productSolution && safeCriteria.productSolution.length > 0 &&
           safeCriteria.targetPersonas && safeCriteria.targetPersonas.length > 0 &&
           safeCriteria.valueFocus && safeCriteria.valueFocus.length > 0 &&
           safeCriteria.competitiveContext && safeCriteria.competitiveContext.length > 0;
  }, [safeCriteria]);

  return (
    <div className="space-y-6">
      {/* Field 1: Product/Solution */}
      <Card className="bg-[#252525] border-white/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white text-lg">
            <Package className="w-5 h-5 text-cyan-500" />
            What are you selling?
          </CardTitle>
          <p className="text-sm text-gray-400">
            Provide the name of your product, service, or solution. If you don't have a specific product name, describe what you sell.
          </p>
        </CardHeader>
        <CardContent>
          <TokenInput
            value={safeCriteria.productSolution || []}
            onChange={(value) => handleFieldChange('productSolution', value)}
            placeholder="e.g., Salesforce CRM implementation services, Cloud migration consulting, HR software platform..."
            className="bg-[#1A1A1A] border-white/10 text-white placeholder:text-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/40"
            maxTokens={1} // Limit to single entry
          />
        </CardContent>
      </Card>

      {/* Field 2: Target Personas */}
      <Card className="bg-[#252525] border-white/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white text-lg">
            <Users className="w-5 h-5 text-cyan-500" />
            Who are you targeting?
          </CardTitle>
          <p className="text-sm text-gray-400">
            Select the roles, departments, or job titles of the people you typically sell to.
          </p>
        </CardHeader>
        <CardContent>
          <PersonaRoleTreeSelector
            value={safeCriteria.targetPersonas || []}
            onChange={(value) => handleFieldChange('targetPersonas', value)}
            placeholder="Select target roles and departments..."
            icon={Users}
            label="Target Personas"
            description="Choose the decision-makers and influencers you target"
            required={true}
          />
        </CardContent>
      </Card>

      {/* Field 3: Value Focus */}
      <Card className="bg-[#252525] border-white/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white text-lg">
            <TrendingUp className="w-5 h-5 text-cyan-500" />
            What value does your solution provide?
          </CardTitle>
          <p className="text-sm text-gray-400">
            Select the primary benefits and value propositions that your solution delivers to customers.
          </p>
        </CardHeader>
        <CardContent>
          <MultiSelectDropdown
            options={valueFocusOptions}
            value={safeCriteria.valueFocus || []}
            onChange={(value) => handleFieldChange('valueFocus', value)}
            placeholder="Select value focus areas..."
            icon={TrendingUp}
            label="Value Focus Areas"
            description="What benefits does your solution provide?"
            required={true}
          />
        </CardContent>
      </Card>

      {/* Field 4: Competitive Context */}
      <Card className="bg-[#252525] border-white/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white text-lg">
            <Target className="w-5 h-5 text-cyan-500" />
            Who are your competitors?
          </CardTitle>
          <p className="text-sm text-gray-400">
            Enter the types of competitors or alternatives that your prospects typically consider. Use commas to separate multiple entries.
          </p>
        </CardHeader>
        <CardContent>
          <TokenInput
            value={safeCriteria.competitiveContext || []}
            onChange={(value) => handleFieldChange('competitiveContext', value)}
            placeholder="e.g., Direct competitors, Market leaders, In-house solutions, Open source alternatives..."
            className="bg-[#1A1A1A] border-white/10 text-white placeholder:text-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/40"
          />
        </CardContent>
      </Card>

      {/* Preview Section */}
      {previewData.length > 0 && (
        <Card className="bg-[#1A1A1A] border-cyan-500/30">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-cyan-400 text-lg">
              <Briefcase className="w-5 h-5" />
              Configuration Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {previewData.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index} className="flex items-start gap-3">
                    <Icon className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-300 mb-1">{item.label}</div>
                      <div className="text-sm text-gray-400">{item.value}</div>
                    </div>
                  </div>
                );
              })}

              {/* Completion Status */}
              <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                {isFormComplete ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-green-400">All fields completed</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm text-yellow-400">
                      {previewData.length}/4 fields completed
                    </span>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FourFieldResearchCriteria;