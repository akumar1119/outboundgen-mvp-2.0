// src/utils/migrationUtils.jsx
import { useState, useEffect, useCallback } from 'react';

// Migration version constants
export const MIGRATION_VERSIONS = {
  LEGACY: '1.0.0',
  NEW_RESEARCH_CRITERIA: '2.0.0',
  CURRENT: '2.0.0'
};

// Migration status constants
export const MIGRATION_STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  FAILED: 'failed',
  ROLLED_BACK: 'rolled_back'
};

// Data validation schemas
export const VALIDATION_SCHEMAS = {
  LEGACY_CRITERIA: {
    industry: { type: 'string', required: false, maxLength: 500 },
    companySize: { type: 'string', required: false, maxLength: 100 },
    geographicRegion: { type: 'string', required: false, maxLength: 100 },
    businessModel: { type: 'string', required: false, maxLength: 500 },
    targetAudience: { type: 'string', required: false, maxLength: 500 },
    valueProposition: { type: 'string', required: false, maxLength: 500 },
    competitiveLandscape: { type: 'string', required: false, maxLength: 500 },
    recentDevelopments: { type: 'string', required: false, maxLength: 500 },
    specificGoals: { type: 'string', required: false, maxLength: 500 }
  },
  NEW_CRITERIA: {
    businessContext: { type: 'string', required: true, minLength: 10, maxLength: 1000 },
    researchPriority: { type: 'string', required: true, minLength: 5, maxLength: 500 },
    solutionRelevance: { type: 'string', required: true, minLength: 5, maxLength: 500 },
    additionalContext: { type: 'string', required: false, maxLength: 1000 }
  }
};

// Migration utilities class
class MigrationManager {
  constructor() {
    this.migrationHistory = this.loadMigrationHistory();
    this.backupData = this.loadBackupData();
  }

  // Load migration history from localStorage
  loadMigrationHistory() {
    try {
      const history = localStorage.getItem('migrationHistory');
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error loading migration history:', error);
      return [];
    }
  }

  // Save migration history to localStorage
  saveMigrationHistory() {
    try {
      localStorage.setItem('migrationHistory', JSON.stringify(this.migrationHistory));
    } catch (error) {
      console.error('Error saving migration history:', error);
    }
  }

  // Load backup data from localStorage
  loadBackupData() {
    try {
      const backup = localStorage.getItem('migrationBackup');
      return backup ? JSON.parse(backup) : null;
    } catch (error) {
      console.error('Error loading backup data:', error);
      return null;
    }
  }

  // Save backup data to localStorage
  saveBackupData(data) {
    try {
      localStorage.setItem('migrationBackup', JSON.stringify({
        ...data,
        backupTimestamp: new Date().toISOString(),
        version: MIGRATION_VERSIONS.LEGACY
      }));
      this.backupData = data;
    } catch (error) {
      console.error('Error saving backup data:', error);
    }
  }

