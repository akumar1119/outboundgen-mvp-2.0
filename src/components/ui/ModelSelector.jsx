// src/components/ui/ModelSelector.jsx (updated with detailed error logging)
import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Badge } from './badge';
import { Info } from 'lucide-react';

const ModelSelector = ({ type, className, value, onChange }) => {
  // Use the provided value and onChange instead of context for settings integration

  // Use the provided value
  const currentModel = value;

  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredModel, setHoveredModel] = useState(null);
  const [defaultModels, setDefaultModels] = useState({
    research: 'openai/gpt-4o-mini:online',
    content: 'deepseek/deepseek-chat-v3.1:free'
  });
  const [modelsLoaded, setModelsLoaded] = useState(false);

  // Get default model from loaded defaults or fallback with validation
  const getDefaultModel = (type) => {
    // Try to get from global models configuration first
    if (typeof window !== 'undefined' && window.defaultModels && window.defaultModels[type]) {
      return window.defaultModels[type];
    }
    // Fallback to consistent defaults
    return defaultModels[type] || (type === 'research' ? 'openai/gpt-4o-mini:online' : 'deepseek/deepseek-chat-v3.1:free');
  };
  
  // Load models from JSON file on mount and listen for model updates
  useEffect(() => {
    let isMounted = true;

    const handleModelsLoaded = (event) => {
      console.log('ModelSelector received modelsLoaded event:', event.detail);
      // Update default models when global configuration changes
      if (event.detail && isMounted) {
        setDefaultModels({
          research: event.detail.research || 'openai/gpt-4o-mini:online',
          content: event.detail.content || 'deepseek/deepseek-chat-v3.1:free'
        });
      }
    };

    // Add event listener for model loading updates
    window.addEventListener('modelsLoaded', handleModelsLoaded);

    const loadModels = async () => {
      if (!isMounted) return;

      try {
        setLoading(true);
        setError(null);

        // First check if models are already loaded globally
        if (typeof window !== 'undefined' && window.defaultModels) {
          console.log('Using pre-loaded models configuration:', window.defaultModels);
          setDefaultModels({
            research: window.defaultModels.research || 'openai/gpt-4o-mini:online',
            content: window.defaultModels.content || 'deepseek/deepseek-chat-v3.1:free'
          });
        }

        console.log('Attempting to load models from /models.json');
        const response = await fetch('/models.json');

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get('content-type');
        console.log('Content-Type:', contentType);

        if (!contentType || !contentType.includes('application/json')) {
          // Get the response text to see what we actually got
          const responseText = await response.text();
          console.error('Response is not JSON. Response text:', responseText.substring(0, 500));
          throw new Error(`Expected JSON response, got ${contentType}. Response starts with: ${responseText.substring(0, 100)}`);
        }

        const data = await response.json();
        console.log('Successfully loaded models:', data);

        // Validate the response structure
        if (!data || !Array.isArray(data.availableModels)) {
          throw new Error('Invalid models.json structure: expected availableModels array');
        }

        // Validate each model has required fields
        const validModels = data.availableModels.filter(model =>
          model && model.value && model.name && model.description
        );

        if (validModels.length === 0) {
          throw new Error('No valid models found in models.json');
        }

        if (isMounted) {
          setModels(validModels);
          setModelsLoaded(true);

          // Also load and store default models with validation
          if (data.defaults) {
            const validatedDefaults = {
              research: data.defaults.research || 'openai/gpt-4o-mini:online',
              content: data.defaults.content || 'deepseek/deepseek-chat-v3.1:free'
            };
            setDefaultModels(validatedDefaults);
            console.log('Loaded and validated default models:', validatedDefaults);
          }

          console.log(`Loaded ${validModels.length} valid models`);
        }

      } catch (error) {
        console.error('Failed to load models:', error);
        if (isMounted) {
          setError(error.message);
          setModels([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Add a small delay to ensure global models are loaded first
    const timer = setTimeout(() => {
      loadModels();
    }, 100);

    // Cleanup event listener on unmount
    return () => {
      isMounted = false;
      window.removeEventListener('modelsLoaded', handleModelsLoaded);
      clearTimeout(timer);
    };
  }, []);
  
  const selectedModelLabel = models.find(model => model.value === currentModel)?.name || '';
  
  const handleValueChange = (value) => {
    console.log(`=== ModelSelector Value Change Debug (${type}) ===`);
    console.log('Value changed to:', value);
    if (onChange) {
      onChange(value);
    }
  };

  // Ensure currentModel is always set to a valid value
  useEffect(() => {
    if (!loading && models.length > 0 && !currentModel) {
      // If no model is selected, set to default
      const defaultModel = getDefaultModel(type);
      console.log(`No model selected for ${type}, setting to default:`, defaultModel);
      if (onChange) {
        onChange(defaultModel);
      }
    }
  }, [loading, models, currentModel, type, onChange]);
  
  if (loading) {
    return (
      <div className={`${type === 'research' ? 'flex flex-col space-y-2' : 'flex items-center gap-2'} ${className}`}>
        <span className="text-base font-semibold text-white whitespace-nowrap">
          {type === 'research' ? 'Research Model' : 'Content Model'}
        </span>
        <div className={`${type === 'research' ? 'w-full' : 'w-[180px]'} bg-[#1A1A1A] border border-white/10 text-white px-3 py-2 rounded-md text-sm flex items-center gap-2`}>
          <div className="w-3 h-3 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          Loading models...
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className={`${type === 'research' ? 'flex flex-col space-y-2' : 'flex items-center gap-2'} ${className}`}>
        <span className="text-base font-semibold text-white whitespace-nowrap">
          {type === 'research' ? 'Research Model' : 'Content Model'}
        </span>
        <div className={`${type === 'research' ? 'w-full' : 'w-[180px]'} bg-red-900/20 border border-red-500/50 text-red-400 px-3 py-2 rounded-md text-sm`}>
          <div className="font-medium">Error loading models</div>
          <div className="text-xs mt-1">{error}</div>
        </div>
      </div>
    );
  }
  
  if (models.length === 0) {
    // Fallback to default models if loading failed
    const fallbackModels = [
      { value: 'openai/gpt-4o-mini:online', name: 'GPT-4o Mini', description: 'Cost-optimized research model' },
      { value: 'deepseek/deepseek-chat-v3.1:free', name: 'DeepSeek Chat V3.1', description: 'Fast content generation model' }
    ];

    return (
      <div className={`flex flex-col space-y-2 ${className}`}>
        <span className="text-base font-semibold text-white whitespace-nowrap">
          {type === 'research' ? 'Research Model' : 'Content Model'}
        </span>
        <Select value={currentModel} onValueChange={handleValueChange}>
          <SelectTrigger className={`w-full bg-[#1A1A1A] border border-yellow-500/50 text-white transition-all duration-300 hover:border-yellow-400/50 focus:ring-yellow-500/50`}>
            <SelectValue placeholder="Select a model" />
          </SelectTrigger>
          <SelectContent className="bg-[#1A1A1A] border border-white/10 text-white">
            {fallbackModels.map((model) => {
              const defaultModel = getDefaultModel(type);
              const isDefault = model.value === defaultModel;

              return (
                <div key={model.value} className="relative group">
                  <SelectItem
                    value={model.value}
                    className="pl-8 hover:bg-[#2A2A2A] transition-colors duration-200"
                    onMouseEnter={() => setHoveredModel(model.value)}
                    onMouseLeave={() => setHoveredModel(null)}
                  >
                    <div className="flex items-center gap-2">
                      <span>{model.name}</span>
                      <div className="flex gap-1">
                        {model.value === currentModel && (
                          <Badge variant="secondary" className="text-xs bg-cyan-600 text-white">Selected</Badge>
                        )}
                        {isDefault && model.value !== currentModel && (
                          <Badge variant="outline" className="text-xs border-yellow-500/50 text-yellow-400">Default</Badge>
                        )}
                      </div>
                    </div>
                  </SelectItem>
                </div>
              );
            })}
          </SelectContent>
        </Select>
      </div>
    );
  }
  
  return (
    <div className={`flex flex-col space-y-2 ${className}`}>
      <span className="text-base font-semibold text-white whitespace-nowrap">
        {type === 'research' ? 'Research Model' : 'Content Model'}
      </span>
      <Select value={currentModel} onValueChange={handleValueChange}>
        <SelectTrigger className={`w-full bg-[#1A1A1A] border border-white/10 text-white transition-all duration-300 hover:border-white/20 focus:ring-cyan-500/50`}>
          <SelectValue placeholder="Select a model" />
        </SelectTrigger>
        <SelectContent className="bg-[#1A1A1A] border border-white/10 text-white">
          {models.map((model) => {
            // Determine if model is the default for its type
            const defaultModel = getDefaultModel(type);
            const isDefault = model.value === defaultModel;
            
            return (
              <div key={model.value} className="relative group">
                <SelectItem 
                  value={model.value}
                  className="pl-8 hover:bg-[#2A2A2A] transition-colors duration-200"
                  onMouseEnter={() => setHoveredModel(model.value)}
                  onMouseLeave={() => setHoveredModel(null)}
                >
                  <div className="flex items-center gap-2">
                    <span>{model.name}</span>
                    <div className="flex gap-1">
                      {model.value === currentModel && (
                        <Badge variant="secondary" className="text-xs bg-cyan-600 text-white">Selected</Badge>
                      )}
                      {isDefault && model.value !== currentModel && (
                        <Badge variant="outline" className="text-xs border-yellow-500/50 text-yellow-400">Default</Badge>
                      )}
                    </div>
                  </div>
                </SelectItem>
                
                {/* Tooltip with description - positioned to the left */}
                <div className={`absolute z-10 w-64 p-3 text-xs text-white bg-[#1A1A1A] rounded-lg shadow-lg border border-white/10 right-full top-1/2 transform -translate-y-1/2 mr-2 transition-all duration-300 ${
                  hoveredModel === model.value ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}>
                  <div className="flex items-start">
                    <Info className="w-4 h-4 text-cyan-400 mr-2 mt-0.5 flex-shrink-0" />
                    <span>{model.description}</span>
                  </div>
                  <div className="absolute top-1/2 right-0 w-0 h-0 border-t-4 border-b-4 border-transparent border-r-[#1A1A1A] -mr-1 transform -translate-y-1/2"></div>
                </div>
              </div>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
};

export default ModelSelector;