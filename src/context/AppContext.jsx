// src/context/AppContext.jsx (SIMPLIFIED ARCHITECTURE - Preserving All Features)
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Simplified state structure - FLATTENED for better performance
const initialState = {
  // User authentication
  user: null,
  isAuthenticated: false,
  
  // User persona - Enhanced with all new features
  userPersona: {
    name: '',
    role: '',
    company: '',
    product: '',
    targetAudience: '',
    targetPersona: '',
    valueProp: '',
    tone: '',
    targetRoles: [],
    decisionPriorities: [],
    valuePropositions: []
  },
  
  // Research criteria - Simplified but complete
  researchCriteria: {
    researchGoals: [],
    researchDepth: [],
    dataSources: [],
    geographicScope: [],
    industryFocus: []
  },
  
  // Personal info capture
  personalInfo: {
    name: '',
    email: '',
    company: '',
    role: ''
  },
  
  // Outbound generation state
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
  customResearch: null,
  
  // Models and features
  models: {
    researchModel: null,
    contentModel: null
  },
  features: {
    advancedResearch: true,
    personaBuilder: true,
    cadenceGeneration: true,
    analytics: true
  },
  
  // UI state
  currentSystem: 'new',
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
  }
};

// Simplified action types
const actionTypes = {
  // User actions
  SET_USER: 'SET_USER',
  LOGOUT: 'LOGOUT',
  
  // User persona actions
  UPDATE_USER_PERSONA: 'UPDATE_USER_PERSONA',
  RESET_USER_PERSONA: 'RESET_USER_PERSONA',
  
  // Research criteria actions
  UPDATE_RESEARCH_CRITERIA: 'UPDATE_RESEARCH_CRITERIA',
  RESET_RESEARCH_CRITERIA: 'RESET_RESEARCH_CRITERIA',
  
  // Personal info actions
  UPDATE_PERSONAL_INFO: 'UPDATE_PERSONAL_INFO',
  RESET_PERSONAL_INFO: 'RESET_PERSONAL_INFO',
  
  // Outbound generation actions
  SET_CURRENT_PAGE: 'SET_CURRENT_PAGE',
  SET_GENERATING: 'SET_GENERATING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  UPDATE_GENERATED_CONTENT: 'UPDATE_GENERATED_CONTENT',
  SET_USE_CUSTOM_RESEARCH: 'SET_USE_CUSTOM_RESEARCH',
  SET_CUSTOM_RESEARCH: 'SET_CUSTOM_RESEARCH',
  
  // Model and feature actions
  UPDATE_MODELS: 'UPDATE_MODELS',
  UPDATE_FEATURES: 'UPDATE_FEATURES',
  
  // System actions
  SET_CURRENT_SYSTEM: 'SET_CURRENT_SYSTEM',
  SET_RESEARCH_LOADING: 'SET_RESEARCH_LOADING',
  SET_RESEARCH_ERROR: 'SET_RESEARCH_ERROR',
  CLEAR_RESEARCH_ERROR: 'CLEAR_RESEARCH_ERROR',
  
  // Validation actions
  UPDATE_VALIDATION: 'UPDATE_VALIDATION',
  RESET_VALIDATION: 'RESET_VALIDATION'
};