  // Create migration record
  createMigrationRecord(type, fromVersion, toVersion, data) {
    return {
      id: `migration_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      fromVersion,
      toVersion,
      status: MIGRATION_STATUS.NOT_STARTED,
      startTime: null,
      endTime: null,
      data,
      errors: [],
      metadata: {
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
        dataSize: JSON.stringify(data).length
      }
    };
  }

  // Validate data against schema
  validateData(data, schema) {
    const errors = [];
    const validatedData = {};

    Object.entries(schema).forEach(([field, rules]) => {
      const value = data[field];
      
      // Check required fields
      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push(`${field} is required`);
        return;
      }

      // Skip validation for optional fields that are empty
      if (!rules.required && (value === undefined || value === null || value === '')) {
        validatedData[field] = '';
        return;
      }

      // Type validation
      if (rules.type && typeof value !== rules.type) {
        errors.push(`${field} must be of type ${rules.type}`);
        return;
      }

      // Length validation
      if (rules.minLength && value.length < rules.minLength) {
        errors.push(`${field} must be at least ${rules.minLength} characters long`);
        return;
      }

      if (rules.maxLength && value.length > rules.maxLength) {
        errors.push(`${field} must be no more than ${rules.maxLength} characters long`);
        return;
      }

      // If all validations pass
      validatedData[field] = value;
    });

    return {
      isValid: errors.length === 0,
      errors,
      data: validatedData
    };
  }

  // Backup existing data
  async backupExistingData() {
    try {
      // Backup legacy research criteria
      const legacyData = this.loadDataFromStorage('legacyResearchCriteria');
      const userData = this.loadDataFromStorage('userPersona');
      const settings = this.loadDataFromStorage('appSettings');

      const backup = {
        legacyResearchCriteria: legacyData,
        userPersona: userData,
        appSettings: settings,
        timestamp: new Date().toISOString()
      };

      this.saveBackupData(backup);
      return backup;
    } catch (error) {
      console.error('Error backing up data:', error);
      throw new Error('Failed to backup existing data');
    }
  }

  // Load data from localStorage
  loadDataFromStorage(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error(`Error loading ${key} from storage:`, error);
      return null;
    }
  }

  // Save data to localStorage
  saveDataToStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error saving ${key} to storage:`, error);
      throw new Error(`Failed to save ${key} to storage`);
    }
  }

  // Migration from legacy to new research criteria
  async migrateToNewCriteria(legacyData) {
    const migrationRecord = this.createMigrationRecord(
      'research_criteria',
      MIGRATION_VERSIONS.LEGACY,
      MIGRATION_VERSIONS.NEW_RESEARCH_CRITERIA,
      legacyData
    );

    try {
      // Update status to in progress
      migrationRecord.status = MIGRATION_STATUS.IN_PROGRESS;
      migrationRecord.startTime = new Date().toISOString();
      this.migrationHistory.push(migrationRecord);
      this.saveMigrationHistory();

      // Validate legacy data
      const validation = this.validateData(legacyData, VALIDATION_SCHEMAS.LEGACY_CRITERIA);
      if (!validation.isValid) {
        migrationRecord.errors = validation.errors;
        migrationRecord.status = MIGRATION_STATUS.FAILED;
        migrationRecord.endTime = new Date().toISOString();
        this.saveMigrationHistory();
        throw new Error(`Legacy data validation failed: ${validation.errors.join(', ')}`);
      }

      // Perform migration logic
      const newData = {
        businessContext: this.combineFields([
          legacyData.industry,
          legacyData.companySize,
          legacyData.geographicRegion
        ]),
        researchPriority: this.combineFields([
          legacyData.targetAudience,
          legacyData.specificGoals
        ]),
        solutionRelevance: this.combineFields([
          legacyData.valueProposition,
          legacyData.businessModel
        ]),
        additionalContext: this.combineFields([
          legacyData.competitiveLandscape,
          legacyData.recentDevelopments
        ])
      };

      // Validate new data
      const newValidation = this.validateData(newData, VALIDATION_SCHEMAS.NEW_CRITERIA);
      if (!newValidation.isValid) {
        migrationRecord.errors = newValidation.errors;
        migrationRecord.status = MIGRATION_STATUS.FAILED;
        migrationRecord.endTime = new Date().toISOString();
        this.saveMigrationHistory();
        throw new Error(`New data validation failed: ${newValidation.errors.join(', ')}`);
      }

      // Save new data
      this.saveDataToStorage('newResearchCriteria', newValidation.data);

      // Update migration record
      migrationRecord.status = MIGRATION_STATUS.COMPLETED;
      migrationRecord.endTime = new Date().toISOString();
      migrationRecord.migratedData = newValidation.data;
      this.saveMigrationHistory();

      return {
        success: true,
        data: newValidation.data,
        migrationRecord
      };

    } catch (error) {
      migrationRecord.status = MIGRATION_STATUS.FAILED;
      migrationRecord.endTime = new Date().toISOString();
      migrationRecord.errors = [error.message];
      this.saveMigrationHistory();
      throw error;
    }
  }

  // Migration from new to legacy research criteria
  async migrateToLegacyCriteria(newData) {
    const migrationRecord = this.createMigrationRecord(
      'research_criteria_reverse',
      MIGRATION_VERSIONS.NEW_RESEARCH_CRITERIA,
      MIGRATION_VERSIONS.LEGACY,
      newData
    );

    try {
      // Update status to in progress
      migrationRecord.status = MIGRATION_STATUS.IN_PROGRESS;
      migrationRecord.startTime = new Date().toISOString();
      this.migrationHistory.push(migrationRecord);
      this.saveMigrationHistory();

      // Validate new data
      const validation = this.validateData(newData, VALIDATION_SCHEMAS.NEW_CRITERIA);
      if (!validation.isValid) {
        migrationRecord.errors = validation.errors;
        migrationRecord.status = MIGRATION_STATUS.FAILED;
        migrationRecord.endTime = new Date().toISOString();
        this.saveMigrationHistory();
        throw new Error(`New data validation failed: ${validation.errors.join(', ')}`);
      }

      // Perform reverse migration logic
      const legacyData = {
        industry: this.extractField(newData.businessContext, 0),
        companySize: this.extractField(newData.businessContext, 1),
        geographicRegion: this.extractField(newData.businessContext, 2),
        businessModel: this.extractField(newData.solutionRelevance, 0),
        targetAudience: this.extractField(newData.researchPriority, 0),
        valueProposition: this.extractField(newData.solutionRelevance, 1),
        competitiveLandscape: this.extractField(newData.additionalContext, 0),
        recentDevelopments: this.extractField(newData.additionalContext, 1),
        specificGoals: this.extractField(newData.researchPriority, 1)
      };

      // Validate legacy data
      const legacyValidation = this.validateData(legacyData, VALIDATION_SCHEMAS.LEGACY_CRITERIA);
      if (!legacyValidation.isValid) {
        migrationRecord.errors = legacyValidation.errors;
        migrationRecord.status = MIGRATION_STATUS.FAILED;
        migrationRecord.endTime = new Date().toISOString();
        this.saveMigrationHistory();
        throw new Error(`Legacy data validation failed: ${legacyValidation.errors.join(', ')}`);
      }

      // Save legacy data
      this.saveDataToStorage('legacyResearchCriteria', legacyValidation.data);

      // Update migration record
      migrationRecord.status = MIGRATION_STATUS.COMPLETED;
      migrationRecord.endTime = new Date().toISOString();
      migrationRecord.migratedData = legacyValidation.data;
      this.saveMigrationHistory();

      return {
        success: true,
        data: legacyValidation.data,
        migrationRecord
      };

    } catch (error) {
      migrationRecord.status = MIGRATION_STATUS.FAILED;
      migrationRecord.endTime = new Date().toISOString();
      migrationRecord.errors = [error.message];
      this.saveMigrationHistory();
      throw error;
    }
  }

  // Restore from backup
  async restoreFromBackup() {
    if (!this.backupData) {
      throw new Error('No backup data available');
    }

    try {
      // Restore each piece of data
      if (this.backupData.legacyResearchCriteria) {
        this.saveDataToStorage('legacyResearchCriteria', this.backupData.legacyResearchCriteria);
      }
      if (this.backupData.userPersona) {
        this.saveDataToStorage('userPersona', this.backupData.userPersona);
      }
      if (this.backupData.appSettings) {
        this.saveDataToStorage('appSettings', this.backupData.appSettings);
      }

      // Clear new research criteria
      localStorage.removeItem('newResearchCriteria');

      return { success: true, message: 'Data restored from backup' };
    } catch (error) {
      console.error('Error restoring from backup:', error);
      throw new Error('Failed to restore from backup');
    }
  }

  // Combine multiple fields into one
  combineFields(fields) {
    return fields
      .filter(field => field && field.trim())
      .join(' ')
      .trim();
  }

  // Extract field from combined string
  extractField(combined, index) {
    const parts = combined.split(' ');
    return parts[index] || '';
  }

  // Get migration history
  getMigrationHistory() {
    return this.migrationHistory;
  }

  // Get backup info
  getBackupInfo() {
    return this.backupData ? {
      hasBackup: true,
      timestamp: this.backupData.timestamp,
      version: this.backupData.version,
      dataSize: JSON.stringify(this.backupData).length
    } : {
      hasBackup: false
    };
  }

  // Clear migration history
  clearMigrationHistory() {
    this.migrationHistory = [];
    localStorage.removeItem('migrationHistory');
  }

  // Clear backup data
  clearBackupData() {
    this.backupData = null;
    localStorage.removeItem('migrationBackup');
  }
}

