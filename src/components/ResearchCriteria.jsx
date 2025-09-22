// src/components/ResearchCriteria.jsx
import React from 'react';
import { Target, Search, Globe, Building, TrendingUp, Users, Key, Briefcase, AlertTriangle, Zap, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import MultiSelectDropdown from './ui/MultiSelectDropdown.jsx';

const ResearchCriteria = ({ criteria, onChange }) => {
  // Ensure criteria is always properly structured
  const safeCriteria = criteria || {
    keyInformation: [],
    businessAreas: [],
    businessChallenges: [],
    opportunityTriggers: [],
    valueAlignment: []
  };

  const handleCriteriaChange = (field, value) => {
    onChange({
      ...safeCriteria,
      [field]: value
    });
  };

  // Research criteria options
  const researchOptions = {
    keyInformation: [
      { value: 'company-strategy', label: 'Company strategy' },
      { value: 'market-position', label: 'Market position' },
      { value: 'partnerships', label: 'Partnerships' },
      { value: 'product-portfolio', label: 'Product portfolio' },
      { value: 'esg-initiatives', label: 'ESG initiatives' }
    ],
    businessAreas: [
      { value: 'it-tech', label: 'IT/Tech' },
      { value: 'finance', label: 'Finance' },
      { value: 'operations', label: 'Operations' },
      { value: 'sales-marketing', label: 'Sales & Marketing' },
      { value: 'hr-people', label: 'HR/People' },
      { value: 'customer-experience', label: 'Customer Experience' },
      { value: 'supply-chain', label: 'Supply Chain' },
      { value: 'other', label: 'Other' }
    ],
    businessChallenges: [
      { value: 'cost-optimization', label: 'Cost optimization' },
      { value: 'growth', label: 'Growth' },
      { value: 'regulatory-compliance', label: 'Regulatory compliance' },
      { value: 'digital-transformation', label: 'Digital transformation' },
      { value: 'customer-retention', label: 'Customer retention' },
      { value: 'talent-acquisition', label: 'Talent acquisition' }
    ],
    opportunityTriggers: [
      { value: 'leadership-change', label: 'Leadership change' },
      { value: 'funding-ipo', label: 'Funding/IPO' },
      { value: 'ma', label: 'M&A' },
      { value: 'expansion', label: 'Expansion' },
      { value: 'new-product-launch', label: 'New product launch' },
      { value: 'regulatory-shift', label: 'Regulatory shift' },
      { value: 'market-disruption', label: 'Market disruption' }
    ],
    valueAlignment: [
      { value: 'efficiency', label: 'Efficiency' },
      { value: 'innovation', label: 'Innovation' },
      { value: 'risk-mitigation', label: 'Risk mitigation' },
      { value: 'customer-experience', label: 'Customer experience' },
      { value: 'sustainability', label: 'Sustainability' },
      { value: 'compliance', label: 'Compliance' }
    ]
  };

  return (
    <div className="space-y-6">
      {/* Key Information to Discover */}
      <Card className="bg-[#252525] border-white/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white text-lg">
            <Key className="w-5 h-5 text-cyan-500" />
            Key Information to Discover
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MultiSelectDropdown
            options={researchOptions.keyInformation}
            value={safeCriteria.keyInformation}
            onChange={(value) => handleCriteriaChange('keyInformation', value)}
            placeholder="Select key information..."
            icon={Key}
            label="Key Information to Discover"
            description="What information do you want to discover?"
            required={true}
          />
        </CardContent>
      </Card>

      {/* 2-Column Grid for Business Areas and Challenges */}
      <div className="grid grid-cols-2 gap-4">
        {/* Business Areas of Focus */}
        <Card className="bg-[#252525] border-white/10">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-white text-lg">
              <Briefcase className="w-5 h-5 text-cyan-500" />
              Business Areas of Focus
            </CardTitle>
          </CardHeader>
          <CardContent>
            <MultiSelectDropdown
              options={researchOptions.businessAreas}
              value={safeCriteria.businessAreas}
              onChange={(value) => handleCriteriaChange('businessAreas', value)}
              placeholder="Select business areas..."
              icon={Briefcase}
              label="Business Areas of Focus"
              description="Which business areas are you focusing on?"
              required={true}
            />
          </CardContent>
        </Card>

        {/* Core Business Challenges */}
        <Card className="bg-[#252525] border-white/10">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-white text-lg">
              <AlertTriangle className="w-5 h-5 text-cyan-500" />
              Core Business Challenges
            </CardTitle>
          </CardHeader>
          <CardContent>
            <MultiSelectDropdown
              options={researchOptions.businessChallenges}
              value={safeCriteria.businessChallenges}
              onChange={(value) => handleCriteriaChange('businessChallenges', value)}
              placeholder="Select challenges..."
              icon={AlertTriangle}
              label="Core Business Challenges"
              description="What challenges are they facing?"
              required={true}
            />
          </CardContent>
        </Card>
      </div>

      {/* 2-Column Grid for Opportunity Triggers and Value Alignment */}
      <div className="grid grid-cols-2 gap-4">
        {/* Opportunity Triggers */}
        <Card className="bg-[#252525] border-white/10">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-white text-lg">
              <Zap className="w-5 h-5 text-cyan-500" />
              Opportunity Triggers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <MultiSelectDropdown
              options={researchOptions.opportunityTriggers}
              value={safeCriteria.opportunityTriggers}
              onChange={(value) => handleCriteriaChange('opportunityTriggers', value)}
              placeholder="Select triggers..."
              icon={Zap}
              label="Opportunity Triggers"
              description="What events create opportunities?"
              required={true}
            />
          </CardContent>
        </Card>

        {/* Value Alignment Points */}
        <Card className="bg-[#252525] border-white/10">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-white text-lg">
              <Star className="w-5 h-5 text-cyan-500" />
              Value Alignment Points
            </CardTitle>
          </CardHeader>
          <CardContent>
            <MultiSelectDropdown
              options={researchOptions.valueAlignment}
              value={safeCriteria.valueAlignment}
              onChange={(value) => handleCriteriaChange('valueAlignment', value)}
              placeholder="Select value points..."
              icon={Star}
              label="Value Alignment Points"
              description="What values align with their needs?"
              required={true}
            />
          </CardContent>
        </Card>
      </div>

      {/* Summary Card */}
      {(safeCriteria.keyInformation?.length > 0 || safeCriteria.businessAreas?.length > 0 ||
        safeCriteria.businessChallenges?.length > 0 || safeCriteria.opportunityTriggers?.length > 0 ||
        safeCriteria.valueAlignment?.length > 0) && (
        <Card className="bg-[#1A1A1A] border-cyan-500/30">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-cyan-400 text-lg">
              <TrendingUp className="w-5 h-5" />
              Research Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-300 space-y-2">
              {safeCriteria.keyInformation?.length > 0 && (
                <div><span className="text-gray-400">Key Information:</span> {safeCriteria.keyInformation.join(', ')}</div>
              )}
              {safeCriteria.businessAreas?.length > 0 && (
                <div><span className="text-gray-400">Business Areas:</span> {safeCriteria.businessAreas.join(', ')}</div>
              )}
              {safeCriteria.businessChallenges?.length > 0 && (
                <div><span className="text-gray-400">Challenges:</span> {safeCriteria.businessChallenges.join(', ')}</div>
              )}
              {safeCriteria.opportunityTriggers?.length > 0 && (
                <div><span className="text-gray-400">Triggers:</span> {safeCriteria.opportunityTriggers.join(', ')}</div>
              )}
              {safeCriteria.valueAlignment?.length > 0 && (
                <div><span className="text-gray-400">Value Alignment:</span> {safeCriteria.valueAlignment.join(', ')}</div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ResearchCriteria;