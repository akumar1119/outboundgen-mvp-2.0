// src/App.jsx (fully updated)
"use client";
import React, { useState, useEffect } from 'react';
import { Mail, User, Building2, Target, Copy, RefreshCw, Send, Linkedin, FileText, Download, ToggleLeft, ToggleRight, List, Search, Menu, BarChart3, ArrowLeft, RotateCw, File as FileIcon, Phone } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card.jsx';
import { Badge } from './components/ui/badge.jsx';
import { Separator } from './components/ui/separator.jsx';
import ModelSelector, { ModelProvider } from './components/ui/ModelSelector.jsx';
import { API_ENDPOINTS, MODEL_NAMES } from './utils/sharedConstants.js';
import { AppProvider, useUserPersona, useOutboundgen, useAuth, useModel as useAppModel } from './context/AppContext.jsx';
import generateOptimizedOutreach, { regenerateSubject, regenerateEmailBody, regenerateLinkedInMessage, generateCadenceInOneCall } from './api/optimized_generation.js';
import { processResearch } from './api/research.js';
import apiCall from './utils/api.js';
// Import components
import Sidebar from './components/Sidebar.jsx';
import ToneSelector from './components/ToneSelector.jsx';
import PersonaEditor from './components/PersonaEditor.jsx';
import OutputViewer from './components/OutputViewer.jsx';
import BatchProcessor from './components/BatchProcessor.jsx';
import AnalyticsDashboardPage from './components/AnalyticsDashboardPage.jsx';
import PasteResearchDialog from './components/PasteResearchDialog.jsx';
// Import utilities
import apiTracker from './utils/apiCostTracker.js';
import errorHandler from './utils/errorHandler.js';
// Temporary feature flag
const USE_OPTIMIZED_GENERATOR = true;
// Flag to toggle between real API calls and dummy data for testing
const USE_DUMMY_DATA = false;
// Helper functions for basic extraction
function extractSubject(response) {
  if (!response || typeof response !== 'string') {
    return "Following up on our conversation";
  }
  
  // Clean the response first
  const cleaned = response.replace(/```(?:json)?\s*[\s\S]*?```/g, '');
  
  // Look for a subject line
  const subjectMatch = cleaned.match(/Subject:\s*(.+)/i);
  if (subjectMatch && subjectMatch[1].length < 100) {
    return subjectMatch[1].trim();
  }
  
  // Try to extract from JSON
  try {
    const jsonMatch = cleaned.match(/\{[\s\S]*?\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.subject) {
        return parsed.subject;
      }
    }
  } catch (e) {
    // Ignore JSON parsing errors
  }
  
  // If no clear subject found, return default
  return "Following up on our conversation";
}
function extractEmailBody(response) {
  if (!response || typeof response !== 'string') {
    return "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?";
  }
  
  // Clean the response first
  const cleaned = response.replace(/```(?:json)?\s*[\s\S]*?```/g, '');
  
  // Try to extract from JSON first
  try {
    const jsonMatch = cleaned.match(/\{[\s\S]*?\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.emailBody) {
        return parsed.emailBody;
      }
    }
  } catch (e) {
    // Ignore JSON parsing errors
  }
  
  // If we can't extract structured data, just return the cleaned content
  return cleaned;
}
// Email formatting function
const formatEmailBody = (emailBody) => {
  if (!emailBody) return null;
  
  return emailBody.split('\n\n').map((paragraph, index) => (
    <p key={index} className="mb-4 last:mb-0">
      {paragraph.trim()}
    </p>
  ));
};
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
// Simple fallback content generator
function getFallbackContent(companyName) {
  const name = companyName || "your company";
  return {
    subject: `Following up with ${name}`,
    emailBody: `Hi there,\n\nI wanted to reach out regarding potential opportunities for collaboration between our companies.\n\nWould you be available for a brief call this week?`,
    linkedin: `Hi, I noticed ${name}'s recent growth. Would you be open to a brief discussion about potential opportunities?`,
    success: false
  };
}
// Simple helper to generate a basic subject
function generateSimpleSubject(companyName) {
  if (!companyName) return "Following up on our conversation";
  return `Following up with ${companyName}`;
}
// Simple helper to generate a basic LinkedIn message
function generateSimpleLinkedIn(companyName) {
  const name = companyName || "your company";
  return `Hi, I noticed ${name}'s recent growth. Would you be open to a brief discussion about potential opportunities?`;
}
const EmailCreationTool = () => {
  const { state: outboundState, actions: outboundActions } = useOutboundgen();
  const { userPersona, actions: personaActions } = useUserPersona();
  const { researchModel, contentModel, setResearchModel, setContentModel } = useAppModel();
  const { logout } = useAuth();
  
  // Get tone from context instead of local state
  const tone = userPersona.tone;
  const setTone = personaActions.setTone;
  const updateUserPersona = personaActions.updateUserPersona;
  const saveUserPersona = personaActions.saveUserPersona;
  
  // Page 1 state
  const [companyName, setCompanyName] = useState('');
  const [researchData, setResearchData] = useState('');
  const [isResearchEditMode, setIsResearchEditMode] = useState(false);
  const [mode, setMode] = useState('1:1');
  
  // Research history state
  const [researchHistory, setResearchHistory] = useState([]);
  
  // New state for sidebar - optimized to prevent infinite loops
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // New state for paste research dialog
  const [showPasteResearchDialog, setShowPasteResearchDialog] = useState(false);
  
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
  
  // Research criteria (supply chain focused)
  const [researchCriteria, setResearchCriteria] = useState({
    industryFocus: '',
    businessFunction: '',
    painPointCategories: '',
    technologyStack: '',
    geographicFocus: '',
    keyMetrics: '',
    recentDevelopments: '',
    competitiveLandscape: ''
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
  
  // Load research history from localStorage on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('researchHistory');
    if (savedHistory) {
      try {
        setResearchHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.error('Error parsing research history:', error);
      }
    }
  }, []);
  
  // Save research history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('researchHistory', JSON.stringify(researchHistory));
  }, [researchHistory]);
  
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
      console.log('USE_DUMMY_DATA flag:', USE_DUMMY_DATA);
      console.log('Research model:', researchModel);
      
      let rawResearchData;
      
      if (USE_DUMMY_DATA) {
        // Use dummy data for testing
        console.log('Using dummy research data for:', companyName);
        rawResearchData = `# ${companyName} - Company Research
## Company Overview
- **Business Type & Revenue Model**: SaaS platform for supply chain management
- **Headquarters**: San Francisco, CA
- **Employee Count**: 250-500
- **Annual Revenue**: $50M-$100M
- **Industry/Sub-sector**: Supply Chain Technology
- **Business Model**: B2B, subscription-based
## Current Challenges
- **Operational Inefficiencies**: Manual order processing causing delays
- **Manual Process Indicators**: Spreadsheets for tracking orders
- **Scalability Barriers**: Unable to handle increased order volume
- **Regulatory Pressures**: Compliance with industry regulations
- **EDI/Integration Pain Points**: Lack of integration with trading partners
## Recent News & Developments
- **M&A Activity**: None
- **Product Launches**: New analytics dashboard released
- **Partnerships**: Partnership with major logistics provider
- **Leadership Changes**: New CTO appointed
- **Tech Investments**: Investment in cloud infrastructure
## Technology Stack
- **ERP System**: Legacy on-premise system
- **Supply Chain Tools**: Custom built solution
- **Legacy Systems**: Multiple outdated systems
- **Integration Gaps**: No EDI capabilities
## EDI/Integration Pain Points
- **Order Processing Issues**: Manual entry required
- **Visibility Problems**: No real-time tracking
- **Manual Workarounds**: Employees using spreadsheets
- **Partner Onboarding**: Difficult to integrate new partners
- **Compliance Difficulties**: Manual compliance checks
## Research Notes
- **Key Insights**: Company struggling with manual processes
- **Opportunity Areas**: EDI integration, automation
- **Decision Maker Context**: CIO focused on digital transformation`;
      } else {
        // Use the new consolidated research processing
        console.log('Using consolidated research processing');
        const researchResult = await processResearch(
          companyName.trim(),
          researchCriteria,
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
      
      // Add to research history
      const newResearch = {
        id: Date.now(),
        companyName,
        data: rawResearchData,
        timestamp: new Date().toISOString()
      };
      
      setResearchHistory(prev => [newResearch, ...prev.slice(0, 4)]);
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
  
  // Load research from history
  const loadResearchFromHistory = (research) => {
    setCompanyName(research.companyName);
    setResearchData(research.data);
    // Reset custom research when loading AI research from history
    outboundActions.setUseCustomResearch(false);
    outboundActions.setCustomResearch(null);
    setCachedSummary(null);
  };
  
  // Handle generate button click - SIMPLIFIED LEGACY APPROACH WITH VALIDATION
  const handleGenerate = async () => {
    const startTime = Date.now();
    let success = false;
    let tokensUsed = 0;
    
    try {
      // Check if we have either regular research or custom research
      const hasResearch = researchData || outboundState.customResearch;
      
      if (!hasResearch) {
        outboundActions.setError('Please complete company research first or paste custom research');
        return;
      }
      
      // Debug logging for persona data
      console.log('=== Persona Debug ===');
      console.log('User Persona:', userPersona);
      console.log('Research Criteria:', researchCriteria);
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
      if (mode === '1:1') {
        // Generate single version content for 1:1 mode
        let singleContent;
        
        if (USE_DUMMY_DATA) {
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
            if (USE_OPTIMIZED_GENERATOR) {
              response = await generateOptimizedOutreach(
                researchDataToUse, // research data from AI or custom
                prospectInfo,      // prospect information
                userPersona,       // persona data from sidebar
                tone,              // tone from sidebar
                contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
                researchCriteria   // <-- Add this parameter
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
          if (USE_DUMMY_DATA) {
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
            
            if (USE_OPTIMIZED_GENERATOR) {
              cadenceContent = await generateCadenceInOneCall(
                researchDataToUse,
                prospectInfo,
                userPersona,
                tone,
                contentModel || 'meta-llama/llama-3.3-70b-instruct:free',
                researchCriteria   // <-- Add this parameter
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
        `System: Legacy`,
        success ? 'color: #4ade80' : 'color: #f87171'
      );
    }
  };
  
  // Reset function to go back to page1
  const handleReset = () => {
    outboundActions.setCurrentPage('page1');
    // Reset to safe structure instead of null
    setGeneratedContent({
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
    outboundActions.setUseCustomResearch(false);
    outboundActions.setCustomResearch(null);
    setCachedSummary(null);
  };
  
  // Toggle sidebar - optimized to prevent infinite loops
  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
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
  
  // Handle regeneration with loading state - SIMPLIFIED LEGACY APPROACH
  const handleRegenerate = async (part, emailIndex = null) => {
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
    
    // Check if we have cached summary for hybrid regeneration
    if (!cachedSummary) {
      outboundActions.setError('Cached summary not available. Please generate new content first.');
      return;
    }
    
    try {
      setIsRegenerating(true);
      setRegeneratingPart(`${part}-${emailIndex || 'main'}`);
      outboundActions.setError(null);
      
      // Use hybrid regeneration approach
      if (USE_OPTIMIZED_GENERATOR && cachedSummary) {
        console.log('Using hybrid regeneration approach with cached summary');
        
        // Prepare current content for regeneration
        const currentContent = {
          ...generatedContent.versionA,
          cachedSummary: cachedSummary
        };
        
        let newContent;
        
        // Use the appropriate regeneration function based on the part
        if (part === 'subject') {
          newContent = await regenerateSubject(
            currentContent,
            userPersona,
            tone,
            contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
          );
          
          // Update the generated content with the new subject
          setGeneratedContent(prev => {
            // Ensure prev has a safe structure
            if (!prev || !prev.versionA) {
              console.warn('Previous state was invalid, creating safe structure');
              prev = {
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
              };
            }
            
            const updatedContent = { ...prev };
            
            // For cadence mode, we need to update the specific email in the cadence array
            if (mode === 'cadence' && emailIndex !== null) {
              // Ensure cadence array exists and has enough elements
              const cadenceArray = [...(updatedContent.versionA.cadence || Array(7).fill({ subject: '', body: '', title: '', description: '' }))];
              
              // Ensure the email at emailIndex exists
              if (!cadenceArray[emailIndex]) {
                cadenceArray[emailIndex] = { subject: '', body: '', title: '', description: '' };
              }
              
              cadenceArray[emailIndex] = {
                ...cadenceArray[emailIndex],
                subject: newContent
              };
              updatedContent.versionA = {
                ...updatedContent.versionA,
                cadence: cadenceArray
              };
            } else {
              // For 1:1 mode or initial email in cadence mode
              updatedContent.versionA = {
                ...updatedContent.versionA,
                subject: newContent
              };
            }
            
            return updatedContent;
          });
        } else if (part === 'emailBody') {
          newContent = await regenerateEmailBody(
            currentContent,
            userPersona,
            tone,
            contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
          );
          
          // Add greeting to regenerated email body
          const emailBodyWithGreeting = addGreetingToEmail(
            newContent,
            cachedSummary.contact?.name || 'there'
          );
          
          // Update the generated content with the new email body
          setGeneratedContent(prev => {
            // Ensure prev has a safe structure
            if (!prev || !prev.versionA) {
              console.warn('Previous state was invalid, creating safe structure');
              prev = {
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
              };
            }
            
            const updatedContent = { ...prev };
            
            // For cadence mode, we need to update the specific email in the cadence array
            if (mode === 'cadence' && emailIndex !== null) {
              // Ensure cadence array exists and has enough elements
              const cadenceArray = [...(updatedContent.versionA.cadence || Array(7).fill({ subject: '', body: '', title: '', description: '' }))];
              
              // Ensure the email at emailIndex exists
              if (!cadenceArray[emailIndex]) {
                cadenceArray[emailIndex] = { subject: '', body: '', title: '', description: '' };
              }
              
              cadenceArray[emailIndex] = {
                ...cadenceArray[emailIndex],
                body: emailBodyWithGreeting
              };
              updatedContent.versionA = {
                ...updatedContent.versionA,
                cadence: cadenceArray
              };
            } else {
              // For 1:1 mode or initial email in cadence mode
              updatedContent.versionA = {
                ...updatedContent.versionA,
                emailBody: emailBodyWithGreeting
              };
            }
            
            return updatedContent;
          });
        } else if (part === 'linkedin') {
          newContent = await regenerateLinkedInMessage(
            currentContent,
            userPersona,
            tone,
            contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
          );
          
          // Add greeting to regenerated LinkedIn message
          const linkedinWithGreeting = addGreetingToLinkedIn(
            newContent,
            cachedSummary.contact?.name || 'there'
          );
          
          // Update the generated content with the new LinkedIn message
          setGeneratedContent(prev => {
            // Ensure prev has a safe structure
            if (!prev || !prev.versionA) {
              console.warn('Previous state was invalid, creating safe structure');
              prev = {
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
              };
            }
            
            const updatedContent = { ...prev };
            updatedContent.versionA = {
              ...updatedContent.versionA,
              linkedin: linkedinWithGreeting
            };
            
            return updatedContent;
          });
        } else if (part === 'fullEmail') {
          // For full email, regenerate both subject and body
          const newSubject = await regenerateSubject(
            currentContent,
            userPersona,
            tone,
            contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
          );
          
          const newEmailBody = await regenerateEmailBody(
            currentContent,
            userPersona,
            tone,
            contentModel || 'meta-llama/llama-3.3-70b-instruct:free'
          );
          
          // Add greeting to regenerated email body
          const emailBodyWithGreeting = addGreetingToEmail(
            newEmailBody,
            cachedSummary.contact?.name || 'there'
          );
          
          // Update the generated content with both new subject and body
          setGeneratedContent(prev => {
            // Ensure prev has a safe structure
            if (!prev || !prev.versionA) {
              console.warn('Previous state was invalid, creating safe structure');
              prev = {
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
              };
            }
            
            const updatedContent = { ...prev };
            
            // For cadence mode, we need to update the specific email in the cadence array
            if (mode === 'cadence' && emailIndex !== null) {
              // Ensure cadence array exists and has enough elements
              const cadenceArray = [...(updatedContent.versionA.cadence || Array(7).fill({ subject: '', body: '', title: '', description: '' }))];
              
              // Ensure the email at emailIndex exists
              if (!cadenceArray[emailIndex]) {
                cadenceArray[emailIndex] = { subject: '', body: '', title: '', description: '' };
              }
              
              cadenceArray[emailIndex] = {
                ...cadenceArray[emailIndex],
                subject: newSubject,
                body: emailBodyWithGreeting
              };
              updatedContent.versionA = {
                ...updatedContent.versionA,
                cadence: cadenceArray
              };
            } else {
              // For 1:1 mode or initial email in cadence mode
              updatedContent.versionA = {
                ...updatedContent.versionA,
                subject: newSubject,
                emailBody: emailBodyWithGreeting
              };
            }
            
            return updatedContent;
          });
        }
      } else {
        // Use original regeneration logic - SIMPLIFIED LEGACY APPROACH
        const newContent = await regenerateSpecificPart(part, emailIndex);
        
        // Update the generated content with the new part
        setGeneratedContent(prev => {
          // Ensure prev has a safe structure
          if (!prev || !prev.versionA) {
            console.warn('Previous state was invalid, creating safe structure');
            prev = {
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
            };
          }
          
          const updatedContent = { ...prev };
          
          if (part === 'subject' || part === 'emailBody') {
            // For cadence mode, we need to update the specific email in the cadence array
            if (mode === 'cadence' && emailIndex !== null) {
              // Ensure cadence array exists and has enough elements
              const cadenceArray = [...(updatedContent.versionA.cadence || Array(7).fill({ subject: '', body: '', title: '', description: '' }))];
              
              // Ensure the email at emailIndex exists
              if (!cadenceArray[emailIndex]) {
                cadenceArray[emailIndex] = { subject: '', body: '', title: '', description: '' };
              }
              
              cadenceArray[emailIndex] = {
                ...cadenceArray[emailIndex],
                [part === 'subject' ? 'subject' : 'body']: newContent
              };
              updatedContent.versionA = {
                ...updatedContent.versionA,
                cadence: cadenceArray
              };
            } else {
              // For 1:1 mode or initial email in cadence mode
              if (part === 'subject') {
                updatedContent.versionA = {
                  ...updatedContent.versionA,
                  subject: newContent
                };
              } else {
                updatedContent.versionA = {
                  ...updatedContent.versionA,
                  emailBody: newContent
                };
              }
            }
          } else if (part === 'linkedin') {
            // For LinkedIn, just update the linkedin property
            updatedContent.versionA = {
              ...updatedContent.versionA,
              linkedin: newContent
            };
          } else if (part === 'fullEmail') {
            // For full email, update both subject and body
            if (mode === 'cadence' && emailIndex !== null) {
              // Ensure cadence array exists and has enough elements
              const cadenceArray = [...(updatedContent.versionA.cadence || Array(7).fill({ subject: '', body: '', title: '', description: '' }))];
              
              // Ensure the email at emailIndex exists
              if (!cadenceArray[emailIndex]) {
                cadenceArray[emailIndex] = { subject: '', body: '', title: '', description: '' };
              }
              
              cadenceArray[emailIndex] = {
                ...cadenceArray[emailIndex],
                subject: newContent.subject,
                body: newContent.emailBody
              };
              updatedContent.versionA = {
                ...updatedContent.versionA,
                cadence: cadenceArray
              };
            } else {
              // For 1:1 mode or initial email in cadence mode
              updatedContent.versionA = {
                ...updatedContent.versionA,
                subject: newContent.subject,
                emailBody: newContent.emailBody
              };
            }
          }
          
          return updatedContent;
        });
      }
      
      // Update regeneration count
      setRegenerationCounts(prev => ({
        ...prev,
        [part]: prev[part] + 1
      }));
      
      outboundActions.setError(`Successfully regenerated ${part} for ${emailIndex !== null ? `Email ${emailIndex + 1}` : 'main email'}`);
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
  
  // Add greeting to email body
  const addGreetingToEmail = (emailBody, contactName) => {
    if (!emailBody || typeof emailBody !== 'string') return emailBody;
    
    // Extract first name from contact name
    const firstName = contactName ? contactName.split(' ')[0] : 'there';
    
    // Check if the email already starts with a greeting
    const greetingRegex = /^Hi\s+[A-Za-z]+,?\s*\n/i;
    if (greetingRegex.test(emailBody)) {
      return emailBody;
    }
    
    // Add greeting with empty line after it
    return `Hi ${firstName},\n\n${emailBody}`;
  };
  
  // Add greeting to LinkedIn message
  const addGreetingToLinkedIn = (linkedinMessage, contactName) => {
    if (!linkedinMessage || typeof linkedinMessage !== 'string') return linkedinMessage;
    
    // Extract first name from contact name
    const firstName = contactName ? contactName.split(' ')[0] : 'there';
    
    // Check if the message already starts with a greeting
    const greetingRegex = /^Hi\s+[A-Za-z]+,?\s*/i;
    if (greetingRegex.test(linkedinMessage)) {
      return linkedinMessage;
    }
    
    // Add greeting with space after it
    return `Hi ${firstName}, ${linkedinMessage}`;
  };
  
  // Handle regeneration of specific parts - SIMPLIFIED LEGACY APPROACH
  const regenerateSpecificPart = async (part, emailIndex = null) => {
    try {
      console.log(`Regenerating ${part} for ${emailIndex !== null ? `Email ${emailIndex + 1}` : 'main email'}`);
      
      // Get the current content
      const currentContent = generatedContent.versionA;
      
      // Build a focused prompt for specific part regeneration
      let prompt = '';
      let parseFunction;
      
      if (part === 'subject') {
        // For cadence mode, we need to specify which email we're regenerating
        const emailType = emailIndex !== null ? `Email ${emailIndex + 1}` : 'Initial email';
        const currentSubject = emailIndex !== null ? 
          (currentContent.cadence[emailIndex]?.subject || '') : 
          (currentContent.subject || '');
        
        prompt = `
**TASK:** Generate a different subject line for a cold outreach email
**CURRENT SUBJECT:** ${currentSubject}
**TARGET:** ${companyName}
**TONE:** ${tone}
**EMAIL TYPE:** ${emailType}
**REQUIREMENTS:**
- Create a completely different subject line (2-4 words)
- Make it sound like an internal note, not marketing
- Keep it neutral, direct, and human
**OUTPUT FORMAT:**
Respond with ONLY the new subject line text, no quotes, no additional text or explanation.
`;
        parseFunction = (response) => response ? response.trim() : "Following up on our conversation";
      } else if (part === 'emailBody') {
        // For cadence mode, we need to specify which email we're regenerating
        const emailType = emailIndex !== null ? `Email ${emailIndex + 1}` : 'Initial email';
        
        // Get the current email body for regeneration reference
        let currentEmailBody = currentContent.emailBody;
        if (mode === 'cadence' && emailIndex !== null) {
          // For cadence mode, get the specific email body from the cadence array
          const cadenceEmail = (currentContent.cadence || [])[emailIndex];
          currentEmailBody = cadenceEmail ? cadenceEmail.body : '';
        }
        
        prompt = `
**TASK:** Rewrite this email body with a different approach
**CURRENT EMAIL:** ${currentEmailBody}
**TARGET:** ${companyName}
**TONE:** ${tone}
**EMAIL TYPE:** ${emailType}
**REQUIREMENTS:**
- Keep the same 2-3 paragraph structure
- Maintain under 150 word count
- Use active voice and eliminate filler words
- Make it sound human, not AI-generated
- IMPORTANT: This should be a different version of the same email, NOT a follow-up email
**OUTPUT FORMAT:**
Respond with ONLY the new email body text with exactly 2-3 paragraphs separated by double line breaks.
`;
        parseFunction = (response) => response ? response.trim() : "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?";
      } else if (part === 'linkedin') {
        const currentLinkedIn = currentContent.linkedin || '';
        prompt = `
**TASK:** Rewrite this LinkedIn connection message with a different approach
**CURRENT MESSAGE:** ${currentLinkedIn}
**TARGET:** ${companyName}
**TONE:** ${tone}
**REQUIREMENTS:**
- Keep it to 50-70 words
- Professional but conversational tone
- Reference the company specifically
- Clear connection request purpose
- Sound human, not AI-generated
**OUTPUT FORMAT:**
Respond with ONLY the new LinkedIn message text, no additional text or explanation.
`;
        parseFunction = (response) => response ? response.trim() : "Hi, I noticed your company is expanding. Our solution has helped similar companies achieve significant results. Would you be open to a discussion?";
      } else if (part === 'fullEmail') {
        // For full email regeneration
        const emailType = emailIndex !== null ? `Email ${emailIndex + 1}` : 'Initial email';
        
        // Get the current email body for regeneration reference
        let currentEmailBody = currentContent.emailBody;
        if (mode === 'cadence' && emailIndex !== null) {
          // For cadence mode, get the specific email body from the cadence array
          const cadenceEmail = (currentContent.cadence || [])[emailIndex];
          currentEmailBody = cadenceEmail ? cadenceEmail.body : '';
        }
        
        const currentSubject = emailIndex !== null ? 
          (currentContent.cadence[emailIndex]?.subject || '') : 
          (currentContent.subject || '');
        
        prompt = `
**TASK:** Generate a completely new cold outreach email
**CURRENT EMAIL:** ${currentEmailBody}
**CURRENT SUBJECT:** ${currentSubject}
**TARGET:** ${companyName}
**TONE:** ${tone}
**EMAIL TYPE:** ${emailType}
**REQUIREMENTS:**
- Create a completely new email with a different approach
- Keep the same 2-3 paragraph structure
- Maintain under 150 word count
- Use active voice and eliminate filler words
- Make it sound human, not AI-generated
**OUTPUT FORMAT:**
Respond with a JSON object with "subject" and "emailBody" fields. No additional text or explanation.
{
  "subject": "Your subject line here (2-4 words)",
  "emailBody": "Your email body here with exactly 2-3 paragraphs separated by double line breaks"
}
`;
        parseFunction = (response) => {
          // For full email, we need to parse both subject and body
          try {
            // Clean the response first
            const cleaned = response.replace(/```(?:json)?\s*|\s*```/g, '');
            const parsed = JSON.parse(cleaned);
            return {
              subject: parsed.subject || "Following up on our conversation",
              emailBody: parsed.emailBody || "Hi there,\n\nI wanted to follow up on our previous conversation. Our solution can help address your challenges effectively.\n\nWould you be available for a call this week?"
            };
          } catch (e) {
            // If parsing fails, extract subject and body separately
            const subjectMatch = response.match(/Subject:\s*(.+)/i);
            const bodyMatch = response.match(/Body:\s*([\s\S]+)/i);
            
            return {
              subject: subjectMatch ? subjectMatch[1].trim() : "Following up on our conversation",
              emailBody: bodyMatch ? bodyMatch[1].trim() : response
            };
          }
        };
      }
      
      let content;
      
      if (USE_DUMMY_DATA) {
        // Use dummy content for regeneration
        console.log('Using dummy content for regeneration');
        const dummyContent = {
          subject: `New Subject for ${companyName}`,
          emailBody: `Hi there,\n\nThis is a regenerated email body for ${companyName}. Our solution addresses their key challenges and provides clear value.\n\nWould you be available for a call this week?`,
          linkedin: `Hi, I noticed ${companyName} is expanding its operations. Our solution has helped similar companies achieve significant results. Would you be open to a discussion?`
        };
        
        content = dummyContent[part];
      } else {
        // Use real API call for regeneration
        console.log('Making real API call for regeneration...');
        console.log('Prompt:', prompt);
        console.log('Model:', contentModel);
        
        const response = await apiCall(API_ENDPOINTS.GENERATE, {
          method: 'POST',
          body: {
            prompt,
            model: contentModel || MODEL_NAMES.CONTENT_GENERATION,
            maxTokens: part === 'fullEmail' ? 1000 : 500
          }
        });
        console.log('API response received:', response);
        console.log('Response content:', response.content);
        // Check if response has content
        if (!response || !response.content) {
          throw new Error('No content received from regeneration API');
        }
        // Parse the response using the appropriate function
        content = parseFunction(response.content);
        console.log('Parsed content:', content);
      }
      
      if (!content || (typeof content === 'string' && content.trim() === '') || 
          (typeof content === 'object' && (!content.subject || !content.emailBody))) {
        throw new Error('No valid content received from regeneration API');
      }
      
      return content;
    } catch (error) {
      console.error(`Error regenerating ${part}:`, error);
      
      // Return fallback content
      const fallbackContent = {
        subject: `Follow-up: ${companyName} Opportunity`,
        emailBody: `Hi there,\n\nFollowing up on our previous conversation about ${companyName}'s challenges. Our solution can help address these issues effectively.\n\nWould you be available for a call this week?`,
        linkedin: `Hi, I noticed ${companyName} is expanding its operations. Our solution has helped similar companies achieve great results. Would you be open to a discussion?`
      };
      
      return part === 'fullEmail' ? 
        { subject: fallbackContent.subject, emailBody: fallbackContent.emailBody } : 
        fallbackContent[part];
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
      
      {/* Sidebar Overlay - optimized to prevent infinite loops */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300"
          onClick={toggleSidebar}
        />
      )}
      
      {/* Sidebar - optimized to prevent infinite loops */}
      {sidebarOpen && (
        <Sidebar 
          onToggle={toggleSidebar}
          companyName={companyName}
          setCompanyName={setCompanyName}
          researchData={researchData}
          setResearchData={setResearchData}
          isResearchEditMode={isResearchEditMode}
          setIsResearchEditMode={setIsResearchEditMode}
          researchHistory={researchHistory}
          loadResearchFromHistory={loadResearchFromHistory}
          userPersona={userPersona}
          updateUserPersona={updateUserPersona}
          tone={tone}
          setTone={setTone}
          mode={mode}
          setMode={setMode}
          researchModel={researchModel}
          setResearchModel={setResearchModel}
          contentModel={contentModel}
          setContentModel={setContentModel}
          onResearch={handleResearch}
          onGenerate={handleGenerate}
          isGenerating={outboundState.isGenerating}
          error={outboundState.error}
          researchCriteria={researchCriteria}
          setResearchCriteria={setResearchCriteria}
        />
      )}
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navigation Bar - optimized to prevent infinite loops */}
        <div className="flex justify-between items-center p-4 border-b border-white/10 bg-[#0E0E0E]/80 backdrop-blur-sm">
          <div className="flex items-center space-x-2">
            <Button 
              onClick={toggleSidebar} 
              variant="ghost" 
              size="sm" 
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0"
            >
              <Menu size={20} />
            </Button>
            <Button 
              onClick={() => outboundActions.setCurrentPage('analytics')} 
              variant="ghost" 
              size="sm"
              className={`bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 active:translate-y-0 ${outboundState.currentPage === 'analytics' ? 'from-cyan-600 to-blue-600' : ''}`}
            >
              <BarChart3 size={20} className="mr-2" />
              Analytics Dashboard
            </Button>
          </div>
          
          {/* Navigation items with Paste Research button */}
          <div className="flex items-center space-x-16">
            <Button 
              onClick={() => setShowPasteResearchDialog(true)}
              variant="ghost"
              size="sm"
              className="text-cyan-400 hover:text-cyan-300 flex items-center gap-2 transition-colors duration-300 -mr-8"
            >
              <FileIcon size={16} />
              Paste Research
            </Button>
            <ModelSelector type="content" />
            <Button 
              onClick={handleLogout}
              variant="ghost"
              size="sm"
              className="text-red-400 hover:text-red-300 hover:bg-[#2A2A2A] transition-colors duration-300"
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
    </div>
  );
};
// Wrap the component with both providers
const App = () => {
  return (
    <AppProvider>
      <EmailCreationTool />     
    </AppProvider>
  );
};
export default App;