// React hook for migration utilities
export const useMigration = () => {
  const [migrationManager] = useState(() => new MigrationManager());
  const [migrationHistory, setMigrationHistory] = useState([]);
  const [backupInfo, setBackupInfo] = useState(null);
  const [isMigrating, setIsMigrating] = useState(false);

  // Refresh migration history and backup info
  const refreshData = useCallback(() => {
    setMigrationHistory(migrationManager.getMigrationHistory());
    setBackupInfo(migrationManager.getBackupInfo());
  }, [migrationManager]);

  // Initialize data
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Create backup
  const createBackup = useCallback(async () => {
    try {
      setIsMigrating(true);
      const backup = await migrationManager.backupExistingData();
      refreshData();
      return backup;
    } catch (error) {
      console.error('Error creating backup:', error);
      throw error;
    } finally {
      setIsMigrating(false);
    }
  }, [migrationManager, refreshData]);

  // Migrate to new criteria
  const migrateToNew = useCallback(async (legacyData) => {
    try {
      setIsMigrating(true);
      const result = await migrationManager.migrateToNewCriteria(legacyData);
      refreshData();
      return result;
    } catch (error) {
      console.error('Error migrating to new criteria:', error);
      throw error;
    } finally {
      setIsMigrating(false);
    }
  }, [migrationManager, refreshData]);

  // Migrate to legacy criteria
  const migrateToLegacy = useCallback(async (newData) => {
    try {
      setIsMigrating(true);
      const result = await migrationManager.migrateToLegacyCriteria(newData);
      refreshData();
      return result;
    } catch (error) {
      console.error('Error migrating to legacy criteria:', error);
      throw error;
    } finally {
      setIsMigrating(false);
    }
  }, [migrationManager, refreshData]);

  // Restore from backup
  const restoreFromBackup = useCallback(async () => {
    try {
      setIsMigrating(true);
      const result = await migrationManager.restoreFromBackup();
      refreshData();
      return result;
    } catch (error) {
      console.error('Error restoring from backup:', error);
      throw error;
    } finally {
      setIsMigrating(false);
    }
  }, [migrationManager, refreshData]);

  // Clear migration history
  const clearHistory = useCallback(() => {
    migrationManager.clearMigrationHistory();
    refreshData();
  }, [migrationManager, refreshData]);

  // Clear backup data
  const clearBackup = useCallback(() => {
    migrationManager.clearBackupData();
    refreshData();
  }, [migrationManager, refreshData]);

  return {
    // State
    migrationHistory,
    backupInfo,
    isMigrating,
    
    // Actions
    createBackup,
    migrateToNew,
    migrateToLegacy,
    restoreFromBackup,
    clearHistory,
    clearBackup,
    refreshData,
    
    // Utilities
    migrationManager,
    MIGRATION_STATUS,
    MIGRATION_VERSIONS,
    VALIDATION_SCHEMAS
  };
};

export default MigrationManager;