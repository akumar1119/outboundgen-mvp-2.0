// src/App.jsx (fully updated with fixed imports and research criteria)
"use client";
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Mail, User, Building2, Target, Copy, RefreshCw, Send, Linkedin, FileText, Download, ToggleLeft, List, Search, Menu, BarChart3, ArrowLeft, RotateCw, File as FileIcon, Phone, Settings as SettingsIcon } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card.jsx';
import { Badge } from './components/ui/badge.jsx';
import { Separator } from './components/ui/separator.jsx';
import ModelSelector from './components/ui/ModelSelector.jsx';
import { API_ENDPOINTS, MODEL_NAMES } from './utils/sharedConstants.js';
import { isDummyModeEnabled, generateDummyResearch, generateDummyContent } from './utils/dummyData.js';
import { AppProvider, useUserPersona, useOutboundgen, useAuth, useModel, useResearchPresets, usePersonaPresets } from './context/AppContext.jsx';
import { ResearchCriteriaProvider, useResearchCriteria } from './context/ResearchCriteriaContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import ResearchCriteria from './components/ResearchCriteria.jsx';
import PersonaCriteria from './components/PersonaCriteria.jsx';
import { Toaster } from './components/ui/toaster.jsx';
// import { useFeatureToggle, FEATURES } from './hooks/useFeatureToggle.jsx';
import generateOptimizedOutreach, { regenerateSubject, regenerateEmailBody, regenerateLinkedInMessage, regenerateCadenceEmail, generateCadenceInOneCall, regenerateSubjectEnhanced, regenerateEmailBodyEnhanced, regenerateLinkedInMessageEnhanced, regenerateCadenceEmailEnhanced } from './api/optimized_generation.js';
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
import NewResearchForm from './components/NewResearchForm.jsx';
import SettingsPage from './components/SettingsPage.jsx';
import HistorySidebar from './components/HistorySidebar.jsx';
// Import utilities
import apiTracker from './utils/apiCostTracker.js';
import errorHandler from './utils/errorHandler.js';
import simpleStorage from './utils/simpleStorage.js';

// Temporary feature flag
const USE_OPTIMIZED_GENERATOR = true;
// Flag to toggle between real API calls and dummy data for testing
const USE_DUMMY_DATA = isDummyModeEnabled();


// TONE_INSTRUCTIONS object for regeneration
const TONE_INSTRUCTIONS = {
  "Direct & Concise": "Keep sentences short. Use active voice. No unnecessary adjectives. Maximum 100 words total.",
  "Consultative / Value-Driven": "Position as advisor but be brief. Use 'I've noticed' efficiently. Stay under 115 words.",
  "Curious / Question-Based": "Lead with research-based questions. Keep intrigue high but concise.",
  "Social Proof / Case Study": "Reference similar companies briefly. Focus on outcomes, not features.",
  "Industry-Specific Insights": "Use industry terminology naturally. Reference sector challenges specifically.",
  "Problem-Agitation": "Highlight pain points directly. Create urgency without being pushy.",
  "Warm Introduction": "Reference mutual connections or common interests. Stay professional but friendly."
};


