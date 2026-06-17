/**
 * @fileoverview AppStateContext - UI State Management
 *
 * @description
 * This context manages UI-specific state ONLY. It is responsible for:
 *
 * ✅ RESPONSIBILITIES:
 * - Page navigation (currentPage)
 * - Loading states (isGenerating, loading)
 * - Error messages and error handling
 * - Temporary data (current research output, prospect data)
 * - Email/LinkedIn draft data during generation
 * - Saved outputs (generated content history)
 * - Cadence mode state
 *
 * ❌ NOT RESPONSIBLE FOR:
 * - User profile/persona data → Use AppContext
 * - Research criteria settings → Use AppContext
 * - Generated content storage → Use AppContext
 * - User settings (model selection, tone) → Use UnifiedSettingsStore
 * - Validation logic → Use UnifiedSettingsStore
 * - Persistent business data → Use AppContext
 *
 * @architecture
 * This context is part of a 3-tier state management system:
 * 1. AppContext - Business domain data
 * 2. AppStateContext (this file) - UI navigation & temporary state
 * 3. UnifiedSettingsStore (Zustand) - User preferences & settings
 *
 * @usage
 * ```javascript
 * import { useAppState } from './context/AppStateContext';
 *
 * function MyComponent() {
 *   const { state, actions } = useAppState();
 *   const { currentPage, isGenerating, error } = state;
 *   const { setCurrentPage, setError, setGenerating } = actions;
 *
 *   // Use UI state
 *   setCurrentPage('page2');
 *   setGenerating(true);
 * }
 * ```
 *
 * @see {@link ./AppContext} for business data management
 * @see {@link ../stores/UnifiedSettingsStore} for settings management
 */

// src/context/AppStateContext.jsx
import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Initial state
const initialState = {
  currentPage: 'page1',
  outputData: null,
  researchData: '',
  linkedinProfile: '',
  prospectName: '',
  prospectTitle: '',
  isGenerating: false,
  isCadenceMode: false,
  emailData: {
    subject: '',
    body: ''
  },
  linkedinMessage: '',
  cadenceEmails: [],
  cadenceLinkedinMessage: '',
  savedOutputs: [],
  error: null,
  loading: false
};

// Action types
const actionTypes = {
  SET_CURRENT_PAGE: 'SET_CURRENT_PAGE',
  SET_OUTPUT_DATA: 'SET_OUTPUT_DATA',
  SET_RESEARCH_DATA: 'SET_RESEARCH_DATA',
  SET_PROSPECT_DATA: 'SET_PROSPECT_DATA',
  SET_GENERATING: 'SET_GENERATING',
  SET_CADENCE_MODE: 'SET_CADENCE_MODE',
  SET_EMAIL_DATA: 'SET_EMAIL_DATA',
  SET_LINKEDIN_MESSAGE: 'SET_LINKEDIN_MESSAGE',
  SET_CADENCE_DATA: 'SET_CADENCE_DATA',
  SAVE_OUTPUT: 'SAVE_OUTPUT',
  DELETE_SAVED_OUTPUT: 'DELETE_SAVED_OUTPUT',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  RESET_ALL: 'RESET_ALL'
};

// Reducer
const appReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.SET_CURRENT_PAGE:
      return { ...state, currentPage: action.payload };
    
    case actionTypes.SET_OUTPUT_DATA:
      return { ...state, outputData: action.payload };
    
    case actionTypes.SET_RESEARCH_DATA:
      return { ...state, researchData: action.payload };
    
    case actionTypes.SET_PROSPECT_DATA:
      return { 
        ...state, 
        prospectName: action.payload.prospectName,
        prospectTitle: action.payload.prospectTitle,
        linkedinProfile: action.payload.linkedinProfile
      };
    
    case actionTypes.SET_GENERATING:
      return { ...state, isGenerating: action.payload };
    
    case actionTypes.SET_CADENCE_MODE:
      return { ...state, isCadenceMode: action.payload };
    
    case actionTypes.SET_EMAIL_DATA:
      return { ...state, emailData: action.payload };
    
    case actionTypes.SET_LINKEDIN_MESSAGE:
      return { ...state, linkedinMessage: action.payload };
    
    case actionTypes.SET_CADENCE_DATA:
      return { 
        ...state, 
        cadenceEmails: action.payload.cadenceEmails,
        cadenceLinkedinMessage: action.payload.cadenceLinkedinMessage
      };
    
    case actionTypes.SAVE_OUTPUT:
      return { 
        ...state, 
        savedOutputs: [...state.savedOutputs, {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          data: action.payload
        }]
      };
    
    case actionTypes.DELETE_SAVED_OUTPUT:
      return {
        ...state,
        savedOutputs: state.savedOutputs.filter(output => output.id !== action.payload)
      };
    
    case actionTypes.SET_ERROR:
      return { ...state, error: action.payload };
    
    case actionTypes.CLEAR_ERROR:
      return { ...state, error: null };
    
    case actionTypes.RESET_ALL:
      return initialState;
    
    default:
      return state;
  }
};

// Create context
const AppStateContext = createContext();

