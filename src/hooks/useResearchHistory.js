// src/hooks/useResearchHistory.js
import { useState, useEffect, useCallback, useRef } from 'react';

// Maximum number of history items to keep
const MAX_HISTORY_ITEMS = 100;

// Enhanced localStorage utility with browser environment detection
class StorageManager {
  constructor() {
    this.isAvailable = this.checkAvailability();
    this.debugMode = process.env.NODE_ENV === 'development';
  }

  checkAvailability() {
    try {
      const testKey = '__storage_test__';
      const testValue = 'test';
      localStorage.setItem(testKey, testValue);
      const retrieved = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);
      return retrieved === testValue;
    } catch (error) {
      console.warn('⚠️ localStorage not available:', error.message);
      return false;
    }
  }

  get(key, defaultValue = null) {
    if (!this.isAvailable) {
      if (this.debugMode) console.warn('⚠️ localStorage not available, cannot get:', key);
      return defaultValue;
    }

    try {
      const data = localStorage.getItem(key);
      if (!data) return defaultValue;

      const parsed = JSON.parse(data);
      if (this.debugMode) {
        console.log(`📂 Loaded ${key}:`, Array.isArray(parsed) ? `${parsed.length} items` : 'object');
      }
      return parsed;
    } catch (error) {
      console.error(`❌ Failed to parse ${key}:`, error);
      this.clear(key); // Clear corrupted data
      return defaultValue;
    }
  }

  set(key, data) {
    if (!this.isAvailable) {
      if (this.debugMode) console.warn('⚠️ localStorage not available, cannot set:', key);
      return false;
    }

    try {
      // Validate data before saving
      if (data === undefined || data === null) {
        console.warn('⚠️ Attempting to save undefined/null data for:', key);
        return false;
      }

      const serialized = JSON.stringify(data);

      // Check storage size
      const estimatedSize = new Blob([serialized]).size;
      if (estimatedSize > 4 * 1024 * 1024) { // 4MB limit
        console.warn('⚠️ Data too large for localStorage:', Math.round(estimatedSize / 1024 / 1024), 'MB');
        return false;
      }

      localStorage.setItem(key, serialized);

      // Verify save was successful
      const saved = localStorage.getItem(key);
      if (saved !== serialized) {
        console.error('❌ Save verification failed for:', key);
        return false;
      }

      if (this.debugMode) {
        console.log(`💾 Saved ${key}: ${Math.round(estimatedSize / 1024)} KB`);
      }
      return true;
    } catch (error) {
      console.error(`❌ Failed to save ${key}:`, error);

      // Handle quota exceeded
      if (error.name === 'QuotaExceededError') {
        console.warn('⚠️ localStorage quota exceeded, attempting cleanup');
        this.handleQuotaExceeded(key, data);
      }

      return false;
    }
  }

  clear(key) {
    if (!this.isAvailable) return false;

    try {
      localStorage.removeItem(key);
      if (this.debugMode) console.log(`🗑️ Cleared ${key}`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to clear ${key}:`, error);
      return false;
    }
  }

  handleQuotaExceeded(key, originalData) {
    try {
      // If we're dealing with research history, try to reduce size
      if (key === 'researchHistory' && Array.isArray(originalData)) {
        const reducedData = originalData.slice(0, 20); // Keep only 20 most recent
        if (this.set(key, reducedData)) {
          console.log('✅ Saved reduced research history due to quota limits');
          return true;
        }
      }

      // As a last resort, clear the key entirely
      this.clear(key);
      return false;
    } catch (error) {
      console.error('❌ Failed to handle quota exceeded:', error);
      return false;
    }
  }

  getStorageInfo() {
    if (!this.isAvailable) return null;

    try {
      let totalSize = 0;
      let itemCount = 0;

      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          totalSize += (localStorage[key].length + key.length) * 2; // UTF-16
          itemCount++;
        }
      }

      return {
        totalSize: Math.round(totalSize / 1024), // KB
        itemCount: itemCount,
        available: this.isAvailable,
        estimatedLimit: 5120 // 5MB typical limit
      };
    } catch (error) {
      console.error('❌ Failed to get storage info:', error);
      return null;
    }
  }
}

const useResearchHistory = () => {
  const [researchHistory, setResearchHistory] = useState([]);
  const storageManager = useRef(new StorageManager()).current;
  const [isInitialized, setIsInitialized] = useState(false);

  // Load research history from localStorage on mount
  useEffect(() => {
    if (isInitialized) return; // Prevent multiple initializations

    try {
      console.log('📚 Initializing research history from localStorage...');

      const savedHistory = storageManager.get('researchHistory', []);

      // Validate and clean the loaded history with ID normalization
      const validHistory = savedHistory.filter(item => {
        const isValid = item &&
          typeof item === 'object' &&
          item.id &&
          item.companyName &&
          item.timestamp;

        if (!isValid && storageManager.debugMode) {
          console.warn('⚠️ Invalid history item:', item);
        }

        return isValid;
      }).map(item => {
        // Normalize numeric IDs to strings for consistency
        if (typeof item.id === 'number') {
          console.log('🔧 Normalizing numeric ID to string:', item.id, '->', item.id.toString());
          return {
            ...item,
            id: item.id.toString()
          };
        }
        return item;
      });

      console.log('📚 Loaded research history:', validHistory.length, 'items');
      setResearchHistory(validHistory);
      setIsInitialized(true);
    } catch (error) {
      console.error('❌ Failed to initialize research history:', error);
      setResearchHistory([]);
      setIsInitialized(true);
    }
  }, [storageManager, isInitialized]);

  // Save research history to localStorage whenever it changes
  useEffect(() => {
    if (!isInitialized) return; // Don't save until initialization is complete

    try {
      // Limit history size to prevent localStorage overflow
      const limitedHistory = researchHistory.slice(0, MAX_HISTORY_ITEMS);

      // Add metadata for tracking
      const enhancedHistory = limitedHistory.map(item => ({
        ...item,
        _lastSaved: new Date().toISOString(),
        _version: '1.0'
      }));

      const success = storageManager.set('researchHistory', enhancedHistory);

      if (success) {
        console.log('💾 Saved research history:', enhancedHistory.length, 'items');
      } else {
        console.error('❌ Failed to save research history');
      }
    } catch (error) {
      console.error('❌ Critical error saving research history:', error);
    }
  }, [researchHistory, storageManager, isInitialized]);

  // Add research to history with smart overwrite logic and enhanced validation
  const addToResearchHistory = useCallback((companyName, researchData, generatedContent = null, sessionId = null, mode) => {
    // Enhanced input validation
    if (!companyName || typeof companyName !== 'string' || companyName.trim().length === 0) {
      console.error('❌ Invalid companyName:', companyName);
      return false;
    }

    // Allow empty researchData for initial research sessions (NEW BEHAVIOR)
    if (researchData !== null && typeof researchData !== 'string') {
      console.error('❌ Invalid researchData (must be string or null):', researchData);
      return false;
    }

    // Convert null to empty string for consistency
    const normalizedResearchData = researchData || '';

    console.log('🔄 addToResearchHistory called:', {
      companyName: companyName.trim(),
      researchDataLength: normalizedResearchData.length,
      hasGeneratedContent: !!generatedContent,
      sessionId,
      mode,
      timestamp: new Date().toISOString()
    });

    try {
      // Check if we should update an existing entry (same session or same company + mode)
      const existingEntryIndex = researchHistory.findIndex(item => {
        if (!item || !item.id) return false;

        // First priority: Same session ID
        if (sessionId && item.sessionId === sessionId) {
          return true;
        }
        // Fallback: Same company and same mode (for backward compatibility)
        if (item.companyName === companyName && item.generationMode === mode) {
          return true;
        }
        // Research initiation update: Same company and no mode set yet
        if (item.companyName === companyName && (item.generationMode === null || item.generationMode === undefined) && mode !== null && mode !== undefined) {
          return true;
        }
        return false;
      });

      // Create validated history item with UNIQUE ID
      const newHistoryItem = {
        id: sessionId ? `${sessionId}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}` : `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        sessionId: sessionId || null,
        companyName: companyName.trim(),
        timestamp: new Date().toISOString(),
        lastUsed: new Date().toISOString(),
        generationMode: mode, // Can be null for research initiation before mode selection
        researchData: {
          businessContext: normalizedResearchData.length > 100 ? normalizedResearchData.substring(0, 97) + '...' : normalizedResearchData,
          fullData: normalizedResearchData.trim()
        },
        generatedContent: generatedContent && generatedContent.versionA ? generatedContent : {
          versionA: {
            subject: '',
            emailBody: '',
            linkedin: '',
            cadence: []
          }
        },
        isSaved: false,
        _createdAt: new Date().toISOString(), // For debugging
        _source: 'useResearchHistory' // For debugging
      };

      if (existingEntryIndex !== -1) {
        // Update existing entry (smart overwrite for same mode/session)
        console.log('🔄 Updating existing research history entry:', existingEntryIndex);
        setResearchHistory(current => {
          const updated = [...current];
          const existingItem = updated[existingEntryIndex];

          if (!existingItem) {
            console.warn('⚠️ Existing entry not found, adding as new');
            return [newHistoryItem, ...current];
          }

          // Check if this is just a session update vs a new version that should create a new entry
          const shouldCreateNewEntry = mode !== null && mode !== existingItem.generationMode && existingItem.generationMode !== null;

          if (shouldCreateNewEntry) {
            // Create a new entry when mode changes (e.g., from research to generation)
            console.log('📝 Mode changed, creating new history entry for same session');
            const newEntry = {
              ...newHistoryItem,
              _relatedSessionId: existingItem.sessionId, // Link to original session
              _entryType: 'mode_change',
              _originalEntryId: existingItem.id
            };
            return [newEntry, ...current];
          } else {
            // Update existing entry
            updated[existingEntryIndex] = {
              ...existingItem,
              ...newHistoryItem,
              id: existingItem.id, // Keep original ID to maintain React key consistency
              isSaved: existingItem.isSaved, // Keep saved status
              lastUsed: new Date().toISOString(), // Update last used timestamp
              generatedContent: generatedContent || existingItem.generatedContent, // Keep existing content if no new content provided
              _updatedAt: new Date().toISOString(), // For debugging
              _updateType: mode !== null ? 'mode_selection' : 'research_update' // For debugging
            };

            console.log('✅ Successfully updated existing entry', {
              from: existingItem.generationMode,
              to: mode,
              hasGeneratedContent: !!generatedContent
            });
            return updated;
          }
        });
      } else {
        // Add new entry
        console.log('📝 Adding new research history entry', {
          mode: mode,
          sessionId: sessionId,
          type: mode === null ? 'research_initiation' : 'new_entry'
        });
        setResearchHistory(current => {
          const newHistory = [newHistoryItem, ...current];
          console.log('✅ Successfully added new entry. Total items:', newHistory.length);
          return newHistory;
        });
      }

      return true;
    } catch (error) {
      console.error('❌ Critical error in addToResearchHistory:', error);
      return false;
    }
  }, [researchHistory]);

  // Load research from history with enhanced validation
  const loadResearchFromHistory = useCallback((historyItem) => {
    // Validate input
    if (!historyItem || typeof historyItem !== 'object') {
      console.error('❌ Invalid historyItem:', historyItem);
      return null;
    }

    if (!historyItem.companyName || !historyItem.id) {
      console.error('❌ History item missing required fields:', historyItem);
      return null;
    }

    console.log('🔄 Loading research from history:', historyItem.companyName);

    try {
      const loadedData = {
        companyName: historyItem.companyName,
        researchData: historyItem.researchData?.fullData || '',
        generatedContent: historyItem.generatedContent || { versionA: { subject: '', emailBody: '', linkedin: '', cadence: [] } },
        sessionId: historyItem.sessionId,
        researchCriteria: historyItem.researchCriteria,
        _loadedAt: new Date().toISOString() // For debugging
      };

      // Validate research data
      if (!loadedData.researchData || typeof loadedData.researchData !== 'string') {
        console.warn('⚠️ Invalid research data in history item, setting to empty string');
        loadedData.researchData = '';
      }

      console.log('✅ Successfully loaded research from history:', {
        companyName: loadedData.companyName,
        hasResearchData: !!loadedData.researchData,
        hasGeneratedContent: !!(loadedData.generatedContent && loadedData.generatedContent.versionA),
        sessionId: loadedData.sessionId
      });

      return loadedData;
    } catch (error) {
      console.error('❌ Error loading research from history:', error);
      return null;
    }
  }, []);

  // Delete history item with enhanced validation
  const deleteHistoryItem = useCallback((itemId) => {
    // Enhanced validation that accepts both string and numeric IDs for backward compatibility
    if (!itemId) {
      console.error('❌ Invalid itemId for deletion: itemId is null or undefined');
      return false;
    }

    // Convert numeric IDs to strings for consistent comparison
    const normalizedItemId = typeof itemId === 'number' ? itemId.toString() : itemId;

    if (typeof normalizedItemId !== 'string') {
      console.error('❌ Invalid itemId for deletion: itemId is not a string or number:', itemId);
      return false;
    }

    console.log('🗑️ Deleting history item:', normalizedItemId, '(original:', itemId, ')');

    try {
      setResearchHistory(current => {
        // Filter using string comparison for both string and numeric IDs
        const filtered = current.filter(item => {
          if (!item || !item.id) return false;
          const itemNormalizedId = typeof item.id === 'number' ? item.id.toString() : item.id;
          return itemNormalizedId !== normalizedItemId;
        });

        console.log('✅ Successfully deleted item. Remaining items:', filtered.length);
        return filtered;
      });
      return true;
    } catch (error) {
      console.error('❌ Error deleting history item:', error);
      return false;
    }
  }, []);

  // Toggle saved status with enhanced validation
  const toggleSaveHistoryItem = useCallback((itemId) => {
    // Enhanced validation that accepts both string and numeric IDs for backward compatibility
    if (!itemId) {
      console.error('❌ Invalid itemId for toggle save: itemId is null or undefined');
      return false;
    }

    // Convert numeric IDs to strings for consistent comparison
    const normalizedItemId = typeof itemId === 'number' ? itemId.toString() : itemId;

    if (typeof normalizedItemId !== 'string') {
      console.error('❌ Invalid itemId for toggle save: itemId is not a string or number:', itemId);
      return false;
    }

    console.log('⭐ Toggling save status for item:', normalizedItemId, '(original:', itemId, ')');

    try {
      setResearchHistory(current =>
        current.map(item => {
          if (!item || !item.id) return item;

          // Normalize both IDs for comparison
          const itemNormalizedId = typeof item.id === 'number' ? item.id.toString() : item.id;
          if (itemNormalizedId !== normalizedItemId) return item;

          const newStatus = !item.isSaved;
          console.log('📝 Toggled save status:', { itemId: normalizedItemId, wasSaved: item.isSaved, nowSaved: newStatus });

          return { ...item, isSaved: newStatus };
        })
      );
      return true;
    } catch (error) {
      console.error('❌ Error toggling save status:', error);
      return false;
    }
  }, []);

  // Rename history item with enhanced validation
  const renameHistoryItem = useCallback((itemId, newCompanyName) => {
    // Enhanced validation that accepts both string and numeric IDs for backward compatibility
    if (!itemId) {
      console.error('❌ Invalid itemId for rename: itemId is null or undefined');
      return false;
    }

    // Convert numeric IDs to strings for consistent comparison
    const normalizedItemId = typeof itemId === 'number' ? itemId.toString() : itemId;

    if (typeof normalizedItemId !== 'string') {
      console.error('❌ Invalid itemId for rename: itemId is not a string or number:', itemId);
      return false;
    }

    if (!newCompanyName || typeof newCompanyName !== 'string' || newCompanyName.trim().length === 0) {
      console.error('❌ Invalid newCompanyName for rename:', newCompanyName);
      return false;
    }

    console.log('✏️ Renaming history item:', { itemId: normalizedItemId, newCompanyName: newCompanyName.trim() });

    try {
      setResearchHistory(current =>
        current.map(item => {
          if (!item || !item.id) return item;

          // Normalize both IDs for comparison
          const itemNormalizedId = typeof item.id === 'number' ? item.id.toString() : item.id;
          if (itemNormalizedId !== normalizedItemId) return item;

          console.log('✅ Successfully renamed item from:', item.companyName, 'to:', newCompanyName.trim());
          return { ...item, companyName: newCompanyName.trim() };
        })
      );
      return true;
    } catch (error) {
      console.error('❌ Error renaming history item:', error);
      return false;
    }
  }, []);

  // Clear all history with confirmation
  const clearHistory = useCallback(() => {
    console.log('🧹 Clearing all research history...');

    try {
      setResearchHistory([]);
      console.log('✅ Successfully cleared all research history');
      return true;
    } catch (error) {
      console.error('❌ Error clearing history:', error);
      return false;
    }
  }, []);

  // Get history statistics with enhanced data
  const getHistoryStats = useCallback(() => {
    const total = researchHistory.length;
    const saved = researchHistory.filter(item => item && item.isSaved).length;
    const recent = researchHistory.filter(item => {
      if (!item || !item.timestamp) return false;
      const itemDate = new Date(item.timestamp);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return itemDate > weekAgo;
    }).length;

    // Get storage information
    const storageInfo = storageManager.getStorageInfo();

    return {
      total,
      saved,
      recent,
      storage: storageInfo,
      lastUpdated: new Date().toISOString()
    };
  }, [researchHistory, storageManager]);

  // Enhanced debugging and diagnostic utilities
  const getDiagnostics = useCallback(() => {
    const diagnostics = {
      hook: {
        isInitialized,
        historyLength: researchHistory.length,
        storageAvailable: storageManager.isAvailable,
        debugMode: storageManager.debugMode
      },
      storage: storageManager.getStorageInfo(),
      history: {
        totalItems: researchHistory.length,
        savedItems: researchHistory.filter(item => item && item.isSaved).length,
        recentItems: researchHistory.filter(item => {
          if (!item || !item.timestamp) return false;
          const itemDate = new Date(item.timestamp);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return itemDate > weekAgo;
        }).length,
        latestItem: researchHistory[0] ? {
          companyName: researchHistory[0].companyName,
          timestamp: researchHistory[0].timestamp,
          hasGeneratedContent: !!(researchHistory[0].generatedContent && researchHistory[0].generatedContent.versionA)
        } : null
      },
      environment: {
        hasLocalStorage: typeof localStorage !== 'undefined',
        hasWindow: typeof window !== 'undefined',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown'
      }
    };

    console.log('🔍 Research History Diagnostics:', diagnostics);
    return diagnostics;
  }, [researchHistory, storageManager, isInitialized]);

  // Force re-initialization (for debugging and recovery)
  const reinitialize = useCallback(() => {
    console.log('🔄 Force reinitializing research history...');

    try {
      setIsInitialized(false);
      setResearchHistory([]);

      // Force immediate reload
      setTimeout(() => {
        const savedHistory = storageManager.get('researchHistory', []);
        const validHistory = savedHistory.filter(item => {
          const isValid = item &&
            typeof item === 'object' &&
            item.id &&
            item.companyName &&
            item.timestamp;

          if (!isValid && storageManager.debugMode) {
            console.warn('⚠️ Invalid history item during reinitialization:', item);
          }

          return isValid;
        }).map(item => {
          // Normalize numeric IDs to strings for consistency
          if (typeof item.id === 'number') {
            console.log('🔧 Normalizing numeric ID to string during reinit:', item.id, '->', item.id.toString());
            return {
              ...item,
              id: item.id.toString()
            };
          }
          return item;
        });

        console.log('📚 Reinitialized research history:', validHistory.length, 'items');
        setResearchHistory(validHistory);
        setIsInitialized(true);
      }, 100);

      return true;
    } catch (error) {
      console.error('❌ Error during reinitialization:', error);
      return false;
    }
  }, [storageManager]);

  return {
    researchHistory,
    addToResearchHistory,
    loadResearchFromHistory,
    deleteHistoryItem,
    toggleSaveHistoryItem,
    renameHistoryItem,
    clearHistory,
    getHistoryStats,
    getDiagnostics,
    reinitialize,
    isInitialized,
    storageManager
  };
};

export default useResearchHistory;