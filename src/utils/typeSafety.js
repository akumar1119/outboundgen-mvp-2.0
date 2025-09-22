// src/utils/typeSafety.js
// Comprehensive type safety utilities to prevent undefined property access and type mismatches

/**
 * Safe property access with nested path support
 * @param {Object} obj - Object to access
 * @param {string|string[]} path - Path to property (e.g., 'a.b.c' or ['a', 'b', 'c'])
 * @param {any} defaultValue - Default value if path doesn't exist
 * @returns {any} Value at path or default value
 */
export const safeGet = (obj, path, defaultValue = undefined) => {
  if (obj === null || obj === undefined) {
    return defaultValue;
  }

  const keys = Array.isArray(path) ? path : path.split('.');
  let current = obj;

  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return defaultValue;
    }
    current = current[key];
  }

  return current !== undefined && current !== null ? current : defaultValue;
};

/**
 * Safe property setter with nested path support
 * @param {Object} obj - Object to modify
 * @param {string|string[]} path - Path to property
 * @param {any} value - Value to set
 * @returns {Object} Modified object
 */
export const safeSet = (obj, path, value) => {
  if (obj === null || obj === undefined) {
    return obj;
  }

  const keys = Array.isArray(path) ? path : path.split('.');
  let current = obj;

  // Navigate to the parent of the target property
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (current[key] === null || current[key] === undefined || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }

  // Set the value
  const finalKey = keys[keys.length - 1];
  current[finalKey] = value;

  return obj;
};

/**
 * Type checking utilities
 */
export const typeUtils = {
  isString: (value) => typeof value === 'string',
  isNumber: (value) => typeof value === 'number' && !isNaN(value),
  isBoolean: (value) => typeof value === 'boolean',
  isArray: (value) => Array.isArray(value),
  isObject: (value) => value !== null && typeof value === 'object' && !Array.isArray(value),
  isFunction: (value) => typeof value === 'function',
  isUndefined: (value) => value === undefined,
  isNull: (value) => value === null,
  isDefined: (value) => value !== undefined,
  isEmpty: (value) => {
    if (value === null || value === undefined) return true;
    if (typeUtils.isString(value)) return value.trim() === '';
    if (typeUtils.isArray(value)) return value.length === 0;
    if (typeUtils.isObject(value)) return Object.keys(value).length === 0;
    return false;
  }
};

/**
 * String utilities with type safety
 */
export const stringUtils = {
  /**
   * Safely convert any value to string
   */
  toString: (value, fallback = '') => {
    if (value === null || value === undefined) return fallback;
    if (typeUtils.isString(value)) return value;
    if (typeUtils.isNumber(value) || typeUtils.isBoolean(value)) return String(value);
    if (typeUtils.isObject(value) || typeUtils.isArray(value)) return JSON.stringify(value);
    return fallback;
  },

  /**
   * Safely truncate string with ellipsis
   */
  truncate: (str, maxLength = 100, ellipsis = '...') => {
    const safeStr = stringUtils.toString(str);
    return safeStr.length > maxLength ? safeStr.substring(0, maxLength) + ellipsis : safeStr;
  },

  /**
   * Safely trim string
   */
  trim: (str) => {
    return stringUtils.toString(str).trim();
  },

  /**
   * Safely convert to title case
   */
  toTitleCase: (str) => {
    const safeStr = stringUtils.toString(str);
    return safeStr.replace(/\w\S*/g, (txt) => {
      return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    });
  }
};

/**
 * Array utilities with type safety
 */
