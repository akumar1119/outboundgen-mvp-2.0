/**
 * @fileoverview AppContext - Business Data Management
 *
 * @description
 * This context manages domain-specific business data ONLY. It is responsible for:
 *
 * ✅ RESPONSIBILITIES:
 * - User authentication & profile data
 * - User persona (role, company, product, target audience, etc.)
 * - Research criteria (goals, depth, data sources, geography, industry)
 * - Generated content (email versions A/B, LinkedIn messages, cadence)
 * - Custom research state
 *
 * ❌ NOT RESPONSIBLE FOR:
 * - UI navigation state → Use AppStateContext
 * - Loading states (isGenerating, loading) → Use AppStateContext
 * - Error messages → Use AppStateContext
 * - User settings (model selection, tone, preferences) → Use UnifiedSettingsStore
 * - Validation logic → Use UnifiedSettingsStore
 * - Temporary data (current research output, prospect data) → Use AppStateContext
 *
 * @architecture
 * This context is part of a 3-tier state management system:
 * 1. AppContext (this file) - Business domain data
 * 2. AppStateContext - UI navigation & temporary state
 * 3. UnifiedSettingsStore (Zustand) - User preferences & settings
 *
 * @usage
 * ```javascript
 * import { useAppContext } from './context/AppContext';
 *
 * function MyComponent() {
 *   const { state, updateUserPersona, updateResearchCriteria } = useAppContext();
 *   const { userPersona, researchCriteria, generatedContent } = state;
 *
 *   // Use business data
 *   updateUserPersona('name', 'John Doe');
 * }
 * ```
 *
 * @see {@link ./AppStateContext} for UI state management
 * @see {@link ../stores/UnifiedSettingsStore} for settings management
 */

// src/context/AppContext.jsx (SIMPLIFIED — State Management Consolidation Phase 1)
//
// REMOVED: models, features, validation, currentPage, isGenerating, currentSystem, isResearchLoading
// KEPT: user, userPersona, researchCriteria, generatedContent, customResearch
//
// Changes made during Phase 1:
// - Removed redundant state that exists in UnifiedSettingsStore
// - Removed complex validation logic (moved to UnifiedSettingsStore)
// - Removed localStorage logic for models (moved to UnifiedSettingsStore)
// - Removed UI state that belongs in AppStateContext
// - Simplified actions and reducer to only handle essential state
//

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Simplified state structure - Only essential state for this context
const initialState = {
  // User authentication
  user: null,
  isAuthenticated: false,

  // User persona - Core business data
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

  // Research criteria - Core business data
  researchCriteria: {
    researchGoals: [],
    researchDepth: [],
    dataSources: [],
    geographicScope: [],
    industryFocus: []
  },

  // Generated content - Core business data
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
    },
    versionB: {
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

  // Custom research state
  useCustomResearch: false,
  customResearch: null
};

// Simplified action types - Only essential actions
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

  // Generated content actions
  UPDATE_GENERATED_CONTENT: 'UPDATE_GENERATED_CONTENT',

  // Custom research actions
  SET_USE_CUSTOM_RESEARCH: 'SET_USE_CUSTOM_RESEARCH',
  SET_CUSTOM_RESEARCH: 'SET_CUSTOM_RESEARCH'
};

// Simplified reducer - Only handles essential state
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

      // Load generated content
      const savedContent = localStorage.getItem('generatedContent');
      if (savedContent) {
        const content = JSON.parse(savedContent);
        dispatch({ type: actionTypes.UPDATE_GENERATED_CONTENT, version: 'versionA', content: content.versionA || {} });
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

  // Auto-save generated content to localStorage
  useEffect(() => {
    localStorage.setItem('generatedContent', JSON.stringify(state.generatedContent));
  }, [state.generatedContent]);

  // Context value - Simplified to only expose essential state and actions
  const contextValue = {
    state,

    // User actions
    setUser: (user) => dispatch({ type: actionTypes.SET_USER, user }),
    logout: () => dispatch({ type: actionTypes.LOGOUT }),

    // User persona actions
    updateUserPersona: (field, value) => dispatch({ type: actionTypes.UPDATE_USER_PERSONA, field, value }),
    resetUserPersona: () => dispatch({ type: actionTypes.RESET_USER_PERSONA }),

    // Research criteria actions
    updateResearchCriteria: (field, value) => dispatch({ type: actionTypes.UPDATE_RESEARCH_CRITERIA, field, value }),
    resetResearchCriteria: () => dispatch({ type: actionTypes.RESET_RESEARCH_CRITERIA }),

    // Generated content actions
    updateGeneratedContent: (version, content) => dispatch({ type: actionTypes.UPDATE_GENERATED_CONTENT, version, content }),

    // Custom research actions
    setUseCustomResearch: (useCustomResearch) => dispatch({ type: actionTypes.SET_USE_CUSTOM_RESEARCH, useCustomResearch }),
    setCustomResearch: (customResearch) => dispatch({ type: actionTypes.SET_CUSTOM_RESEARCH, customResearch })
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

/**
 * @customHook
 * @description Hook to access AppContext (business data)
 *
 * @throws {Error} If used outside of AppProvider
 *
 * @example
 * ```javascript
 * const { state, updateUserPersona, updateResearchCriteria } = useAppContext();
 * const { userPersona, researchCriteria, generatedContent } = state;
 * ```
 *
 * @returns {Object} Context value containing state and actions
 * @returns {Object} return.state - Business data state
 * @returns {Object} return.state.user - User authentication data
 * @returns {Object} return.state.userPersona - User persona profile
 * @returns {Object} return.state.researchCriteria - Research criteria settings
 * @returns {Object} return.state.generatedContent - Generated email/LinkedIn content
 * @returns {Function} return.setUser - Set user authentication data
 * @returns {Function} return.logout - Clear user authentication data
 * @returns {Function} return.updateUserPersona - Update user persona field
 * @returns {Function} return.resetUserPersona - Reset user persona to defaults
 * @returns {Function} return.updateResearchCriteria - Update research criteria field
 * @returns {Function} return.resetResearchCriteria - Reset research criteria to defaults
 * @returns {Function} return.updateGeneratedContent - Update generated content for a version
 * @returns {Function} return.setUseCustomResearch - Toggle custom research mode
 * @returns {Function} return.setCustomResearch - Set custom research content
 */
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }

  // Development-mode boundary validation
  if (process.env.NODE_ENV === 'development') {
    // Warn if this hook is being used for UI-specific concerns
    const stack = new Error().stack;
    if (stack) {
      const uiKeywords = ['setCurrentPage', 'setGenerating', 'setError', 'setOutputData', 'setResearchData'];
      const hasUiUsage = uiKeywords.some(keyword => stack.includes(keyword));

      if (hasUiUsage) {
        console.warn(
          '⚠️ AppContext Usage Warning:\n' +
          'You may be using AppContext for UI state management.\n' +
          '\n' +
          'AppContext is for BUSINESS DATA only:\n' +
          '  ✅ User profile, research criteria, generated content\n' +
          '  ❌ Page navigation, loading states, error messages\n' +
          '\n' +
          'For UI state, use: useAppState() from AppStateContext\n' +
          'For settings/validation, use: useUnifiedSettingsStore()\n' +
          '\n' +
          'Stack trace: ' + stack.split('\n').slice(2, 4).join('\n')
        );
      }
    }
  }

  return context;
};

export default AppContext;
