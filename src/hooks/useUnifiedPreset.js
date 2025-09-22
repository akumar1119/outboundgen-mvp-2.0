// src/hooks/useUnifiedPreset.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Maximum number of presets to keep
const MAX_PRESETS = 5;

const useUnifiedPreset = create(
  persist(
    (set, get) => ({
      presets: [],
      
      // Save complete configuration as a preset
      savePreset: (name, data) => {
        const currentPresets = get().presets;
        const trimmedName = name.trim();

        // Check if a preset with the same name already exists
        const existingPresetIndex = currentPresets.findIndex(p =>
          p.name.toLowerCase() === trimmedName.toLowerCase()
        );

        let updatedPresets;
        let savedPreset;

        if (existingPresetIndex !== -1) {
          // Override existing preset
          const existingPreset = currentPresets[existingPresetIndex];
          savedPreset = {
            ...existingPreset,
            data: data,
            updatedAt: new Date().toISOString()
          };

          // Update the existing preset
          updatedPresets = [...currentPresets];
          updatedPresets[existingPresetIndex] = savedPreset;
        } else {
          // Check if we've reached the maximum number of presets
          if (currentPresets.length >= MAX_PRESETS) {
            throw new Error(`Maximum limit of ${MAX_PRESETS} presets reached. Please delete existing presets before adding new ones.`);
          }

          // Create new preset
          savedPreset = {
            id: `preset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: trimmedName,
            createdAt: new Date().toISOString(),
            data: data
          };

          // Add new preset and sort by createdAt (newest first)
          updatedPresets = [...currentPresets, savedPreset].sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
          );
        }

        set((state) => ({
          presets: updatedPresets
        }));

        return savedPreset;
      },
      
      // Load preset by ID
      loadPreset: (id) => {
        const preset = get().presets.find(p => p.id === id);
        return preset || null;
      },
      
      // Update existing preset
      updatePreset: (id, data) => {
        set((state) => ({
          presets: state.presets.map(preset => 
            preset.id === id 
              ? { ...preset, data, updatedAt: new Date().toISOString() }
              : preset
          )
        }));
      },
      
      // Delete preset by ID
      deletePreset: (id) => {
        set((state) => ({
          presets: state.presets.filter(preset => preset.id !== id)
        }));
      },
      
      // Get all presets (sorted by createdAt, newest first)
      getAllPresets: () => {
        const presets = get().presets;
        return presets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      },
      
      // Get last used preset
      getLastUsedPreset: () => {
        const lastUsedId = localStorage.getItem('lastUsedPreset');
        return lastUsedId ? get().loadPreset(lastUsedId) : null;
      },
      
      // Set last used preset
      setLastUsedPreset: (id) => {
        localStorage.setItem('lastUsedPreset', id);
      },
      
      // Clear all presets
      clearAllPresets: () => {
        set({ presets: [] });
        localStorage.removeItem('lastUsedPreset');
      }
    }),
    {
      name: 'unified-preset-store',
    }
  )
);

export default useUnifiedPreset;