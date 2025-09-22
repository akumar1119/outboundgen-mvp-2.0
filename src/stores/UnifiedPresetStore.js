// src/stores/UnifiedPresetStore.js
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Unique ID generator to prevent conflicts
const generateId = () => `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;

// Data validation schemas
const validatePreset = (preset) => {
  if (!preset || typeof preset !== 'object') {
    throw new Error('Invalid preset: must be an object');
  }
  
  if (!preset.id || typeof preset.id !== 'string') {
    throw new Error('Invalid preset: missing or invalid id');
  }
  
  if (!preset.name || typeof preset.name !== 'string' || !preset.name.trim()) {
    throw new Error('Invalid preset: missing or invalid name');
  }
  
  if (!preset.type || !['research', 'persona'].includes(preset.type)) {
    throw new Error('Invalid preset: missing or invalid type');
  }
  
  if (!preset.data || typeof preset.data !== 'object') {
    throw new Error('Invalid preset: missing or invalid data');
  }
  
  return true;
};

// Migration functions to consolidate data from old systems
const migrateFromOldSystems = () => {
  const migratedData = {
    research: [],
    persona: [],
    lastUsedResearch: null,
    lastUsedPersona: null
  };

  try {
    // Migration from usePresets.js system
    const oldUnified = localStorage.getItem('outboundgen-presets');
    if (oldUnified) {
      try {
        const parsed = JSON.parse(oldUnified);
        if (parsed.research) migratedData.research.push(...parsed.research);
        if (parsed.persona) migratedData.persona.push(...parsed.persona);
      } catch (e) {
        console.warn('Failed to parse old unified presets:', e);
      }
    }

    // Migration from separate research/persona system
    const oldResearch = localStorage.getItem('researchPresets');
    if (oldResearch) {
      try {
        const research = JSON.parse(oldResearch);
        migratedData.research.push(...research.map(item => ({
          ...item,
          type: 'research',
          createdAt: item.createdAt || new Date().toISOString()
        })));
      } catch (e) {
        console.warn('Failed to parse old research presets:', e);
      }
    }

    const oldPersona = localStorage.getItem('personaPresets');
    if (oldPersona) {
      try {
        const persona = JSON.parse(oldPersona);
        migratedData.persona.push(...persona.map(item => ({
          ...item,
          type: 'persona',
          createdAt: item.createdAt || new Date().toISOString()
        })));
      } catch (e) {
        console.warn('Failed to parse old persona presets:', e);
      }
    }

    // Migration from Zustand store
    const zustandData = localStorage.getItem('preset-storage');
    if (zustandData) {
      try {
        const parsed = JSON.parse(zustandData);
        if (parsed.state) {
          if (parsed.state.researchPresets) {
            migratedData.research.push(...parsed.state.researchPresets);
          }
          if (parsed.state.personaPresets) {
            migratedData.persona.push(...parsed.state.personaPresets);
          }
          if (parsed.state.lastUsedResearchPreset) {
            migratedData.lastUsedResearch = parsed.state.lastUsedResearchPreset;
          }
          if (parsed.state.lastUsedPersonaPreset) {
            migratedData.lastUsedPersona = parsed.state.lastUsedPersonaPreset;
          }
        }
      } catch (e) {
        console.warn('Failed to parse Zustand preset data:', e);
      }
    }

    // Get last used from old system
    const lastUsedResearch = localStorage.getItem('lastResearchPreset');
    if (lastUsedResearch && !migratedData.lastUsedResearch) {
      try {
        migratedData.lastUsedResearch = JSON.parse(lastUsedResearch);
      } catch (e) {
        console.warn('Failed to parse last used research preset:', e);
      }
    }

    const lastUsedPersona = localStorage.getItem('lastPersonaPreset');
    if (lastUsedPersona && !migratedData.lastUsedPersona) {
      try {
        migratedData.lastUsedPersona = JSON.parse(lastUsedPersona);
      } catch (e) {
        console.warn('Failed to parse last used persona preset:', e);
      }
    }

    // Remove duplicates by ID
    const uniqueResearch = [];
    const researchIds = new Set();
    migratedData.research.forEach(preset => {
      if (!researchIds.has(preset.id)) {
        researchIds.add(preset.id);
        uniqueResearch.push(preset);
      }
    });

    const uniquePersona = [];
    const personaIds = new Set();
    migratedData.persona.forEach(preset => {
      if (!personaIds.has(preset.id)) {
        personaIds.add(preset.id);
        uniquePersona.push(preset);
      }
    });

    console.log('Migration completed:', {
      research: uniqueResearch.length,
      persona: uniquePersona.length,
      lastUsedResearch: !!migratedData.lastUsedResearch,
      lastUsedPersona: !!migratedData.lastUsedPersona
    });

    return {
      research: uniqueResearch,
      persona: uniquePersona,
      lastUsedResearch: migratedData.lastUsedResearch,
      lastUsedPersona: migratedData.lastUsedPersona
    };
  } catch (error) {
    console.error('Error during migration:', error);
    return {
      research: [],
      persona: [],
      lastUsedResearch: null,
      lastUsedPersona: null
    };
  }
};

// Create the unified store
export const useUnifiedPresetStore = create(
  persist(
    (set, get) => ({
      // State
      researchPresets: [],
      personaPresets: [],
      lastUsedResearchPreset: null,
      lastUsedPersonaPreset: null,
      isLoading: false,
      error: null,

      // Actions
      addResearchPreset: (presetData) => {
        try {
          const preset = {
            id: generateId(),
            name: presetData.name.trim(),
            data: presetData.data,
            type: 'research',
            createdAt: new Date().toISOString(),
            useNewSystem: presetData.useNewSystem || false
          };

          validatePreset(preset);

          set((state) => ({
            researchPresets: [...state.researchPresets, preset],
            lastUsedResearchPreset: preset.id,
            error: null
          }));

          return preset;
        } catch (error) {
          set({ error: error.message });
          throw error;
        }
      },

      addPersonaPreset: (presetData) => {
        try {
          const preset = {
            id: generateId(),
            name: presetData.name.trim(),
            data: presetData.data,
            type: 'persona',
            createdAt: new Date().toISOString()
          };

          validatePreset(preset);

          set((state) => ({
            personaPresets: [...state.personaPresets, preset],
            lastUsedPersonaPreset: preset.id,
            error: null
          }));

          return preset;
        } catch (error) {
          set({ error: error.message });
          throw error;
        }
      },

      updateResearchPreset: (id, updates) => {
        try {
          set((state) => ({
            researchPresets: state.researchPresets.map(preset =>
              preset.id === id ? { ...preset, ...updates } : preset
            ),
            error: null
          }));
        } catch (error) {
          set({ error: error.message });
          throw error;
        }
      },

      updatePersonaPreset: (id, updates) => {
        try {
          set((state) => ({
            personaPresets: state.personaPresets.map(preset =>
              preset.id === id ? { ...preset, ...updates } : preset
            ),
            error: null
          }));
        } catch (error) {
          set({ error: error.message });
          throw error;
        }
      },

      deleteResearchPreset: (id) => {
        try {
          set((state) => ({
            researchPresets: state.researchPresets.filter(preset => preset.id !== id),
            lastUsedResearchPreset: state.lastUsedResearchPreset === id ? null : state.lastUsedResearchPreset,
            error: null
          }));
        } catch (error) {
          set({ error: error.message });
          throw error;
        }
      },

      deletePersonaPreset: (id) => {
        try {
          set((state) => ({
            personaPresets: state.personaPresets.filter(preset => preset.id !== id),
            lastUsedPersonaPreset: state.lastUsedPersonaPreset === id ? null : state.lastUsedPersonaPreset,
            error: null
          }));
        } catch (error) {
          set({ error: error.message });
          throw error;
        }
      },

      setLastUsedResearchPreset: (id) => {
        set({ lastUsedResearchPreset: id, error: null });
      },

      setLastUsedPersonaPreset: (id) => {
        set({ lastUsedPersonaPreset: id, error: null });
      },

      loadResearchPreset: (id) => {
        const preset = get().researchPresets.find(p => p.id === id);
        if (!preset) {
          throw new Error('Research preset not found');
        }
        get().setLastUsedResearchPreset(id);
        return preset.data;
      },

      loadPersonaPreset: (id) => {
        const preset = get().personaPresets.find(p => p.id === id);
        if (!preset) {
          throw new Error('Persona preset not found');
        }
        get().setLastUsedPersonaPreset(id);
        return preset.data;
      },

      clearError: () => set({ error: null }),

      // Selectors for performance optimization
      getResearchPresetById: (id) => {
        return get().researchPresets.find(p => p.id === id);
      },

      getPersonaPresetById: (id) => {
        return get().personaPresets.find(p => p.id === id);
      },

      getLastUsedResearchPreset: () => {
        const state = get();
        return state.researchPresets.find(p => p.id === state.lastUsedResearchPreset);
      },

      getLastUsedPersonaPreset: () => {
        const state = get();
        return state.personaPresets.find(p => p.id === state.lastUsedPersonaPreset);
      }
    }),
    {
      name: 'unified-preset-store',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: (persistedState, version) => {
        // On first run, migrate from old systems
        if (version === 0) {
          console.log('Migrating to unified preset store...');
          const migrated = migrateFromOldSystems();
          
          // Clean up old localStorage keys
          const oldKeys = [
            'outboundgen-presets',
            'researchPresets', 
            'personaPresets',
            'preset-storage',
            'lastResearchPreset',
            'lastPersonaPreset'
          ];
          
          oldKeys.forEach(key => {
            try {
              localStorage.removeItem(key);
            } catch (e) {
              console.warn(`Failed to remove old key ${key}:`, e);
            }
          });

          return {
            researchPresets: migrated.research,
            personaPresets: migrated.persona,
            lastUsedResearchPreset: migrated.lastUsedResearch?.id || null,
            lastUsedPersonaPreset: migrated.lastUsedPersona?.id || null,
            isLoading: false,
            error: null
          };
        }
        return persistedState;
      },
      onRehydrateStorage: () => (state) => {
        console.log('Preset store rehydrated:', state);
      }
    }
  )
);