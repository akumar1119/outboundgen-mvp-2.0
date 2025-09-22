// src/context/ResearchCriteriaContext.jsx
import React, { createContext, useContext, useReducer, useEffect, useMemo, useCallback, useRef } from 'react';

// Initial state for 8-field research criteria (5 research + 3 persona)
const initialState = {
  // New 8-field research criteria
  researchCriteria: {
    researchGoals: [],
    researchDepth: [],
    dataSources: [],
    geographicScope: [],
    industryFocus: []
  },
  
  personaCriteria: {
    name: '',
    role: '',
    company: '',
    targetRoles: [],
    decisionPriorities: [],
    valuePropositions: []
  },
  
  // Personal info auto-capture
  personalInfo: {
    name: '',
    email: '',
    company: '',
    role: ''
  },
  
  // Legacy criteria (for backward compatibility)
  legacyCriteria: {
    industry: '',
    companySize: '',
    geographicRegion: '',
    businessModel: '',
    targetAudience: '',
    valueProposition: '',
    competitiveLandscape: '',
    recentDevelopments: '',
    specificGoals: ''
  },
  
  // System state
  currentSystem: 'new', // 'legacy' or 'new'
  isLoading: false,
  error: null,
  
  // Validation state
  validation: {
    researchGoals: { isValid: true, message: '' },
    researchDepth: { isValid: true, message: '' },
    dataSources: { isValid: true, message: '' },
    geographicScope: { isValid: true, message: '' },
    industryFocus: { isValid: true, message: '' },
    name: { isValid: true, message: '' },
    role: { isValid: true, message: '' },
    company: { isValid: true, message: '' },
    targetRoles: { isValid: true, message: '' },
    decisionPriorities: { isValid: true, message: '' },
    valuePropositions: { isValid: true, message: '' }
  }
};

// Action types
const actionTypes = {
  // Research criteria actions
  UPDATE_RESEARCH_CRITERIA: 'UPDATE_RESEARCH_CRITERIA',
  UPDATE_PERSONA_CRITERIA: 'UPDATE_PERSONA_CRITERIA',
  UPDATE_PERSONAL_INFO: 'UPDATE_PERSONAL_INFO',
  UPDATE_LEGACY_CRITERIA: 'UPDATE_LEGACY_CRITERIA',
  RESET_RESEARCH_CRITERIA: 'RESET_RESEARCH_CRITERIA',
  RESET_PERSONA_CRITERIA: 'RESET_PERSONA_CRITERIA',
  RESET_PERSONAL_INFO: 'RESET_PERSONAL_INFO',
  RESET_LEGACY_CRITERIA: 'RESET_LEGACY_CRITERIA',
  
  // System actions
  SWITCH_SYSTEM: 'SWITCH_SYSTEM',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  
  // Validation actions
  UPDATE_VALIDATION: 'UPDATE_VALIDATION',
  RESET_VALIDATION: 'RESET_VALIDATION',
  
  // Migration actions
  MIGRATE_TO_NEW: 'MIGRATE_TO_NEW',
  MIGRATE_TO_LEGACY: 'MIGRATE_TO_LEGACY'
};

// Reducer function
const researchCriteriaReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.UPDATE_RESEARCH_CRITERIA:
      return {
        ...state,
        researchCriteria: {
          ...state.researchCriteria,
          [action.field]: action.value
        }
      };
    
    case actionTypes.UPDATE_PERSONA_CRITERIA:
      return {
        ...state,
        personaCriteria: {
          ...state.personaCriteria,
          [action.field]: action.value
        }
      };
    
    case actionTypes.UPDATE_PERSONAL_INFO:
      return {
        ...state,
        personalInfo: {
          ...state.personalInfo,
          [action.field]: action.value
        }
      };
    
    case actionTypes.UPDATE_LEGACY_CRITERIA:
      return {
        ...state,
        legacyCriteria: {
          ...state.legacyCriteria,
          [action.field]: action.value
        }
      };
    
    case actionTypes.RESET_RESEARCH_CRITERIA:
      return {
        ...state,
        researchCriteria: initialState.researchCriteria
      };
    
    case actionTypes.RESET_PERSONA_CRITERIA:
      return {
        ...state,
        personaCriteria: initialState.personaCriteria
      };
    
    case actionTypes.RESET_PERSONAL_INFO:
      return {
        ...state,
        personalInfo: initialState.personalInfo
      };
    
    case actionTypes.RESET_LEGACY_CRITERIA:
      return {
        ...state,
        legacyCriteria: initialState.legacyCriteria
      };
    
    case actionTypes.SWITCH_SYSTEM:
      return {
        ...state,
        currentSystem: action.system
      };
    
    case actionTypes.SET_LOADING:
      return {
        ...state,
        isLoading: action.isLoading
      };
    
    case actionTypes.SET_ERROR:
      return {
        ...state,
        error: action.error,
        isLoading: false
      };
    
    case actionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    
    case actionTypes.UPDATE_VALIDATION:
      return {
        ...state,
        validation: {
          ...state.validation,
          [action.field]: {
            isValid: action.isValid,
            message: action.message
          }
        }
      };
    
    case actionTypes.RESET_VALIDATION:
      return {
        ...state,
        validation: initialState.validation
      };
    
    case actionTypes.MIGRATE_TO_NEW:
      return {
        ...state,
        researchCriteria: action.migratedData,
        currentSystem: 'new'
      };
    
    case actionTypes.MIGRATE_TO_LEGACY:
      return {
        ...state,
        legacyCriteria: action.migratedData,
        currentSystem: 'legacy'
      };
    
    default:
      return state;
  }
};