// Context provider component
export const AppStateProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load saved outputs from localStorage on mount
  useEffect(() => {
    const savedOutputs = localStorage.getItem('outboundgen_saved_outputs');
    if (savedOutputs) {
      try {
        dispatch({
          type: actionTypes.SET_OUTPUT_DATA,
          payload: { savedOutputs: JSON.parse(savedOutputs) }
        });
      } catch (error) {
        console.error('Error loading saved outputs:', error);
      }
    }
  }, []);

  // Save outputs to localStorage whenever they change
  useEffect(() => {
    if (state.savedOutputs.length > 0) {
      localStorage.setItem('outboundgen_saved_outputs', JSON.stringify(state.savedOutputs));
    }
  }, [state.savedOutputs]);

  // Action creators
  const actions = {
    setCurrentPage: (page) => dispatch({ type: actionTypes.SET_CURRENT_PAGE, payload: page }),
    setOutputData: (data) => dispatch({ type: actionTypes.SET_OUTPUT_DATA, payload: data }),
    setResearchData: (data) => dispatch({ type: actionTypes.SET_RESEARCH_DATA, payload: data }),
    setProspectData: (data) => dispatch({ type: actionTypes.SET_PROSPECT_DATA, payload: data }),
    setGenerating: (isGenerating) => dispatch({ type: actionTypes.SET_GENERATING, payload: isGenerating }),
    setCadenceMode: (isCadenceMode) => dispatch({ type: actionTypes.SET_CADENCE_MODE, payload: isCadenceMode }),
    setEmailData: (data) => dispatch({ type: actionTypes.SET_EMAIL_DATA, payload: data }),
    setLinkedinMessage: (message) => dispatch({ type: actionTypes.SET_LINKEDIN_MESSAGE, payload: message }),
    setCadenceData: (data) => dispatch({ type: actionTypes.SET_CADENCE_DATA, payload: data }),
    saveOutput: (data) => dispatch({ type: actionTypes.SAVE_OUTPUT, payload: data }),
    deleteSavedOutput: (id) => dispatch({ type: actionTypes.DELETE_SAVED_OUTPUT, payload: id }),
    setError: (error) => dispatch({ type: actionTypes.SET_ERROR, payload: error }),
    clearError: () => dispatch({ type: actionTypes.CLEAR_ERROR }),
    resetAll: () => dispatch({ type: actionTypes.RESET_ALL })
  };

  return (
    <AppStateContext.Provider value={{ state, actions }}>
      {children}
    </AppStateContext.Provider>
  );
};

/**
 * @customHook
 * @description Hook to access AppStateContext (UI state management)
 *
 * @throws {Error} If used outside of AppStateProvider
 *
 * @example
 * ```javascript
 * const { state, actions } = useAppState();
 * const { currentPage, isGenerating, error, researchData } = state;
 * const { setCurrentPage, setError, setGenerating } = actions;
 * ```
 *
 * @returns {Object} Context value containing state and actions
 * @returns {Object} return.state - UI state
 * @returns {string} return.state.currentPage - Current page identifier
 * @returns {boolean} return.state.isGenerating - Whether content is being generated
 * @returns {boolean} return.state.loading - General loading state
 * @returns {Error|null} return.state.error - Current error message
 * @returns {string} return.state.researchData - Current research output
 * @returns {Object} return.state.prospectName - Current prospect data
 * @returns {Array} return.state.savedOutputs - History of generated outputs
 * @returns {Object} return.actions - UI state actions
 * @returns {Function} return.actions.setCurrentPage - Navigate to different page
 * @returns {Function} return.actions.setGenerating - Set generation loading state
 * @returns {Function} return.actions.setError - Set error message
 * @returns {Function} return.actions.clearError - Clear error message
 * @returns {Function} return.actions.setResearchData - Set current research output
 * @returns {Function} return.actions.setOutputData - Set current content output
 * @returns {Function} return.actions.saveOutput - Save output to history
 * @returns {Function} return.actions.deleteSavedOutput - Delete output from history
 */
export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }

  // Development-mode boundary validation
  if (process.env.NODE_ENV === 'development') {
    // Warn if this hook is being used for business data concerns
    const stack = new Error().stack;
    if (stack) {
      const businessKeywords = ['userPersona', 'researchCriteria', 'generatedContent', 'updateUserPersona', 'updateResearchCriteria'];
      const hasBusinessUsage = businessKeywords.some(keyword => stack.includes(keyword));

      if (hasBusinessUsage) {
        console.warn(
          '⚠️ AppStateContext Usage Warning:\n' +
          'You may be using AppStateContext for business data management.\n' +
          '\n' +
          'AppStateContext is for UI STATE only:\n' +
          '  ✅ Page navigation, loading states, error messages, temporary data\n' +
          '  ❌ User profile, research criteria, generated content\n' +
          '\n' +
          'For business data, use: useAppContext() from AppContext\n' +
          'For settings/validation, use: useUnifiedSettingsStore()\n' +
          '\n' +
          'Stack trace: ' + stack.split('\n').slice(2, 4).join('\n')
        );
      }
    }
  }

  return context;
};