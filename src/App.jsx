// src/App.jsx (fully updated with fixed imports and research criteria)
"use client";
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Mail, User, Building2, Target, Copy, RefreshCw, Send, Linkedin, FileText, Download, ToggleLeft, List, Search, Menu, BarChart3, ArrowLeft, RotateCw, File as FileIcon, Phone, Settings as SettingsIcon, Zap, LogOut, Image } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card.jsx';
import { Badge } from './components/ui/badge.jsx';
import { Separator } from './components/ui/separator.jsx';
import { Tooltip, TooltipContent, TooltipTrigger } from './components/ui/tooltip.jsx';
import ModelSelector from './components/ui/ModelSelector.jsx';
import { API_ENDPOINTS, MODEL_NAMES, TONE_INSTRUCTIONS } from './utils/sharedConstants.js';
import { useSafeStore } from './hooks/useSafeSelector.js';
import { config } from './config/index.js';
import { isDummyModeEnabled, generateDummyResearch, generateDummyContent } from './utils/dummyData.js';
import { AppProvider, useAppContext } from './context/AppContext.jsx';
import { AppStateProvider, useAppState } from './context/AppStateContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { useUnifiedSettingsStore } from './stores/UnifiedSettingsStore.js';
import FourFieldResearchCriteria from './components/FourFieldResearchCriteria.jsx';
import PersonaCriteria from './components/PersonaCriteria.jsx';
import { Toaster } from './components/ui/toaster.jsx';
import useResearchHistory from './hooks/useResearchHistory.js';
import { useFieldNotifications } from './hooks/useFieldNotifications.js';
// import { useFeatureToggle, FEATURES } from './hooks/useFeatureToggle.jsx';
import {
  generateEmailOnly,
  regenerateSubject,
  regenerateEmailBody,
  regenerateLinkedInMessage,
  regenerateCadenceEmail,
  generateCadenceInOneCall,
  regenerateSubjectEnhanced,
  regenerateEmailBodyEnhanced,
  regenerateLinkedInMessageEnhanced,
  regenerateCadenceEmailEnhanced,
  regenerateMultipleElements,
  generateCallScriptOnly,
  generateLinkedInOnly,
  regenerateCallScript
} from './api/optimized_generation.js';
import { processResearch } from './api/research.js';
// import apiCall from './utils/api.js'; // Unused - removed
// Import components
// import Sidebar from './components/Sidebar.jsx'; // LEGACY - Deactivated
// import ToneSelector from './components/ToneSelector.jsx'; // LEGACY - Deactivated
// import PersonaEditor from './components/PersonaEditor.jsx'; // LEGACY - Deactivated
import OutputViewer from './components/OutputViewer.jsx';
import BatchProcessor from './components/BatchProcessor.jsx';
import AnalyticsDashboardPage from './components/AnalyticsDashboardPage.jsx';
import PasteResearchDialog from './components/PasteResearchDialog.jsx';
import ResearchPromptGeneratorDialog from './components/ResearchPromptGeneratorDialog.jsx';
import ToneSelectionDialog from './components/ToneSelectionDialog.jsx';
import NewResearchForm from './components/NewResearchForm.jsx';
import SettingsPage from './components/SettingsPage.jsx';
import HistorySidebar from './components/HistorySidebar.jsx';
import ExpandableResearchDisplay from './components/ExpandableResearchDisplay.jsx';
import BouncingDotsLoader from './components/BouncingDotsLoader.jsx';
// Import utilities
import apiTracker from './utils/apiCostTracker.js';
import errorHandler from './utils/errorHandler.js';
import simpleStorage from './utils/simpleStorage.js';
import { debugSignupDataFlow, simulateSignupData, clearSignupData, validateDataFlow } from './utils/signupDataDebugger.js';

// Call script parser function to convert text response to structured object
// DEPRECATED: Using direct display as intended by architecture
// const parseCallScriptResponse = (responseText) => {
//   if (!responseText || typeof responseText !== 'string') {
//     return {
//       opening: 'No opening available',
//       discoveryQuestions: [],
//       valueProposition: 'No value proposition available',
//       objectionHandling: {},
//       closing: 'No closing available',
//       estimatedDuration: 'Not specified',
//       keyTalkingPoints: []
//     };
//   }

  // NOTE: Parsing function deprecated - using direct display as intended by architecture
  /*
  try {
    // Clean the response
    const cleaned = responseText.replace(/```(?:json)?\s*[\s\S]*?```/g, '').trim();

    // Parse sections based on the expected headers
    const sections = {
      opening: '',
      discoveryQuestions: [],
      valueProposition: '',
      objectionHandling: {},
      closing: '',
      estimatedDuration: '',
      keyTalkingPoints: []
    };
  */

    // Extract opening - COMMENTED OUT (using direct display)
    // const openingMatch = cleaned.match(/=== OPENING ===\s*\n([\s\S]*?)(?:\n=== DISCOVERY QUESTIONS ===|\n=== VALUE PROPOSITION ===|\n=== OBJECTION HANDLING ===|\n=== CLOSING ===|\n=== KEY TALKING POINTS ===|$)/);
    // if (openingMatch) {
    //   sections.opening = openingMatch[1].trim();
    // }

    // Extract discovery questions - COMMENTED OUT (using direct display)
    // const discoveryMatch = cleaned.match(/=== DISCOVERY QUESTIONS ===\s*\n([\s\S]*?)(?:\n=== VALUE PROPOSITION ===|\n=== OBJECTION HANDLING ===|\n=== CLOSING ===|\n=== KEY TALKING POINTS ===|$)/);
    // if (discoveryMatch) {
    //   const questionsText = discoveryMatch[1].trim();
    //   sections.discoveryQuestions = questionsText
    //     .split('\n')
    //     .filter(line => line.trim().startsWith('•'))
    //     .map(line => line.trim().replace(/^•\s*/, ''))
    //     .filter(question => question.length > 0);
    // }

    // Extract value proposition - COMMENTED OUT (using direct display)
    // const valueMatch = cleaned.match(/=== VALUE PROPOSITION ===\s*\n([\s\S]*?)(?:\n=== OBJECTION HANDLING ===|\n=== CLOSING ===|\n=== KEY TALKING POINTS ===|$)/);
    // if (valueMatch) {
    //   sections.valueProposition = valueMatch[1].trim();
    // }

    // Extract objection handling - COMMENTED OUT (using direct display)
    // Commented out parsing code - using direct display instead
    // const objectionMatch = cleaned.match(/=== OBJECTION HANDLING ===\s*\n([\s\S]*?)(?:\n=== CLOSING ===|\n=== KEY TALKING POINTS ===|$)/);
    // if (objectionMatch) {
    //   const objectionText = objectionMatch[1].trim();
    //   const objectionLines = objectionText.split('\n');

    //   objectionLines.forEach(line => {
    //     const budgetMatch = line.match(/Budget Concerns:\s*(.*)/);
    //     const timingMatch = line.match(/Timing:\s*(.*)/);
    //     const competitionMatch = line.match(/Competition:\s*(.*)/);
    //     const roiMatch = line.match(/ROI Concerns:\s*(.*)/);

    //     if (budgetMatch) {
    //       sections.objectionHandling.objection1 = 'Budget Concerns';
    //       sections.objectionHandling.response1 = budgetMatch[1];
    //     } else if (timingMatch) {
    //       sections.objectionHandling.objection2 = 'Timing';
    //       sections.objectionHandling.response2 = timingMatch[1];
    //     } else if (competitionMatch) {
    //       sections.objectionHandling.objection3 = 'Competition';
    //       sections.objectionHandling.response3 = competitionMatch[1];
    //     } else if (roiMatch) {
    //       sections.objectionHandling.objection4 = 'ROI Concerns';
    //       sections.objectionHandling.response4 = roiMatch[1];
    //     }
    //   });
    // }

    // // Extract closing
    // const closingMatch = cleaned.match(/=== CLOSING ===\s*\n([\s\S]*?)(?:\n=== KEY TALKING POINTS ===|$)/);
    // if (closingMatch) {
    //   sections.closing = closingMatch[1].trim();
    // }

    // // Extract key talking points
    // const talkingPointsMatch = cleaned.match(/=== KEY TALKING POINTS ===\s*\n([\s\S]*?)$/);
    // if (talkingPointsMatch) {
    //   const pointsText = talkingPointsMatch[1].trim();
    //   sections.keyTalkingPoints = pointsText
    //     .split('\n')
    //     .filter(line => line.trim().startsWith('•'))
    //     .map(line => line.trim().replace(/^•\s*/, ''))
    //     .filter(point => point.length > 0);
    // }

    // return sections;
  // } catch (error) {
  //   console.error('Error parsing call script response:', error);
  //   return {
  //     opening: 'Error parsing call script',
  //     discoveryQuestions: [],
  //     valueProposition: 'Error parsing call script',
  //     objectionHandling: {},
  //     closing: 'Error parsing call script',
  //     estimatedDuration: 'Not specified',
  //     keyTalkingPoints: []
  //   };
  // }
  // };

// Temporary feature flag
const USE_OPTIMIZED_GENERATOR = true;
// Flag to toggle between real API calls and dummy data for testing
const USE_DUMMY_DATA = true; // Force enable dummy data for testing




// Debug logging function for regeneration
const debugRegeneration = (step, data) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`=== REGENERATION DEBUG [${step}] ===`, {
      timestamp: new Date().toISOString(),
      ...data
    });
  }
};

// Safe regeneration wrapper with comprehensive error handling
const safeRegenerate = async (regenerationFunction, ...args) => {
  try {
    debugRegeneration('SAFE_WRAPPER_START', {
      functionName: regenerationFunction.name || 'anonymous',
      argsCount: args.length
    });

    const result = await regenerationFunction(...args);

    debugRegeneration('SAFE_WRAPPER_SUCCESS', {
      hasResult: !!result,
      resultKeys: result ? Object.keys(result) : [],
      hasVersionA: !!(result?.versionA)
    });

    return result;
  } catch (error) {
    debugRegeneration('SAFE_WRAPPER_ERROR', {
      error: error.message,
      errorType: error.name,
      functionName: regenerationFunction.name || 'anonymous'
    });

    // Return a safe fallback structure
    return {
      versionA: {
        subject: 'Following up on our conversation',
        emailBody: "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?",
        linkedin: 'Hi, I noticed your company is expanding. Our solution has helped similar companies achieve significant results. Would you be open to a discussion?',
        cadence: [],
        qualityScore: 50,
        personalizationLevel: 'medium',
        personalizationInsights: {},
        painPoints: []
      },
      cachedSummary: args[0]?.cachedSummary || ''
    };
  }
};

// Helper function to validate and normalize content structure
const validateAndNormalizeContent = (content, fallbackData = {}) => {
  if (!content || typeof content !== 'object') {
    // Return a default content structure
    return {
      versionA: {
        subject: 'Following up on our conversation',
        emailBody: "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?",
        linkedin: 'Hi, I noticed your company is expanding. Our solution has helped similar companies achieve significant results. Would you be open to a discussion?',
        callScript: '',
        cadence: [],
        qualityScore: 50,
        personalizationLevel: 'medium',
        personalizationInsights: {
          personalizationLevel: 'medium',
          primaryTrigger: 'Business optimization',
          industryFocus: 'General',
          targetPersonas: [],
          valueFocus: [],
          productSolution: [],
          competitiveContext: [],
          extractedPainPoints: []
        },
        painPoints: [],
        ...fallbackData.versionA
      },
      cachedSummary: fallbackData.cachedSummary || ''
    };
  }

  // Ensure versionA exists with all required properties
  const normalizedContent = {
    ...content,
    versionA: {
      subject: content.versionA?.subject || 'Following up on our conversation',
      emailBody: content.versionA?.emailBody || "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?",
      linkedin: content.versionA?.linkedin || 'Hi, I noticed your company is expanding. Our solution has helped similar companies achieve significant results. Would you be open to a discussion?',
      callScript: content.versionA?.callScript || '',
      cadence: content.versionA?.cadence || [],
      qualityScore: content.versionA?.qualityScore || 50,
      personalizationLevel: content.versionA?.personalizationLevel || 'medium',
      personalizationInsights: content.versionA?.personalizationInsights || {
        personalizationLevel: 'medium',
        primaryTrigger: 'Business optimization',
        industryFocus: 'General',
        targetPersonas: [],
        valueFocus: [],
        productSolution: [],
        competitiveContext: [],
        extractedPainPoints: []
      },
      painPoints: content.versionA?.painPoints || [],
      ...content.versionA
    }
  };

  return normalizedContent;
};

