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

  // Load currentPage from localStorage on mount
  useEffect(() => {
    const savedCurrentPage = localStorage.getItem('outboundgen_current_page');
    if (savedCurrentPage) {
      try {
        const page = JSON.parse(savedCurrentPage);
        dispatch({
          type: actionTypes.SET_CURRENT_PAGE,
          payload: page
        });
      } catch (error) {
        console.error('Error loading saved current page:', error);
      }
    }
  }, []);

  // Save outputs to localStorage whenever they change
  useEffect(() => {
    if (state.savedOutputs.length > 0) {
      localStorage.setItem('outboundgen_saved_outputs', JSON.stringify(state.savedOutputs));
    }
  }, [state.savedOutputs]);

  // Persist currentPage to localStorage whenever it changes
  useEffect(() => {
    if (state.currentPage) {
      localStorage.setItem('outboundgen_current_page', JSON.stringify(state.currentPage));
    }
  }, [state.currentPage]);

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
    <AppStateContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </AppStateContext.Provider>
  );
};

// Custom hook to use the context
export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
};