// Simplified reducer
const appReducer = (state, action) => {
  switch (action.type) {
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
    
    case actionTypes.UPDATE_RESEARCH_CRITERIA:
      return {
        ...state,
        researchCriteria: {
          ...state.researchCriteria,
          [action.field]: action.value
        }
      };
    
    case actionTypes.RESET_RESEARCH_CRITERIA:
      return {
        ...state,
        researchCriteria: initialState.researchCriteria
      };
    
    case actionTypes.UPDATE_PERSONAL_INFO:
      return {
        ...state,
        personalInfo: {
          ...state.personalInfo,
          [action.field]: action.value
        }
      };
    
    case actionTypes.RESET_PERSONAL_INFO:
      return {
        ...state,
        personalInfo: initialState.personalInfo
      };
    
    case actionTypes.SET_CURRENT_PAGE:
      return {
        ...state,
        currentPage: action.page
      };
    
    case actionTypes.SET_GENERATING:
      return {
        ...state,
        isGenerating: action.isGenerating
      };
    
    case actionTypes.SET_ERROR:
      return {
        ...state,
        error: action.error
      };
    
    case actionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    
    case actionTypes.UPDATE_GENERATED_CONTENT:
      return {
        ...state,
        generatedContent: {
          ...state.generatedContent,
          [action.version]: {
            ...state.generatedContent[action.version],
            ...action.content
          }
        }
      };
    
    case actionTypes.SET_USE_CUSTOM_RESEARCH:
      return {
        ...state,
        useCustomResearch: action.useCustomResearch
      };
    
    case actionTypes.SET_CUSTOM_RESEARCH:
      return {
        ...state,
        customResearch: action.customResearch
      };
    
    case actionTypes.UPDATE_MODELS:
      // Save to localStorage for persistence
      if (action.field === 'researchModel') {
        localStorage.setItem('researchModel', action.value);
      } else if (action.field === 'contentModel') {
        localStorage.setItem('contentModel', action.value);
      }
      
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
    
    case actionTypes.SET_CURRENT_SYSTEM:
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
        researchError: action.error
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

  // Load saved state from localStorage on mount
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

      // Load research criteria
      const savedResearch = localStorage.getItem('researchCriteria');
      if (savedResearch) {
        const research = JSON.parse(savedResearch);
        Object.entries(research).forEach(([field, value]) => {
          dispatch({ type: actionTypes.UPDATE_RESEARCH_CRITERIA, field, value });
        });
      }

      // Load models
      const savedResearchModel = localStorage.getItem('researchModel');
      const savedContentModel = localStorage.getItem('contentModel');
      if (savedResearchModel) {
        dispatch({ type: actionTypes.UPDATE_MODELS, field: 'researchModel', value: savedResearchModel });
      }
      if (savedContentModel) {
        dispatch({ type: actionTypes.UPDATE_MODELS, field: 'contentModel', value: savedContentModel });
      }

      // Load signup personal info if available (one-time migration)
      const signupPersonalInfo = localStorage.getItem('userPersonalInfo');
      if (signupPersonalInfo) {
        try {
          const personalInfo = JSON.parse(signupPersonalInfo);
          // Update user persona with signup data
          Object.entries(personalInfo).forEach(([field, value]) => {
            if (['name', 'role', 'company'].includes(field)) {
              dispatch({ type: actionTypes.UPDATE_USER_PERSONA, field, value });
            }
          });
          // Also update personal info state
          Object.entries(personalInfo).forEach(([field, value]) => {
            if (['name', 'email', 'role', 'company'].includes(field)) {
              dispatch({ type: actionTypes.UPDATE_PERSONAL_INFO, field, value });
            }
          });
          console.log('Migrated signup personal info to AppContext:', personalInfo);
        } catch (error) {
          console.error('Error migrating signup personal info:', error);
        }
      }

    } catch (error) {
      console.error('Error loading saved state:', error);
    }
  }, []);

  // Auto-save user persona to localStorage
  useEffect(() => {
    localStorage.setItem('userPersona', JSON.stringify(state.userPersona));
  }, [state.userPersona]);

  // Auto-save research criteria to localStorage
  useEffect(() => {
    localStorage.setItem('researchCriteria', JSON.stringify(state.researchCriteria));
  }, [state.researchCriteria]);

  // Auto-save models to localStorage
  useEffect(() => {
    localStorage.setItem('researchModel', state.models.researchModel);
    localStorage.setItem('contentModel', state.models.contentModel);
  }, [state.models]);

  // Context value - Simplified without complex hooks
  const contextValue = {
    state,
    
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
    
    // Research criteria actions
    updateResearchCriteria: (field, value) => dispatch({ type: actionTypes.UPDATE_RESEARCH_CRITERIA, field, value }),
    resetResearchCriteria: () => dispatch({ type: actionTypes.RESET_RESEARCH_CRITERIA }),
    
    // Personal info actions
    updatePersonalInfo: (field, value) => dispatch({ type: actionTypes.UPDATE_PERSONAL_INFO, field, value }),
    resetPersonalInfo: () => dispatch({ type: actionTypes.RESET_PERSONAL_INFO }),
    
    // Outbound generation actions
    setCurrentPage: (page) => dispatch({ type: actionTypes.SET_CURRENT_PAGE, page }),
    setGenerating: (isGenerating) => dispatch({ type: actionTypes.SET_GENERATING, isGenerating }),
    setError: (error) => dispatch({ type: actionTypes.SET_ERROR, error }),
    clearError: () => dispatch({ type: actionTypes.CLEAR_ERROR }),
    updateGeneratedContent: (version, content) => dispatch({ type: actionTypes.UPDATE_GENERATED_CONTENT, version, content }),
    setUseCustomResearch: (useCustomResearch) => dispatch({ type: actionTypes.SET_USE_CUSTOM_RESEARCH, useCustomResearch }),
    setCustomResearch: (customResearch) => dispatch({ type: actionTypes.SET_CUSTOM_RESEARCH, customResearch }),
    
    // Model and feature actions
    updateModels: (field, value) => dispatch({ type: actionTypes.UPDATE_MODELS, field, value }),
    updateFeatures: (feature, enabled) => dispatch({ type: actionTypes.UPDATE_FEATURES, feature, enabled }),
    
    // System actions
    setCurrentSystem: (system) => dispatch({ type: actionTypes.SET_CURRENT_SYSTEM, system }),
    setResearchLoading: (isLoading) => dispatch({ type: actionTypes.SET_RESEARCH_LOADING, isLoading }),
    setResearchError: (error) => dispatch({ type: actionTypes.SET_RESEARCH_ERROR, error }),
    clearResearchError: () => dispatch({ type: actionTypes.CLEAR_RESEARCH_ERROR }),
    
    // Validation actions
    updateValidation: (field, isValid, message) => dispatch({ type: actionTypes.UPDATE_VALIDATION, field, isValid, message }),
    resetValidation: () => dispatch({ type: actionTypes.RESET_VALIDATION }),
    
    // Utility functions - Preserved from original
    validateResearchCriteria: () => {
      const { researchCriteria, userPersona } = state;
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
      
      // Validate persona fields
      const personalFields = ['name', 'role', 'company'];
      personalFields.forEach(field => {
        const value = userPersona[field] || '';
        if (!value || value.trim() === '') {
          dispatch({ type: actionTypes.UPDATE_VALIDATION, field, isValid: false, message: `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required` });
          isValid = false;
        } else {
          dispatch({ type: actionTypes.UPDATE_VALIDATION, field, isValid: true, message: '' });
        }
      });
      
      // Validate persona array fields
      const personaFields = ['targetRoles', 'decisionPriorities', 'valuePropositions'];
      personaFields.forEach(field => {
        const value = userPersona[field] || [];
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
      const { researchCriteria, userPersona, personalInfo } = state;
      
      if (state.currentSystem === 'new') {
        return {
          criteria: {
            ...researchCriteria,
            ...userPersona,
            ...personalInfo
          },
          formattedPrompt: `Research ${userPersona.company} with focus on ${researchCriteria.industryFocus.join(', ')}. Target: ${userPersona.targetPersona}. Goals: ${researchCriteria.researchGoals.join(', ')}.`
        };
      } else {
        return {
          criteria: {
            ...userPersona,
            ...personalInfo
          },
          formattedPrompt: `Research ${userPersona.company} for ${userPersona.targetPersona}.`
        };
      }
    }
  };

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

export default AppContext;