export const arrayUtils = {
  /**
   * Safely ensure value is an array
   */
  ensureArray: (value) => {
    if (typeUtils.isArray(value)) return value;
    if (value === null || value === undefined) return [];
    return [value];
  },

  /**
   * Safely remove duplicates from array
   */
  unique: (arr, keyFn = null) => {
    const safeArr = arrayUtils.ensureArray(arr);
    if (keyFn) {
      const seen = new Set();
      return safeArr.filter(item => {
        const key = keyFn(item);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }
    return [...new Set(safeArr)];
  },

  /**
   * Safely filter array
   */
  filter: (arr, predicate) => {
    return arrayUtils.ensureArray(arr).filter(predicate);
  },

  /**
   * Safely map array
   */
  map: (arr, mapper) => {
    return arrayUtils.ensureArray(arr).map(mapper);
  },

  /**
   * Safely find item in array
   */
  find: (arr, predicate, defaultValue = null) => {
    const safeArr = arrayUtils.ensureArray(arr);
    return safeArr.find(predicate) || defaultValue;
  }
};

/**
 * Object utilities with type safety
 */
export const objectUtils = {
  /**
   * Safely merge objects
   */
  merge: (target, ...sources) => {
    const safeTarget = typeUtils.isObject(target) ? target : {};
    return Object.assign({}, safeTarget, ...sources.filter(source => typeUtils.isObject(source)));
  },

  /**
   * Safely pick properties from object
   */
  pick: (obj, keys) => {
    const safeObj = typeUtils.isObject(obj) ? obj : {};
    const result = {};
    keys.forEach(key => {
      if (key in safeObj) {
        result[key] = safeObj[key];
      }
    });
    return result;
  },

  /**
   * Safely omit properties from object
   */
  omit: (obj, keys) => {
    const safeObj = typeUtils.isObject(obj) ? obj : {};
    const result = { ...safeObj };
    keys.forEach(key => {
      delete result[key];
    });
    return result;
  },

  /**
   * Safely flatten object with dot notation
   */
  flatten: (obj, prefix = '') => {
    const safeObj = typeUtils.isObject(obj) ? obj : {};
    const result = {};

    Object.keys(safeObj).forEach(key => {
      const value = safeObj[key];
      const newKey = prefix ? `${prefix}.${key}` : key;

      if (typeUtils.isObject(value) && !typeUtils.isArray(value)) {
        Object.assign(result, objectUtils.flatten(value, newKey));
      } else {
        result[newKey] = value;
      }
    });

    return result;
  }
};

/**
 * Validation utilities
 */
export const validationUtils = {
  /**
   * Validate email format
   */
  isEmail: (email) => {
    const safeEmail = stringUtils.toString(email);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(safeEmail);
  },

  /**
   * Validate URL format
   */
  isURL: (url) => {
    const safeURL = stringUtils.toString(url);
    try {
      new URL(safeURL);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Validate required fields
   */
  validateRequired: (obj, requiredFields) => {
    const errors = [];
    const safeObj = typeUtils.isObject(obj) ? obj : {};

    requiredFields.forEach(field => {
      if (!typeUtils.isDefined(safeObj[field]) || typeUtils.isEmpty(safeObj[field])) {
        errors.push(`Field '${field}' is required`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  /**
   * Validate object against schema
   */
  validateSchema: (obj, schema) => {
    const errors = [];
    const safeObj = typeUtils.isObject(obj) ? obj : {};

    Object.keys(schema).forEach(field => {
      const rules = schema[field];
      const value = safeObj[field];

      // Required validation
      if (rules.required && !typeUtils.isDefined(value)) {
        errors.push(`Field '${field}' is required`);
        return;
      }

      // Skip other validations if field is not required and not present
      if (!typeUtils.isDefined(value)) return;

      // Type validation
      if (rules.type) {
        switch (rules.type) {
          case 'string':
            if (!typeUtils.isString(value)) {
              errors.push(`Field '${field}' must be a string`);
            }
            break;
          case 'number':
            if (!typeUtils.isNumber(value)) {
              errors.push(`Field '${field}' must be a number`);
            }
            break;
          case 'boolean':
            if (!typeUtils.isBoolean(value)) {
              errors.push(`Field '${field}' must be a boolean`);
            }
            break;
          case 'array':
            if (!typeUtils.isArray(value)) {
              errors.push(`Field '${field}' must be an array`);
            }
            break;
          case 'object':
            if (!typeUtils.isObject(value)) {
              errors.push(`Field '${field}' must be an object`);
            }
            break;
        }
      }

      // Custom validation
      if (rules.validate && typeUtils.isFunction(rules.validate)) {
        const customError = rules.validate(value);
        if (customError) {
          errors.push(customError);
        }
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  }
};

/**
 * Safe API response handler
 */
export const safeAPIResponse = {
  /**
   * Safely extract data from API response
   */
  extractData: (response, path = 'data', defaultValue = null) => {
    return safeGet(response, path, defaultValue);
  },

  /**
   * Safely check if API response is successful
   */
  isSuccess: (response) => {
    if (!response) return false;
    return safeGet(response, 'success', false) === true;
  },

  /**
   * Safely extract error from API response
   */
  extractError: (response) => {
    if (!response) return null;
    return safeGet(response, 'error') || safeGet(response, 'message');
  },

  /**
   * Safely extract pagination info
   */
  extractPagination: (response) => {
    return {
      page: safeGet(response, 'pagination.page', 1),
      limit: safeGet(response, 'pagination.limit', 10),
      total: safeGet(response, 'pagination.total', 0),
      hasNext: safeGet(response, 'pagination.hasNext', false),
      hasPrev: safeGet(response, 'pagination.hasPrev', false)
    };
  }
};

/**
 * React Hook for type-safe state management
 */
export const useTypeSafeState = (initialValue, validator = null) => {
  const [state, setState] = React.useState(initialValue);
  const [error, setError] = React.useState(null);

  const setValidatedState = React.useCallback((value) => {
    try {
      if (validator) {
        const validation = validator(value);
        if (!validation.isValid) {
          setError(validation.errors);
          return;
        }
      }
      setState(value);
      setError(null);
    } catch (err) {
      setError([err.message]);
    }
  }, [validator]);

  return [state, setValidatedState, error];
};

/**
 * Safe event handler wrapper
 */
export const safeEventHandler = (handler) => {
  return (...args) => {
    try {
      return handler(...args);
    } catch (error) {
      console.error('Event handler error:', error);
      // Prevent event propagation errors from breaking the application
      return null;
    }
  };
};

/**
 * Safe timeout wrapper
 */
export const safeTimeout = (callback, delay) => {
  const timeoutId = setTimeout(() => {
    try {
      callback();
    } catch (error) {
      console.error('Timeout callback error:', error);
    }
  }, delay);

  return () => clearTimeout(timeoutId);
};

/**
 * Safe interval wrapper
 */
export const safeInterval = (callback, interval) => {
  const intervalId = setInterval(() => {
    try {
      callback();
    } catch (error) {
      console.error('Interval callback error:', error);
    }
  }, interval);

  return () => clearInterval(intervalId);
};

export default {
  safeGet,
  safeSet,
  typeUtils,
  stringUtils,
  arrayUtils,
  objectUtils,
  validationUtils,
  safeAPIResponse,
  useTypeSafeState,
  safeEventHandler,
  safeTimeout,
  safeInterval
};