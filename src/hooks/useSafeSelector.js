// src/hooks/useSafeSelector.js - Prevents infinite loops in Zustand selectors

import { useEffect, useRef, useMemo, useCallback } from 'react';

/**
 * Creates a stable selector to prevent infinite loops in Zustand stores
 * @param {Function} selector - The selector function
 * @param {Array} deps - Dependencies for the selector
 * @returns {Function} - Stable selector function
 */
export function useSafeSelector(selector, deps = []) {
  const selectorRef = useRef(selector);
  const depsRef = useRef(deps);

  // Update ref only when dependencies actually change
  useEffect(() => {
    const hasDepsChanged = deps.length !== depsRef.current.length ||
      deps.some((dep, i) => dep !== depsRef.current[i]);

    if (hasDepsChanged) {
      selectorRef.current = selector;
      depsRef.current = deps;
    }
  }, [deps, selector]);

  // Return memoized selector
  return useMemo(() => {
    return (...args) => selectorRef.current(...args);
  }, []);
}

/**
 * Creates stable selectors for nested Zustand state
 * @param {Object} selectors - Object with selector functions
 * @returns {Object} - Object with stable selectors
 */
export function useSafeSelectors(selectors) {
  const safeSelectors = useMemo(() => {
    const result = {};

    Object.entries(selectors).forEach(([key, selectorFn]) => {
      result[key] = (state) => {
        try {
          return selectorFn(state);
        } catch (error) {
          console.warn(`Selector error for ${key}:`, error);
          return null;
        }
      };
    });

    return result;
  }, [selectors]);

  return safeSelectors;
}

/**
 * Hook to prevent infinite loops in useEffect dependencies
 * @param {Array} deps - Dependency array
 * @param {Function} validator - Optional validator function
 * @returns {Array} - Stable dependency array
 */
export function useStableDeps(deps, validator = null) {
  const depsRef = useRef(deps);
  const validatorRef = useRef(validator);

  useEffect(() => {
    let shouldUpdate = true;

    if (validatorRef.current) {
      shouldUpdate = validatorRef.current(deps, depsRef.current);
    } else {
      // Default comparison: check if any dependency actually changed
      shouldUpdate = deps.length !== depsRef.current.length ||
        deps.some((dep, i) => dep !== depsRef.current[i]);
    }

    if (shouldUpdate) {
      depsRef.current = deps;
      validatorRef.current = validator;
    }
  }, [deps, validator]);

  return depsRef.current;
}

/**
 * Hook to safely use Zustand store with stable selectors for a single selector
 * @param {Function} useStore - Zustand store hook
 * @param {Function} selector - Selector function
 * @returns {any} - Selected state value
 */
export function useSafeSelectorSingle(useStore, selector) {
  const stableSelector = useSafeSelector(selector, []);
  return useStore(stableSelector);
}

/**
 * Hook to safely use Zustand store with multiple selectors
 * This function provides a simplified API for common use cases
 * @param {Function} useStore - Zustand store hook
 * @param {Object} selectors - Selectors object (max 3 for simplicity)
 * @returns {Object} - Selected state values
 */
export function useSafeStore(useStore, selectors = {}) {
  const safeSelectors = useSafeSelectors(selectors);
  const keys = Object.keys(safeSelectors);

  // Always call hooks in the same order with dummy selectors if needed
  const selector1 = safeSelectors[keys[0]] || (() => null);
  const selector2 = safeSelectors[keys[1]] || (() => null);
  const selector3 = safeSelectors[keys[2]] || (() => null);

  // Call hooks unconditionally at the top level
  const value1 = useStore(selector1);
  const value2 = useStore(selector2);
  const value3 = useStore(selector3);

  // Return memoized result with only the requested keys
  return useMemo(() => {
    const result = {};
    if (keys[0]) result[keys[0]] = value1;
    if (keys[1]) result[keys[1]] = value2;
    if (keys[2]) result[keys[2]] = value3;
    return result;
  }, [value1, value2, value3, keys]);
}

/**
 * Hook to validate and guard against problematic state updates
 * @param {Function} setState - State setter function
 * @param {Function} validator - Validation function
 * @returns {Function} - Safe state setter
 */
export function useSafeStateSetter(setState, validator = null) {
  return useCallback((newValue) => {
    try {
      // Validate if validator is provided
      if (validator && !validator(newValue)) {
        console.warn('Invalid state value:', newValue);
        return false;
      }

      // Check for circular references
      if (newValue && typeof newValue === 'object') {
        const seen = new WeakSet();
        const hasCircularRef = (obj) => {
          if (obj && typeof obj === 'object') {
            if (seen.has(obj)) return true;
            seen.add(obj);
            return Object.values(obj).some(hasCircularRef);
          }
          return false;
        };

        if (hasCircularRef(newValue)) {
          console.warn('Circular reference detected in state update');
          return false;
        }
      }

      setState(newValue);
      return true;
    } catch (error) {
      console.error('Error in state update:', error);
      return false;
    }
  }, [setState, validator]);
}