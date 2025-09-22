// src/context/AppContext.jsx (HYBRID ARCHITECTURE - Unified Context Solution)
import React, { createContext, useContext, useReducer, useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// Initial state for the application - MERGED from both contexts
const initialState = {
  // User authentication state
  user: null,
  isAuthenticated: false,
  
  // User persona state - Enhanced with research criteria fields
  userPersona: {
    name: '',
    role: '',
    company: '',
    product: '',
    targetAudience: '',
    targetPersona: '',
    valueProp: '',
    tone: 'Direct & Concise',
    // Research criteria integration
    targetRoles: [],
    decisionPriorities: [],
    valuePropositions: []
  },
  
  // Outbound generation state
  outboundgen: {
    currentPage: 'page1',
    isGenerating: false,
    error: null,
    generatedContent: {
      versionA: {
        subject: '',
        emailBody: '',
        linkedin: '',
        personalizationLevel: 'medium',
        personalizationInsights: {
          personalizationLevel: 'medium',
          primaryTrigger: '',
          industryFocus: ''
        },
        qualityScore: 0,
        cadence: Array(7).fill({ subject: '', body: '', title: '', description: '' })
      }
    },
    useCustomResearch: false,
    customResearch: null
  },

  // UNIFIED RESEARCH CRITERIA STATE (from ResearchCriteriaContext)
  researchCriteria: {
    // 8-field research criteria (5 research + 3 persona)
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
  
  // Research system state
  currentSystem: 'new', // 'legacy' or 'new'
  isResearchLoading: false,
  researchError: null,
  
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
  },

  // App state
  sidebar: {
    expandedSections: {
      research: true,
      persona: true,
      tone: true,
      models: true
    }
  },
  
  // Models and configuration
  models: {
    contentModel: 'deepseek/deepseek-chat-v3.1:free',
    researchModel: 'deepseek/deepseek-r1:free'
  },
  
  // Feature toggles
  features: {
    dummyMode: false,
    enhancedValidation: true,
    autoSave: true
  }
};

// Action types - COMBINED from both contexts
const actionTypes = {
  // User actions
  SET_USER: 'SET_USER',
  LOGOUT: 'LOGOUT',
  
  // User persona actions
  UPDATE_USER_PERSONA: 'UPDATE_USER_PERSONA',
  RESET_USER_PERSONA: 'RESET_USER_PERSONA',
  
  // Outboundgen actions
  SET_OUTBOUNDGEN_STATE: 'SET_OUTBOUNDGEN_STATE',
  UPDATE_GENERATED_CONTENT: 'UPDATE_GENERATED_CONTENT',
  SET_GENERATING: 'SET_GENERATING',
  SET_CURRENT_PAGE: 'SET_CURRENT_PAGE',
  SET_OUTBOUNDGEN_ERROR: 'SET_OUTBOUNDGEN_ERROR',
  CLEAR_OUTBOUNDGEN_ERROR: 'CLEAR_OUTBOUNDGEN_ERROR',
  SET_USE_CUSTOM_RESEARCH: 'SET_USE_CUSTOM_RESEARCH',
  SET_CUSTOM_RESEARCH: 'SET_CUSTOM_RESEARCH',
  
  // Research criteria actions (from ResearchCriteriaContext)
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
  SET_RESEARCH_LOADING: 'SET_RESEARCH_LOADING',
  SET_RESEARCH_ERROR: 'SET_RESEARCH_ERROR',
  CLEAR_RESEARCH_ERROR: 'CLEAR_RESEARCH_ERROR',
  
  // Validation actions
  UPDATE_VALIDATION: 'UPDATE_VALIDATION',
  RESET_VALIDATION: 'RESET_VALIDATION',
  
  // App state actions
  UPDATE_SIDEBAR: 'UPDATE_SIDEBAR',
  UPDATE_MODELS: 'UPDATE_MODELS',
  UPDATE_FEATURES: 'UPDATE_FEATURES'
};

// Reducer function - COMBINED from both contexts
const appReducer = (state, action) => {
  switch (action.type) {
    // User actions
    case actionTypes.SET_USER:
      return {
        ...state,
        user: action.user,
        isAuthenticated: !!action.user
      };
    
    case actionTypes.LOGOUT:
      return {
        ...initialState,
        user: null,
        isAuthenticated: false
      };
    
    // User persona actions
    case actionTypes.UPDATE_USER_PERSONA:
      return {
        ...state,
        userPersona: {
          ...state.userPersona,
          [action.field]: action.value
        }
      };
    
    case actionTypes.RESET_USER_PERSONA:
      return {
        ...state,
        userPersona: initialState.userPersona
      };
    
    // Outboundgen actions
    case actionTypes.SET_OUTBOUNDGEN_STATE:
      return {
        ...state,
        outboundgen: {
          ...state.outboundgen,
          ...action.payload
        }
      };
    
    case actionTypes.UPDATE_GENERATED_CONTENT:
      return {
        ...state,
        outboundgen: {
          ...state.outboundgen,
          generatedContent: {
            ...state.outboundgen.generatedContent,
            [action.version]: {
              ...state.outboundgen.generatedContent[action.version],
              ...action.content
            }
          }
        }
      };
    
    case actionTypes.SET_GENERATING:
    case actionTypes.SET_CURRENT_PAGE:
      return {
        ...state,
        outboundgen: {
          ...state.outboundgen,
          currentPage: action.page
        }
      };
    
    case actionTypes.SET_OUTBOUNDGEN_ERROR:
      return {
        ...state,
        outboundgen: {
          ...state.outboundgen,
          error: action.error,
          isGenerating: false
        }
      };
    
    case actionTypes.CLEAR_OUTBOUNDGEN_ERROR:
      return {
        ...state,
        outboundgen: {
          ...state.outboundgen,
          error: null
        }
      };
    
    case actionTypes.SET_USE_CUSTOM_RESEARCH:
      return {
        ...state,
        outboundgen: {
          ...state.outboundgen,
          useCustomResearch: action.useCustomResearch
        }
      };
    
    case actionTypes.SET_CUSTOM_RESEARCH:
      return {
        ...state,
        outboundgen: {
          ...state.outboundgen,
          customResearch: action.customResearch
        }
      };
    
    // Research criteria actions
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
    
    case actionTypes.SET_RESEARCH_LOADING:
      return {
        ...state,
        isResearchLoading: action.isLoading
      };
    
    case actionTypes.SET_RESEARCH_ERROR:
      return {
        ...state,
        researchError: action.error,
        isResearchLoading: false
      };
    
    case actionTypes.CLEAR_RESEARCH_ERROR:
      return {
        ...state,
        researchError: null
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
    
    case actionTypes.UPDATE_SIDEBAR:
      return {
        ...state,
        sidebar: {
          ...state.sidebar,
          expandedSections: {
            ...state.sidebar.expandedSections,
            [action.section]: action.expanded
          }
        }
      };
    
    case actionTypes.UPDATE_MODELS:
      return {
        ...state,
        models: {
          ...state.models,
          [action.field]: action.value
        }
      };
    
    case actionTypes.UPDATE_FEATURES:
      return {
        ...state,
        features: {
          ...state.features,
          [action.feature]: action.enabled
        }
      };
    
    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const navigate = useNavigate();
  
  // Ref for stable state access
  const stateRef = useRef(state);
  stateRef.current = state;

  // Load saved state from localStorage on mount - UNIFIED
  useEffect(() => {
    try {
      // Load user data
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const user = JSON.parse(savedUser);
        dispatch({ type: actionTypes.SET_USER, user });
      }

      // Load user persona
      const savedPersona = localStorage.getItem('userPersona');
      if (savedPersona) {
        const persona = JSON.parse(savedPersona);
        Object.entries(persona).forEach(([field, value]) => {
          dispatch({ type: actionTypes.UPDATE_USER_PERSONA, field, value });
        });
      }

      // Load research criteria state
      const savedResearchCriteria = localStorage.getItem('researchCriteriaState');
      if (savedResearchCriteria) {
        const parsed = JSON.parse(savedResearchCriteria);
        
        // Load research criteria
        if (parsed.researchCriteria) {
          Object.entries(parsed.researchCriteria).forEach(([field, value]) => {
            dispatch({ type: actionTypes.UPDATE_RESEARCH_CRITERIA, field, value });
          });
        }
        
        // Load persona criteria
        if (parsed.personaCriteria) {
          Object.entries(parsed.personaCriteria).forEach(([field, value]) => {
            dispatch({ type: actionTypes.UPDATE_PERSONA_CRITERIA, field, value });
          });
        }
        
        // Load personal info
        if (parsed.personalInfo) {
          Object.entries(parsed.personalInfo).forEach(([field, value]) => {
            dispatch({ type: actionTypes.UPDATE_PERSONAL_INFO, field, value });
          });
        }
        
        // Load system preference
        if (parsed.currentSystem) {
          dispatch({ type: actionTypes.SWITCH_SYSTEM, system: parsed.currentSystem });
        }
      }

      // Load models
      const savedContentModel = localStorage.getItem('contentModel');
      if (savedContentModel) {
        dispatch({ type: actionTypes.UPDATE_MODELS, field: 'contentModel', value: savedContentModel });
      }

      const savedResearchModel = localStorage.getItem('researchModel');
      if (savedResearchModel) {
        dispatch({ type: actionTypes.UPDATE_MODELS, field: 'researchModel', value: savedResearchModel });
      }

      // Load feature toggles
      const savedDummyMode = localStorage.getItem('dummyMode');
      if (savedDummyMode !== null) {
        dispatch({ type: actionTypes.UPDATE_FEATURES, feature: 'dummyMode', enabled: savedDummyMode === 'true' });
      }

    } catch (error) {
      console.error('Error loading saved state:', error);
    }
  }, []);

  // Unified localStorage save with ref-based change detection
  const saveStateToLocalStorage = useCallback(() => {
    try {
      const currentState = stateRef.current;
      
      // Save user persona
      localStorage.setItem('userPersona', JSON.stringify(currentState.userPersona));
      
      // Save models
      localStorage.setItem('contentModel', currentState.models.contentModel);
      localStorage.setItem('researchModel', currentState.models.researchModel);
      
      // Save research criteria state
      localStorage.setItem('researchCriteriaState', JSON.stringify({
        researchCriteria: currentState.researchCriteria,
        personaCriteria: currentState.personaCriteria,
        personalInfo: currentState.personalInfo,
        legacyCriteria: currentState.legacyCriteria,
        currentSystem: currentState.currentSystem
      }));
      
      // Save feature toggles
      localStorage.setItem('dummyMode', currentState.features.dummyMode.toString());
      
    } catch (error) {
      console.error('Error saving state to localStorage:', error);
    }
  }, []); // Empty dependencies - uses ref for current state

  // Debounced save effect
  useEffect(() => {
    const timeoutId = setTimeout(saveStateToLocalStorage, 1000);
    return () => clearTimeout(timeoutId);
  }, [saveStateToLocalStorage]);

  // Context value - MINIMAL DEPENDENCIES to prevent infinite re-renders
  const contextValue = useMemo(() => {
    // Actions are defined within useMemo to ensure stability
    const actions = {
      // User actions
      setUser: (user) => dispatch({ type: actionTypes.SET_USER, user }),
      logout: () => {
        dispatch({ type: actionTypes.LOGOUT });
        localStorage.removeItem('user');
        localStorage.removeItem('userToken');
        navigate('/');
      },
      
      // User persona actions
      updateUserPersona: (field, value) => dispatch({ type: actionTypes.UPDATE_USER_PERSONA, field, value }),
      resetUserPersona: () => dispatch({ type: actionTypes.RESET_USER_PERSONA }),
      
      // Outboundgen actions
      setOutboundgenState: (payload) => dispatch({ type: actionTypes.SET_OUTBOUNDGEN_STATE, payload }),
      updateGeneratedContent: (version, content) => dispatch({ type: actionTypes.UPDATE_GENERATED_CONTENT, version, content }),
      setGenerating: (isGenerating) => dispatch({ type: actionTypes.SET_GENERATING, isGenerating }),
      setOutboundgenError: (error) => dispatch({ type: actionTypes.SET_OUTBOUNDGEN_ERROR, error }),
      clearOutboundgenError: () => dispatch({ type: actionTypes.CLEAR_OUTBOUNDGEN_ERROR }),
      setError: (error) => dispatch({ type: actionTypes.SET_OUTBOUNDGEN_ERROR, error }),
      setUseCustomResearch: (useCustomResearch) => dispatch({ type: actionTypes.SET_USE_CUSTOM_RESEARCH, useCustomResearch }),
      setCustomResearch: (customResearch) => dispatch({ type: actionTypes.SET_CUSTOM_RESEARCH, customResearch }),
      setCurrentPage: (page) => dispatch({ type: actionTypes.SET_CURRENT_PAGE, page }),
      
      // Research criteria actions
      updateResearchCriteria: (field, value) => dispatch({ type: actionTypes.UPDATE_RESEARCH_CRITERIA, field, value }),
      updatePersonaCriteria: (field, value) => dispatch({ type: actionTypes.UPDATE_PERSONA_CRITERIA, field, value }),
      updatePersonalInfo: (field, value) => dispatch({ type: actionTypes.UPDATE_PERSONAL_INFO, field, value }),
      updateLegacyCriteria: (field, value) => dispatch({ type: actionTypes.UPDATE_LEGACY_CRITERIA, field, value }),
      resetResearchCriteria: () => dispatch({ type: actionTypes.RESET_RESEARCH_CRITERIA }),
      resetPersonaCriteria: () => dispatch({ type: actionTypes.RESET_PERSONA_CRITERIA }),
      resetPersonalInfo: () => dispatch({ type: actionTypes.RESET_PERSONAL_INFO }),
      resetLegacyCriteria: () => dispatch({ type: actionTypes.RESET_LEGACY_CRITERIA }),
      
      // System actions
      switchSystem: (system) => dispatch({ type: actionTypes.SWITCH_SYSTEM, system }),
      setResearchLoading: (isLoading) => dispatch({ type: actionTypes.SET_RESEARCH_LOADING, isLoading }),
      setResearchError: (error) => dispatch({ type: actionTypes.SET_RESEARCH_ERROR, error }),
      clearResearchError: () => dispatch({ type: actionTypes.CLEAR_RESEARCH_ERROR }),
      
      // Validation actions
      updateValidation: (field, isValid, message) => dispatch({ type: actionTypes.UPDATE_VALIDATION, field, isValid, message }),
      resetValidation: () => dispatch({ type: actionTypes.RESET_VALIDATION }),
      
      // App state actions
      updateSidebar: (section, expanded) => dispatch({ type: actionTypes.UPDATE_SIDEBAR, section, expanded }),
      updateModels: (field, value) => dispatch({ type: actionTypes.UPDATE_MODELS, field, value }),
      updateFeatures: (feature, enabled) => dispatch({ type: actionTypes.UPDATE_FEATURES, feature, enabled }),
      
      // Utility functions from ResearchCriteriaContext
      validateResearchCriteria: () => {
        const { researchCriteria, personaCriteria } = stateRef.current;
        let isValid = true;
        
        // Validate research criteria
        const researchFields = ['researchGoals', 'researchDepth', 'dataSources', 'geographicScope', 'industryFocus'];
        researchFields.forEach(field => {
          const value = researchCriteria[field] || [];
          if (!Array.isArray(value) || value.length === 0) {
            dispatch({ type: actionTypes.UPDATE_VALIDATION, field, isValid: false, message: `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required` });
            isValid = false;
          } else {
            dispatch({ type: actionTypes.UPDATE_VALIDATION, field, isValid: true, message: '' });
          }
        });
        
        // Validate persona criteria
        const personalFields = ['name', 'role', 'company'];
        personalFields.forEach(field => {
          const value = personaCriteria[field] || '';
          if (!value || value.trim() === '') {
            dispatch({ type: actionTypes.UPDATE_VALIDATION, field, isValid: false, message: `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required` });
            isValid = false;
          } else {
            dispatch({ type: actionTypes.UPDATE_VALIDATION, field, isValid: true, message: '' });
          }
        });
        
        // Validate persona criteria fields (arrays)
        const personaFields = ['targetRoles', 'decisionPriorities', 'valuePropositions'];
        personaFields.forEach(field => {
          const value = personaCriteria[field] || [];
          if (!Array.isArray(value) || value.length === 0) {
            dispatch({ type: actionTypes.UPDATE_VALIDATION, field, isValid: false, message: `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required` });
            isValid = false;
          } else {
            dispatch({ type: actionTypes.UPDATE_VALIDATION, field, isValid: true, message: '' });
          }
        });
        
        return isValid;
      },
      
      formatForAPI: () => {
        const currentState = stateRef.current;
        
        if (currentState.currentSystem === 'new') {
          return {
            system: 'new',
            criteria: {
              ...currentState.researchCriteria,
              ...currentState.personaCriteria,
              personalInfo: currentState.personalInfo
            },
            formattedPrompt: `Research Goals: ${currentState.researchCriteria.researchGoals.join(', ')}\nResearch Depth: ${currentState.researchCriteria.researchDepth.join(', ')}\nData Sources: ${currentState.researchCriteria.dataSources.join(', ')}\nGeographic Scope: ${currentState.researchCriteria.geographicScope.join(', ')}\nIndustry Focus: ${currentState.researchCriteria.industryFocus.join(', ')}\nTarget Roles: ${currentState.personaCriteria.targetRoles.join(', ')}\nDecision Priorities: ${currentState.personaCriteria.decisionPriorities.join(', ')}\nValue Propositions: ${currentState.personaCriteria.valuePropositions.join(', ')}\nPersonal Info: ${currentState.personaCriteria.name} (${currentState.personalInfo.email}) - ${currentState.personaCriteria.role} at ${currentState.personaCriteria.company}`
          };
        } else {
          return {
            system: 'legacy',
            criteria: currentState.legacyCriteria,
            formattedPrompt: `Industry: ${currentState.legacyCriteria.industry}\nCompany Size: ${currentState.legacyCriteria.companySize}\nGeographic Region: ${currentState.legacyCriteria.geographicRegion}\nBusiness Model: ${currentState.legacyCriteria.businessModel}\nTarget Audience: ${currentState.legacyCriteria.targetAudience}\nValue Proposition: ${currentState.legacyCriteria.valueProposition}\nCompetitive Landscape: ${currentState.legacyCriteria.competitiveLandscape}\nRecent Developments: ${currentState.legacyCriteria.recentDevelopments}\nSpecific Goals: ${currentState.legacyCriteria.specificGoals}`
          };
        }
      },
      
      autoCapturePersonalInfo: (signupData) => {
        dispatch({ type: actionTypes.UPDATE_PERSONAL_INFO, field: 'name', value: signupData.name || '' });
        dispatch({ type: actionTypes.UPDATE_PERSONAL_INFO, field: 'email', value: signupData.email || '' });
        dispatch({ type: actionTypes.UPDATE_PERSONAL_INFO, field: 'company', value: signupData.company || '' });
        dispatch({ type: actionTypes.UPDATE_PERSONAL_INFO, field: 'role', value: signupData.role || '' });
      }
    };

    return {
      // State slice with only essential data
      state: {
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        userPersona: state.userPersona,
        outboundgen: state.outboundgen,
        researchCriteria: state.researchCriteria,
        personaCriteria: state.personaCriteria,
        personalInfo: state.personalInfo,
        legacyCriteria: state.legacyCriteria,
        currentSystem: state.currentSystem,
        isResearchLoading: state.isResearchLoading,
        researchError: state.researchError,
        validation: state.validation,
        sidebar: state.sidebar,
        models: state.models,
        features: state.features
      },
      actions
    };
  }, []); // Empty dependencies - all state access through stateRef

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook for using the context
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// Compatibility hook for useResearchCriteria - delegates to useAppContext
export const useResearchCriteria = () => {
  const { state: { researchCriteria, researchValidation, personaCriteria, currentSystem }, actions } = useAppContext();
  return {
    researchCriteria,
    researchValidation,
    personaCriteria,
    currentSystem,
    ...actions
  };
};

// Export context for direct usage if needed
export default AppContext;