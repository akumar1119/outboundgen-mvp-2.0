// src/components/Sidebar.jsx (updated to use global research criteria state)

"use client";
import React, { useState, useEffect, useRef } from 'react';
import { X, Settings, User, Target, FileText, BarChart3, Users, Save, Trash2, Plus, ChevronDown, ChevronRight, Info, GripVertical, RefreshCw, Edit } from 'lucide-react';
import { Button } from './ui/button.jsx';
import { Separator } from './ui/separator.jsx';
import ToneSelector from './ToneSelector.jsx';
import PersonaEditor from './PersonaEditor.jsx';
import ModelSelector from './ui/ModelSelector.jsx';
import { useUnifiedPresets } from '../hooks/useUnifiedPresets.js';
import { useAppContext } from '../context/AppContext.jsx';

const Sidebar = ({ 
  onToggle, 
  companyName, 
  setCompanyName, 
  researchData, 
  setResearchData, 
  isResearchEditMode, 
  setIsResearchEditMode, 
  researchHistory, 
  loadResearchFromHistory, 
  userPersona, 
  updateUserPersona, 
  tone, 
  setTone, 
  mode, 
  setMode, 
  researchModel, 
  setResearchModel,
  contentModel,
  setContentModel,
  onResearch, 
  onGenerate, 
  isGenerating, 
  error
}) => {
  const [expandedSections, setExpandedSections] = useState({
    researchCriteria: false,
    persona: false,
    toneStyle: false
  });
  
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef(null);

  // Track if component is mounted to prevent state updates after unmount
  const isMountedRef = useRef(true);
  
  // Use unified preset system
  const {
    researchPresets,
    personaPresets,
    saveResearchPreset,
    savePersonaPreset,
    handleLoadResearchPreset,
    handleLoadPersonaPreset,
    handleDeleteResearchPreset: unifiedDeleteResearchPreset,
    handleDeletePersonaPreset: unifiedDeletePersonaPreset,
    getLastUsedResearchPreset,
    getLastUsedPersonaPreset,
    updatePersonaPreset,
    setLastUsedResearchPreset,
    setLastUsedPersonaPreset
  } = useUnifiedPresets();
  
  // Get selected preset IDs from last used presets
  const lastUsedResearch = getLastUsedResearchPreset();
  const lastUsedPersona = getLastUsedPersonaPreset();
  const selectedResearchPresetId = lastUsedResearch?.id || null;
  const selectedPersonaPresetId = lastUsedPersona?.id || null;
  
  const [newResearchPresetName, setNewResearchPresetName] = useState('');
  const [newPersonaPresetName, setNewPersonaPresetName] = useState('');
  
  // Use global research criteria state and actions
  const { 
    state: { researchCriteria, userPersona },
    actions: { updateUserPersona, setResearchCriteria }
  } = useAppContext();
  
  useEffect(() => {
    // Set up mounted ref
    isMountedRef.current = true;
    
    // Cleanup function to set mounted ref to false
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  
  useEffect(() => {
    if (isMountedRef.current) {
      try {
        localStorage.setItem('sidebarExpandedSections', JSON.stringify(expandedSections));
      } catch (error) {
        console.error('Error saving expanded sections:', error);
      }
    }
  }, [expandedSections]);
  
  useEffect(() => {
    if (isMountedRef.current) {
      try {
        localStorage.setItem('sidebarWidth', sidebarWidth.toString());
      } catch (error) {
        console.error('Error saving sidebar width:', error);
      }
    }
  }, [sidebarWidth]);
  
  const startResizing = (e) => {
    setIsResizing(true);
    e.preventDefault();
  };
  
  const stopResizing = () => {
    setIsResizing(false);
  };
  
  const resize = (e) => {
    if (isResizing) {
      const newWidth = e.clientX;
      if (newWidth > 250 && newWidth < 600) {
        setSidebarWidth(newWidth);
      }
    }
  };
  
  useEffect(() => {
    window.addEventListener('mousemove', resize);
    window.addEventListener('mouseup', stopResizing);
    
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing]);
  
  const toggleSection = (section) => {
    if (isMountedRef.current) {
      setExpandedSections(prev => ({
        ...prev,
        [section]: !prev[section]
      }));
    }
  };
  
  // FIXED: Handle research criteria changes using global state
  const handleCriteriaChange = (field, value) => {
    console.log('=== Research Criteria Debug ===');
    console.log(`Field changed: ${field}, New value: ${value}`);
    console.log('Current research criteria before change:', researchCriteria);
    
    // When a field is changed, clear the selected preset
    // This indicates the user is manually editing the data
    if (selectedResearchPresetId) {
      setLastUsedResearchPreset(null);
    }
    
    const newCriteria = { ...researchCriteria, [field]: value };
    setResearchCriteria(newCriteria); // FIXED: Use global setResearchCriteria
    
    console.log('Research criteria after change:', newCriteria);
  };
  
  const handleSaveResearchPreset = () => {
    if (!newResearchPresetName.trim()) {
      alert('Please enter a name for your preset');
      return;
    }
    
    try {
      saveResearchPreset(newResearchPresetName, researchCriteria);
      setNewResearchPresetName('');
      alert('Research preset saved successfully!');
    } catch (error) {
      if (error.message === 'A preset with this name already exists') {
        alert('A preset with this name already exists. Please choose a different name.');
      } else {
        alert('Error saving preset: ' + error.message);
      }
    }
  };
  
  // FIXED: Handle research preset selection exactly like persona preset selection
  const handleResearchPresetChange = (e) => {
    const presetId = e.target.value;
    console.log('Research preset selected:', presetId);
    
    if (presetId) {
      const criteria = handleLoadResearchPreset(presetId);
      if (criteria && typeof criteria === 'object') {
        console.log('Setting research criteria to:', criteria);
        setResearchCriteria(criteria); // FIXED: Apply the preset criteria to global state
      } else {
        console.error('Invalid criteria returned from preset:', criteria);
      }
    }
  };
  
  const handleDeleteResearchPreset = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this preset?')) {
      unifiedDeleteResearchPreset(id);
      alert('Research preset deleted successfully!');
    }
  };
  
  const handleSaveAll = () => {
    console.log('=== Saving all settings ===');
    try {
      localStorage.setItem('researchCriteria', JSON.stringify(researchCriteria));
      localStorage.setItem('userPersona', JSON.stringify(userPersona));
      localStorage.setItem('selectedTone', tone);
      localStorage.setItem('selectedMode', mode);
      localStorage.setItem('researchModel', researchModel);
      localStorage.setItem('contentModel', contentModel);
      
      alert('All settings saved successfully!');
      onToggle();
    } catch (error) {
      console.error('Error saving all settings:', error);
      alert('Error saving settings. Please try again.');
    }
  };
  
  // Handle persona preset selection (existing working code)
  const handlePersonaPresetSelect = (id) => {
    const personaData = handleLoadPersonaPreset(id);
    if (personaData) {
      updateUserPersona(personaData);
    }
  };
  
  // Handle persona field changes (clear preset selection when manually editing)
  const handlePersonaChange = (personaData) => {
    updateUserPersona(personaData);
    // Clear preset selection when user manually edits
    if (selectedPersonaPresetId) {
      setLastUsedPersonaPreset(null);
    }
  };
  
  // Handle saving a new persona preset
  const handleSavePersonaPreset = () => {
    if (!newPersonaPresetName.trim()) {
      alert('Please enter a name for your preset');
      return;
    }
    
    try {
      savePersonaPreset(newPersonaPresetName, userPersona);
      setNewPersonaPresetName('');
      alert('Persona preset saved successfully!');
    } catch (error) {
      if (error.message === 'A preset with this name already exists') {
        alert('A preset with this name already exists. Please choose a different name.');
      } else {
        alert('Error saving preset: ' + error.message);
      }
    }
  };
  
  // Handle updating an existing persona preset
  const handleUpdatePersonaPreset = () => {
    if (!selectedPersonaPresetId) {
      alert('Please select a preset to update');
      return;
    }
    
    if (!newPersonaPresetName.trim()) {
      alert('Please enter a name for your preset');
      return;
    }
    
    try {
      updatePersonaPreset(selectedPersonaPresetId, newPersonaPresetName, userPersona);
      setNewPersonaPresetName('');
      alert('Persona preset updated successfully!');
    } catch (error) {
      if (error.message === 'A preset with this name already exists') {
        alert('A preset with this name already exists. Please choose a different name.');
      } else if (error.message === 'Preset not found') {
        alert('The selected preset could not be found. Please try again.');
      } else {
        alert('Error updating preset: ' + error.message);
      }
    }
  };
  
  // Handle deleting a persona preset
  const handleDeletePersonaPreset = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this preset?')) {
      unifiedDeletePersonaPreset(id);
      alert('Persona preset deleted successfully!');
    }
  };
  
  return (
    <div 
      ref={sidebarRef}
      className="fixed inset-y-0 left-0 z-50 bg-[#1A1A1A] shadow-xl transform transition-transform duration-300 ease-in-out flex"
      style={{ width: `${sidebarWidth}px` }}
    >
      <div
        className="absolute top-0 right-0 w-1 h-full cursor-col-resize bg-[#2A2A2A] hover:bg-cyan-500 transition-colors"
        onMouseDown={startResizing}
      >
        <div className="absolute top-1/2 right-0 transform -translate-y-1/2 bg-[#2A2A2A] p-1 rounded-l-md">
          <GripVertical size={16} className="text-gray-300" />
        </div>
      </div>
      
      <div className="flex flex-col h-full w-full">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="text-xl font-bold bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">OutboundGen</h2>
          <Button onClick={onToggle} variant="ghost" size="sm">
            <X size={16} />
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
          {/* Research Criteria Section */}
          <div className="bg-[#1A1A1A] border border-white/10 rounded-lg overflow-hidden transition-all duration-300 hover:border-cyan-500/50">
            <button 
              onClick={() => toggleSection('researchCriteria')}
              className="flex items-center justify-between w-full p-2 text-left hover:bg-[#2A2A2A] transition-colors"
            >
              <div className="flex items-center">
                <Target className="w-4 h-4 mr-2" />
                <h3 className="text-base font-semibold text-white">Research Criteria</h3>
              </div>
              {expandedSections.researchCriteria ? (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-400" />
              )}
            </button>
            
            <div 
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                expandedSections.researchCriteria ? 'max-h-screen' : 'max-h-0'
              }`}
            >
              <div className="p-2 space-y-3 max-h-[400px] overflow-y-auto">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Industry Focus</label>
                  <input
                    type="text"
                    value={researchCriteria.industryFocus || ''}
                    onChange={(e) => handleCriteriaChange('industryFocus', e.target.value)}
                    placeholder="Example: Manufacturing, Retail, Healthcare"
                    className="w-full px-2 py-1 bg-[#1A1A1A] border border-white/10 rounded-md text-white text-xs transition-all duration-300 hover:border-white/20"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Business Function / Department Focus</label>
                  <input
                    type="text"
                    value={researchCriteria.businessFunction || ''}
                    onChange={(e) => handleCriteriaChange('businessFunction', e.target.value)}
                    placeholder="Example: Supply Chain, Finance, IT"
                    className="w-full px-2 py-1 bg-[#1A1A1A] border border-white/10 rounded-md text-white text-xs transition-all duration-300 hover:border-white/20"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Pain Point Categories</label>
                  <input
                    type="text"
                    value={researchCriteria.painPointCategories || ''}
                    onChange={(e) => handleCriteriaChange('painPointCategories', e.target.value)}
                    placeholder="Example: Vendor delays, compliance issues, poor visibility"
                    className="w-full px-2 py-1 bg-[#1A1A1A] border border-white/10 rounded-md text-white text-xs transition-all duration-300 hover:border-white/20"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Technology Stack Areas to Research</label>
                  <input
                    type="text"
                    value={researchCriteria.technologyStack || ''}
                    onChange={(e) => handleCriteriaChange('technologyStack', e.target.value)}
                    placeholder="Example: ERP, CRM, EDI, SCM"
                    className="w-full px-2 py-1 bg-[#1A1A1A] border border-white/10 rounded-md text-white text-xs transition-all duration-300 hover:border-white/20"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Geographic Focus</label>
                  <input
                    type="text"
                    value={researchCriteria.geographicFocus || ''}
                    onChange={(e) => handleCriteriaChange('geographicFocus', e.target.value)}
                    placeholder="Example: North America, EMEA, Global"
                    className="w-full px-2 py-1 bg-[#1A1A1A] border border-white/10 rounded-md text-white text-xs transition-all duration-300 hover:border-white/20"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Key Metrics / KPIs to Find</label>
                  <input
                    type="text"
                    value={researchCriteria.keyMetrics || ''}
                    onChange={(e) => handleCriteriaChange('keyMetrics', e.target.value)}
                    placeholder="Example: On-time delivery %, supplier lead time, order accuracy"
                    className="w-full px-2 py-1 bg-[#1A1A1A] border border-white/10 rounded-md text-white text-xs transition-all duration-300 hover:border-white/20"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Recent Developments to Look For</label>
                  <input
                    type="text"
                    value={researchCriteria.recentDevelopments || ''}
                    onChange={(e) => handleCriteriaChange('recentDevelopments', e.target.value)}
                    placeholder="Example: Mergers, acquisitions, product launches"
                    className="w-full px-2 py-1 bg-[#1A1A1A] border border-white/10 rounded-md text-white text-xs transition-all duration-300 hover:border-white/20"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Competitive Landscape Needs</label>
                  <input
                    type="text"
                    value={researchCriteria.competitiveLandscape || ''}
                    onChange={(e) => handleCriteriaChange('competitiveLandscape', e.target.value)}
                    placeholder="Example: Compare with main competitors, market share insights"
                    className="w-full px-2 py-1 bg-[#1A1A1A] border border-white/10 rounded-md text-white text-xs transition-all duration-300 hover:border-white/20"
                  />
                </div>
                
                {/* Research Presets Section */}
                <div className="mt-3">
                  <h4 className="text-sm font-medium text-white mb-2">Research Criteria Presets</h4>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={selectedResearchPresetId || ''}
                      onChange={handleResearchPresetChange} // FIXED: Use the updated handler
                      className="flex-1 px-3 py-2 rounded-xl bg-[#1A1A1A] border border-white/10 text-white outline-none min-w-[200px] text-xs transition-all duration-300 hover:border-white/20"
                    >
                      <option value="">Select a preset</option>
                      {researchPresets.map(preset => (
                        <option key={preset.id} value={preset.id}>
                          {preset.name}
                        </option>
                      ))}
                    </select>
                    
                    <div className="flex gap-1">
                      <input
                        type="text"
                        value={newResearchPresetName}
                        onChange={(e) => setNewResearchPresetName(e.target.value)}
                        placeholder="New preset name"
                        className="px-3 py-2 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-gray-500 outline-none text-xs transition-all duration-300 hover:border-white/20"
                      />
                      <Button
                        onClick={handleSaveResearchPreset}
                        size="sm"
                        className="px-3 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl font-medium text-white text-xs transition-all duration-300 hover:from-cyan-600 hover:to-purple-600 hover:-translate-y-1 active:translate-y-0"
                      >
                        <Save size={12} />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Saved Research Presets List */}
                  {researchPresets.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-xs font-medium text-gray-400 mb-2">Saved Presets:</h4>
                      <div className="flex flex-wrap gap-1">
                        {researchPresets.map(preset => (
                          <div 
                            key={preset.id} 
                            className={`flex items-center gap-1 px-2 py-1 rounded-lg ${
                              selectedResearchPresetId === preset.id 
                                ? 'bg-gradient-to-r from-cyan-600 to-purple-600 border border-cyan-500' 
                                : 'bg-[#1A1A1A] border border-white/10'
                            }`}
                          >
                            <span className="text-white text-xs">{preset.name}</span>
                            <button 
                              onClick={(e) => handleDeleteResearchPreset(preset.id, e)}
                              className="text-red-400 hover:text-red-300 transition-colors"
                              title="Delete preset"
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          {/* Persona Section */}
          <div className="bg-[#1A1A1A] border border-white/10 rounded-lg overflow-hidden transition-all duration-300 hover:border-cyan-500/50">
            <button 
              onClick={() => toggleSection('persona')}
              className="flex items-center justify-between w-full p-2 text-left hover:bg-[#2A2A2A] transition-colors"
            >
              <div className="flex items-center">
                <User className="w-4 h-4 mr-2" />
                <h3 className="text-base font-semibold text-white">Your Persona</h3>
              </div>
              {expandedSections.persona ? (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-400" />
              )}
            </button>
            
            <div 
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                expandedSections.persona ? 'max-h-screen' : 'max-h-0'
              }`}
            >
              <div className="p-2">
                <PersonaEditor 
                  personaData={userPersona}
                  onChange={handlePersonaChange}
                />
                
                {/* Persona Presets Section */}
                <div className="mt-4">
                  <h3 className="text-sm font-medium text-white mb-3">Persona Presets</h3>
                  <div className="flex flex-wrap gap-3">
                    <select
                      value={selectedPersonaPresetId || ''}
                      onChange={(e) => handlePersonaPresetSelect(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#1A1A1A] border border-white/10 text-white outline-none min-w-[200px] text-xs transition-all duration-300 hover:border-white/20"
                    >
                      <option value="">Select a preset</option>
                      {personaPresets.map(preset => (
                        <option key={preset.id} value={preset.id}>
                          {preset.name}
                        </option>
                      ))}
                    </select>
                    
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newPersonaPresetName}
                        onChange={(e) => setNewPersonaPresetName(e.target.value)}
                        placeholder="New preset name"
                        className="px-3 py-2 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-gray-500 outline-none text-xs transition-all duration-300 hover:border-white/20"
                      />
                      <button
                        onClick={handleSavePersonaPreset}
                        className="px-3 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-medium text-white text-xs"
                      >
                        <Save size={12} />
                      </button>
                      {selectedPersonaPresetId && (
                        <button
                          onClick={handleUpdatePersonaPreset}
                          className="px-3 py-2 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl font-medium text-white text-xs"
                          title="Update selected preset"
                        >
                          <Edit size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Saved Persona Presets List */}
                  {personaPresets.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-xs font-medium text-gray-400 mb-2">Saved Presets:</h4>
                      <div className="flex flex-wrap gap-2">
                        {personaPresets.map(preset => (
                          <div 
                            key={preset.id} 
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                              selectedPersonaPresetId === preset.id 
                                ? 'bg-gradient-to-r from-cyan-600 to-blue-700 border border-cyan-500' 
                                : 'bg-[#1A1A1A] border border-white/10'
                            }`}
                          >
                            <span className="text-white text-xs">{preset.name}</span>
                            <button 
                              onClick={(e) => handleDeletePersonaPreset(preset.id, e)}
                              className="text-red-400 hover:text-red-300"
                              title="Delete preset"
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          {/* Tone & Style Section */}
          <div className="bg-[#1A1A1A] border border-white/10 rounded-lg overflow-hidden transition-all duration-300 hover:border-cyan-500/50">
            <button 
              onClick={() => toggleSection('toneStyle')}
              className="flex items-center justify-between w-full p-2 text-left hover:bg-[#2A2A2A] transition-colors"
            >
              <div className="flex items-center">
                <Settings className="w-4 h-4 mr-2" />
                <h3 className="text-base font-semibold text-white">Tone & Style</h3>
              </div>
              {expandedSections.toneStyle ? (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-400" />
              )}
            </button>
            
            <div 
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                expandedSections.toneStyle ? 'max-h-screen' : 'max-h-0'
              }`}
            >
              <div className="p-2">
                <ToneSelector 
                  selectedTone={tone}
                  onChange={setTone}
                />
                
                {/* Last used tone indicator */}
                <div className="mt-3 p-2 bg-[#2A2A2A] rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">Last used tone:</span>
                    <span className="text-xs text-cyan-400 font-medium">{lastUsedTone}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <Separator className="my-2" />
          
          {/* Mode Selection */}
          <div className="bg-[#1A1A1A] border border-white/10 rounded-lg p-3 transition-all duration-300 hover:border-cyan-500/50">
            <h3 className="text-base font-semibold text-white mb-3">Mode Selection</h3>
            <div className="flex gap-3">
              <button
                onClick={() => setMode('1:1')}
                className={`flex items-center gap-1 px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:-translate-y-1 active:translate-y-0 ${
                  mode === '1:1' 
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white' 
                    : 'bg-[#2A2A2A] text-gray-300 hover:bg-[#3A3A3A]'
                }`}
              >
                <FileText size={14} />
                1:1 Message
              </button>
              <button
                onClick={() => setMode('cadence')}
                className={`flex items-center gap-1 px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:-translate-y-1 active:translate-y-0 ${
                  mode === 'cadence' 
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white' 
                    : 'bg-[#2A2A2A] text-gray-300 hover:bg-[#3A3A3A]'
                }`}
              >
                <BarChart3 size={14} />
                Cadence
              </button>
            </div>
          </div>
          
          <div className="bg-[#1A1A1A] border border-white/10 rounded-lg p-3 transition-all duration-300 hover:border-cyan-500/50">
            <ModelSelector type="research" />
          </div>
          
          <Separator className="my-2" />
          
          <div className="pt-2">
            <Button
              onClick={handleSaveAll}
              size="md"
              className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white py-2 text-sm font-semibold transition-all duration-300 hover:-translate-y-1 active:translate-y-0"
            >
              <Save size={14} className="mr-1" />
              Save Settings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;