// Main EmailCreationTool component
const EmailCreationTool = () => {
  // Destructure AppContext for app state (business logic state)
  const {
    state: {
      userPersona,
      researchCriteria
    },
    updateUserPersona,
    logout,
    updateResearchCriteria
  } = useAppContext();

  // Destructure AppStateContext for UI state (navigation state)
  const {
    state: {
      currentPage
    },
    actions: {
      setCurrentPage
    }
  } = useAppState();

  // Get unified settings store with safe selectors to prevent infinite loops
  const { researchSettings, personaSettings, toneAndModels } = useSafeStore(
    useUnifiedSettingsStore,
    {
      researchSettings: (state) => state.settings.research,
      personaSettings: (state) => state.settings.persona,
      toneAndModels: (state) => state.settings.toneAndModels
    }
  );

  // Get update functions from store
  const updateToneAndModels = useUnifiedSettingsStore((state) => state.updateToneAndModels);

  // Data transformation functions will be defined after variable declarations

  // Use the research history manager for stable state management
  // State variables
  const [showHistory, setShowHistory] = useState(false);
  const [companyName, setCompanyName] = useState('');
    const [isQuickResearchMode, setIsQuickResearchMode] = useState(false);

  // Use the research history hook with enhanced features
  const {
    researchHistory,
    addToResearchHistory,
    loadResearchFromHistory,
    deleteHistoryItem,
    toggleSaveHistoryItem,
    renameHistoryItem,
    getDiagnostics,
    reinitialize,
    isInitialized,
    storageManager
  } = useResearchHistory();

  // Field notifications for user guidance
  const { showMissingFieldsNotification } = useFieldNotifications();

  const [customResearch, setCustomResearch] = useState();
  const [error, setError] = useState(null);
  const [useCustomResearch, setUseCustomResearch] = useState(false);
  const [researchData, setResearchData] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isResearchLoadedFromHistory, setIsResearchLoadedFromHistory] = useState(false);
  const [mode, setMode] = useState('Single Email');
  const [currentSessionId, setCurrentSessionId] = useState(null);
  
  // Alias for compatibility with stable state
  const outboundState = {
    customResearch: customResearch,
    useCustomResearch: useCustomResearch,
    currentPage: currentPage, // ✅ Use context currentPage instead of hardcoded 'page1'
    isGenerating: isGenerating,
    isResearchLoadedFromHistory: isResearchLoadedFromHistory,
    error: error
  };

  // Route-based currentPage initialization - ensures currentPage is set to 'page1' when user navigates to /app
  const location = useLocation();
  useEffect(() => {
    // When on /app route and currentPage is not 'page1', set it to 'page1'
    // BUT skip this if we just generated content (currentPage is 'page2')
    if (location.pathname === '/app' && currentPage !== 'page1' && currentPage !== 'page2') {
      console.log('[Route Init] Setting currentPage to page1 for /app route');
      setCurrentPage('page1');
    }
  }, [location.pathname, currentPage, setCurrentPage]);
  
  const personaCriteria = userPersona;
  // Use models from settings or config system with safe fallbacks
  // For consistency, use the same research model for both research and quick research
  const researchModel = config.getSafeModel(toneAndModels?.researchModel, 'research');
  const quickResearchModel = researchModel; // Use the same model for consistency
  const contentModel = config.getSafeModel(toneAndModels?.contentGenerationModel, 'content');
  
  // These are now available from the main context
  const tone = ''; // Tone removed - always empty string for backward compatibility

  // Data transformation function to use the simplified 4-field system
  const transformResearchDataForGeneration = useCallback(() => {
    // Use the 4-field research criteria system directly
    let fourFieldCriteria = researchSettings?.structuredFields;

    // If research settings are empty, try to extract from current research data
    if (!fourFieldCriteria || Object.keys(fourFieldCriteria).length === 0) {
      const currentResearchData = outboundState.useCustomResearch ? outboundState.customResearch : researchData;

      // Try to parse structured fields from research data if it's a string
      if (typeof currentResearchData === 'string' && currentResearchData.trim()) {
        try {
          // Try to extract simple product solution from text
          const lines = currentResearchData.split('\n').filter(line => line.trim());
          const productSolution = lines.length > 0 ? [lines[0]] : [];
          const targetPersonas = lines.length > 1 ? [lines[1]] : [];

          fourFieldCriteria = {
            productSolution,
            targetPersonas,
            valueFocus: [],
            competitiveContext: []
          };
        } catch (error) {
          console.warn('Failed to parse research data:', error);
          fourFieldCriteria = {
            productSolution: [],
            targetPersonas: [],
            valueFocus: [],
            competitiveContext: []
          };
        }
      } else if (currentResearchData && typeof currentResearchData === 'object') {
        // If it's already an object, use it directly if it has the right structure
        fourFieldCriteria = currentResearchData.structuredFields || {
          productSolution: [],
          targetPersonas: [],
          valueFocus: [],
          competitiveContext: []
        };
      } else {
        fourFieldCriteria = {
          productSolution: [],
          targetPersonas: [],
          valueFocus: [],
          competitiveContext: []
        };
      }
    }

    // Ensure fallback and proper structure
    fourFieldCriteria = fourFieldCriteria || {
      productSolution: [],
      targetPersonas: [],
      valueFocus: [],
      competitiveContext: []
    };

    // Ensure all fields are arrays
    fourFieldCriteria.productSolution = Array.isArray(fourFieldCriteria.productSolution) ? fourFieldCriteria.productSolution : [];
    fourFieldCriteria.targetPersonas = Array.isArray(fourFieldCriteria.targetPersonas) ? fourFieldCriteria.targetPersonas : [];
    fourFieldCriteria.valueFocus = Array.isArray(fourFieldCriteria.valueFocus) ? fourFieldCriteria.valueFocus : [];
    fourFieldCriteria.competitiveContext = Array.isArray(fourFieldCriteria.competitiveContext) ? fourFieldCriteria.competitiveContext : [];

    // === DEBUG: Enhanced Research Fields Transformation Logging ===
    console.log('🔍 [DEBUG] transformResearchDataForGeneration - Detailed Analysis:');
    console.log('🔍 [DEBUG] - Source researchSettings:', JSON.stringify(researchSettings, null, 2));
    console.log('🔍 [DEBUG] - Initial fourFieldCriteria:', JSON.stringify(fourFieldCriteria, null, 2));
    console.log('🔍 [DEBUG] - outboundState.useCustomResearch:', outboundState.useCustomResearch);
    console.log('🔍 [DEBUG] - researchData type:', typeof researchData);
    console.log('🔍 [DEBUG] - researchData value:', researchData);
    console.log('🔍 [DEBUG] - Product Solution array:', fourFieldCriteria.productSolution);
    console.log('🔍 [DEBUG] - Target Personas array:', fourFieldCriteria.targetPersonas);
    console.log('🔍 [DEBUG] - Value Focus array:', fourFieldCriteria.valueFocus);
    console.log('🔍 [DEBUG] - Competitive Context array:', fourFieldCriteria.competitiveContext);
    console.log('🔍 [DEBUG] - Product Solution length:', fourFieldCriteria.productSolution?.length || 0);
    console.log('🔍 [DEBUG] - Target Personas length:', fourFieldCriteria.targetPersonas?.length || 0);
    console.log('🔍 [DEBUG] - Value Focus length:', fourFieldCriteria.valueFocus?.length || 0);
    console.log('🔍 [DEBUG] - Competitive Context length:', fourFieldCriteria.competitiveContext?.length || 0);
    console.log('🔍 [DEBUG] - Product Solution first item:', fourFieldCriteria.productSolution?.[0] || 'EMPTY');
    console.log('🔍 [DEBUG] - Target Personas first item:', fourFieldCriteria.targetPersonas?.[0] || 'EMPTY');
    console.log('🔍 [DEBUG] - Value Focus first item:', fourFieldCriteria.valueFocus?.[0] || 'EMPTY');
    console.log('🔍 [DEBUG] - Competitive Context first item:', fourFieldCriteria.competitiveContext?.[0] || 'EMPTY');

    // === DEBUG: Validation Warnings ===
    if (!fourFieldCriteria.productSolution || fourFieldCriteria.productSolution.length === 0) {
      console.warn('⚠️ [DEBUG] WARNING: Product Solution array is empty!');
    }
    if (!fourFieldCriteria.targetPersonas || fourFieldCriteria.targetPersonas.length === 0) {
      console.warn('⚠️ [DEBUG] WARNING: Target Personas array is empty!');
    }
    if (!fourFieldCriteria.valueFocus || fourFieldCriteria.valueFocus.length === 0) {
      console.warn('⚠️ [DEBUG] WARNING: Value Focus array is empty!');
    }
    if (!fourFieldCriteria.competitiveContext || fourFieldCriteria.competitiveContext.length === 0) {
      console.warn('⚠️ [DEBUG] WARNING: Competitive Context array is empty!');
    }

    // Return the criteria directly (not wrapped in structuredFields) as expected by API functions
    return fourFieldCriteria;
  }, [researchSettings, researchData, outboundState.useCustomResearch, outboundState.customResearch]);

  // Transform persona data - simplified for 4-field system (only basic personal info needed)
  const transformPersonaDataForGeneration = useCallback(() => {
    // Use simplified persona data with only essential fields
    return {
      name: userPersona.name || '',
      company: userPersona.company || '',
      role: userPersona.role || ''
    };
  }, [userPersona]);

  // Validation function to check if we have valid research criteria for generation
  const hasValidResearchCriteria = useCallback(() => {
    const criteria = transformResearchDataForGeneration();

    // Check if we have at least Product Solution OR Target Personas (as required by API validation)
    const hasProductSolution = criteria.productSolution &&
                             Array.isArray(criteria.productSolution) &&
                             criteria.productSolution.length > 0 &&
                             criteria.productSolution[0] &&
                             criteria.productSolution[0].trim();

    const hasTargetPersonas = criteria.targetPersonas &&
                             Array.isArray(criteria.targetPersonas) &&
                             criteria.targetPersonas.length > 0 &&
                             criteria.targetPersonas[0] &&
                             criteria.targetPersonas[0].trim();

    const isValid = hasProductSolution || hasTargetPersonas;

    // === DEBUG: Enhanced Validation Logging ===
    console.log('🔍 [DEBUG] Research Criteria Validation - Detailed:');
    console.log('🔍 [DEBUG] - Product Solution valid:', hasProductSolution);
    console.log('🔍 [DEBUG] - Product Solution value:', criteria.productSolution);
    console.log('🔍 [DEBUG] - Product Solution first item trimmed:', criteria.productSolution?.[0]?.trim());
    console.log('🔍 [DEBUG] - Target Personas valid:', hasTargetPersonas);
    console.log('🔍 [DEBUG] - Target Personas value:', criteria.targetPersonas);
    console.log('🔍 [DEBUG] - Target Personas first item trimmed:', criteria.targetPersonas?.[0]?.trim());
    console.log('🔍 [DEBUG] - Overall validation result:', isValid);
    console.log('🔍 [DEBUG] - Validation logic: (hasProductSolution OR hasTargetPersonas) =', `${hasProductSolution} OR ${hasTargetPersonas} = ${isValid}`);

    if (!isValid) {
      console.warn('⚠️ [DEBUG] VALIDATION FAILED: Neither Product Solution nor Target Personas are valid!');
      console.warn('⚠️ [DEBUG] This will prevent email generation from working properly!');
    }

    return isValid;
  }, [transformResearchDataForGeneration]);

  // Ensure research settings are properly initialized and synchronized
  useEffect(() => {
    // Check if research settings are properly initialized
    if (!researchSettings?.structuredFields || Object.keys(researchSettings.structuredFields).length === 0) {
      console.log('🔧 Initializing empty research settings with default structure');

      // Initialize with default empty structure to prevent undefined errors
      const updateResearch = useUnifiedSettingsStore.getState().updateResearch;
      updateResearch({
        structuredFields: {
          productSolution: [],
          targetPersonas: [],
          valueFocus: [],
          competitiveContext: []
        }
      });
    }
  }, [researchSettings]);
  
  // Auto-capture personal info from localStorage if available
  useEffect(() => {
    const storedPersonalInfo = localStorage.getItem('userPersonalInfo');
    if (storedPersonalInfo) {
      try {
        const personalInfo = JSON.parse(storedPersonalInfo);
        console.log('Found signup data in localStorage:', personalInfo);

        // Update AppContext userPersona with signup data
        if (personalInfo.name && !userPersona.name) {
          updateUserPersona('name', personalInfo.name);
        }
        if (personalInfo.role && !userPersona.role) {
          updateUserPersona('role', personalInfo.role);
        }
        if (personalInfo.company && !userPersona.company) {
          updateUserPersona('company', personalInfo.company);
        }

        console.log('Updated AppContext with signup data');

        // Clear the stored info after successful capture to prevent repeats
        localStorage.removeItem('userPersonalInfo');
      } catch (error) {
        console.error('Error parsing stored personal info:', error);
      }
    }
  }, [userPersona.name, userPersona.role, userPersona.company, updateUserPersona]);
  
  // Use context values directly - removed local state sync to prevent infinite re-render loop
  // This eliminates the circular dependency between context and local state
  
  // Validation is now handled by the 4-field research criteria system
  // The simplified system only requires the 4 essential fields
  
  // Page 1 state - companyName and researchData now come from context
  const [isResearchEditMode, setIsResearchEditMode] = useState(false);
  const [showModeSelection, setShowModeSelection] = useState(false);
  const [showToneSelection, setShowToneSelection] = useState(false);
  const [selectedModeForTone, setSelectedModeForTone] = useState(null);

  // Simple setter functions for compatibility
  // setCompanyName and setResearchData are already defined as state setters above
  
  // Research history is now managed by context
  
  // Dynamic dummy mode state
  const [useDummyData, setUseDummyData] = useState(isDummyModeEnabled());
  
  // New state for paste research dialog
  const [showPasteResearchDialog, setShowPasteResearchDialog] = useState(false);
  const [showResearchPromptDialog, setShowResearchPromptDialog] = useState(false);

  // New state for settings page
  const [showSettings, setShowSettings] = useState(false);
  
  // New state for history sidebar (already declared above)
  
  // Force update state is no longer needed with simplified 4-field system
  
  // Create settings object for SettingsPage compatibility with 4-field system
  const settingsPageProps = useMemo(() => ({
    research: {
      useNewSystem: true,
      fields: {
        businessContext: '',
        researchPriority: '',
        solutionRelevance: '',
        additionalContext: ''
      },
      structuredFields: {
        productSolution: [],
        targetPersonas: [],
        valueFocus: [],
        competitiveContext: []
      }
    },
    persona: {
      name: userPersona.name,
      role: userPersona.role,
      company: userPersona.company
    },
    toneAndModels: {
      tone: '', // Tone removed - keeping for backward compatibility
      contentGenerationModel: toneAndModels?.contentGenerationModel || contentModel,
      researchModel: toneAndModels?.researchModel || researchModel
    }
  }), [userPersona.name, userPersona.role, userPersona.company, contentModel, researchModel, toneAndModels?.contentGenerationModel, toneAndModels?.researchModel]);
  
  // Check if user has any saved settings or presets
  const hasAnySavedSettings = useCallback(() => {
    // Check for unified presets in localStorage
    const unifiedPresets = localStorage.getItem('unified-presets');
    const userSettings = localStorage.getItem('userSettings');
    
    // Check for any saved settings in context
    const hasResearchData = researchCriteria && Object.keys(researchCriteria).some(key => 
      researchCriteria[key] && researchCriteria[key] !== ''
    );
    const hasPersonaData = userPersona && (userPersona.name || userPersona.role || userPersona.company);
    
    // Check if any unified presets exist
    let hasUnifiedPresets = false;
    if (unifiedPresets) {
      try {
        const parsed = JSON.parse(unifiedPresets);
        hasUnifiedPresets = parsed.state && parsed.state.presets && parsed.state.presets.length > 0;
      } catch (e) {
        console.error('Error parsing unified presets:', e);
      }
    }
    
    return hasResearchData || hasPersonaData || hasUnifiedPresets || !!userSettings;
  }, [researchCriteria, userPersona]);
  
  // State for regeneration loading management
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [regeneratingPart, setRegeneratingPart] = useState(null);
  
  // State for regeneration counts
  const [regenerationCounts, setRegenerationCounts] = useState({
    subject: 0,
    emailBody: 0,
    fullEmail: 0,
    linkedin: 0,
    callScript: 0
  });
  
  // State for cached summary (hybrid regeneration approach)
  const [cachedSummary, setCachedSummary] = useState(null);
  
  // Function to generate dummy cadence data for testing
  const generateCadenceDummyData = (company) => ({
    versionA: {
      subject: `Exploring ${company}'s Business Optimization Opportunities`,
      emailBody: `Hi there,\n\nI noticed ${company} is growing rapidly in the technology sector. Many companies in your situation experience challenges with scaling operations efficiently while maintaining quality.\n\nOur platform has helped similar organizations reduce operational costs by up to 30% and improve team productivity by 45%. I'd love to show you how we could achieve similar results for ${company}.\n\nWould you be available for a brief call this week to explore potential synergies?`,
      linkedin: `Hi there, I came across ${company}'s impressive growth in the tech sector. Our platform has helped similar companies scale their operations efficiently. Would you be open to a brief discussion about your current challenges?`,
      personalizationLevel: 'medium',
      personalizationInsights: {
        personalizationLevel: 'medium',
        primaryTrigger: 'Business optimization',
        industryFocus: 'Technology'
      },
      qualityScore: 85,
      cadence: [
        { subject: `Initial outreach to ${company}`, body: `Hi there, I noticed ${company}'s impressive growth in the technology sector. Many companies in your situation experience challenges with scaling operations efficiently while maintaining quality. Our platform has helped similar organizations reduce operational costs by up to 30% and improve team productivity by 45%. I'd love to show you how we could achieve similar results for ${company}. Would you be available for a brief call this week to explore potential synergies?`, title: 'Day 1: Introduction', description: 'Initial contact email introducing yourself and identifying pain points' },
        { subject: `Following up on ${company} opportunities`, body: `Following up on my previous email about ${company}. I wanted to reiterate how our platform has helped similar companies in the technology sector scale their operations efficiently. Many organizations like yours have seen significant improvements in productivity and cost reduction. Would you be available for a brief call this week to discuss how we could help ${company} achieve similar results?`, title: 'Day 2: Follow-up', description: 'First follow-up email acknowledging they might have missed the first email' },
        { subject: `Quick question about ${company}'s growth strategy`, body: `Hi there, I've been following ${company}'s growth trajectory and wanted to share a relevant case study. We helped a similar technology company reduce their operational costs by 35% while improving team productivity by 50%. The results were achieved within 3 months of implementation. Would you be open to a brief call this week to explore how we could help ${company} achieve similar outcomes?`, title: 'Day 4: Social Proof', description: 'Share a relevant case study or testimonial with context-specific CTA' },
        { subject: `Industry insight for ${company}`, body: `Hi there, Recent trends in the technology sector show that companies focusing on digital transformation are seeing 2-3x better operational efficiency. We've been helping organizations like ${company} navigate this transition successfully. In fact, our clients typically see a 40% improvement in process automation within the first 60 days. Would you be available for a 15-minute call to discuss your current initiatives and how we might be able to help?`, title: 'Day 5: Value-Add', description: 'Present a useful insight or industry trend tied to their business' },
        { subject: `Checking in about ${company}'s priorities`, body: `Hi there, Just wanted to check if now might be a better time to discuss how we could help with ${company}'s operational efficiency goals. I've shared some ideas about scaling operations and improving productivity, but I'd love to learn more about your specific challenges. Many technology companies we work with are focusing on cost optimization right now, and we've developed some innovative approaches that might be relevant for ${company}.`, title: 'Day 6: Reminder', description: 'Another polite nudge with a fresh angle' },
        { subject: `Final follow-up regarding ${company}`, body: `Hi there, I've reached out a few times about how we might help ${company} improve operational efficiency and scale more effectively. I understand you're likely very busy, but I wanted to make one final attempt to connect. If the timing isn't right for a discussion now, would you prefer I reconnect next quarter? Alternatively, if there's someone else on your team who might be better positioned to discuss these initiatives, I'd appreciate an introduction.`, title: 'Day 8: Final Check-in', description: 'Final check-in with a clear next step or graceful close' }
      ]
    }
  });

  // Page 2 state - Initialize with safe structure for 6 emails
  const [generatedContent, setGeneratedContent] = useState({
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
  });
  
  // Simple storage approach - now managed by useResearchHistoryManager hook
  
  // Research history is now managed by the useResearchHistory hook

  // Effect to listen for dummy mode changes from settings
  useEffect(() => {
    const handleDummyModeChange = (event) => {
      console.log('Dummy mode changed:', event.detail.enabled);
      setUseDummyData(event.detail.enabled);
    };

    window.addEventListener('dummyModeChanged', handleDummyModeChange);

    return () => {
      window.removeEventListener('dummyModeChanged', handleDummyModeChange);
    };
  }, []);

  // Effect to load models configuration while respecting user preferences
  useEffect(() => {
    const loadModelsConfig = async () => {
      try {
        // Check if user has already set explicit model preferences
        const userHasExplicitPreferences = useUnifiedSettingsStore.getState().settings._modelPreferences;
        const hasExplicitModels = userHasExplicitPreferences?.hasExplicitResearchModel ||
                                 userHasExplicitPreferences?.hasExplicitContentModel;

        const response = await fetch('/models.json');
        if (!response.ok) {
          throw new Error('Failed to load models configuration');
        }
        const modelsData = await response.json();

        // Only set global models configuration if user hasn't explicitly chosen models
        if (modelsData.defaults && !hasExplicitModels) {
          // Ensure all required models are present
          window.defaultModels = {
            content: modelsData.defaults.content || 'deepseek/deepseek-r1',
            research: modelsData.defaults.research || 'perplexity/sonar',
            quickResearch: modelsData.defaults.quickResearch || 'perplexity/sonar',
            costOptimizedResearch: modelsData.defaults.costOptimizedResearch || 'perplexity/sonar'
          };
          console.log('✅ Models configuration loaded and validated:', window.defaultModels);

          // Trigger model validation across components
          window.dispatchEvent(new CustomEvent('modelsLoaded', { detail: window.defaultModels }));
        } else if (hasExplicitModels) {
          console.log('👤 User has explicit model preferences - preserving them');
          // Still trigger event but with existing defaults
          window.dispatchEvent(new CustomEvent('modelsLoaded', { detail: window.defaultModels }));
        }
      } catch (error) {
        console.error('❌ Error loading models configuration:', error);

        // Only set fallback defaults if user hasn't explicitly chosen models
        const userHasExplicitPreferences = useUnifiedSettingsStore.getState().settings._modelPreferences;
        const hasExplicitModels = userHasExplicitPreferences?.hasExplicitResearchModel ||
                                 userHasExplicitPreferences?.hasExplicitContentModel;

        if (!hasExplicitModels) {
          // Use consistent fallback values
          window.defaultModels = {
            content: 'deepseek/deepseek-r1',
            research: 'perplexity/sonar',
            quickResearch: 'perplexity/sonar',
            costOptimizedResearch: 'perplexity/sonar'
          };
        }

        // Still trigger the event even with fallbacks
        window.dispatchEvent(new CustomEvent('modelsLoaded', { detail: window.defaultModels }));
      }
    };

    loadModelsConfig();
  }, []);

  // First-time user detection - auto-open settings if no presets
  useEffect(() => {
    // Check if user has any saved presets
    const hasPresets = hasAnySavedSettings();

    // Only show settings popup if first-time user AND settings not already open
    if (!hasPresets && !showSettings) {
      // Small delay to ensure app is fully mounted
      const timer = setTimeout(() => {
        setShowSettings(true);
        console.log('🎯 First-time user detected - auto-opening settings');
      }, 500);

      return () => clearTimeout(timer);
    }
  }, []); // Empty dependency array - only run once on mount

  // Effect for API tracker - print session summary and set up keyboard shortcut
  useEffect(() => {
    // Print API session summary
    apiTracker.printSessionSummary();
    
    // Add a keyboard shortcut to reset the session (Ctrl+Shift+R)
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'R') {
        apiTracker.resetSession();
        console.log('API tracker session reset');
      }
      
      // Debug shortcut: Ctrl+Shift+D to debug localStorage
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        debugLocalStorage();
      }

      // Test shortcut: Ctrl+Shift+T to test localStorage
      if (e.ctrlKey && e.shiftKey && e.key === 'T') {
        testLocalStorage();
      }

      // Manual save shortcut: Ctrl+Shift+S to manually save test data
      if (e.ctrlKey && e.shiftKey && e.key === 'S') {
        manualSaveHistory();
      }

      // Debug research history: Ctrl+Shift+H
      if (e.ctrlKey && e.shiftKey && e.key === 'H') {
        debugResearchHistory();
      }

      // Enhanced diagnostics: Ctrl+Shift+E
      if (e.ctrlKey && e.shiftKey && e.key === 'E') {
        console.log('🔍 Enhanced Diagnostics:', getDiagnostics());
      }

      // Force reinitialize: Ctrl+Shift+R (for recovery)
      if (e.ctrlKey && e.shiftKey && e.key === 'R') {
        console.log('🔄 Force reinitializing research history...');
        reinitialize();
      }

      // Storage manager diagnostics: Ctrl+Shift+S
      if (e.ctrlKey && e.shiftKey && e.key === 'S') {
        console.log('🗃️ Storage Manager Info:', storageManager.getStorageInfo());
      }

      // Debug signup data flow: Ctrl+Shift+U
      if (e.ctrlKey && e.shiftKey && e.key === 'U') {
        debugSignupDataFlow();
      }

      // Simulate signup data: Ctrl+Shift+I
      if (e.ctrlKey && e.shiftKey && e.key === 'I') {
        simulateSignupData({
          name: 'Debug User',
          email: 'debug@example.com',
          role: 'Sales Manager',
          company: 'Debug Company Inc.'
        });
      }

      // Clear signup data: Ctrl+Shift+O
      if (e.ctrlKey && e.shiftKey && e.key === 'O') {
        clearSignupData();
      }

      // Validate data flow: Ctrl+Shift+P
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        const validation = validateDataFlow();
        console.log('Data flow validation:', validation);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  
  // Function to handle pasted research
  const handleUseCustomResearch = (customResearchText) => {
    setCustomResearch(customResearchText);
    setUseCustomResearch(true);
    setIsResearchLoadedFromHistory(false);
    // Create a new session ID for custom research session
    const sessionId = `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setCurrentSessionId(sessionId);

    // Create research history entry for custom research (NEW BEHAVIOR)
    const customHistoryEntry = {
      versionA: {
        subject: '',
        emailBody: '',
        linkedin: '',
        cadence: [],
        personalizationLevel: 'medium',
        personalizationInsights: {
          personalizationLevel: 'medium',
          primaryTrigger: '',
          industryFocus: ''
        },
        qualityScore: 0
      }
    };

    const addToHistorySuccess = addToResearchHistory(
      'Custom Research',
      customResearchText,
      customHistoryEntry,
      sessionId,
      null // No mode selected yet
    );

    if (!addToHistorySuccess) {
      console.error('❌ Failed to create custom research history entry');
    } else {
      console.log('✅ Created custom research history entry');
    }
  };

  // Handle generated research prompt from ResearchPromptGeneratorDialog
  const handleGenerateResearchFromPrompt = async (researchPrompt) => {
    console.log('🔍 Research prompt received:', researchPrompt);

    if (!companyName.trim() || outboundState.isGenerating) {
      console.log('❌ Research generation blocked - missing company name or already generating');
      return;
    }

    const researchStart = performance.now();
    console.log('🚀 Starting Research from prompt process...');
    console.log(`🎯 Company: ${companyName.trim()}`);
    console.log(`🤖 Model: ${researchModel}`);
    console.log(`🌐 Web search: ${researchModel.includes('perplexity') ? 'ENABLED' : 'DISABLED'}`);

    setIsGenerating(true);
    setError(null);
    // Reset custom research when doing new AI research
    setUseCustomResearch(false);
    setCustomResearch(null);
    setCachedSummary(null);
    setIsResearchLoadedFromHistory(false);

    // Create a new session ID for this research session
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setCurrentSessionId(sessionId);

    try {
      console.log('🎬 Starting research from prompt for:', companyName.trim());

      // Use dummy data for testing (same as regular research)
      if (USE_DUMMY_DATA) {
        console.log('🧪 Using dummy research data for testing');
        const dummyResearch = generateDummyResearch(companyName.trim());

        // Add some delay to simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));

        setResearchData(dummyResearch);
        setIsGenerating(false);

        // Create research history entry
        const historyEntry = {
          versionA: {
            subject: '',
            emailBody: '',
            linkedin: '',
            cadence: [],
            personalizationLevel: 'medium',
            personalizationInsights: {
              personalizationLevel: 'medium',
              primaryTrigger: '',
              industryFocus: ''
            },
            qualityScore: 0
          }
        };

        addToResearchHistory(
          companyName.trim(),
          dummyResearch,
          historyEntry,
          sessionId,
          null
        );

        console.log('✅ Dummy research completed from prompt');
        return;
      }

      // Transform research criteria for generation
      const transformedResearchCriteria = transformResearchDataForGeneration();
      console.log('Transformed Research Criteria:', transformedResearchCriteria);

      // Call the research API with the prompt
      console.log(`📡 Calling processResearch with model: ${researchModel}`);
      const researchResult = await processResearch(
        companyName.trim(),
        researchModel,
        transformedResearchCriteria // Use correctly structured research criteria
      );

      console.log('📊 Research result:', researchResult);

      if (researchResult && researchResult.research) {
        setResearchData(researchResult.research);

        // Create research history entry
        const historyEntry = {
          versionA: {
            subject: '',
            emailBody: '',
            linkedin: '',
            cadence: [],
            personalizationLevel: researchResult.personalizationLevel || 'medium',
            personalizationInsights: researchResult.personalizationInsights || {
              personalizationLevel: 'medium',
              primaryTrigger: '',
              industryFocus: ''
            },
            qualityScore: researchResult.qualityScore || 0
          }
        };

        addToResearchHistory(
          companyName.trim(),
          researchResult.research,
          historyEntry,
          sessionId,
          null
        );

        console.log('✅ Research from prompt completed successfully');
      } else {
        throw new Error('Invalid research result structure');
      }

    } catch (error) {
      console.error('❌ Research from prompt failed:', error);
      setError(`Research failed: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle quick research with lightning icon - simplified version
  const handleQuickResearch = async () => {
    const userActionStart = performance.now();
    console.log('⚡ User clicked Quick Research button');

    if (!companyName.trim() || outboundState.isGenerating) {
      console.log('❌ Quick research blocked - missing company name or already generating');
      return;
    }

    // Toggle the quick research mode state
    setIsQuickResearchMode(!isQuickResearchMode);

    // If we're enabling quick research mode, perform the research
    if (!isQuickResearchMode) {
      const researchStart = performance.now();
      console.log('🚀 Starting Quick Research process...');
      console.log(`🎯 Company: ${companyName.trim()}`);
      console.log(`🤖 Model: ${quickResearchModel}`);
      console.log(`🌐 Web search: ${quickResearchModel.includes('perplexity') ? 'ENABLED' : 'DISABLED'}`);

      setIsGenerating(true);
      setError(null);
      // Reset custom research when doing new AI research
      setUseCustomResearch(false);
      setCustomResearch(null);
      setCachedSummary(null);
      setIsResearchLoadedFromHistory(false);

      // Create a new session ID for this research session
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      setCurrentSessionId(sessionId);

      try {
        console.log('🎬 Starting quick research for:', companyName.trim());

        // Use dummy data for testing (same as regular research)
        if (USE_DUMMY_DATA) {
          console.log('🧪 Using dummy data for quick research');
          // Simulate API delay
          await new Promise(resolve => setTimeout(resolve, 1000));
          const dummyResearch = generateDummyResearch(companyName.trim());
          setResearchData(dummyResearch.data.research);
          setIsResearchEditMode(false);
          const researchEnd = performance.now();
          console.log('✅ Quick research completed successfully with dummy data');
          console.log(`⏱️  Total Quick Research time: ${(researchEnd - researchStart).toFixed(2)}ms`);
        } else {
          // Use the 4-field research processing for quick research
          console.log('🔧 Using 4-field research processing for quick research');
          const apiCallStart = performance.now();

          // Extract 4-field criteria from settings for quick research
          const fourFieldCriteria = researchSettings?.structuredFields || {
            productSolution: [],
            targetPersonas: [],
            valueFocus: [],
            competitiveContext: []
          };

          console.log('⚡ Using 4-field criteria for quick research:', fourFieldCriteria);
          console.log(`📡 Calling processResearch with model: ${quickResearchModel}`);

          const researchResult = await processResearch(
            companyName.trim(),
            fourFieldCriteria, // Direct 4-field structure for backend
            userPersona,
            quickResearchModel,
            null,
            true  // isQuickResearch = true for quick research
          );

          const apiCallEnd = performance.now();

          console.log('📦 Quick research result received');
          console.log(`📄 Content length: ${researchResult.content?.length || 0} chars`);

          setResearchData(researchResult.content);
          setIsResearchEditMode(false);

          const researchEnd = performance.now();
          const totalResearchTime = researchEnd - researchStart;
          const userActionEnd = performance.now();
          const totalUserTime = userActionEnd - userActionStart;

          console.log('✅ Quick research completed successfully');
          console.log('\n📊 QUICK RESEARCH TIMING BREAKDOWN:');
          console.log(`├─ API Call Time: ${(apiCallEnd - apiCallStart).toFixed(2)}ms`);
          console.log(`├─ UI Processing Time: ${(researchEnd - apiCallEnd).toFixed(2)}ms`);
          console.log(`├─ Total Research Time: ${totalResearchTime.toFixed(2)}ms`);
          console.log(`└─ Total User Experience Time: ${totalUserTime.toFixed(2)}ms`);

          if (researchResult.content) {
            console.log(`📈 Performance: ${(researchResult.content.length / totalResearchTime * 1000).toFixed(2)} chars/sec`);
          }
        }
      } catch (error) {
        const errorTime = performance.now();
        const totalFailedTime = errorTime - userActionStart;

        console.error('❌ Quick research failed:', error);
        console.log(`⚠️  Failure occurred after ${totalFailedTime.toFixed(2)}ms`);
        console.log(`⚠️  Model attempted: ${quickResearchModel}`);

        const friendlyError = errorHandler.createFriendlyError(error, 'quick-research');
        setError(friendlyError.message);

        // Reset toggle state if research fails
        setIsQuickResearchMode(false);
      } finally {
        setIsGenerating(false);
      }
    }
  };


  // Handle research button click - UPDATED to use consolidated research processing
  const handleResearch = async () => {
    if (!companyName.trim()) {
      setError('Please enter a company name');
      return;
    }

    setIsGenerating(true);
    setError(null);

    // Reset custom research when doing new AI research
    setUseCustomResearch(false);
    setCustomResearch(null);
    setCachedSummary(null);
    setIsResearchLoadedFromHistory(false);

    // Create a new session ID for this research session
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setCurrentSessionId(sessionId);

    // Store session ID for cleanup in case of failure
    localStorage.setItem('currentResearchSessionId', sessionId);

    // Create research history entry at initiation (NEW BEHAVIOR)
    const initialHistoryEntry = {
      versionA: {
        subject: '',
        emailBody: '',
        linkedin: '',
        cadence: [],
        personalizationLevel: 'medium',
        personalizationInsights: {
          personalizationLevel: 'medium',
          primaryTrigger: '',
          industryFocus: ''
        },
        qualityScore: 0
      }
    };

    const addToHistorySuccess = addToResearchHistory(
      companyName.trim(),
      '', // Empty research data for now
      initialHistoryEntry,
      sessionId,
      null // No mode selected yet
    );

    if (!addToHistorySuccess) {
      console.error('❌ Failed to create initial research history entry');
      setError('Warning: Could not initialize research session.');
    } else {
      console.log('✅ Created initial research history entry for:', companyName.trim());
    }

    try {
      const researchStart = performance.now();
      console.log('🚀 Starting Regular Research process...');
      console.log(`🎯 Company: ${companyName.trim()}`);
      console.log(`🤖 Model: ${researchModel}`);
      console.log(`🌐 Web search: ${researchModel.includes('perplexity') ? 'ENABLED' : 'DISABLED'}`);

      let rawResearchData;

      if (useDummyData) {
        // Use dummy data for testing - simulate real API behavior
        console.log('🧪 Using dummy research data');
        const dummyResearch = generateDummyResearch(companyName);
        rawResearchData = dummyResearch.data.research;

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        // Use the 4-field research processing
        console.log('📡 Calling processResearch with model:', researchModel);

        // Extract 4-field criteria from settings
        const fourFieldCriteria = researchSettings?.structuredFields || {
          productSolution: [],
          targetPersonas: [],
          valueFocus: [],
          competitiveContext: []
        };

        console.log('🎯 Using 4-field criteria:', fourFieldCriteria);

        const researchResult = await processResearch(
          companyName.trim(),
          fourFieldCriteria, // Direct 4-field structure for backend
          userPersona,
          researchModel, // Use validated model
          null, // existingResearch = null
          false  // isQuickResearch = false for normal research
        );

        const apiCallEnd = performance.now();
        console.log('📦 Regular research result received');
        console.log(`📄 Content length: ${researchResult.content?.length || 0} chars`);
        rawResearchData = researchResult.content;

        // Store cached summary if research was summarized
        if (researchResult.wasSummarized) {
          setCachedSummary(researchResult.content);
        }
      }

      const researchEnd = performance.now();
      const totalDuration = researchEnd - researchStart;
      console.log(`✅ Regular Research completed - Total time: ${totalDuration.toFixed(2)}ms`);
      console.log(`📊 Final content length: ${rawResearchData?.length || 0} chars`);

      setResearchData(rawResearchData);
      setIsResearchEditMode(false);
      console.log('✅ Research completed successfully');

      // Update the history entry with the actual research data (keep mode null until generation)
      const updateHistorySuccess = addToResearchHistory(
        companyName.trim(),
        rawResearchData,
        initialHistoryEntry, // Keep empty generated content until mode selection
        sessionId,
        null // Still no mode selected
      );

      if (!updateHistorySuccess) {
        console.error('❌ Failed to update research history with actual research data');
      } else {
        console.log('✅ Updated research history entry with research data');
      }

    } catch (error) {
      console.error('Error in research process:', error);
      const friendlyError = errorHandler.handleError(error, {
        context: 'researchProcess',
        company: companyName
      });

      setError(friendlyError.message);

      // CLEAN UP: Remove failed research entry to prevent "No Preview available"
      try {
        // Get current session ID and remove the failed entry
        const currentSessionId = localStorage.getItem('currentResearchSessionId');
        if (currentSessionId) {
          const currentHistory = JSON.parse(localStorage.getItem('researchHistory') || '[]');
          const updatedHistory = currentHistory.filter(entry => entry.id !== currentSessionId);
          localStorage.setItem('researchHistory', JSON.stringify(updatedHistory));
          // Trigger re-initialization of history from localStorage
          reinitialize();
          console.log('🧹 Cleaned up failed research entry for session:', currentSessionId);
        }
      } catch (cleanupError) {
        console.error('Error cleaning up failed research entry:', cleanupError);
      }
    } finally {
      setIsGenerating(false);
      // Clear current session ID
      localStorage.removeItem('currentResearchSessionId');
    }
  };
  
    
  // Handle generate button click - SIMPLIFIED LEGACY APPROACH WITH VALIDATION
  const handleGenerate = async () => {
    // Check if we have either regular research or custom research
    const hasResearch = researchData || outboundState.customResearch;
    
    if (!hasResearch) {
      setError('Please complete company research first or paste custom research');
      return;
    }
    
    // Show mode selection dialog instead of immediately generating
    setShowModeSelection(true);
  };

  const handleGenerateWithMode = async (selectedMode) => {
    // Check for missing fields and show notification if needed
    const hasMissingFields = showMissingFieldsNotification();
    if (hasMissingFields) {
      setShowModeSelection(false);
      return;
    }

    // Validate research criteria before proceeding
    if (!hasValidResearchCriteria()) {
      setError('Please fill in at least Product Solution OR Target Personas in the Research Settings before generating content');
      setShowModeSelection(false);
      return;
    }

    // Set the selected mode
    setMode(selectedMode);
    setSelectedModeForTone(selectedMode);
    setShowModeSelection(false);

    // Skip tone selection for Visual Storyboard
    if (selectedMode === 'Visual Storyboard') {
      // Directly generate content for visual storyboard (use default tone)
      await executeContentGeneration(selectedMode, 'Professional & Formal');
    } else {
      // Show tone selection for other modes
      setShowToneSelection(true);
    }
  };

  // Handle tone selection - called after user selects tone
  const handleToneSelected = async (selectedTone) => {
    setShowToneSelection(false);
    await executeContentGeneration(selectedModeForTone, selectedTone);
  };

  // Execute content generation with given mode and tone
  const executeContentGeneration = async (selectedMode, selectedTone) => {
    const startTime = Date.now();
    let success = false;
    let tokensUsed = 0;

    try {
      // Update the tone in the store
      updateToneAndModels({ tone: selectedTone });

      // Debug logging for persona data
      console.log('=== Persona Debug ===');
      console.log('User Persona:', userPersona);
      console.log('Research Criteria:', researchCriteria);
      console.log('Persona Criteria:', personaCriteria);
      console.log('=== End Persona Debug ===');

      setIsGenerating(true);
      setError(null);
      
      // Reset regeneration counts when generating new content
      setRegenerationCounts({
        subject: 0,
        emailBody: 0,
        fullEmail: 0,
        linkedin: 0,
        callScript: 0
      });
      
      // Use research data - either from AI or custom
      const researchDataToUse = outboundState.useCustomResearch ? outboundState.customResearch : researchData;
      
      // Create prospectInfo object with available data
      const prospectInfo = {
        name: '', // Empty string - prompt will use "Hi [Prospect Name]" template
        title: '', // We don't have prospect title in the current UI
        company: companyName || 'the company', // Use the company name from input
        linkedinProfile: '' // We don't have LinkedIn profile in the current UI
      };
      
      // Debug logging for prospect info
      console.log('=== Prospect Info Debug ===');
      console.log('Prospect Info:', prospectInfo);
      console.log('Company Name:', companyName);
            console.log('=== End Prospect Info Debug ===');
      
      // Route by mode (Single Email, LinkedIn, Call Script, Cadence)
      if (selectedMode === 'Single Email') {
        // Generate single version content for Single Email mode
        let singleContent;
        
        if (useDummyData) {
          // Use dummy content for testing - simulate real API delay
          console.log('🧪 Generating dummy single content');
          await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
          singleContent = {
            versionA: {
              subject: `Exploring ${companyName}'s Supply Chain Challenges`,
              emailBody: `Hi there,\n\nI noticed ${companyName} is facing challenges with manual order processing and EDI integration. Many companies in your situation experience 30% longer processing times due to these inefficiencies.\n\nOur platform has helped similar organizations reduce order processing time by 65% and improve partner onboarding from weeks to days. I'd love to show you how we could achieve similar results for ${companyName}.\n\nWould you be available for a call this Tuesday or Wednesday?`,
              linkedin: `Hi there, I noticed ${companyName} is expanding its supply chain operations. Our platform has helped similar companies reduce processing times by 65%. Would you be open to a brief discussion about your current challenges?`,
              personalizationLevel: 'medium',
              personalizationInsights: {
                personalizationLevel: 'medium',
                primaryTrigger: 'Supply chain optimization',
                industryFocus: 'Technology'
              },
              qualityScore: 85
            }
          };
          success = true; // Mark dummy content generation as successful
        } else {
          // Call the backend to generate single content
          console.log('Making real API call for single content');
          console.log('Content model:', contentModel);
          console.log('Using optimized generator:', USE_OPTIMIZED_GENERATOR);
          
          try {
            let response;
            if (useDummyData) {
              // Use dummy data for content generation
              console.log('🧪 Using dummy content generation for:', companyName);
              const dummyContent = generateDummyContent(companyName, personaCriteria, 'email');
              response = dummyContent.data;
            } else if (USE_OPTIMIZED_GENERATOR) {
              // Use transformed data for generation
              const transformedResearchCriteria = transformResearchDataForGeneration();
              const transformedPersona = transformPersonaDataForGeneration();

              console.log('=== Transformed Data Debug ===');
              console.log('Transformed Research Criteria:', transformedResearchCriteria);
              console.log('Transformed Persona:', transformedPersona);
              console.log('=== End Transformed Data Debug ===');

              response = await generateEmailOnly(
                researchDataToUse, // research data from AI or custom
                prospectInfo,      // prospect information
                transformedPersona, // transformed persona data
                selectedTone,       // selected tone from dialog
                contentModel,      // Use validated model
                transformedResearchCriteria // Use correctly structured research criteria
              );
            } else {
              // If optimized generation is disabled, show a message
              throw new Error('Optimized generation is disabled. Please enable it to generate content.');
            }
            
            // Only use versionA
            singleContent = {
              versionA: {
                ...(response.versionA || {}),
                personalizationLevel: response.versionA?.personalizationLevel || 'medium',
                personalizationInsights: {
                  personalizationLevel: response.versionA?.personalizationInsights?.personalizationLevel || 'medium',
                  primaryTrigger: response.versionA?.personalizationInsights?.primaryTrigger || 'Business optimization',
                  industryFocus: response.versionA?.personalizationInsights?.industryFocus || 'General'
                },
                qualityScore: response.versionA?.qualityScore || 80
              }
            };
            
            // Store cached summary for regeneration
            if (response.cachedSummary) {
              setCachedSummary(response.cachedSummary);
            }
            
            success = true; // Mark as successful
          } catch (apiError) {
            console.error('API Error generating single content:', apiError);
            
            // Use error handler to classify and handle the error
            const friendlyError = errorHandler.handleError(apiError, { 
              context: 'generateSingleContent',
              company: companyName,
              mode: mode
            });
            
            setError(friendlyError.message);
            return;
          }
        }
        
        setGeneratedContent(singleContent);
        setCurrentPage('page2');
        // Update existing research history entry with generated content and mode (NEW BEHAVIOR)
        const updateHistorySuccess = addToResearchHistory(companyName, researchDataToUse, singleContent, currentSessionId, 'Single Email');
        if (!updateHistorySuccess) {
          console.error('❌ Failed to update research history with generated content');
          setError('Warning: Could not save generated content to history.');
        } else {
          console.log('✅ Updated research history entry with generated content and mode:', selectedMode);
        }
        return;
      } else if (selectedMode === 'LinkedIn') {
        // LinkedIn mode - generate only LinkedIn message
        console.log('Generating LinkedIn message only');

        let linkedinContent;

        if (useDummyData) {
          // Use dummy content for testing
          console.log('🧪 Generating dummy LinkedIn content');
          await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
          linkedinContent = {
            versionA: {
              linkedin: `Hi there, I noticed ${companyName} is expanding its operations. Our platform has helped similar companies reduce processing times by 65% and improve partner onboarding efficiency. I'd love to connect and learn more about your current initiatives. Would you be open to a brief discussion about your challenges?`,
              qualityScore: 85,
              personalizationLevel: 'high'
            }
          };
          success = true; // Mark dummy content generation as successful
        } else {
          // Call the backend to generate LinkedIn content
          console.log('Making real API call for LinkedIn content');

          try {
            let response;
            if (USE_OPTIMIZED_GENERATOR) {
              // Use transformed data for generation
              const transformedResearchCriteria = transformResearchDataForGeneration();
              const transformedPersona = transformPersonaDataForGeneration();

              response = await generateLinkedInOnly(
                researchDataToUse,
                prospectInfo,
                transformedPersona,
                selectedTone,
                contentModel,
                transformedResearchCriteria
              );
            } else {
              throw new Error('Optimized generation is disabled. Please enable it to generate content.');
            }

            linkedinContent = {
              versionA: {
                ...(response.versionA || {}),
                qualityScore: response.versionA?.qualityScore || 80,
                personalizationLevel: response.versionA?.personalizationLevel || 'medium',
                personalizationInsights: {
                  personalizationLevel: response.versionA?.personalizationInsights?.personalizationLevel || 'medium',
                  primaryTrigger: response.versionA?.personalizationInsights?.primaryTrigger || 'Business optimization',
                  industryFocus: response.versionA?.personalizationInsights?.industryFocus || 'General'
                }
              }
            };

            // Store cached summary for regeneration
            if (response.cachedSummary) {
              setCachedSummary(response.cachedSummary);
            }

            success = true;
          } catch (apiError) {
            console.error('API Error generating LinkedIn content:', apiError);
            const friendlyError = errorHandler.handleError(apiError, {
              context: 'generateLinkedInContent',
              company: companyName,
              mode: selectedMode
            });

            setError(friendlyError.message);
            return;
          }
        }

        setGeneratedContent(linkedinContent);
        setCurrentPage('page2');
        // Update research history
        const updateHistorySuccess = addToResearchHistory(companyName, researchDataToUse, linkedinContent, currentSessionId, 'LinkedIn');
        if (!updateHistorySuccess) {
          console.error('❌ Failed to update research history with LinkedIn content');
          setError('Warning: Could not save generated content to history.');
        } else {
          console.log('✅ Updated research history entry with LinkedIn content and mode:', selectedMode);
        }
        return;

      } else if (selectedMode === 'Call Script') {
        // Call Script mode - generate only call script
        console.log('Generating call script only');

        let callScriptContent;

        if (useDummyData) {
          // Use dummy content for testing
          console.log('🧪 Generating dummy call script content');
          await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
          callScriptContent = {
            versionA: {
              callScript: {
                opening: `Hi, thanks for taking the time to speak with me today. I noticed from my research that ${companyName} is experiencing some challenges that I believe we can help address.`,
                discoveryQuestions: [
                  "What are your main priorities right now?",
                  "What challenges are you facing in your current operations?",
                  "What would success look like for you in the next 6 months?"
                ],
                valueProposition: "We help companies like yours overcome similar challenges by providing streamlined solutions that deliver measurable results.",
                objectionHandling: {
                  objection1: "We don't have budget for this right now",
                  response1: "I understand. Many of our clients start with a small pilot to demonstrate value before committing to larger investments.",
                  objection2: "We're already working with another provider",
                  response2: "That's great to hear. We often complement existing solutions by addressing gaps that others might not cover.",
                  objection3: "Now's not a good time to make changes",
                  response3: "I appreciate that. Many of our clients start by understanding their options so they're prepared when the timing is right."
                },
                closing: "Based on our conversation, I'd suggest we schedule a brief follow-up next week to discuss how we might be able to help. Would that work for you?",
                estimatedDuration: "5-7 minutes",
                keyTalkingPoints: [
                  "Focus on understanding their specific challenges",
                  "Connect solution to their business outcomes",
                  "Provide consultative, not sales-focused approach"
                ]
              },
              qualityScore: 85,
              personalizationLevel: 'high'
            }
          };
          success = true; // Mark dummy content generation as successful
        } else {
          // Call the backend to generate call script content
          console.log('Making real API call for call script content');

          try {
            let response;
            if (USE_OPTIMIZED_GENERATOR) {
              // Use transformed data for generation
              const transformedResearchCriteria = transformResearchDataForGeneration();
              const transformedPersona = transformPersonaDataForGeneration();

              response = await generateCallScriptOnly(
                researchDataToUse,
                prospectInfo,
                transformedPersona,
                selectedTone,
                contentModel,
                transformedResearchCriteria
              );
            } else {
              throw new Error('Optimized generation is disabled. Please enable it to generate content.');
            }

            // Use direct AI response as intended by architecture
            // No parsing needed - prompt defines format, AI follows format, UI displays directly
            callScriptContent = {
              versionA: {
                ...(response.versionA || {}),
                callScript: response.versionA?.callScript || response.callScript, // Use either versionA or direct response
                qualityScore: response.versionA?.qualityScore || response.qualityScore || 80,
                personalizationLevel: response.versionA?.personalizationLevel || response.personalizationLevel || 'medium',
                personalizationInsights: {
                  personalizationLevel: response.versionA?.personalizationInsights?.personalizationLevel || 'medium',
                  primaryTrigger: response.versionA?.personalizationInsights?.primaryTrigger || 'Business optimization',
                  industryFocus: response.versionA?.personalizationInsights?.industryFocus || 'General'
                }
              }
            };

            // Store cached summary for regeneration
            if (response.cachedSummary) {
              setCachedSummary(response.cachedSummary);
            }

            success = true;
          } catch (apiError) {
            console.error('API Error generating call script content:', apiError);
            const friendlyError = errorHandler.handleError(apiError, {
              context: 'generateCallScriptContent',
              company: companyName,
              mode: selectedMode
            });

            setError(friendlyError.message);
            return;
          }
        }

        setGeneratedContent(callScriptContent);
        setCurrentPage('page2');
        // Update research history
        const updateHistorySuccess = addToResearchHistory(companyName, researchDataToUse, callScriptContent, currentSessionId, 'Call Script');
        if (!updateHistorySuccess) {
          console.error('❌ Failed to update research history with call script content');
          setError('Warning: Could not save generated content to history.');
        } else {
          console.log('✅ Updated research history entry with call script content and mode:', selectedMode);
        }
        return;

      } else if (selectedMode === 'Cadence') {
        // Cadence mode - generate all emails in one API call
        console.log('Generating AI-powered cadence sequence with single API call');
        
        try {
          // Use dummy data if USE_DUMMY_DATA is true
          if (useDummyData) {
            console.log('🧪 Generating dummy cadence data');
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
            const dummyData = generateCadenceDummyData(companyName);
            setGeneratedContent(dummyData);
            setCurrentPage('page2');
            // Update existing research history entry with generated content and mode (NEW BEHAVIOR)
            const updateHistorySuccess = addToResearchHistory(companyName, researchDataToUse, dummyData, currentSessionId, 'Cadence');
            if (!updateHistorySuccess) {
              console.error('❌ Failed to update research history with dummy cadence content');
              setError('Warning: Could not save generated content to history.');
            } else {
              console.log('✅ Updated research history entry with dummy cadence content and mode:', selectedMode);
            }
            success = true; // Mark dummy content generation as successful
            return; // Exit early since we have all the data we need
          }
          
          // Generate the entire cadence with one API call
          console.log('Making single API call for cadence generation');
          console.log('Using optimized generator:', USE_OPTIMIZED_GENERATOR);
          
          try {
            let cadenceContent;
            
            if (useDummyData) {
              // Use dummy data for cadence generation
              console.log('🧪 Using dummy cadence generation for:', companyName);
              const dummyCadence = generateDummyContent(companyName, personaCriteria, 'cadence');
              cadenceContent = dummyCadence.data;
            } else if (USE_OPTIMIZED_GENERATOR) {
              // Use transformed data for cadence generation
              const transformedResearchCriteriaForCadence = transformResearchDataForGeneration();
              const transformedPersonaForCadence = transformPersonaDataForGeneration();

              console.log('=== Cadence Transformed Data Debug ===');
              console.log('Cadence Transformed Research Criteria:', transformedResearchCriteriaForCadence);
              console.log('Cadence Transformed Persona:', transformedPersonaForCadence);
              console.log('=== End Cadence Transformed Data Debug ===');

              cadenceContent = await generateCadenceInOneCall(
                researchDataToUse,
                prospectInfo,
                transformedPersonaForCadence,
                selectedTone,
                contentModel,      // Use validated model
                transformedResearchCriteriaForCadence // Use correctly structured research criteria
              );
              
              // Add personalizationLevel and personalizationInsights to the cadence content
              cadenceContent.versionA = {
                ...(cadenceContent.versionA || {}),
                personalizationLevel: cadenceContent.versionA?.personalizationLevel || 'medium',
                personalizationInsights: {
                  personalizationLevel: cadenceContent.versionA?.personalizationInsights?.personalizationLevel || 'medium',
                  primaryTrigger: cadenceContent.versionA?.personalizationInsights?.primaryTrigger || 'Business optimization',
                  industryFocus: cadenceContent.versionA?.personalizationInsights?.industryFocus || 'General'
                },
                qualityScore: cadenceContent.versionA?.qualityScore || 80
              };
              
              // Store cached summary for regeneration
              if (cadenceContent.cachedSummary) {
                setCachedSummary(cadenceContent.cachedSummary);
              }
            } else {
              // Fallback to the old sequential approach if optimized generation is disabled
              console.log('Falling back to sequential cadence generation');
              throw new Error('Optimized generation is disabled. Please enable it to generate cadence content.');
            }
            
            setGeneratedContent(cadenceContent);
            setCurrentPage('page2');
            success = true; // Mark as successful

            // Update existing research history entry with generated content and mode (NEW BEHAVIOR)
            const updateHistorySuccess = addToResearchHistory(companyName, researchDataToUse, cadenceContent, currentSessionId, 'Cadence');
            if (!updateHistorySuccess) {
              console.error('❌ Failed to update research history with cadence content');
              setError('Warning: Could not save generated content to history.');
            } else {
              console.log('✅ Updated research history entry with cadence content and mode:', selectedMode);
            }
          } catch (apiError) {
            console.error('API Error generating cadence content:', apiError);
            
            // Use error handler to classify and handle the error
            const friendlyError = errorHandler.handleError(apiError, { 
              context: 'generateCadenceContent',
              company: companyName,
              mode: mode
            });
            
            setError(friendlyError.message);
            return;
          }
        } catch (cadenceError) {
          console.error('Error generating cadence content:', cadenceError);
          // Fall back to dummy data if cadence generation fails or if dummy mode is enabled
          if (useDummyData) {
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
            const dummyData = generateCadenceDummyData(companyName);
            setGeneratedContent(dummyData);
            setError('Using dummy cadence data for testing.');
            setCurrentPage('page2');
            // Update existing research history entry with fallback content and mode (NEW BEHAVIOR)
            const updateHistorySuccess = addToResearchHistory(companyName, researchDataToUse, dummyData, currentSessionId, 'Cadence');
            if (!updateHistorySuccess) {
              console.error('❌ Failed to update research history with fallback dummy cadence');
              setError('Warning: Could not save generated content to history.');
            } else {
              console.log('✅ Updated research history entry with fallback dummy cadence and mode:', selectedMode);
            }
            success = true; // Mark dummy content generation as successful
            return;
          } else {
            const dummyData = generateCadenceDummyData(companyName);
            setGeneratedContent(dummyData);
            setError('Cadence generation failed. Showing dummy content.');
            setCurrentPage('page2');
            // Update existing research history entry with fallback content and mode (NEW BEHAVIOR)
            const updateHistorySuccess = addToResearchHistory(companyName, researchDataToUse, dummyData, currentSessionId, 'Cadence');
            if (!updateHistorySuccess) {
              console.error('❌ Failed to update research history with failed cadence fallback');
              setError('Warning: Could not save generated content to history.');
            } else {
              console.log('✅ Updated research history entry with failed cadence fallback and mode:', selectedMode);
            }
            success = true; // Mark dummy content generation as successful
            return;
          }
        }
      } else if (selectedMode === 'Visual Storyboard') {
        // Visual Storyboard mode - template-based for now
        console.log('Generating Visual Storyboard (template-based)');

        // Placeholder for Visual Storyboard
        // TODO: Implement template engine and DALL-E 3 integration (Phase 3)
        const storyboardContent = {
          versionA: {
            type: 'visual_storyboard',
            message: 'Visual Storyboard feature coming soon! This will generate comic-style visuals based on your research.',
            researchData: researchDataToUse,
            qualityScore: 0
          }
        };

        setGeneratedContent(storyboardContent);
        setCurrentPage('page2');

        // Update research history
        const updateHistorySuccess = addToResearchHistory(companyName, researchDataToUse, storyboardContent, currentSessionId, 'Visual Storyboard');
        if (!updateHistorySuccess) {
          console.error('❌ Failed to update research history with storyboard');
          setError('Warning: Could not save generated content to history.');
        } else {
          console.log('✅ Updated research history entry with storyboard mode:', selectedMode);
        }

        // Show info message about this feature
        setError('Visual Storyboard (Comic Strip) feature coming in Phase 3! For now, this template-based placeholder is saved to your history.');
        success = true; // Visual Storyboard template generation is successful
        return;
      }

      setCurrentPage('page2');

      // Note: History is now added within each mode-specific path above
      // This prevents using stale generatedContent data
    } catch (error) {
      console.error('Error in content generation process:', error);
      // Use error handler to classify and handle the error
      const friendlyError = errorHandler.handleError(error, { 
        context: 'contentGenerationProcess',
        company: companyName,
        mode: mode
      });
      
      setError(friendlyError.message);
    } finally {
      setIsGenerating(false);
      
      // Log performance metrics
      const responseTime = Date.now() - startTime;
      
      // Log to console with system information
      console.log(
        `%cGeneration: ${success ? 'SUCCESS' : 'FAILURE'} | ` +
        `Time: ${responseTime}ms | ` +
        `Tokens: ${tokensUsed} | ` +
        `System: 4-Field`,
        success ? 'color: #4ade80' : 'color: #f87171'
      );
    }
  };
  
    
  // Copy functions with null checks
  const copyToClipboard = (text) => {
    if (!text) {
      console.error('Text is undefined in copyToClipboard');
      return;
    }
    
    navigator.clipboard.writeText(text).then(() => {
      // Visual feedback could be added here
    }).catch(err => {
      console.error('Failed to copy: ', err);
      setError('Failed to copy to clipboard');
    });
  };
  
  // Copy all content for a version with null checks
  const copyVersionAll = (version) => {
    // Add null check for version
    if (!version) {
      console.error('Version is undefined in copyVersionAll');
      return;
    }
    
    let fullContent = '';

    if (mode === 'Single Email') {
      fullContent = `Subject: ${version.subject || ''}\n\n${version.emailBody || ''}\n\nLinkedIn Message:\n${version.linkedin || ''}`;
      if (version.callScript) {
        fullContent += `\n\nCall Script:\nOpening: ${version.callScript.opening || ''}\n\nDiscovery Questions:\n${(version.callScript.discoveryQuestions || []).join('\n')}\n\nValue Proposition: ${version.callScript.valueProposition || ''}\n\nClosing: ${version.callScript.closing || ''}`;
      }
    } else if (mode === 'LinkedIn') {
      fullContent = `LinkedIn Message:\n${version.linkedin || ''}`;
    } else if (mode === 'Call Script') {
      if (version.callScript) {
        fullContent = `Call Script\n\nOpening & Rapport Building:\n${version.callScript.opening || ''}\n\nDiscovery Questions:\n${(version.callScript.discoveryQuestions || []).join('\n')}\n\nValue Proposition:\n${version.callScript.valueProposition || ''}\n\nObjection Handling:\n${Object.entries(version.callScript.objectionHandling || {})
          .filter(([key, value]) => key.startsWith('objection') && value)
          .map(([key, value]) => `${value}\nResponse: ${version.callScript.objectionHandling[key.replace('objection', 'response')] || ''}`)
          .join('\n\n')}\n\nClosing:\n${version.callScript.closing || ''}\n\nEstimated Duration: ${version.callScript.estimatedDuration || 'Not specified'}\n\nKey Talking Points:\n${(version.callScript.keyTalkingPoints || []).join('\n')}`;
      }
    } else {
      // Cadence mode - only one version now
      fullContent = `LinkedIn Message:\n${version.linkedin || ''}\n\n`;
      (version.cadence || []).forEach((email, index) => {
        fullContent += `Email ${index + 1}: ${email.title || ''}\nSubject: ${email.subject || ''}\n\n${email.body || ''}\n\n`;
      });
    }
    
    copyToClipboard(fullContent);
  };
  
  // Export function with null checks
  const handleExport = (version) => {
    // Add null check for generatedContent and version
    const versionData = generatedContent?.[`version${version}`] || {
      subject: '',
      emailBody: '',
      linkedin: '',
      cadence: []
    };
    const companyNameToUse = outboundState.useCustomResearch ? 'Custom Research' : companyName;
    exportToWord(versionData, mode, companyNameToUse);
  };
  
  // Function to export content as Word document with null checks
  const exportToWord = (content, mode, companyName) => {
    // Add null check for content
    if (!content) {
      console.error('Content is undefined in exportToWord');
      return;
    }
    
    // Create a new document
    const docContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${companyName || 'Company'} - Outreach Content</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; }
          h2 { color: #444; margin-top: 20px; }
          .email-section { margin-bottom: 30px; }
          .subject { font-weight: bold; margin-bottom: 10px; }
          .body { white-space: pre-wrap; margin-bottom: 10px; }
          .description { color: #666; font-style: italic; margin-bottom: 10px; }
        </style>
      </head>
      <body>
        <h1>Outreach Content for ${companyName || 'Company'}</h1>
        
        ${mode === 'Single Email' ? `
          <div class="email-section">
            <h2>Email Outreach</h2>
            <div class="subject">Subject: ${content.subject || ''}</div>
            <div class="body">${content.emailBody || ''}</div>
          </div>

          <div class="email-section">
            <h2>LinkedIn Message</h2>
            <div class="body">${content.linkedin || ''}</div>
          </div>

          ${content.callScript ? `
          <div class="email-section">
            <h2>Call Script</h2>
            <div class="body">
              <h3>Opening & Rapport Building</h3>
              <p>${content.callScript.opening || ''}</p>

              <h3>Discovery Questions</h3>
              <ul>
                ${(content.callScript.discoveryQuestions || []).map(q => `<li>${q}</li>`).join('')}
              </ul>

              <h3>Value Proposition</h3>
              <p>${content.callScript.valueProposition || ''}</p>

              <h3>Objection Handling</h3>
              ${Object.entries(content.callScript.objectionHandling || {})
                .filter(([key, value]) => key.startsWith('objection') && value)
                .map(([key, value]) => `
                  <p><strong>Objection:</strong> ${value}</p>
                  <p><strong>Response:</strong> ${content.callScript.objectionHandling[key.replace('objection', 'response')] || ''}</p>
                `).join('')}

              <h3>Closing</h3>
              <p>${content.callScript.closing || ''}</p>

              <p><strong>Estimated Duration:</strong> ${content.callScript.estimatedDuration || 'Not specified'}</p>

              ${(content.callScript.keyTalkingPoints || []).length > 0 ? `
                <h3>Key Talking Points</h3>
                <ul>
                  ${(content.callScript.keyTalkingPoints || []).map(point => `<li>${point}</li>`).join('')}
                </ul>
              ` : ''}
            </div>
          </div>
          ` : ''}
        ` : mode === 'LinkedIn' ? `
          <div class="email-section">
            <h2>LinkedIn Message</h2>
            <div class="body">${content.linkedin || ''}</div>
          </div>
        ` : mode === 'Call Script' ? `
          ${content.callScript ? `
          <div class="email-section">
            <h2>Call Script</h2>
            <div class="body">
              <h3>Opening & Rapport Building</h3>
              <p>${content.callScript.opening || ''}</p>

              <h3>Discovery Questions</h3>
              <ul>
                ${(content.callScript.discoveryQuestions || []).map(q => `<li>${q}</li>`).join('')}
              </ul>

              <h3>Value Proposition</h3>
              <p>${content.callScript.valueProposition || ''}</p>

              <h3>Objection Handling</h3>
              ${Object.entries(content.callScript.objectionHandling || {})
                .filter(([key, value]) => key.startsWith('objection') && value)
                .map(([key, value]) => `
                  <p><strong>Objection:</strong> ${value}</p>
                  <p><strong>Response:</strong> ${content.callScript.objectionHandling[key.replace('objection', 'response')] || ''}</p>
                `).join('')}

              <h3>Closing</h3>
              <p>${content.callScript.closing || ''}</p>

              <p><strong>Estimated Duration:</strong> ${content.callScript.estimatedDuration || 'Not specified'}</p>

              ${(content.callScript.keyTalkingPoints || []).length > 0 ? `
                <h3>Key Talking Points</h3>
                <ul>
                  ${(content.callScript.keyTalkingPoints || []).map(point => `<li>${point}</li>`).join('')}
                </ul>
              ` : ''}
            </div>
          </div>
          ` : '<div class="email-section"><h2>Call Script</h2><div class="body">No call script available.</div></div>'}
        ` : `
          <div class="email-section">
            <h2>LinkedIn Message</h2>
            <div class="body">${content.linkedin || ''}</div>
          </div>
          
          ${(content.cadence || []).map((email, index) => `
            <div class="email-section">
              <h2>Email ${index + 1}: ${email.title || ''}</h2>
              <div class="description">${email.description || ''}</div>
              <div class="subject">Subject: ${email.subject || ''}</div>
              <div class="body">${email.body || ''}</div>
            </div>
          `).join('')}
          
          <div class="email-section">
            <h2>Call Script</h2>
            <div class="body">Call script generation will be available in a future update.</div>
          </div>
        `}
      </body>
      </html>
    `;
    
    // Create a blob with the HTML content
    const blob = new Blob([docContent], { type: 'application/msword' });
    
    // Create a download link
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${(companyName || 'Company').replace(/\s+/g, '_')}_Outreach_Content.doc`;
    
    // Trigger the download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // FIXED: Handle regeneration with loading state - now properly using the regeneration functions
  const handleRegenerate = async (part, reason = null, emailIndex = null) => {
    // Prevent multiple simultaneous regeneration requests
    if (isRegenerating) {
      console.warn('Already regenerating content, please wait...');
      return;
    }
    
    // Check if regeneration limit is reached
    if (getRegenerationCount(part) >= 3) {
      setError(`Regeneration limit reached for ${part}. Maximum 3 regenerations allowed.`);
      return;
    }
    
    try {
      setIsRegenerating(true);
      setRegeneratingPart(`${part}-${emailIndex || 'main'}`);
      setError(null);

      debugRegeneration('START', {
        part,
        reason,
        emailIndex,
        mode,
        hasGeneratedContent: !!generatedContent,
        generatedContentKeys: generatedContent ? Object.keys(generatedContent) : [],
        hasVersionA: !!(generatedContent?.versionA)
      });
      
      // Use research data - either from AI or custom
      const researchDataToUse = outboundState.useCustomResearch ? outboundState.customResearch : researchData;
      
      // Create prospectInfo object with available data
      const prospectInfo = {
        name: '', // Empty string - prompt will use "Hi [Prospect Name]" template
        title: '', // We don't have prospect title in the current UI
        company: companyName || 'the company', // Use the company name from input
        linkedinProfile: '' // We don't have LinkedIn profile in the current UI
      };
      
      // Prepare current content for regeneration with robust validation
      const currentContent = validateAndNormalizeContent(generatedContent, {
        cachedSummary: cachedSummary || researchDataToUse
      });

      debugRegeneration('CONTENT_VALIDATED', {
        hasCurrentContent: !!currentContent,
        currentContentKeys: Object.keys(currentContent),
        hasVersionA: !!(currentContent?.versionA),
        versionAKeys: currentContent?.versionA ? Object.keys(currentContent.versionA) : []
      });
      
      let updatedContent;

      // Additional validation before regeneration
      if (!generatedContent) {
        throw new Error('No content available for regeneration. Please generate content first.');
      }

      // Use the appropriate regeneration function based on the part and whether reason is provided
      if (part === 'subject') {
        if (mode === 'Cadence' && emailIndex !== null) {
          // For cadence mode, regenerate individual email
          if (reason) {
            updatedContent = await regenerateCadenceEmailEnhanced(
              emailIndex,
              currentContent,
              userPersona,
              tone,
              contentModel,
              prospectInfo,
              reason,
              researchDataToUse,
              companyName
            );
          } else {
            updatedContent = await regenerateCadenceEmail(
              emailIndex,
              currentContent,
              userPersona,
              tone,
              contentModel,
              prospectInfo
            );
          }
        } else {
          // For Single Email mode
          if (reason) {
            const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
            updatedContent = await regenerateSubjectEnhanced(
              currentContent,
              transformedPersonaForRegeneration,
              tone,
              contentModel,
              reason,
              researchDataToUse,
              companyName
            );
          } else {
            const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
            updatedContent = await regenerateSubject(
              currentContent,
              transformedPersonaForRegeneration,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
            );
          }
        }
      } else if (part === 'emailBody') {
        if (mode === 'Cadence' && emailIndex !== null) {
          // For cadence mode, regenerate individual email
          if (reason) {
            updatedContent = await regenerateCadenceEmailEnhanced(
              emailIndex,
              currentContent,
              userPersona,
              tone,
              contentModel,
              prospectInfo,
              reason,
              researchDataToUse,
              companyName
            );
          } else {
            updatedContent = await regenerateCadenceEmail(
              emailIndex,
              currentContent,
              userPersona,
              tone,
              contentModel,
              prospectInfo
            );
          }
        } else {
          // For Single Email mode
          if (reason) {
            const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
            updatedContent = await regenerateEmailBodyEnhanced(
              currentContent,
              transformedPersonaForRegeneration,
              tone,
              contentModel,
              reason,
              researchDataToUse,
              companyName
            );
          } else {
            const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
            updatedContent = await regenerateEmailBody(
              currentContent,
              transformedPersonaForRegeneration,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
            );
          }
        }
      } else if (part === 'linkedin') {
        if (reason) {
          const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
          const regeneratedLinkedIn = await regenerateLinkedInMessageEnhanced(
            currentContent,
            transformedPersonaForRegeneration, // Use transformed persona
            tone,
            contentModel,
            reason,
            researchDataToUse,
            companyName
          );

          // Handle both string and object responses from enhanced function
          if (typeof regeneratedLinkedIn === 'string') {
            // Enhanced function returned just the LinkedIn message string
            updatedContent = {
              ...currentContent,
              versionA: {
                ...currentContent.versionA,
                linkedin: regeneratedLinkedIn
              }
            };
          } else if (regeneratedLinkedIn && regeneratedLinkedIn.versionA) {
            // Function returned full content object
            updatedContent = regeneratedLinkedIn;
          } else {
            // Fallback to original content
            updatedContent = currentContent;
          }
        } else {
          const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
          updatedContent = await regenerateLinkedInMessage(
            currentContent,
            transformedPersonaForRegeneration, // Use transformed persona
            tone,
            contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
          );
        }
      } else if (part === 'fullEmail') {
        if (mode === 'Cadence' && emailIndex !== null) {
          // For cadence mode, regenerate individual email
          if (reason) {
            const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
            const regeneratedCadenceEmail = await regenerateCadenceEmailEnhanced(
              emailIndex,
              currentContent,
              transformedPersonaForRegeneration, // Use transformed persona
              tone,
              contentModel,
              prospectInfo,
              reason,
              researchDataToUse,
              companyName
            );

            // Handle the cadence email response structure
            if (regeneratedCadenceEmail && regeneratedCadenceEmail.subject && regeneratedCadenceEmail.body) {
              // Create updated content with the regenerated cadence email
              const updatedCadence = [...currentContent.versionA.cadence];
              if (updatedCadence[emailIndex]) {
                updatedCadence[emailIndex] = {
                  ...updatedCadence[emailIndex],
                  subject: regeneratedCadenceEmail.subject,
                  body: regeneratedCadenceEmail.body
                };
              }
              updatedContent = {
                ...currentContent,
                versionA: {
                  ...currentContent.versionA,
                  cadence: updatedCadence
                }
              };
            } else {
              // Fallback to original content
              updatedContent = currentContent;
            }
          } else {
            const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
            updatedContent = await regenerateCadenceEmail(
              emailIndex,
              currentContent,
              transformedPersonaForRegeneration, // Use transformed persona
              tone,
              contentModel,
              prospectInfo
            );
          }
        } else {
          // For Single Email mode, regenerate both subject and body
          if (reason) {
            const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
            // Regenerate subject first with enhanced function
            const regeneratedSubject = await safeRegenerate(
              regenerateSubjectEnhanced,
              currentContent,
              transformedPersonaForRegeneration, // Use transformed persona
              tone,
              contentModel,
              reason,
              researchDataToUse,
              companyName
            );

            // Enhanced validation that handles both string and object responses
            let subjectContent;
            if (!regeneratedSubject) {
              throw new Error('Subject regeneration failed: no response received');
            } else if (typeof regeneratedSubject === 'string') {
              // Enhanced function returned just the subject string
              subjectContent = {
                ...currentContent,
                versionA: {
                  ...currentContent.versionA,
                  subject: regeneratedSubject
                }
              };
            } else if (regeneratedSubject.versionA && regeneratedSubject.versionA.subject) {
              // Original function returned full content object
              subjectContent = regeneratedSubject;
            } else {
              throw new Error('Subject regeneration failed: invalid response structure');
            }

            // Then regenerate body with enhanced function
            updatedContent = await safeRegenerate(
              regenerateEmailBodyEnhanced,
              {
                ...currentContent,
                versionA: {
                  ...currentContent.versionA,
                  subject: subjectContent.versionA.subject
                }
              },
              transformedPersonaForRegeneration, // Use transformed persona
              tone,
              contentModel,
              reason,
              researchDataToUse,
              companyName
            );

            // Combine the results with validation
            updatedContent = {
              ...updatedContent,
              versionA: {
                ...updatedContent.versionA,
                subject: subjectContent.versionA.subject || 'Following up on our conversation'
              }
            };
          } else {
            const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
            const regeneratedSubject = await safeRegenerate(
              regenerateSubject,
              currentContent,
              transformedPersonaForRegeneration, // Use transformed persona
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
            );

            // Defensive check before using regeneratedSubject
            if (!regeneratedSubject || !regeneratedSubject.versionA) {
              throw new Error('Subject regeneration failed: invalid response structure');
            }

            const regeneratedBody = await safeRegenerate(
              regenerateEmailBody,
              {
                ...currentContent,
                versionA: {
                  ...currentContent.versionA,
                  subject: regeneratedSubject.versionA.subject
                }
              },
              transformedPersonaForRegeneration, // Use transformed persona
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
            );

            // Defensive check before using regeneratedBody
            if (!regeneratedBody || !regeneratedBody.versionA) {
              throw new Error('Email body regeneration failed: invalid response structure');
            }

            // Combine the results with validation
            updatedContent = {
              ...regeneratedBody,
              versionA: {
                ...regeneratedBody.versionA,
                subject: regeneratedSubject.versionA.subject || 'Following up on our conversation'
              }
            };
          }
        }
      } else if (part === 'callScript') {
        // Call script regeneration
        const transformedPersonaForRegeneration = transformPersonaDataForGeneration();
        updatedContent = await safeRegenerate(
          regenerateCallScript,
          currentContent,
          transformedPersonaForRegeneration,
          tone,
          contentModel,
          reason || '',
          researchDataToUse,
          companyName
        );
      }

      // Enhanced validation that preserves regenerated content and only applies fallbacks when truly needed
      const validateAndPreserveRegeneratedContent = (content, originalContent) => {
        // If the content is already valid and has the regenerated data, preserve it
        if (content && content.versionA) {
          // Check if we have meaningful regenerated content (not just fallback defaults)
          const hasMeaningfulSubject = content.versionA.subject &&
            content.versionA.subject !== 'Following up on our conversation' &&
            content.versionA.subject.trim().length > 0;

          const hasMeaningfulEmailBody = content.versionA.emailBody &&
            content.versionA.emailBody !== "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?" &&
            content.versionA.emailBody.trim().length > 20;

          // If we have meaningful regenerated content, preserve it and only fill in missing optional fields
          if (hasMeaningfulSubject || hasMeaningfulEmailBody) {
            return {
              ...content,
              versionA: {
                ...content.versionA,
                // Only fill in missing optional fields, preserve regenerated content
                linkedin: content.versionA.linkedin || originalContent.versionA?.linkedin || 'Hi, I noticed your company is expanding. Our solution has helped similar companies achieve significant results. Would you be open to a discussion?',
                cadence: content.versionA.cadence || originalContent.versionA?.cadence || [],
                qualityScore: content.versionA.qualityScore || originalContent.versionA?.qualityScore || 50,
                personalizationLevel: content.versionA.personalizationLevel || originalContent.versionA?.personalizationLevel || 'medium',
                personalizationInsights: content.versionA.personalizationInsights || originalContent.versionA?.personalizationInsights || {},
                painPoints: content.versionA.painPoints || originalContent.versionA?.painPoints || []
              },
              cachedSummary: content.cachedSummary || originalContent.cachedSummary
            };
          }
        }

        // Fall back to the original validation function for truly invalid content
        return validateAndNormalizeContent(content, {
          cachedSummary: originalContent.cachedSummary
        });
      };

      // Apply validation that preserves regenerated content
      const validatedUpdatedContent = validateAndPreserveRegeneratedContent(updatedContent, currentContent);

      // Enhanced debugging to track content preservation
      debugRegeneration('VALIDATION_COMPLETE', {
        part,
        originalSubject: currentContent?.versionA?.subject,
        regeneratedSubject: updatedContent?.versionA?.subject,
        finalSubject: validatedUpdatedContent?.versionA?.subject,
        wasPreserved: updatedContent?.versionA?.subject === validatedUpdatedContent?.versionA?.subject,
        validationKeys: Object.keys(validatedUpdatedContent),
        hasVersionA: !!(validatedUpdatedContent?.versionA)
      });

      // Update the generated content with the regenerated content
      setGeneratedContent(validatedUpdatedContent);

      debugRegeneration('SUCCESS', {
        part,
        hasUpdatedContent: !!validatedUpdatedContent,
        updatedContentKeys: Object.keys(validatedUpdatedContent),
        regenerationCount: regenerationCounts[part] + 1,
        finalSubject: validatedUpdatedContent?.versionA?.subject
      });

      // Update regeneration count
      setRegenerationCounts(prev => ({
        ...prev,
        [part]: prev[part] + 1
      }));

      // Store cached summary if it was returned
      if (updatedContent.cachedSummary) {
        setCachedSummary(updatedContent.cachedSummary);
      }
      
    } catch (error) {
      console.error(`Error regenerating ${part}:`, error);

      debugRegeneration('ERROR', {
        part,
        error: error.message,
        errorType: error.name,
        stack: error.stack,
        emailIndex
      });

      // Use error handler to classify and handle the error
      const friendlyError = errorHandler.handleError(error, {
        context: 'regeneration',
        part: part,
        emailIndex: emailIndex
      });

      setError(friendlyError.message);
    } finally {
      setIsRegenerating(false);
      setRegeneratingPart(null);
    }
  };
  
  // Helper function to get regeneration count
  const getRegenerationCount = (type) => {
    return regenerationCounts[type] || 0;
  };
  
  // Handle back to page 1
  const handleBackToPage1 = () => {
    setCurrentPage('page1');
    // Don't reset custom research so we can show it again
  };
  
  // Handle logout
  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };
  
  // Settings handlers - FIXED to prevent infinite loops
  const handleUpdateSettings = useCallback((newSettings) => {
    console.log('handleUpdateSettings called with:', newSettings);
    
    // Save complete settings to localStorage
    localStorage.setItem('userSettings', JSON.stringify(newSettings));
    
    // Update AppContext persona if data actually changed to prevent loops
    const currentPersona = {
      name: userPersona.name,
      role: userPersona.role,
      company: userPersona.company,
      tone: '', // Tone removed - always empty for backward compatibility
      targetRoles: userPersona.targetRoles || [],
      decisionPriorities: userPersona.decisionPriorities || [],
      valuePropositions: userPersona.valuePropositions || []
    };
    
    const newPersona = {
      name: newSettings.persona.name,
      role: newSettings.persona.role,
      company: newSettings.persona.company,
      tone: '', // Tone removed - always empty for backward compatibility
      targetRoles: newSettings.persona.targetRoles || [],
      decisionPriorities: newSettings.persona.decisionPriorities || [],
      valuePropositions: newSettings.persona.valuePropositions || []
    };
    
    // Only update if persona data actually changed - prevents infinite loops
    if (JSON.stringify(currentPersona) !== JSON.stringify(newPersona)) {
      updateUserPersona(newPersona);
    }
    
    // Update research criteria if they changed
    if (newSettings.research && newSettings.research.fields) {
      console.log('Updating research criteria from settings:', newSettings.research.fields);
      updateResearchCriteria('researchCriteria', newSettings.research.fields);
    }
    
    // Update persona criteria if they changed
    if (newSettings.persona) {
      const newPersonaCriteria = {
        targetRoles: newSettings.persona.targetRoles || [],
        decisionPriorities: newSettings.persona.decisionPriorities || [],
        valuePropositions: newSettings.persona.valuePropositions || []
      };
      console.log('Updating persona criteria from settings:', newPersonaCriteria);
      updateUserPersona(newPersonaCriteria);
    }

    // Models are now managed by UnifiedSettingsStore only, no sync needed to AppContext

  }, [userPersona, updateUserPersona]);
  
  // History handlers - now using the research history hook with enhanced error handling
  const handleLoadResearchFromHistory = useCallback((historyItem) => {
    console.log('🔄 Loading research from history:', historyItem.companyName);

    const loadedData = loadResearchFromHistory(historyItem);

    if (!loadedData) {
      console.error('❌ Failed to load research from history');
      setError('Failed to load research from history. Please try again.');
      return;
    }

    try {
      setCompanyName(loadedData.companyName);
      setResearchData(loadedData.researchData);
      setIsResearchLoadedFromHistory(true);

      // Load generated content if available
      if (loadedData.generatedContent && loadedData.generatedContent.versionA) {
        setGeneratedContent(loadedData.generatedContent);
        console.log('✅ Loaded generated content from history');
      }

      // Restore session ID if available, or create a new one for regeneration
      if (loadedData.sessionId) {
        setCurrentSessionId(loadedData.sessionId);
        console.log('✅ Restored session ID:', loadedData.sessionId);
      } else {
        // Create a new session for this loaded research
        const newSessionId = `loaded_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        setCurrentSessionId(newSessionId);
        console.log('✅ Created new session ID:', newSessionId);
      }

      // Load research criteria if available
      if (loadedData.researchCriteria) {
        console.log('📋 Research criteria from history:', loadedData.researchCriteria);
        // Update research criteria context if needed
      }

      // Close history sidebar
      setShowHistory(false);
      console.log('✅ Successfully loaded research from history');
    } catch (error) {
      console.error('❌ Error handling loaded research data:', error);
      setError('Error loading research data. Please try again.');
    }
  }, [loadResearchFromHistory, setError]);

  const handleDeleteHistoryItem = useCallback((itemId) => {
    console.log('🗑️ Deleting history item:', itemId);
    const success = deleteHistoryItem(itemId);
    if (!success) {
      console.error('❌ Failed to delete history item');
      setError('Failed to delete research item. Please try again.');
    }
  }, [deleteHistoryItem, setError]);

  const handleToggleSaveHistoryItem = useCallback((itemId) => {
    console.log('⭐ Toggling save status for item:', itemId);
    const success = toggleSaveHistoryItem(itemId);
    if (!success) {
      console.error('❌ Failed to toggle save status');
      setError('Failed to save/unsave research item. Please try again.');
    }
  }, [toggleSaveHistoryItem, setError]);

  const handleRenameHistoryItem = useCallback((itemId, newCompanyName) => {
    console.log('✏️ Renaming history item:', itemId, 'to:', newCompanyName);
    const success = renameHistoryItem(itemId, newCompanyName);
    if (!success) {
      console.error('❌ Failed to rename history item');
      setError('Failed to rename research item. Please try again.');
    }
  }, [renameHistoryItem, setError]);
  
  // Debug function to test localStorage
  const debugLocalStorage = () => {
    console.log('=== LocalStorage Debug ===');
    console.log('All localStorage keys:', Object.keys(localStorage));
    console.log('Research history in localStorage:', localStorage.getItem('researchHistory'));
    
    try {
      const localParsed = JSON.parse(localStorage.getItem('researchHistory') || '[]');
      
      console.log('Parsed localStorage history:', {
        is_array: Array.isArray(localParsed),
        length: localParsed.length,
        first_item: localParsed[0],
        last_item: localParsed[localParsed.length - 1]
      });
    } catch (e) {
      console.error('Failed to parse research history:', e);
    }
    console.log('=== End Debug ===');
  };

  // Aggressive test function
  const testLocalStorage = () => {
    console.log('=== Aggressive LocalStorage Test ===');
    
    // Test 1: Check if localStorage is available
    try {
      localStorage.setItem('test', 'test');
      const testValue = localStorage.getItem('test');
      console.log('LocalStorage basic test:', testValue === 'test' ? 'PASS' : 'FAIL');
      localStorage.removeItem('test');
    } catch (e) {
      console.error('LocalStorage not available:', e);
      return;
    }
    
    // Test 2: Create a test history item
    const testItem = {
      id: 'test_' + Date.now(),
      companyName: 'Test Company',
      timestamp: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
      researchData: 'Test research data',
      generatedContent: { versionA: { subject: 'Test Subject', emailBody: 'Test Body', linkedin: 'Test LinkedIn' } },
      researchCriteria: { businessContext: 'Test context' },
      isSaved: false
    };
    
    // Test 3: Save test item directly
    try {
      const testHistory = [testItem];
      const testString = JSON.stringify(testHistory);
      localStorage.setItem('researchHistory', testString);
      console.log('Test item saved successfully');
      
      // Test 4: Retrieve test item
      const retrieved = localStorage.getItem('researchHistory');
      console.log('Retrieved test item:', retrieved === testString ? 'PASS' : 'FAIL');
      
      // Test 5: Parse retrieved item
      const parsed = JSON.parse(retrieved);
      console.log('Parsed test item:', Array.isArray(parsed) && parsed.length === 1 ? 'PASS' : 'FAIL');
      
      // Test 6: Clean up
      localStorage.removeItem('researchHistory');
      console.log('Test cleanup completed');
      
    } catch (e) {
      console.error('Test failed:', e);
    }
    
    console.log('=== End Aggressive Test ===');
  };

  // Enhanced manual save function for testing - now using research history hook
  const manualSaveHistory = async () => {
    console.log('🧪 Starting manual save test...');

    try {
      // Validate inputs
      const testCompanyName = 'Manual Test Company';
      const testData = 'Manual test research data - this is a test entry to verify history persistence';
      const testContent = {
        versionA: {
          subject: 'Manual Test Subject',
          emailBody: 'Manual Test Body',
          linkedin: 'Manual Test LinkedIn',
          cadence: []
        }
      };
      const testSessionId = `manual_test_${Date.now()}`;

      console.log('📝 Test data:', {
        companyName: testCompanyName,
        dataLength: testData.length,
        hasContent: !!testContent,
        sessionId: testSessionId
      });

      // Use the enhanced research history hook
      const success = addToResearchHistory(
        testCompanyName,
        testData,
        testContent,
        testSessionId
      );

      if (success) {
        console.log('✅ Manual save completed successfully - test history item created');
        console.log('📊 Expected history length:', researchHistory.length + 1);

        // Verify storage
        setTimeout(() => {
          const storageCheck = localStorage.getItem('researchHistory');
          console.log('💾 Storage verification:', storageCheck ? 'Data found in localStorage' : 'No data in localStorage');
        }, 500);
      } else {
        console.error('❌ Manual save failed - hook returned false');
        setError('Manual save test failed. Check console for details.');
      }
    } catch (e) {
      console.error('❌ Manual save failed with exception:', e);
      setError('Manual save test failed with exception. Check console for details.');
    }
  };

  // Enhanced debug function to check current state
  const debugResearchHistory = () => {
    console.log('=== Enhanced Research History Debug ===');

    // Get comprehensive diagnostics
    const diagnostics = getDiagnostics();
    console.log('🔍 Comprehensive Diagnostics:', diagnostics);

    // Current state analysis
    console.log('📊 Current researchHistory state:', {
      length: researchHistory.length,
      isInitialized: isInitialized,
      items: researchHistory.slice(0, 3).map(item => ({
        id: item.id,
        companyName: item.companyName,
        timestamp: item.timestamp,
        hasResearchData: !!item.researchData?.fullData,
        hasGeneratedContent: !!(item.generatedContent && item.generatedContent.versionA),
        isSaved: item.isSaved,
        sessionId: item.sessionId
      }))
    });

    // LocalStorage analysis
    console.log('💾 LocalStorage analysis:');
    try {
      const rawLocalStorage = localStorage.getItem('researchHistory');
      console.log('Raw localStorage data:', rawLocalStorage ? `${rawLocalStorage.length} characters` : 'No data');

      if (rawLocalStorage) {
        const parsed = JSON.parse(rawLocalStorage);
        console.log('Parsed localStorage history:', {
          isArray: Array.isArray(parsed),
          length: parsed.length,
          firstItem: parsed[0],
          lastItem: parsed[parsed.length - 1],
          hasMetadata: parsed[0]?._lastSaved || parsed[0]?._version
        });

        // Validation check
        const validItems = parsed.filter(item =>
          item && item.id && item.companyName && item.timestamp
        );
        console.log('Validation check:', {
          totalItems: parsed.length,
          validItems: validItems.length,
          invalidItems: parsed.length - validItems.length
        });
      }
    } catch (e) {
      console.error('❌ Failed to parse localStorage history:', e);
    }

    // Storage manager info
    console.log('🗃️ Storage Manager:', {
      isAvailable: storageManager.isAvailable,
      debugMode: storageManager.debugMode,
      storageInfo: storageManager.getStorageInfo()
    });

    console.log('=== End Enhanced Debug ===');
  };

  // Add research to history function is now provided by the useResearchHistory hook

  // Handle Enter key for company name input
  const handleCompanyNameKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent form submission if inside a form

      // Reset state when user presses Enter to start fresh research
      if (isResearchLoadedFromHistory || useCustomResearch) {
        setIsResearchLoadedFromHistory(false);
        setUseCustomResearch(false);
        setCustomResearch(null);
        setCachedSummary(null);
      }

      // Check if we have research data (either AI-generated or custom)
      const hasResearchData = researchData || outboundState.customResearch;

      // If we're on page 1 and research data exists, trigger generate
      if (outboundState.currentPage === 'page1' && hasResearchData) {
        handleGenerate();
      }
      // If no research data exists, trigger research (regardless of page)
      else if (!hasResearchData) {
        handleResearch();
      }
      // If we're on page 2, do nothing as Enter key is not needed there
    }
  };
  
    
  return (
    <div className="min-h-screen bg-[#0E0E0E] text-white flex font-sans">
      {/* Background enhancements */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[#0E0E0E]"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxkZWZzPjxwYXR0ZXJuIGlkPSJwYXR0ZXJuIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiIHBhdHRlcm5UcmFuc2Zvcm09InJvdGF0ZSg0NSkiPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIyMCIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNwYXR0ZXJuKSIvPjwvc3ZnPg==')] opacity-3"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.05)_0%,rgba(0,0,0,0)_70%)]"></div>
      </div>
      
      {/* ChatGPT-style History Sidebar */}
      <HistorySidebar
        historyItems={researchHistory}
        onLoadResearch={handleLoadResearchFromHistory}
        onDeleteItem={handleDeleteHistoryItem}
        onToggleSave={handleToggleSaveHistoryItem}
        onRenameItem={handleRenameHistoryItem}
        isOpen={showHistory}
        onNewResearch={() => {
          setCompanyName('');
          setResearchData('');
          setCurrentSessionId(null); // Reset session ID for new research
          setCurrentPage('page1');
        }}
        onOpenSettings={() => setShowSettings(true)}
        onToggle={() => setShowHistory(!showHistory)}
      />
      
      {/* Main Content */}
      <div className={`flex-1 flex flex-col ${showHistory ? 'ml-80' : ''} transition-all duration-300`}>
        {/* Top Navigation Bar - optimized to prevent infinite loops */}
        <div className="flex justify-end items-center p-4 border-b border-white/10 bg-[#0E0E0E]/80 backdrop-blur-sm">
          {/* All navigation items on the right side */}
          <div className="flex items-center space-x-3">
            <Button
              onClick={() => setShowPasteResearchDialog(true)}
              variant="ghost"
              size="sm"
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 px-4"
            >
              <FileIcon size={16} className="mr-2" />
              Paste Research
            </Button>
            <Button
              onClick={() => setShowResearchPromptDialog(true)}
              variant="ghost"
              size="sm"
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 px-4"
            >
              <Search size={16} className="mr-2" />
              Generate Research Prompt
            </Button>
                <Button 
              onClick={() => setCurrentPage('analytics')} 
              variant="ghost" 
              size="sm"
              className={`bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 px-4 ${outboundState.currentPage === 'analytics' ? 'from-cyan-600 to-blue-600' : ''}`}
            >
              <BarChart3 size={16} className="mr-2" />
              Analytics Dashboard
            </Button>
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="icon"
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 w-10 h-10"
              title="Logout"
            >
              <LogOut size={16} />
            </Button>
          </div>
        </div>
        
        {outboundState.currentPage === 'page1' && (
          <>
            {/* Main Content Area */}
            <div className="flex-1 flex flex-col items-center justify-center p-4">
              <div className="max-w-xl w-full mx-auto relative">
                {/* Loading Indicator - Appears above title during research */}
                {outboundState.isGenerating && (
                  <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 z-20">
                    <BouncingDotsLoader
                      dotCount={4}
                      size="medium"
                      color="cyan"
                      ariaLabel="Researching company"
                    />
                  </div>
                )}

                <h1 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent tracking-tight text-center">
                  OutboundGen
                </h1>
                <p className="text-xl text-gray-300 mb-8 leading-relaxed text-center">
                  AI-powered B2B outreach tool for sales professionals
                </p>
                
                {/* Notification banner for settings setup - only show if no saved settings */}
                {!hasAnySavedSettings() && (
                  <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <h3 className="text-amber-400 font-medium mb-1">⚙️ Setup Required</h3>
                      <p className="text-amber-300/80 text-sm">
                        Before getting started, please configure your Research Criteria and Persona Criteria in Settings for the best results.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowSettings(true)}
                      className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 text-xs rounded-md transition-all duration-300 hover:scale-105 font-medium"
                    >
                      Open Settings
                    </button>
                  </div>
                </div>
                )}
                {/* Company Input */}
                <div className="flex items-center gap-3 mb-6 w-full">
                  <div className="relative flex-1 min-w-[400px]">
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => {
                        setCompanyName(e.target.value);
                        // Reset state when user types new company name to allow fresh research
                        if (isResearchLoadedFromHistory || useCustomResearch) {
                          setIsResearchLoadedFromHistory(false);
                          setUseCustomResearch(false);
                          setCustomResearch(null);
                          setCachedSummary(null);
                        }
                      }}
                      onKeyDown={handleCompanyNameKeyDown}
                      className="w-full px-4 py-3 pr-12 bg-[#1A1A1A] border border-white/10 rounded-full focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent shadow-inner placeholder-gray-400 transition-all duration-300 hover:border-white/20"
                      placeholder="Enter company name"
                    />
                    {/* Quick Research Lightning Bolt */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          onClick={handleQuickResearch}
                          disabled={!companyName.trim() || outboundState.isGenerating || outboundState.isResearchLoadedFromHistory}
                          className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-full transition-all duration-300 ${
                            isQuickResearchMode
                              ? 'bg-cyan-500 text-white'
                              : 'bg-transparent text-gray-400 hover:text-cyan-400 hover:bg-cyan-500/10'
                          } ${!companyName.trim() || outboundState.isGenerating || outboundState.isResearchLoadedFromHistory ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          aria-label="Quick Research"
                        >
                          <Zap className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Quick Research</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Button
                    onClick={handleResearch}
                    disabled={!companyName.trim() || outboundState.isGenerating || outboundState.isResearchLoadedFromHistory}
                    className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full font-medium shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {outboundState.isGenerating ? 'Researching...' : 'Research'}
                  </Button>
                </div>
                
                {/* Error Display */}
                {outboundState.error && (
                  <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-md text-red-700 text-sm">
                    {outboundState.error}
                  </div>
                )}
                
                                
                {/* Custom Research Display */}
                {outboundState.useCustomResearch && outboundState.customResearch && (
                  <div className="max-w-xl w-full relative">
                    {/* Loading Overlay */}
                    {outboundState.isGenerating && (
                      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm rounded-lg flex items-center justify-center z-10">
                        <div className="text-center">
                          <BouncingDotsLoader
                            dotCount={4}
                            size="medium"
                            color="cyan"
                            ariaLabel="Processing custom research"
                          />
                          <p className="text-white/80 text-sm mt-3">Processing research...</p>
                        </div>
                      </div>
                    )}
                    <ExpandableResearchDisplay
                      title="Pasted Research"
                      researchData={outboundState.customResearch}
                      isEditMode={isResearchEditMode}
                      onToggleEditMode={() => setIsResearchEditMode(!isResearchEditMode)}
                      onResearchDataChange={setCustomResearch}
                      onGenerate={handleGenerate}
                      isGenerating={outboundState.isGenerating}
                    />
                  </div>
                )}

                {/* AI Research Display */}
                {researchData && !outboundState.useCustomResearch && (
                  <div className="max-w-xl w-full relative">
                    {/* Loading Overlay */}
                    {outboundState.isGenerating && (
                      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm rounded-lg flex items-center justify-center z-10">
                        <div className="text-center">
                          <BouncingDotsLoader
                            dotCount={4}
                            size="medium"
                            color="cyan"
                            ariaLabel="Processing AI research"
                          />
                          <p className="text-white/80 text-sm mt-3">Processing research...</p>
                        </div>
                      </div>
                    )}
                    <ExpandableResearchDisplay
                      title="Research Data"
                      researchData={researchData}
                      isEditMode={isResearchEditMode}
                      onToggleEditMode={() => setIsResearchEditMode(!isResearchEditMode)}
                      onResearchDataChange={setResearchData}
                      onGenerate={handleGenerate}
                      isGenerating={outboundState.isGenerating}
                    />
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        
        {outboundState.currentPage === 'page2' && (
          <div className="flex-1 p-6">
            <div className="max-w-6xl mx-auto">
              {/* Output Viewer Component */}
              <OutputViewer 
                generatedContent={generatedContent}
                mode={mode}
                companyName={outboundState.useCustomResearch ? 'Custom Research' : companyName}
                onCopyAll={copyVersionAll}
                onRegenerate={handleRegenerate}
                onExport={handleExport}
                onBack={handleBackToPage1}
                regenerationCounts={regenerationCounts}
                isCustomResearch={outboundState.useCustomResearch}
                isRegenerating={isRegenerating}
                regeneratingPart={regeneratingPart}
                researchData={outboundState.useCustomResearch ? outboundState.customResearch : researchData}
                context={{
                  userPersona: userPersona,
                  researchCriteria: {}
                }}
              />
            </div>
          </div>
        )}
        
        {outboundState.currentPage === 'analytics' && (
          <div className="flex-1 p-6">
            <div className="max-w-6xl mx-auto">
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Button 
                    onClick={() => setCurrentPage('page1')} 
                    variant="outline" 
                    className="mr-4 hover:bg-[#2A2A2A] transition-colors duration-300"
                  >
                    <ArrowLeft size={16} className="mr-2" />
                    Back
                  </Button>
                  <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
                </div>
              </div>
              
              {/* Analytics Dashboard Component */}
              <AnalyticsDashboardPage />
            </div>
          </div>
        )}
      </div>
      
      {/* Paste Research Dialog */}
      <PasteResearchDialog
        isOpen={showPasteResearchDialog}
        onClose={() => setShowPasteResearchDialog(false)}
        onUseResearch={handleUseCustomResearch}
      />

      {/* Research Prompt Generator Dialog */}
      <ResearchPromptGeneratorDialog
        isOpen={showResearchPromptDialog}
        onClose={() => setShowResearchPromptDialog(false)}
        onGenerateResearch={handleGenerateResearchFromPrompt}
        isGenerating={isGenerating}
      />

      {/* Settings Page */}
      <SettingsPage
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settingsPageProps}
        onUpdateSettings={handleUpdateSettings}
        researchHistory={researchHistory}
        hasAnySavedSettings={hasAnySavedSettings()}
      />

      {/* Tone Selection Dialog */}
      <ToneSelectionDialog
        isOpen={showToneSelection}
        onClose={() => setShowToneSelection(false)}
        onToneSelected={handleToneSelected}
        currentTone={tone}
        generationMode={selectedModeForTone}
      />


      {/* Mode Selection Dialog */}
      {showModeSelection && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-[#1A1A1A] border border-white/20 rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-white mb-2">Select Generation Mode</h3>
              <p className="text-gray-400 text-sm">Choose what type of content you want to generate</p>
            </div>

            <div className="space-y-3">
              {/* Single Email Mode Button */}
              <button
                onClick={() => handleGenerateWithMode('Single Email')}
                disabled={outboundState.isGenerating}
                className="w-full p-4 bg-[#2A2A2A] border border-white/10 hover:border-cyan-400/50 text-white rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-cyan-400/10 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:border-white/10 disabled:active:scale-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-cyan-400/10 rounded-lg flex items-center justify-center border border-cyan-400/20 group-hover:border-cyan-400/40 group-hover:bg-cyan-400/20 transition-all duration-300">
                    <Mail className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-white">Single Email</div>
                    <div className="text-xs text-gray-400">Generate a single personalized email</div>
                  </div>
                </div>
              </button>

              {/* LinkedIn Message Mode Button */}
              <button
                onClick={() => handleGenerateWithMode('LinkedIn')}
                disabled={outboundState.isGenerating}
                className="w-full p-4 bg-[#2A2A2A] border border-white/10 hover:border-blue-400/50 text-white rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-blue-400/10 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:border-white/10 disabled:active:scale-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-400/10 rounded-lg flex items-center justify-center border border-blue-400/20 group-hover:border-blue-400/40 group-hover:bg-blue-400/20 transition-all duration-300">
                    <Linkedin className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-white">LinkedIn Message</div>
                    <div className="text-xs text-gray-400">Generate a personalized LinkedIn message</div>
                  </div>
                </div>
              </button>

              {/* Call Script Mode Button */}
              <button
                onClick={() => handleGenerateWithMode('Call Script')}
                disabled={outboundState.isGenerating}
                className="w-full p-4 bg-[#2A2A2A] border border-white/10 hover:border-green-400/50 text-white rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-green-400/10 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:border-white/10 disabled:active:scale-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-400/10 rounded-lg flex items-center justify-center border border-green-400/20 group-hover:border-green-400/40 group-hover:bg-green-400/20 transition-all duration-300">
                    <Phone className="w-5 h-5 text-green-400" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-white">Call Script</div>
                    <div className="text-xs text-gray-400">Generate a structured call conversation guide</div>
                  </div>
                </div>
              </button>

              {/* Cadence Mode Button */}
              <button
                onClick={() => handleGenerateWithMode('Cadence')}
                disabled={outboundState.isGenerating}
                className="w-full p-4 bg-[#2A2A2A] border border-white/10 hover:border-purple-400/50 text-white rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-purple-400/10 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:border-white/10 disabled:active:scale-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-400/10 rounded-lg flex items-center justify-center border border-purple-400/20 group-hover:border-purple-400/40 group-hover:bg-purple-400/20 transition-all duration-300">
                    <Send className="w-5 h-5 text-purple-400" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-white">Cadence Sequence</div>
                    <div className="text-xs text-gray-400">Generate a 6-email outreach sequence</div>
                  </div>
                </div>
              </button>

              {/* Visual Storyboard Mode Button */}
              <button
                onClick={() => handleGenerateWithMode('Visual Storyboard')}
                disabled={outboundState.isGenerating}
                className="w-full p-4 bg-[#2A2A2A] border border-white/10 hover:border-pink-400/50 text-white rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-pink-400/10 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:border-white/10 disabled:active:scale-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-pink-400/10 rounded-lg flex items-center justify-center border border-pink-400/20 group-hover:border-pink-400/40 group-hover:bg-pink-400/20 transition-all duration-300">
                    <Image className="w-5 h-5 text-pink-400" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-white">Visual Storyboard</div>
                    <div className="text-xs text-gray-400">Generate visual comic-style content</div>
                  </div>
                </div>
              </button>
            </div>

            {/* Cancel Button */}
            <div className="mt-6 pt-4 border-t border-white/10">
              <button
                onClick={() => setShowModeSelection(false)}
                className="w-full px-4 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
};

// App component that wraps EmailCreationTool with all providers
const App = () => {
  return (
    <AppStateProvider>
      <AppProvider>
        <ThemeProvider>
            <EmailCreationTool />
            <Toaster />
        </ThemeProvider>
      </AppProvider>
    </AppStateProvider>
  );
};

export default App;