// Main EmailCreationTool component
const EmailCreationTool = () => {
  const { state: outboundState, actions: outboundActions } = useOutboundgen();
  const { userPersona, updateUserPersona } = useUserPersona();
  const { model: { researchModel, contentModel }, setResearchModel, setContentModel } = useModel();
  const { logout } = useAuth();
  const { 
    researchCriteria, 
    personaCriteria, 
    personalInfo,
    updateResearchCriteria, 
    updatePersonaCriteria, 
    // updatePersonalInfo, // eslint-disable-line no-unused-vars
    // validateResearchCriteria, // eslint-disable-line no-unused-vars
    autoCapturePersonalInfo
  } = useResearchCriteria();
  
  // Add preset hooks to break circular dependency
  const researchPresetsData = useResearchPresets();
  const personaPresetsData = usePersonaPresets();
  
  // Get tone from context instead of local state
  const tone = userPersona?.tone || 'Direct & Concise';
  
  // Auto-capture personal info from localStorage if available
  useEffect(() => {
    const storedPersonalInfo = localStorage.getItem('userPersonalInfo');
    if (storedPersonalInfo && autoCapturePersonalInfo) {
      try {
        const personalInfo = JSON.parse(storedPersonalInfo);
        autoCapturePersonalInfo(personalInfo);
        // Clear the stored info after capturing
        localStorage.removeItem('userPersonalInfo');
      } catch (error) {
        console.error('Error parsing stored personal info:', error);
      }
    }
  }, [autoCapturePersonalInfo]);
  
  // Use context values directly - removed local state sync to prevent infinite re-render loop
  // This eliminates the circular dependency between context and local state
  const [researchErrors, setResearchErrors] = useState({});
  const [personaErrors, setPersonaErrors] = useState({});
  
  // Handle research criteria changes - update context directly
  const handleResearchCriteriaChange = (newResearchCriteria) => {
    updateResearchCriteria('researchCriteria', newResearchCriteria);
  };
  
  // Handle persona criteria changes - update context directly
  const handlePersonaCriteriaChange = (newPersonaCriteria) => {
    updatePersonaCriteria('personaCriteria', newPersonaCriteria);
  };
  
  // Validate criteria
  const isCriteriaValid = () => {
    const researchFields = ['researchGoals', 'researchDepth', 'dataSources', 'geographicScope', 'industryFocus'];
    const personaFields = ['targetRoles', 'decisionPriorities', 'valuePropositions'];
    
    let isValid = true;
    const newResearchErrors = {};
    const newPersonaErrors = {};
    
    researchFields.forEach(field => {
      if (!researchCriteria[field] || researchCriteria[field].length === 0) {
        newResearchErrors[field] = `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required`;
        isValid = false;
      }
    });
    
    personaFields.forEach(field => {
      if (!personaCriteria[field] || personaCriteria[field].length === 0) {
        newPersonaErrors[field] = `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} is required`;
        isValid = false;
      }
    });
    
    setResearchErrors(newResearchErrors);
    setPersonaErrors(newPersonaErrors);
    
    return isValid;
  };
  
  // Page 1 state
  const [companyName, setCompanyName] = useState('');
  const [researchData, setResearchData] = useState('');
  const [isResearchEditMode, setIsResearchEditMode] = useState(false);
  const [mode, setMode] = useState('1:1');
  const [showModeSelection, setShowModeSelection] = useState(false);
  
  // Research history state
  const [researchHistory, setResearchHistory] = useState([]);
  
  // Dynamic dummy mode state
  const [useDummyData, setUseDummyData] = useState(isDummyModeEnabled());
  
  // New state for paste research dialog
  const [showPasteResearchDialog, setShowPasteResearchDialog] = useState(false);
  
  // New state for settings page
  const [showSettings, setShowSettings] = useState(false);
  
  // New state for history sidebar
  const [showHistory, setShowHistory] = useState(false);
  
  // State for force updates to trigger re-renders when needed
  const [forceUpdate, setForceUpdate] = useState(0);
  
  // Create settings object from context values for SettingsPage compatibility
  const settings = useMemo(() => ({
    research: {
      useNewSystem: true,
      fields: {
        businessContext: '',
        researchPriority: '',
        solutionRelevance: '',
        additionalContext: ''
      },
      legacyFields: {
        industry: '',
        companySize: '',
        geographicRegion: '',
        businessModel: '',
        targetAudience: '',
        valueProposition: '',
        competitiveLandscape: '',
        recentDevelopments: '',
        specificGoals: ''
      }
    },
    persona: {
      name: userPersona.name,
      role: userPersona.role,
      company: userPersona.company,
      targetRoles: userPersona.targetRoles || [],
      decisionPriorities: userPersona.decisionPriorities || [],
      valuePropositions: userPersona.valuePropositions || []
    },
    toneAndModels: {
      tone: userPersona.tone || 'Direct & Concise',
      contentGenerationModel: contentModel || 'deepseek/deepseek-chat-v3.1:free',
      researchModel: researchModel || 'deepseek/deepseek-r1:free'
    }
  }), [userPersona.name, userPersona.role, userPersona.company, userPersona.tone, userPersona.targetRoles, userPersona.decisionPriorities, userPersona.valuePropositions, contentModel, researchModel]);
  
  
    
  // State for regeneration loading management
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [regeneratingPart, setRegeneratingPart] = useState(null);
  
  // State for regeneration counts
  const [regenerationCounts, setRegenerationCounts] = useState({
    subject: 0,
    emailBody: 0,
    fullEmail: 0,
    linkedin: 0
  });
  
  // State for cached summary (hybrid regeneration approach)
  const [cachedSummary, setCachedSummary] = useState(null);
  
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
  
  // Simple storage approach - using only localStorage through simpleStorage utility

  // Load research history using storage manager
  useEffect(() => {
    const loadResearchHistory = () => {
      console.log('🔍 === LOADING RESEARCH HISTORY ===');
      console.log('🔍 Current localStorage keys:', Object.keys(localStorage));
      
      try {
        const rawLocalStorage = localStorage.getItem('researchHistory');
        console.log('🔍 Raw localStorage contents:', rawLocalStorage);
        
        const savedHistory = simpleStorage.load('researchHistory');
        console.log('🔍 Simple storage result:', {
          hasResearchHistory: !!savedHistory,
          researchHistoryLength: savedHistory?.length || 0,
          type: typeof savedHistory,
          isArray: Array.isArray(savedHistory)
        });
        
        if (savedHistory) {
          // Validate that it's an array
          if (!Array.isArray(savedHistory)) {
            console.error('Research history is not an array:', savedHistory);
            simpleStorage.clear('researchHistory');
            setResearchHistory([]);
            return;
          }
          
          // Validate each item structure
          const validHistory = savedHistory.filter(item => {
            return item && 
                   typeof item === 'object' && 
                   item.id && 
                   item.companyName && 
                   item.timestamp;
          });
          
          console.log('Loading research history:', {
            originalItems: savedHistory.length,
            validItems: validHistory.length,
            filteredItems: savedHistory.length - validHistory.length
          });
          
          setResearchHistory(validHistory);
        } else {
          console.log('No research history found in any storage location');
          setResearchHistory([]);
        }
      } catch (error) {
        console.error('Error parsing research history:', error);
        console.log('Clearing potentially corrupted research history');
        simpleStorage.clear('researchHistory');
        setResearchHistory([]);
      }
      
      console.log('=== End Loading Research History ===');
    };

    // Initial load
    loadResearchHistory();
    
    // Also try to load after a short delay (in case of timing issues)
    const timeoutId = setTimeout(loadResearchHistory, 100);
    
    // Also try to load after a longer delay (for slower systems)
    const timeoutId2 = setTimeout(loadResearchHistory, 500);
    
    // Optional: Listen for storage changes from other tabs
    const handleStorageChange = (e) => {
      if (e.key === 'researchHistory') {
        loadResearchHistory();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(timeoutId2);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // REMOVED: This useEffect was causing circular dependency between userPersona and settings
// The infinite loop happened when:
// 1. Company input change → updateUserPersona 
// 2. This useEffect → setSettings
// 3. SettingsPage re-render → handleUpdateSettings → updateUserPersona (LOOP)

// Listen for dummy mode changes from settings
useEffect(() => {
  const handleDummyModeChange = (event) => {
    console.log('🔄 Dummy mode changed:', event.detail);
    setUseDummyData(event.detail.enabled);
  };

  window.addEventListener('dummyModeChanged', handleDummyModeChange);
  
  return () => {
    window.removeEventListener('dummyModeChanged', handleDummyModeChange);
  };
}, []);
  
  // Save research history using storage manager whenever it changes
  useEffect(() => {
    const saveResearchHistory = () => {
      console.log('💾 === SAVING RESEARCH HISTORY ===');
      console.log('💾 Attempting to save researchHistory:', {
        isArray: Array.isArray(researchHistory),
        length: researchHistory.length,
        firstItem: researchHistory[0]?.companyName,
        allItems: researchHistory.map(h => h.companyName)
      });
      
      try {
        // Validate data before saving
        if (!Array.isArray(researchHistory)) {
          console.error('💥 researchHistory is not an array:', researchHistory);
          return;
        }
        
        // Test localStorage directly
        try {
          localStorage.setItem('researchHistory_DEBUG', JSON.stringify(researchHistory));
          console.log('💾 Direct localStorage test: SUCCESS');
        } catch (e) {
          console.error('💥 Direct localStorage test: FAILED', e);
        }
        
        const success = simpleStorage.save('researchHistory', researchHistory);
        if (success) {
          console.log('✅ simpleStorage.save: SUCCESS, items:', researchHistory.length);
          // Verify it was actually saved
          const verify = localStorage.getItem('researchHistory');
          console.log('💾 Verification - raw localStorage:', verify?.substring(0, 100) + '...');
        } else {
          console.error('💥 simpleStorage.save: FAILED - returned false');
        }
      } catch (error) {
        console.error('💥 ERROR saving research history:', error);
      }
      console.log('💾 === FINISHED SAVING ===');
    };
    
    saveResearchHistory();
  }, [researchHistory.length]); // Only trigger when array length changes
  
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
    };
    
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  
  // Function to handle pasted research
  const handleUseCustomResearch = (customResearchText) => {
    outboundActions.setCustomResearch(customResearchText);
    outboundActions.setUseCustomResearch(true);
  };
  
  // Helper function to generate dummy data for cadence mode
  const generateCadenceDummyData = (company) => ({
    versionA: {
      subject: `Exploring ${company}'s Supply Chain Challenges`,
      emailBody: `Hi there,\n\nI noticed ${company} is facing challenges with manual order processing and EDI integration. Many companies in your situation experience 30% longer processing times due to these inefficiencies.\n\nOur platform has helped similar organizations reduce order processing time by 65% and improve partner onboarding from weeks to days. I'd love to show you how we could achieve similar results for ${company}.\n\nWould you be available for a call this Tuesday or Wednesday?`,
      linkedin: `Hi there, I noticed ${company} is expanding its supply chain operations. Our platform has helped similar companies reduce processing times by 65%. Would you be open to a brief discussion about your current challenges?`,
      personalizationLevel: 'medium',
      personalizationInsights: {
        personalizationLevel: 'medium',
        primaryTrigger: 'Supply chain optimization',
        industryFocus: 'Technology'
      },
      qualityScore: 85,
      cadence: Array(7).fill({ subject: '', body: '', title: '', description: '' })
    }
  });
  
  // Handle research button click - UPDATED to use consolidated research processing
  const handleResearch = async () => {
    if (!companyName.trim()) {
      outboundActions.setError('Please enter a company name');
      return;
    }
    
    outboundActions.setGenerating(true);
    outboundActions.setError(null);
    
    // Reset custom research when doing new AI research
    outboundActions.setUseCustomResearch(false);
    outboundActions.setCustomResearch(null);
    setCachedSummary(null);
    
    try {
      console.log('=== Research Debug ===');
      console.log('Company name:', companyName);
      console.log('Research criteria:', researchCriteria);
      console.log('Persona criteria:', personaCriteria);
      console.log('Personal info:', personalInfo);
      console.log('USE_DUMMY_DATA flag:', USE_DUMMY_DATA);
      console.log('Research model:', researchModel);
      
      let rawResearchData;
      
      if (useDummyData) {
        // Use dummy data for testing
        console.log('🧪 Using dummy research data for:', companyName);
        const dummyResearch = generateDummyResearch(companyName);
        rawResearchData = dummyResearch.data.research;
      } else {
        // Use the new consolidated research processing
        console.log('Using consolidated research processing');
        const researchResult = await processResearch(
          companyName.trim(),
          {
            researchCriteria,
            personaCriteria,
            personalInfo: personalInfo
          }, // Use new 8-field criteria structure
          userPersona,
          researchModel || 'z-ai/glm-4.5-air:free'
        );
        
        console.log('Research result received:', researchResult);
        rawResearchData = researchResult.content;
        
        // Store cached summary if research was summarized
        if (researchResult.wasSummarized) {
          setCachedSummary(researchResult.content);
        }
      }
      
      setResearchData(rawResearchData);
      setIsResearchEditMode(false);
    } catch (error) {
      console.error('Error in research process:', error);
      const friendlyError = errorHandler.handleError(error, { 
        context: 'researchProcess',
        company: companyName 
      });
      
      outboundActions.setError(friendlyError.message);
    } finally {
      outboundActions.setGenerating(false);
    }
  };
  
    
  // Handle generate button click - SIMPLIFIED LEGACY APPROACH WITH VALIDATION
  const handleGenerate = async () => {
    // Check if we have either regular research or custom research
    const hasResearch = researchData || outboundState.customResearch;
    
    if (!hasResearch) {
      outboundActions.setError('Please complete company research first or paste custom research');
      return;
    }
    
    // Show mode selection dialog instead of immediately generating
    setShowModeSelection(true);
  };

  const handleGenerateWithMode = async (selectedMode) => {
    const startTime = Date.now();
    let success = false;
    let tokensUsed = 0;
    
    try {
      // Set the selected mode
      setMode(selectedMode);
      setShowModeSelection(false);
      
      // Debug logging for persona data
      console.log('=== Persona Debug ===');
      console.log('User Persona:', userPersona);
      console.log('Research Criteria:', researchCriteria);
      console.log('Persona Criteria:', personaCriteria);
      console.log('Personal Info:', personalInfo);
      console.log('=== End Persona Debug ===');
      
      outboundActions.setGenerating(true);
      outboundActions.setError(null);
      
      // Reset regeneration counts when generating new content
      setRegenerationCounts({
        subject: 0,
        emailBody: 0,
        fullEmail: 0,
        linkedin: 0
      });
      
      // Use research data - either from AI or custom
      const researchDataToUse = outboundState.useCustomResearch ? outboundState.customResearch : researchData;
      
      // Create prospectInfo object with available data
      const prospectInfo = {
        name: '', // We don't have prospect name in the current UI
        title: '', // We don't have prospect title in the current UI
        company: companyName || 'the company', // Use the company name from input
        linkedinProfile: '' // We don't have LinkedIn profile in the current UI
      };
      
      // Debug logging for prospect info
      console.log('=== Prospect Info Debug ===');
      console.log('Prospect Info:', prospectInfo);
      console.log('Company Name:', companyName);
      console.log('=== End Prospect Info Debug ===');
      
      // Route by mode (1:1 vs cadence)
      if (selectedMode === '1:1') {
        // Generate single version content for 1:1 mode
        let singleContent;
        
        if (useDummyData) {
          // Use dummy content for testing
          console.log('Using dummy single content');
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
              const dummyContent = generateDummyContent(companyName, { ...personaCriteria, ...personalInfo }, 'email');
              response = dummyContent.data;
            } else if (USE_OPTIMIZED_GENERATOR) {
              response = await generateOptimizedOutreach(
                researchDataToUse, // research data from AI or custom
                prospectInfo,      // prospect information
                userPersona,       // persona data from sidebar
                tone,              // tone from sidebar
                contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
                {
                  researchCriteria,
                  personaCriteria,
                  personalInfo: personalInfo
                } // Use new 8-field criteria structure
              );
            } else {
              // If optimized generation is disabled, show a message
              throw new Error('Optimized generation is disabled. Please enable it to generate content.');
            }
            
            // Only use versionA
            singleContent = {
              versionA: {
                ...response.versionA,
                personalizationLevel: 'medium',
                personalizationInsights: {
                  personalizationLevel: 'medium',
                  primaryTrigger: 'Business optimization',
                  industryFocus: 'General'
                },
                qualityScore: response.versionA.qualityScore || 80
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
            
            outboundActions.setError(friendlyError.message);
            return;
          }
        }
        
        setGeneratedContent(singleContent);
      } else {
        // Cadence mode - generate all emails in one API call
        console.log('Generating AI-powered cadence sequence with single API call');
        
        try {
          // Use dummy data if USE_DUMMY_DATA is true
          if (useDummyData) {
            console.log('Using dummy cadence data');
            const dummyData = generateCadenceDummyData(companyName);
            setGeneratedContent(dummyData);
            outboundActions.setCurrentPage('page2');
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
              const dummyCadence = generateDummyContent(companyName, { ...personaCriteria, ...personalInfo }, 'cadence');
              cadenceContent = dummyCadence.data;
            } else if (USE_OPTIMIZED_GENERATOR) {
              cadenceContent = await generateCadenceInOneCall(
                researchDataToUse,
                prospectInfo,
                userPersona,
                tone,
                contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
                researchCriteria // Use context research criteria directly
              );
              
              // Add personalizationLevel and personalizationInsights to the cadence content
              cadenceContent.versionA = {
                ...cadenceContent.versionA,
                personalizationLevel: 'medium',
                personalizationInsights: {
                  personalizationLevel: 'medium',
                  primaryTrigger: 'Business optimization',
                  industryFocus: 'General'
                },
                qualityScore: cadenceContent.versionA.qualityScore || 80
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
            outboundActions.setCurrentPage('page2');
            success = true; // Mark as successful
          } catch (apiError) {
            console.error('API Error generating cadence content:', apiError);
            
            // Use error handler to classify and handle the error
            const friendlyError = errorHandler.handleError(apiError, { 
              context: 'generateCadenceContent',
              company: companyName,
              mode: mode
            });
            
            outboundActions.setError(friendlyError.message);
            return;
          }
        } catch (cadenceError) {
          console.error('Error generating cadence content:', cadenceError);
          // Fall back to dummy data if cadence generation fails
          const dummyData = generateCadenceDummyData(companyName);
          setGeneratedContent(dummyData);
          outboundActions.setError('Cadence generation failed. Showing dummy content.');
        }
      }
      
      outboundActions.setCurrentPage('page2');
      
      // Add to research history after successful generation
      if (success) {
        addToResearchHistory(companyName, researchDataToUse, generatedContent);
      }
    } catch (error) {
      console.error('Error in content generation process:', error);
      // Use error handler to classify and handle the error
      const friendlyError = errorHandler.handleError(error, { 
        context: 'contentGenerationProcess',
        company: companyName,
        mode: mode
      });
      
      outboundActions.setError(friendlyError.message);
    } finally {
      outboundActions.setGenerating(false);
      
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
      outboundActions.setError('Failed to copy to clipboard');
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
    
    if (mode === '1:1') {
      fullContent = `Subject: ${version.subject || ''}\n\n${version.emailBody || ''}\n\nLinkedIn Message:\n${version.linkedin || ''}`;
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
        
        ${mode === '1:1' ? `
          <div class="email-section">
            <h2>Email Outreach</h2>
            <div class="subject">Subject: ${content.subject || ''}</div>
            <div class="body">${content.emailBody || ''}</div>
          </div>
          
          <div class="email-section">
            <h2>LinkedIn Message</h2>
            <div class="body">${content.linkedin || ''}</div>
          </div>
          
          <div class="email-section">
            <h2>Call Script</h2>
            <div class="body">Call script generation will be available in a future update.</div>
          </div>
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
      outboundActions.setError(`Regeneration limit reached for ${part}. Maximum 3 regenerations allowed.`);
      return;
    }
    
    try {
      setIsRegenerating(true);
      setRegeneratingPart(`${part}-${emailIndex || 'main'}`);
      outboundActions.setError(null);
      
      // Use research data - either from AI or custom
      const researchDataToUse = outboundState.useCustomResearch ? outboundState.customResearch : researchData;
      
      // Create prospectInfo object with available data
      const prospectInfo = {
        name: '', // We don't have prospect name in the current UI
        title: '', // We don't have prospect title in the current UI
        company: companyName || 'the company', // Use the company name from input
        linkedinProfile: '' // We don't have LinkedIn profile in the current UI
      };
      
      // Prepare current content for regeneration
      const currentContent = {
        ...generatedContent,
        cachedSummary: cachedSummary || researchDataToUse
      };
      
      let updatedContent;
      
      // Use the appropriate regeneration function based on the part and whether reason is provided
      if (part === 'subject') {
        if (mode === 'cadence' && emailIndex !== null) {
          // For cadence mode, regenerate individual email
          if (reason) {
            updatedContent = await regenerateCadenceEmailEnhanced(
              emailIndex,
              currentContent,
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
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
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
              prospectInfo
            );
          }
        } else {
          // For 1:1 mode
          if (reason) {
            updatedContent = await regenerateSubjectEnhanced(
              currentContent,
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
              reason,
              researchDataToUse,
              companyName
            );
          } else {
            updatedContent = await regenerateSubject(
              currentContent,
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
            );
          }
        }
      } else if (part === 'emailBody') {
        if (mode === 'cadence' && emailIndex !== null) {
          // For cadence mode, regenerate individual email
          if (reason) {
            updatedContent = await regenerateCadenceEmailEnhanced(
              emailIndex,
              currentContent,
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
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
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
              prospectInfo
            );
          }
        } else {
          // For 1:1 mode
          if (reason) {
            updatedContent = await regenerateEmailBodyEnhanced(
              currentContent,
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
              reason,
              researchDataToUse,
              companyName
            );
          } else {
            updatedContent = await regenerateEmailBody(
              currentContent,
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
            );
          }
        }
      } else if (part === 'linkedin') {
        if (reason) {
          updatedContent = await regenerateLinkedInMessageEnhanced(
            currentContent,
            userPersona,
            tone,
            contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
            reason,
            researchDataToUse,
            companyName
          );
        } else {
          updatedContent = await regenerateLinkedInMessage(
            currentContent,
            userPersona,
            tone,
            contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
          );
        }
      } else if (part === 'fullEmail') {
        if (mode === 'cadence' && emailIndex !== null) {
          // For cadence mode, regenerate individual email
          if (reason) {
            updatedContent = await regenerateCadenceEmailEnhanced(
              emailIndex,
              currentContent,
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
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
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
              prospectInfo
            );
          }
        } else {
          // For 1:1 mode, regenerate both subject and body
          if (reason) {
            // Regenerate subject first with enhanced function
            const regeneratedSubject = await regenerateSubjectEnhanced(
              currentContent,
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
              reason,
              researchDataToUse,
              companyName
            );
            
            // Then regenerate body with enhanced function
            updatedContent = await regenerateEmailBodyEnhanced(
              {
                ...currentContent,
                versionA: {
                  ...currentContent.versionA,
                  subject: regeneratedSubject.versionA.subject
                }
              },
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
              reason,
              researchDataToUse,
              companyName
            );
            
            // Combine the results
            updatedContent = {
              ...updatedContent,
              versionA: {
                ...updatedContent.versionA,
                subject: regeneratedSubject.versionA.subject
              }
            };
          } else {
            const regeneratedSubject = await regenerateSubject(
              currentContent,
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
            );
            
            const regeneratedBody = await regenerateEmailBody(
              {
                ...currentContent,
                versionA: {
                  ...currentContent.versionA,
                  subject: regeneratedSubject.versionA.subject
                }
              },
              userPersona,
              tone,
              contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
            );
            
            // Combine the results
            updatedContent = {
              ...regeneratedBody,
              versionA: {
                ...regeneratedBody.versionA,
                subject: regeneratedSubject.versionA.subject
              }
            };
          }
        }
      }
      
      // Update the generated content with the regenerated content
      setGeneratedContent(updatedContent);
      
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
      // Use error handler to classify and handle the error
      const friendlyError = errorHandler.handleError(error, { 
        context: 'regeneration',
        part: part,
        emailIndex: emailIndex
      });
      
      outboundActions.setError(friendlyError.message);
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
    outboundActions.setCurrentPage('page1');
    // Don't reset custom research so we can show it again
  };
  
  // Handle logout
  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };
  
  // Settings handlers
  const handleUpdateSettings = (newSettings) => {
    console.log('handleUpdateSettings called with:', newSettings);
    
    // Save complete settings to localStorage
    localStorage.setItem('userSettings', JSON.stringify(newSettings));
    
    // Update AppContext persona if data actually changed to prevent loops
    const currentPersona = {
      name: userPersona.name,
      role: userPersona.role,
      company: userPersona.company,
      tone: userPersona.tone || 'Direct & Concise',
      targetRoles: userPersona.targetRoles || [],
      decisionPriorities: userPersona.decisionPriorities || [],
      valuePropositions: userPersona.valuePropositions || []
    };
    
    const newPersona = {
      name: newSettings.persona.name,
      role: newSettings.persona.role,
      company: newSettings.persona.company,
      tone: newSettings.toneAndModels.tone,
      targetRoles: newSettings.persona.targetRoles || [],
      decisionPriorities: newSettings.persona.decisionPriorities || [],
      valuePropositions: newSettings.persona.valuePropositions || []
    };
    
    // Only update if persona data actually changed
    if (JSON.stringify(currentPersona) !== JSON.stringify(newPersona)) {
      updateUserPersona(newPersona);
    }
    
    // Update models if they changed
    if (contentModel !== newSettings.toneAndModels.contentGenerationModel) {
      setContentModel(newSettings.toneAndModels.contentGenerationModel);
    }
    
    if (researchModel !== newSettings.toneAndModels.researchModel) {
      setResearchModel(newSettings.toneAndModels.researchModel);
    }
    
    // Force a re-render to ensure settings are reflected
    // This is safe because we're only updating when values actually change
    setForceUpdate(prev => prev + 1);
  };
  
  // History handlers
  const handleLoadResearchFromHistory = (historyItem) => {
    setCompanyName(historyItem.companyName);
    setResearchData(historyItem.researchData);
    
    // Load research criteria if available
    if (historyItem.researchCriteria) {
      // Update research criteria context instead of settings
      // Note: This would need to be integrated with your research criteria context
      console.log('Research criteria from history:', historyItem.researchCriteria);
    }
    
    // Mark as used
    const updatedHistory = researchHistory.map(item => 
      item.id === historyItem.id 
        ? { ...item, lastUsed: new Date().toISOString() }
        : item
    );
    setResearchHistory(updatedHistory);
    // Close history sidebar
    setShowHistory(false);
  };
  
  const handleDeleteHistoryItem = (itemId) => {
    const updatedHistory = researchHistory.filter(item => item.id !== itemId);
    setResearchHistory(updatedHistory);
  };
  
  const handleToggleSaveHistoryItem = (itemId) => {
    const updatedHistory = researchHistory.map(item => 
      item.id === itemId 
        ? { ...item, isSaved: !item.isSaved }
        : item
    );
    setResearchHistory(updatedHistory);
  };
  
  const handleRenameHistoryItem = (itemId, newCompanyName) => {
    const updatedHistory = researchHistory.map(item => 
      item.id === itemId 
        ? { ...item, companyName: newCompanyName }
        : item
    );
    setResearchHistory(updatedHistory);
  };
  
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

  // Manual save function for testing
  const manualSaveHistory = async () => {
    try {
      const testHistory = [
        {
          id: 'manual_' + Date.now(),
          companyName: 'Manual Test Company',
          timestamp: new Date().toISOString(),
          lastUsed: new Date().toISOString(),
          researchData: 'Manual test research data',
          generatedContent: { versionA: { subject: 'Manual Test Subject', emailBody: 'Manual Test Body', linkedin: 'Manual Test LinkedIn' } },
          researchCriteria: { businessContext: 'Manual test context' },
          isSaved: false
        }
      ];
      
      setResearchHistory(testHistory);
      console.log('Manual save completed - test history item created');
    } catch (e) {
      console.error('Manual save failed:', e);
    }
  };

  // Add research to history
  const addToResearchHistory = (companyName, researchData, generatedContent) => {
    try {
      // Create a clean history item with serializable data
      const newHistoryItem = {
        id: Date.now().toString(),
        companyName: companyName || 'Unknown Company',
        timestamp: new Date().toISOString(),
        lastUsed: new Date().toISOString(),
        researchData: researchData || '',
        generatedContent: generatedContent || { versionA: { subject: '', emailBody: '', linkedin: '' } },
        researchCriteria: researchCriteria || {},
        isSaved: false
      };
      
      console.log('Adding new history item:', newHistoryItem);
      
      const updatedHistory = [newHistoryItem, ...researchHistory];
      setResearchHistory(updatedHistory);
      
      // The useEffect will handle saving via storage manager
      console.log('History item added, triggering save via useEffect');
    } catch (error) {
      console.error('Error adding to research history:', error);
    }
  };
  
  // Handle Enter key for company name input
  const handleCompanyNameKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent form submission if inside a form
      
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
          outboundActions.setCurrentPage('page1');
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
              onClick={() => outboundActions.setCurrentPage('analytics')} 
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
              size="sm"
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 px-4"
            >
              Logout
            </Button>
          </div>
        </div>
        
        {outboundState.currentPage === 'page1' && (
          <>
            {/* Main Content Area */}
            <div className="flex-1 flex flex-col items-center justify-center p-4">
              <div className="max-w-xl w-full mx-auto">
                <h1 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent tracking-tight text-center">
                  OutboundGen
                </h1>
                <p className="text-xl text-gray-300 mb-8 leading-relaxed text-center">
                  AI-powered B2B outreach tool for sales professionals
                </p>
                
                {/* Company Input */}
                <div className="flex items-center gap-3 mb-6 w-full">
                  <div className="relative flex-1 min-w-[400px]">
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      onKeyDown={handleCompanyNameKeyDown}
                      className="w-full px-4 py-3 bg-[#1A1A1A] border border-white/10 rounded-full focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent shadow-inner placeholder-gray-400 transition-all duration-300 hover:border-white/20"
                      placeholder="Enter company name"
                    />
                  </div>
                  <Button
                    onClick={handleResearch}
                    disabled={!companyName.trim() || outboundState.isGenerating}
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
                
                {/* New 8-Field Research Criteria Interface */}
                {companyName && (
                  <div className="max-w-6xl w-full">
                    {/* Research Criteria Section */}
                    <div className="mb-8">
                      <ResearchCriteria
                        research={researchCriteria}
                        onChange={handleResearchCriteriaChange}
                        disabled={outboundState.isGenerating}
                        errors={researchErrors}
                      />
                    </div>
                    
                    {/* Persona Criteria Section */}
                    <div className="mb-8">
                      <PersonaCriteria
                        persona={personaCriteria}
                        onChange={handlePersonaCriteriaChange}
                        disabled={outboundState.isGenerating}
                        errors={personaErrors}
                      />
                    </div>
                    
                    {/* Generate Button */}
                    <div className="mt-6 flex justify-center">
                      <Button
                        onClick={handleGenerate}
                        disabled={outboundState.isGenerating || !isCriteriaValid()}
                        size="lg"
                        className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-8 py-3 text-lg font-semibold min-w-64 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {outboundState.isGenerating ? 'Generating...' : 'Generate'}
                      </Button>
                    </div>
                  </div>
                )}
                
                {/* Custom Research Display */}
                {outboundState.useCustomResearch && outboundState.customResearch && (
                  <div className="max-w-xl w-full">
                    <div className="bg-[#1A1A1A]/80 backdrop-blur-sm rounded-xl p-6 mb-6 border border-white/10 shadow-lg transition-all duration-300 hover:border-cyan-500/50">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold text-white">Pasted Research</h3>
                        <Button
                          onClick={() => setIsResearchEditMode(!isResearchEditMode)}
                          variant="outline"
                          size="sm"
                          className="hover:bg-[#2A2A2A] transition-colors duration-300"
                        >
                          {isResearchEditMode ? 'Preview' : 'Edit'}
                        </Button>
                      </div>
                      {isResearchEditMode ? (
                        <textarea
                          value={outboundState.customResearch}
                          onChange={(e) => outboundActions.setCustomResearch(e.target.value)}
                          className="w-full h-40 px-3 py-2 bg-[#1A1A1A] border border-white/10 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all duration-300"
                        />
                      ) : (
                        <div className="bg-[#1A1A1A] p-3 rounded-md text-sm whitespace-pre-line text-left research-data-container max-h-40 overflow-y-auto">
                          {outboundState.customResearch}
                        </div>
                      )}
                      
                      {/* Generate Button */}
                      <div className="mt-4 flex justify-center">
                        <Button
                          onClick={handleGenerate}
                          disabled={outboundState.isGenerating}
                          size="lg"
                          className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-8 py-3 text-lg font-semibold min-w-64 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {outboundState.isGenerating ? 'Generating...' : 'Generate'}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* AI Research Display */}
                {researchData && !outboundState.useCustomResearch && (
                  <div className="max-w-xl w-full">
                    <div className="bg-[#1A1A1A]/80 backdrop-blur-sm rounded-xl p-6 mb-6 border border-white/10 shadow-lg transition-all duration-300 hover:border-cyan-500/50">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold text-white">Research Data</h3>
                        <Button
                          onClick={() => setIsResearchEditMode(!isResearchEditMode)}
                          variant="outline"
                          size="sm"
                          className="hover:bg-[#2A2A2A] transition-colors duration-300"
                        >
                          {isResearchEditMode ? 'Preview' : 'Edit'}
                        </Button>
                      </div>
                      {isResearchEditMode ? (
                        <textarea
                          value={researchData}
                          onChange={(e) => setResearchData(e.target.value)}
                          className="w-full h-40 px-3 py-2 bg-[#1A1A1A] border border-white/10 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all duration-300"
                        />
                      ) : (
                        <div className="bg-[#1A1A1A] p-3 rounded-md text-sm whitespace-pre-line text-left research-data-container max-h-40 overflow-y-auto">
                          {researchData}
                        </div>
                      )}
                      
                      {/* Generate Button */}
                      <div className="mt-4 flex justify-center">
                        <Button
                          onClick={handleGenerate}
                          disabled={outboundState.isGenerating}
                          size="lg"
                          className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-8 py-3 text-lg font-semibold min-w-64 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {outboundState.isGenerating ? 'Generating...' : 'Generate'}
                        </Button>
                      </div>
                    </div>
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
                    onClick={() => outboundActions.setCurrentPage('page1')} 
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
      
      {/* Settings Page */}
      <SettingsPage 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        researchHistory={researchHistory}
        // Pass preset data to break circular dependency
        researchPresets={researchPresetsData}
        personaPresets={personaPresetsData}
      />
      
      {/* Mode Selection Dialog */}
      {showModeSelection && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-[#1A1A1A] border border-white/20 rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-white mb-2">Select Generation Mode</h3>
              <p className="text-gray-400 text-sm">Choose how you want to generate your outreach content</p>
            </div>
            
            <div className="space-y-3">
              {/* 1:1 Mode Button */}
              <button
                onClick={() => handleGenerateWithMode('1:1')}
                className="w-full p-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 group"
              >
                <div className="flex items-center justify-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold">1:1 Single Email</div>
                    <div className="text-xs text-white/80">Generate a single personalized email and LinkedIn message</div>
                  </div>
                </div>
              </button>
              
              {/* Cadence Mode Button */}
              <button
                onClick={() => handleGenerateWithMode('cadence')}
                className="w-full p-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 group"
              >
                <div className="flex items-center justify-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Send className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold">Cadence Sequence</div>
                    <div className="text-xs text-white/80">Generate a 6-email outreach sequence with follow-ups</div>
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
    <AppProvider>
      <ThemeProvider>
        <ResearchCriteriaProvider>
          <EmailCreationTool />     
          <Toaster />
        </ResearchCriteriaProvider>
      </ThemeProvider>
    </AppProvider>
  );
};

export default App;