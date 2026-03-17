// src/utils/fieldValidation.test.js - Field validation utilities tests
import {
  FIELD_NAMES,
  createFieldConstants,
  devModeFieldCheck,
  getCorrectFieldName,
  isValidFieldName,
  validateObjectFields
} from './fieldValidation.js';

describe('Field Validation Utilities', () => {
  describe('FIELD_NAMES', () => {
    test('should have required model fields', () => {
      expect(FIELD_NAMES.RESEARCH_MODEL).toBe('researchModel');
      expect(FIELD_NAMES.CONTENT_MODEL).toBe('contentModel');
      expect(FIELD_NAMES.TONE_AND_MODELS).toBe('toneAndModels');
    });

    test('should have legacy mappings', () => {
      expect(FIELD_NAMES.LEGACY_MAPPINGS.contentGenerationModel).toBe('contentModel');
      expect(FIELD_NAMES.LEGACY_MAPPINGS.researchGenerationModel).toBe('researchModel');
    });
  });

  describe('isValidFieldName', () => {
    test('should validate correct field names', () => {
      expect(isValidFieldName('researchModel')).toBe(true);
      expect(isValidFieldName('contentModel')).toBe(true);
      expect(isValidFieldName('toneAndModels')).toBe(true);
    });

    test('should reject invalid field names', () => {
      expect(isValidFieldName('contentGenerationModel')).toBe(false);
      expect(isValidFieldName('invalidField')).toBe(false);
      expect(isValidFieldName('')).toBe(false);
      expect(isValidFieldName(null)).toBe(false);
    });

    test('should provide context in error messages', () => {
      const consoleSpy = jest.spyOn(console, 'error');
      isValidFieldName('invalidField', 'TestComponent');
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('TestComponent')
      );
      consoleSpy.mockRestore();
    });
  });

  describe('getCorrectFieldName', () => {
    test('should return correct field name for legacy fields', () => {
      expect(getCorrectFieldName('contentGenerationModel')).toBe('contentModel');
      expect(getCorrectFieldName('researchGenerationModel')).toBe('researchModel');
    });

    test('should return same field name for valid fields', () => {
      expect(getCorrectFieldName('contentModel')).toBe('contentModel');
      expect(getCorrectFieldName('researchModel')).toBe('researchModel');
    });

    test('should handle null/undefined', () => {
      expect(getCorrectFieldName(null)).toBeNull();
      expect(getCorrectFieldName(undefined)).toBeUndefined();
    });
  });

  describe('validateObjectFields', () => {
    test('should validate correct object', () => {
      const obj = {
        researchModel: 'openai/gpt-4',
        contentModel: 'deepseek/deepseek-chat'
      };

      const result = validateObjectFields(obj, 'TestComponent');
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.legacyFieldsFound).toHaveLength(0);
    });

    test('should detect legacy fields', () => {
      const obj = {
        contentGenerationModel: 'openai/gpt-4',
        researchModel: 'deepseek/deepseek-chat'
      };

      const result = validateObjectFields(obj, 'TestComponent');
      expect(result.isValid).toBe(false);
      expect(result.legacyFieldsFound).toHaveLength(1);
      expect(result.legacyFieldsFound[0].oldField).toBe('contentGenerationModel');
      expect(result.legacyFieldsFound[0].newField).toBe('contentModel');
      expect(result.correctedFields.contentModel).toBe('openai/gpt-4');
    });

    test('should detect invalid fields', () => {
      const obj = {
        researchModel: 'openai/gpt-4',
        invalidField: 'some-value'
      };

      const result = validateObjectFields(obj, 'TestComponent');
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toContain('invalidField');
    });

    test('should handle invalid input', () => {
      const result = validateObjectFields(null, 'TestComponent');
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
    });
  });

  describe('createFieldConstants', () => {
    test('should create field constants', () => {
      const fields = ['researchModel', 'contentModel'];
      const constants = createFieldConstants('TestComponent', fields);

      expect(constants.RESEARCH_MODEL).toBe('researchModel');
      expect(constants.CONTENT_MODEL).toBe('contentModel');
    });

    test('should freeze constants object', () => {
      const constants = createFieldConstants('TestComponent', ['researchModel']);
      expect(() => {
        constants.RESEARCH_MODEL = 'modified';
      }).toThrow();
    });
  });

  describe('devModeFieldCheck', () => {
    test('should log field names in development mode', () => {
      const originalNodeEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const consoleSpy = jest.spyOn(console, 'log');
      devModeFieldCheck('TestComponent', { researchModel: 'openai/gpt-4' });
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('TestComponent')
      );
      consoleSpy.mockRestore();

      process.env.NODE_ENV = originalNodeEnv;
    });

    test('should not log in production mode', () => {
      const originalNodeEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const consoleSpy = jest.spyOn(console, 'log');
      devModeFieldCheck('TestComponent', { researchModel: 'openai/gpt-4' });
      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();

      process.env.NODE_ENV = originalNodeEnv;
    });
  });
});