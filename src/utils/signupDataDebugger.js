// src/utils/signupDataDebugger.js
/**
 * Debug utility for signup data population issues
 * Use this to trace the flow of signup data through the system
 */

export const debugSignupDataFlow = () => {
  console.log('=== Signup Data Flow Debug ===');

  // Check localStorage
  const storedPersonalInfo = localStorage.getItem('userPersonalInfo');
  const storedUserName = localStorage.getItem('userName');
  const storedUserRole = localStorage.getItem('userRole');
  const storedUserCompany = localStorage.getItem('userCompany');
  const storedUserPersona = localStorage.getItem('userPersona');

  console.log('localStorage Contents:');
  console.log('- userPersonalInfo:', storedPersonalInfo);
  console.log('- userName:', storedUserName);
  console.log('- userRole:', storedUserRole);
  console.log('- userCompany:', storedUserCompany);
  console.log('- userPersona:', storedUserPersona);

  // Try to parse and validate data
  try {
    if (storedPersonalInfo) {
      const parsed = JSON.parse(storedPersonalInfo);
      console.log('Parsed userPersonalInfo:', parsed);
      console.log('Has name:', !!parsed.name);
      console.log('Has role:', !!parsed.role);
      console.log('Has company:', !!parsed.company);
    }
  } catch (e) {
    console.error('Error parsing userPersonalInfo:', e);
  }

  try {
    if (storedUserPersona) {
      const parsed = JSON.parse(storedUserPersona);
      console.log('Parsed userPersona:', parsed);
    }
  } catch (e) {
    console.error('Error parsing userPersona:', e);
  }

  console.log('=== End Debug ===');
};

export const simulateSignupData = (userData) => {
  const testUserData = {
    name: userData.name || 'Test User',
    email: userData.email || 'test@example.com',
    role: userData.role || 'Sales Representative',
    company: userData.company || 'Test Company'
  };

  console.log('Simulating signup with data:', testUserData);

  // Store in localStorage as signup would
  localStorage.setItem('userPersonalInfo', JSON.stringify(testUserData));
  localStorage.setItem('userName', testUserData.name);
  localStorage.setItem('userRole', testUserData.role);
  localStorage.setItem('userCompany', testUserData.company);

  console.log('Test data stored in localStorage');
  return testUserData;
};

export const clearSignupData = () => {
  console.log('Clearing signup data from localStorage');
  localStorage.removeItem('userPersonalInfo');
  localStorage.removeItem('userName');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userCompany');
};

export const validateDataFlow = () => {
  const issues = [];

  // Check if localStorage is accessible
  try {
    localStorage.setItem('test', 'test');
    localStorage.removeItem('test');
  } catch (e) {
    issues.push('localStorage is not accessible');
  }

  // Check for required data
  const storedPersonalInfo = localStorage.getItem('userPersonalInfo');
  if (!storedPersonalInfo) {
    issues.push('No userPersonalInfo found in localStorage');
  } else {
    try {
      const parsed = JSON.parse(storedPersonalInfo);
      if (!parsed.name) issues.push('Missing name in userPersonalInfo');
      if (!parsed.role) issues.push('Missing role in userPersonalInfo');
      if (!parsed.company) issues.push('Missing company in userPersonalInfo');
    } catch (e) {
      issues.push('Invalid JSON in userPersonalInfo');
    }
  }

  return {
    isValid: issues.length === 0,
    issues
  };
};