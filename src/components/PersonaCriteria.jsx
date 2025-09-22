// src/components/PersonaCriteria.jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Target, TrendingUp, Briefcase } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Input } from './ui/input.jsx';
import MultiSelectDropdown from './ui/MultiSelectDropdown.jsx';
import PersonaRoleTreeSelector from './ui/PersonaRoleTreeSelector.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const PersonaCriteria = ({ persona, onChange }) => {
  const { currentUser } = useAuth();

  // Ensure persona is always properly structured
  const safePersona = persona || {
    name: '',
    company: '',
    industry: '',
    targetAudience: '',
    goals: '',
    keyPoints: '',
    targetRoles: [],
    decisionPriorities: [],
    valuePropositions: []
  };

  // Debug persona prop changes
  useEffect(() => {
    console.log('PersonaCriteria received persona prop:', persona);
    console.log('Safe persona:', safePersona);
    console.log('Target roles:', safePersona.targetRoles);
    console.log('Value propositions:', safePersona.valuePropositions);
  }, [persona]);

  // Auto-populate personal information from signup data - prevent infinite loop
  useEffect(() => {
    const loadPersonalInfo = () => {
      console.log('Loading personal info, currentUser:', currentUser);
      console.log('Current persona prop:', safePersona);

      let personalData = {
        name: '',
        role: '',
        company: ''
      };

      // Try to get from localStorage first (stored during signup)
      try {
        const storedPersonalInfo = localStorage.getItem('userPersonalInfo');
        if (storedPersonalInfo) {
          const parsedInfo = JSON.parse(storedPersonalInfo);
          personalData = {
            name: parsedInfo.name || personalData.name,
            role: parsedInfo.role || personalData.role,
            company: parsedInfo.company || personalData.company
          };
          console.log('Loaded from localStorage:', personalData);
        }
      } catch (error) {
        console.error('Error parsing userPersonalInfo:', error);
      }

      // Also try to get from current user if available
      if (currentUser) {
        personalData = {
          name: currentUser.name || personalData.name,
          role: currentUser.role || personalData.role,
          company: currentUser.company || personalData.company
        };
        console.log('Updated from currentUser:', personalData);
      }

      // Only update if we have new data that's different from current persona
      const hasNewData = personalData.name && (!safePersona.name || safePersona.name !== personalData.name) ||
                        personalData.role && (!safePersona.role || safePersona.role !== personalData.role) ||
                        personalData.company && (!safePersona.company || safePersona.company !== personalData.company);

      if (hasNewData) {
        const updatedPersona = {
          ...safePersona,
          ...personalData
        };
        console.log('Updating persona with personal info:', updatedPersona);
        onChange(updatedPersona);

        // Clear the localStorage after successful auto-population to prevent repeated updates
        localStorage.removeItem('userPersonalInfo');
      }
    };

    loadPersonalInfo();
  }, [currentUser]); // Only depend on currentUser to prevent infinite loop

  const handlePersonaChange = useCallback((field, value) => {
    console.log('handlePersonaChange called:', { field, value, currentPersona: safePersona });
    onChange({
      ...safePersona,
      [field]: value
    });
  }, [safePersona, onChange]);

  // Helper function to get field value with fallbacks for old field names - memoized
  const getFieldValue = useCallback((fieldName, fallbackFieldNames = []) => {
    // First try the new field name
    if (safePersona[fieldName] !== undefined && safePersona[fieldName] !== null && safePersona[fieldName] !== '') {
      return safePersona[fieldName];
    }

    // Try fallback field names
    for (const fallbackName of fallbackFieldNames) {
      if (safePersona[fallbackName] !== undefined && safePersona[fallbackName] !== null && safePersona[fallbackName] !== '') {
        console.log(`Using fallback field ${fallbackName} for ${fieldName}`);
        return safePersona[fallbackName];
      }
    }

    // Return appropriate default based on field type
    if (fieldName === 'targetRoles' || fieldName === 'decisionPriorities' || fieldName === 'valuePropositions') {
      return [];
    }
    return '';
  }, [safePersona]);

  // Decision priorities options
  const decisionPrioritiesOptions = [
    { value: 'cost-savings', label: 'Cost savings' },
    { value: 'innovation', label: 'Innovation' },
    { value: 'risk-reduction', label: 'Risk reduction' },
    { value: 'compliance', label: 'Compliance' },
    { value: 'scalability', label: 'Scalability' },
    { value: 'security', label: 'Security' }
  ];

  // Generate persona summary - memoized
  const personaSummary = useMemo(() => {
    const targetRolesValue = getFieldValue('targetRoles', ['targetPersonaRole']);
    let role = '';
    if (Array.isArray(targetRolesValue)) {
      role = targetRolesValue[0] || '';
    } else if (typeof targetRolesValue === 'string') {
      role = targetRolesValue;
    }

    if (!role) return '';

    return role;
  }, [getFieldValue]);

  return (
    <div className="space-y-6">

      {/* Target Persona Role */}
      <Card className="bg-[#252525] border-white/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white text-lg">
            <Target className="w-5 h-5 text-cyan-500" />
            Target Persona Role
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PersonaRoleTreeSelector
            value={getFieldValue('targetRoles', ['targetPersonaRole'])}
            onChange={(value) => handlePersonaChange('targetRoles', value)}
            placeholder="Select target roles..."
            icon={Target}
            label="Target Persona Role"
            description="Select one or more target roles from departments"
            required={true}
          />
          <p className="text-sm text-gray-400 mt-2">
            Select target roles from departments or add custom roles
          </p>
        </CardContent>
      </Card>

      {/* Decision Priorities */}
      <Card className="bg-[#252525] border-white/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white text-lg">
            <Target className="w-5 h-5 text-cyan-500" />
            Decision Priorities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MultiSelectDropdown
            options={decisionPrioritiesOptions}
            value={getFieldValue('decisionPriorities', ['decisionPriorities'])}
            onChange={(value) => handlePersonaChange('decisionPriorities', value)}
            placeholder="Select decision priorities..."
            icon={Target}
            label="Decision Priorities"
            description="What matters most to them?"
            required={true}
          />
          <p className="text-sm text-gray-400 mt-2">
            Select the priorities that drive their decisions
          </p>
        </CardContent>
      </Card>

      {/* Value Proposition Angle */}
      <Card className="bg-[#252525] border-white/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-white text-lg">
            <Briefcase className="w-5 h-5 text-cyan-500" />
            Value Proposition Angle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            value={Array.isArray(getFieldValue('valuePropositions', ['valuePropositionAngle'])) ? getFieldValue('valuePropositions', ['valuePropositionAngle'])[0] || '' : typeof getFieldValue('valuePropositions', ['valuePropositionAngle']) === 'string' ? getFieldValue('valuePropositions', ['valuePropositionAngle']) : ''}
            onChange={(e) => handlePersonaChange('valuePropositions', [e.target.value])}
            placeholder="Example: Automation & Integration, Customer Experience"
            className="bg-[#1A1A1A] border-white/10 text-white placeholder:text-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/40"
          />
          <p className="text-sm text-gray-400 mt-2">
            Describe your unique value proposition angle
          </p>
        </CardContent>
      </Card>

      {/* Persona Preview Card */}
      {personaSummary && (
        <Card className="bg-[#1A1A1A] border-cyan-500/30">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-cyan-400 text-lg">
              <TrendingUp className="w-5 h-5" />
              Persona Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-300">
              {personaSummary && (
                <div className="text-gray-400 mb-1">
                  <span className="text-gray-500">Target Persona Role:</span> {personaSummary}
                </div>
              )}
              {(() => {
                const decisionPrioritiesValue = getFieldValue('decisionPriorities', ['decisionPriorities']);
                return Array.isArray(decisionPrioritiesValue) && decisionPrioritiesValue.length > 0 ? (
                  <div className="text-gray-400 mb-1">
                    <span className="text-gray-500">Decision Priorities:</span> {decisionPrioritiesValue.join(', ')}
                  </div>
                ) : null;
              })()}
              {(() => {
                const valuePropositionsValue = getFieldValue('valuePropositions', ['valuePropositionAngle']);
                if (Array.isArray(valuePropositionsValue) && valuePropositionsValue[0]) {
                  return (
                    <div className="text-gray-400 mb-1">
                      <span className="text-gray-500">Value Proposition:</span> {valuePropositionsValue[0]}
                    </div>
                  );
                } else if (Array.isArray(valuePropositionsValue) && valuePropositionsValue.length > 0 && !valuePropositionsValue[0]) {
                  return (
                    <div className="text-gray-400 mb-1">
                      <span className="text-gray-500">Value Proposition:</span> {valuePropositionsValue.join(', ')}
                    </div>
                  );
                } else if (!Array.isArray(valuePropositionsValue) && typeof valuePropositionsValue === 'string' && valuePropositionsValue) {
                  return (
                    <div className="text-gray-400 mb-1">
                      <span className="text-gray-500">Value Proposition:</span> {valuePropositionsValue}
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Memoize the component to prevent unnecessary re-renders
const MemoizedPersonaCriteria = React.memo(PersonaCriteria);

export default MemoizedPersonaCriteria;