// Create context
const ResearchCriteriaContext = createContext();

// Provider component
export const ResearchCriteriaProvider = ({ children }) => {
  const [state, dispatch] = useReducer(researchCriteriaReducer, initialState);
  
  // Load saved state from localStorage on mount
  useEffect(() => {
    try {
      const savedState = localStorage.getItem('researchCriteriaState');
      if (savedState) {
        const parsed = JSON.parse(savedState);
        
        // Load research criteria
        if (parsed.researchCriteria) {
          Object.entries(parsed.researchCriteria).forEach(([field, value]) => {
            dispatch({
              type: 'UPDATE_RESEARCH_CRITERIA',
              field,
              value
            });
          });
        }
        
        // Load persona criteria
        if (parsed.personaCriteria) {
          Object.entries(parsed.personaCriteria).forEach(([field, value]) => {
            dispatch({
              type: 'UPDATE_PERSONA_CRITERIA',
              field,
              value
            });
          });
        }
        
        // Load personal info
        if (parsed.personalInfo) {
          Object.entries(parsed.personalInfo).forEach(([field, value]) => {
            dispatch({
              type: 'UPDATE_PERSONAL_INFO',
              field,
              value
            });
          });
        }
        
        // Load legacy criteria if exists
        if (parsed.legacyCriteria) {
          Object.entries(parsed.legacyCriteria).forEach(([field, value]) => {
            dispatch({
              type: 'UPDATE_LEGACY_CRITERIA',
              field,
              value
            });
          });
        }
        
        // Load system preference
        if (parsed.currentSystem) {
          dispatch({
            type: 'SWITCH_SYSTEM',
            system: parsed.currentSystem
          });
        }
      }
    } catch (error) {
      console.error('Error loading research criteria state:', error);
    }
  }, []);
  
  // Create debounced save function with primitive dependencies
  // Simplified localStorage save with ref-based change detection
  const stateRef = useRef(state);
  stateRef.current = state;
  
  const saveStateToLocalStorage = useCallback(() => {
    try {
      localStorage.setItem('researchCriteriaState', JSON.stringify({
        researchCriteria: stateRef.current.researchCriteria,
        personaCriteria: stateRef.current.personaCriteria,
        personalInfo: stateRef.current.personalInfo,
        legacyCriteria: stateRef.current.legacyCriteria,
        currentSystem: stateRef.current.currentSystem
      }));
    } catch (error) {
      console.error('Error saving research criteria state:', error);
    }
  }, []); // Empty dependencies - uses ref for current state

  // Debounced save effect
  useEffect(() => {
    const timeoutId = setTimeout(saveStateToLocalStorage, 1000);
    return () => clearTimeout(timeoutId);
  }, [saveStateToLocalStorage]);
  
  // Context value - memoized to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    // State
    ...state,
    
    // Actions
    updateResearchCriteria: (field, value) => {
      dispatch({
        type: actionTypes.UPDATE_RESEARCH_CRITERIA,
        field,
        value
      });
    },
    
    updatePersonaCriteria: (field, value) => {
      dispatch({
        type: actionTypes.UPDATE_PERSONA_CRITERIA,
        field,
        value
      });
    },
    
    updatePersonalInfo: (field, value) => {
      dispatch({
        type: actionTypes.UPDATE_PERSONAL_INFO,
        field,
        value
      });
    },
    
    updateLegacyCriteria: (field, value) => {
      dispatch({
        type: actionTypes.UPDATE_LEGACY_CRITERIA,
        field,
        value
      });
    },
    
    resetResearchCriteria: () => {
      dispatch({ type: actionTypes.RESET_RESEARCH_CRITERIA });
    },
    
    resetPersonaCriteria: () => {
      dispatch({ type: actionTypes.RESET_PERSONA_CRITERIA });
    },
    
    resetPersonalInfo: () => {
      dispatch({ type: actionTypes.RESET_PERSONAL_INFO });
    },
    
    resetLegacyCriteria: () => {
      dispatch({ type: actionTypes.RESET_LEGACY_CRITERIA });
    },
    
    switchSystem: (system) => {
      dispatch({
        type: actionTypes.SWITCH_SYSTEM,
        system
      });
    },
    
    setLoading: (isLoading) => {
      dispatch({
        type: actionTypes.SET_LOADING,
        isLoading
      });
    },
    
    setError: (error) => {
      dispatch({
        type: actionTypes.SET_ERROR,
        error
      });
    },
    
    clearError: () => {
      dispatch({ type: actionTypes.CLEAR_ERROR });
    },
    
    updateValidation: (field, isValid, message) => {
      dispatch({
        type: actionTypes.UPDATE_VALIDATION,
        field,
        isValid,
        message
      });
    },
    
    resetValidation: () => {
      dispatch({ type: actionTypes.RESET_VALIDATION });
    },
    
    // Utility functions
    migrateToNewSystem: (legacyData) => {
      // Migration logic from 9-field to 4-field system
      const migratedData = {
        businessContext: `${legacyData.industry || ''} ${legacyData.companySize || ''} ${legacyData.geographicRegion || ''}`.trim(),
        researchPriority: `${legacyData.targetAudience || ''} ${legacyData.specificGoals || ''}`.trim(),
        solutionRelevance: `${legacyData.valueProposition || ''} ${legacyData.businessModel || ''}`.trim(),
        additionalContext: `${legacyData.competitiveLandscape || ''} ${legacyData.recentDevelopments || ''}`.trim()
      };
      
      dispatch({
        type: actionTypes.MIGRATE_TO_NEW,
        migratedData
      });
    },
    
    migrateToLegacySystem: (newData) => {
      // Migration logic from 4-field to 9-field system
      const migratedData = {
        ...initialState.legacyCriteria,
        industry: newData.businessContext.split(' ')[0] || '',
        companySize: newData.businessContext.split(' ').slice(1).join(' ') || '',
        geographicRegion: '',
        businessModel: newData.solutionRelevance.split(' ')[0] || '',
        targetAudience: newData.researchPriority.split(' ')[0] || '',
        valueProposition: newData.solutionRelevance.split(' ').slice(1).join(' ') || '',
        competitiveLandscape: newData.additionalContext.split(' ')[0] || '',
        recentDevelopments: newData.additionalContext.split(' ').slice(1).join(' ') || '',
        specificGoals: newData.researchPriority.split(' ').slice(1).join(' ') || ''
      };
      
      dispatch({
        type: actionTypes.MIGRATE_TO_LEGACY,
        migratedData
      });
    },
    
    // Validation function
    validateResearchCriteria: () => {
      const { researchCriteria, personaCriteria } = state;
      let isValid = true;
      
      // Validate research criteria
      const researchFields = ['researchGoals', 'researchDepth', 'dataSources', 'geographicScope', 'industryFocus'];
      researchFields.forEach(field => {
        const value = researchCriteria[field] || [];
        if (!Array.isArray(value) || value.length === 0) {
          dispatch({
            type: actionTypes.UPDATE_VALIDATION,
            field,
            isValid: false,
            message: `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required`
          });
          isValid = false;
        } else {
          dispatch({
            type: actionTypes.UPDATE_VALIDATION,
            field,
            isValid: true,
            message: ''
          });
        }
      });
      
      // Validate persona criteria
      // Validate personal info fields (strings)
      const personalFields = ['name', 'role', 'company'];
      personalFields.forEach(field => {
        const value = personaCriteria[field] || '';
        if (!value || value.trim() === '') {
          dispatch({
            type: actionTypes.UPDATE_VALIDATION,
            field,
            isValid: false,
            message: `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required`
          });
          isValid = false;
        } else {
          dispatch({
            type: actionTypes.UPDATE_VALIDATION,
            field,
            isValid: true,
            message: ''
          });
        }
      });

      // Validate persona criteria fields (arrays)
      const personaFields = ['targetRoles', 'decisionPriorities', 'valuePropositions'];
      personaFields.forEach(field => {
        const value = personaCriteria[field] || [];
        if (!Array.isArray(value) || value.length === 0) {
          dispatch({
            type: actionTypes.UPDATE_VALIDATION,
            field,
            isValid: false,
            message: `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required`
          });
          isValid = false;
        } else {
          dispatch({
            type: actionTypes.UPDATE_VALIDATION,
            field,
            isValid: true,
            message: ''
          });
        }
      });
      
      return isValid;
    },
    
    // API formatting function
    formatForAPI: () => {
      const { currentSystem, researchCriteria, personaCriteria, personalInfo, legacyCriteria } = state;
      
      if (currentSystem === 'new') {
        return {
          system: 'new',
          criteria: {
            ...researchCriteria,
            ...personaCriteria,
            personalInfo
          },
          formattedPrompt: `Research Goals: ${researchCriteria.researchGoals.join(', ')}\nResearch Depth: ${researchCriteria.researchDepth.join(', ')}\nData Sources: ${researchCriteria.dataSources.join(', ')}\nGeographic Scope: ${researchCriteria.geographicScope.join(', ')}\nIndustry Focus: ${researchCriteria.industryFocus.join(', ')}\nTarget Roles: ${personaCriteria.targetRoles.join(', ')}\nDecision Priorities: ${personaCriteria.decisionPriorities.join(', ')}\nValue Propositions: ${personaCriteria.valuePropositions.join(', ')}\nPersonal Info: ${personaCriteria.name} (${personalInfo.email}) - ${personaCriteria.role} at ${personaCriteria.company}`
        };
      } else {
        return {
          system: 'legacy',
          criteria: legacyCriteria,
          formattedPrompt: `Industry: ${legacyCriteria.industry}\nCompany Size: ${legacyCriteria.companySize}\nGeographic Region: ${legacyCriteria.geographicRegion}\nBusiness Model: ${legacyCriteria.businessModel}\nTarget Audience: ${legacyCriteria.targetAudience}\nValue Proposition: ${legacyCriteria.valueProposition}\nCompetitive Landscape: ${legacyCriteria.competitiveLandscape}\nRecent Developments: ${legacyCriteria.recentDevelopments}\nSpecific Goals: ${legacyCriteria.specificGoals}`
        };
      }
    },
    
    // Auto-capture personal info from signup
    autoCapturePersonalInfo: (signupData) => {
      dispatch({
        type: actionTypes.UPDATE_PERSONAL_INFO,
        field: 'name',
        value: signupData.name || ''
      });
      dispatch({
        type: actionTypes.UPDATE_PERSONAL_INFO,
        field: 'email',
        value: signupData.email || ''
      });
      dispatch({
        type: actionTypes.UPDATE_PERSONAL_INFO,
        field: 'company',
        value: signupData.company || ''
      });
      dispatch({
        type: actionTypes.UPDATE_PERSONAL_INFO,
        field: 'role',
        value: signupData.role || ''
      });
    }
  }), [
    // Primitive dependencies only - prevents infinite re-renders
    state.researchCriteria.researchGoals.length,
    state.researchCriteria.researchDepth.length,
    state.researchCriteria.dataSources.length,
    state.researchCriteria.geographicScope.length,
    state.researchCriteria.industryFocus.length,
    state.personaCriteria.name,
    state.personaCriteria.role,
    state.personaCriteria.company,
    state.personaCriteria.targetRoles.length,
    state.personaCriteria.decisionPriorities.length,
    state.personaCriteria.valuePropositions.length,
    state.personalInfo.name,
    state.personalInfo.email,
    state.personalInfo.company,
    state.personalInfo.role,
    state.currentSystem,
    state.isLoading,
    state.error
    // Action functions are created within useMemo and are stable
    // No need to include them in dependencies
  ]);
  
  return (
    <ResearchCriteriaContext.Provider value={contextValue}>
      {children}
    </ResearchCriteriaContext.Provider>
  );
};

// Custom hook for using the context
export const useResearchCriteria = () => {
  const context = useContext(ResearchCriteriaContext);
  if (!context) {
    throw new Error('useResearchCriteria must be used within a ResearchCriteriaProvider');
  }
  return context;
};

// Export context for direct usage if needed
export default ResearchCriteriaContext;