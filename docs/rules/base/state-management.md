# State Management

## Purpose
Comprehensive documentation of AppContext and AppStateContext usage, context composition patterns, custom hooks, and localStorage patterns for Outboundgen MVP 2.0.

## State Management Architecture

### Context-Based State
**Framework**: React Context API with useContext hooks
**Benefits**:
- Clean API without prop drilling
- Centralized state management
- Efficient updates with React 18 batching
- Easy state access from any component

### State Layers
```
Application
    ↓
├── AuthContext (Authentication state)
│   └── JWT token, user data, login status
├── AppContext (Application state)
│   └── User persona, research criteria, generated content, models
└── AppStateContext (UI state)
    └── Current page, output data, loading states
```

## AppContext

### Purpose
Global application state for user persona, research criteria, generated content, and model selections.

### State Structure
**File**: `src/context/AppContext.jsx`
```javascript
const initialState = {
  // User & Authentication
  user: null,
  isAuthenticated: false,

  // User Persona (4-Field System)
  userPersona: {
    name: '',
    role: '',
    company: '',
    targetAudience: '',
    targetPersona: '',
    valueProp: '',
    targetRoles: [],
    decisionPriorities: [],
    valuePropositions: []
  },

  // Research Criteria (4-Field Research System)
  researchCriteria: {
    keyInformation: [],
    businessAreas: [],
    businessChallenges: [],
    opportunityTriggers: [],
    valueAlignment: []
  },

  // Generated Content
  generatedContent: {
    versionA: {
      subject: '',
      emailBody: '',
      linkedin: '',
      personalizationLevel: 'medium'
    },
    versionB: {
      subject: '',
      emailBody: '',
      linkedin: '',
      personalizationLevel: 'medium'
    }
  },

  // Models & Features
  models: {
    researchModel: null,
    contentModel: null
  },

  // Research Data
  researchData: {
    companyResearch: '',
    summary: ''
  }
};
```

### State Actions
```javascript
const actions = {
  // User Actions
  setUser: (user) => ({ user, isAuthenticated: !!user }),

  // Persona Actions
  setUserPersona: (userPersona) => ({ userPersona }),
  updateUserPersonaField: (field, value) =>
    ({ userPersona: { ...state.userPersona, [field]: value }}),

  // Research Criteria Actions
  setResearchCriteria: (criteria) => ({ researchCriteria: criteria }),
  updateResearchCriteriaField: (field, value) =>
    ({ researchCriteria: { ...state.researchCriteria, [field]: value }}),

  // Content Actions
  setGeneratedContent: (content) => ({ generatedContent: content }),
  clearGeneratedContent: () => ({ generatedContent: initialState.generatedContent }),

  // Model Actions
  setModels: (models) => ({ models }),
  updateModelField: (field, value) =>
    ({ models: { ...state.models, [field]: value }}),

  // Research Actions
  setResearchData: (data) => ({ researchData: data }),
  clearResearchData: () => ({ researchData: initialState.researchData })
};
```

### AppContext Provider
```javascript
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Auto-save to localStorage on state changes
  useEffect(() => {
    localStorage.setItem('userPersona', JSON.stringify(state.userPersona));
  }, [state.userPersona]);

  useEffect(() => {
    localStorage.setItem('researchCriteria', JSON.stringify(state.researchCriteria));
  }, [state.researchCriteria]);

  useEffect(() => {
    localStorage.setItem('generatedContent', JSON.stringify(state.generatedContent));
  }, [state.generatedContent]);

  // Migration: Load legacy data from signup
  useEffect(() => {
    const signupPersonalInfo = localStorage.getItem('userPersonalInfo');
    if (signupPersonalInfo && !state.userPersona.name) {
      const personalInfo = JSON.parse(signupPersonalInfo);
      dispatch({ type: 'SET_USER_PERSONA', payload: personalInfo });
    }
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};
```

## AppStateContext

### Purpose
UI-specific state management for current page, output data, and loading states.

### State Structure
**File**: `src/context/AppStateContext.jsx`
```javascript
const initialState = {
  // Navigation
  currentPage: 'home',

  // Output Display
  outputData: null,
  showOutput: false,

  // Loading States
  isGenerating: false,
  isResearching: false,

  // UI State
  sidebarOpen: true,
  activeTab: 'generate'
};
```

### State Actions
```javascript
const actions = {
  // Navigation
  setCurrentPage: (page) => ({ currentPage: page }),

  // Output
  setOutputData: (data) => ({ outputData: data }),
  setShowOutput: (show) => ({ showOutput: show }),

  // Loading
  setIsGenerating: (isGenerating) => ({ isGenerating }),
  setIsResearching: (isResearching) => ({ isResearching }),

  // UI State
  setSidebarOpen: (open) => ({ sidebarOpen: open }),
  setActiveTab: (tab) => ({ activeTab: tab })
};
```

## Context Composition Patterns

### Nested Contexts
**Pattern**: Multiple contexts nested for different state domains
```javascript
<AppRouter>
  <AuthProvider>           // Authentication state
    <AppProvider>         // Application state
      <AppStateProvider>   // UI state
        <App />           // Main component
      </AppStateProvider>
    </AppProvider>
  </AuthProvider>
</AppRouter>
```

### Multiple Context Consumption
**Pattern**: Components consume multiple contexts
```javascript
const MyComponent = () => {
  const { userPersona } = useContext(AppContext);
  const { isAuthenticated } = useContext(AuthContext);
  const { currentPage } = useContext(AppStateContext);

  // Use multiple contexts
  if (!isAuthenticated) return <div>Please login</div>;

  return (
    <div>
      <h1>{userPersona.name}</h1>
      <p>Current page: {currentPage}</p>
    </div>
  );
};
```

### Context Selector Pattern
**Pattern**: Create custom hooks for cleaner context access
```javascript
// Custom hook for AppContext
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};

// Usage
const MyComponent = () => {
  const { state, dispatch } = useAppContext();

  return <div>{/* component */}</div>;
};
```

## Custom Hooks for State

### useUserPersona Hook
```javascript
const useUserPersona = () => {
  const { state, dispatch } = useAppContext();

  const updatePersona = (field, value) => {
    dispatch({ type: 'UPDATE_PERSONA_FIELD', payload: { field, value }});
  };

  return {
    userPersona: state.userPersona,
    updatePersona,
    setUserPersona: (persona) => dispatch({ type: 'SET_USER_PERSONA', payload: persona })
  };
};
```

### useResearchCriteria Hook
```javascript
const useResearchCriteria = () => {
  const { state, dispatch } = useAppContext();

  const updateCriteria = (field, value) => {
    dispatch({ type: 'UPDATE_CRITERIA_FIELD', payload: { field, value }});
  };

  return {
    researchCriteria: state.researchCriteria,
    updateCriteria,
    setResearchCriteria: (criteria) => dispatch({ type: 'SET_RESEARCH_CRITERIA', payload: criteria })
  };
};
```

### useModels Hook
```javascript
const useModels = () => {
  const { state, dispatch } = useAppContext();

  const updateModel = (field, value) => {
    dispatch({ type: 'UPDATE_MODEL_FIELD', payload: { field, value }});
  };

  return {
    models: state.models,
    updateModel,
    setModels: (models) => dispatch({ type: 'SET_MODELS', payload: models })
  };
};
```

### useGeneratedContent Hook
```javascript
const useGeneratedContent = () => {
  const { state, dispatch } = useAppContext();

  return {
    generatedContent: state.generatedContent,
    setGeneratedContent: (content) => dispatch({ type: 'SET_GENERATED_CONTENT', payload: content }),
    clearGeneratedContent: () => dispatch({ type: 'CLEAR_GENERATED_CONTENT' })
  };
};
```

## Local Storage Patterns

### Auto-Save Pattern
**Purpose**: Automatically persist state changes to localStorage
**Implementation**: useEffect with state dependency
```javascript
useEffect(() => {
  if (state.userPersona) {
    localStorage.setItem('userPersona', JSON.stringify(state.userPersona));
  }
}, [state.userPersona]);
```

### Load from localStorage Pattern
**Purpose**: Load persisted state on component mount
**Implementation**: useEffect with empty dependency array
```javascript
useEffect(() => {
  const saved = localStorage.getItem('userPersona');
  if (saved) {
    const persona = JSON.parse(saved);
    dispatch({ type: 'SET_USER_PERSONA', payload: persona });
  }
}, []);
```

### Safe localStorage Access
**Pattern**: Wrap localStorage access in try-catch
```javascript
const safeLocalStorage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error reading ${key} from localStorage:`, error);
      return null;
    }
  },

  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
    }
  },

  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing ${key} from localStorage:`, error);
    }
  }
};
```

### Clear Pattern
**Purpose**: Clear specific localStorage keys on logout or reset
```javascript
const clearAuthData = () => {
  localStorage.removeItem('outboundgen_token');
  localStorage.removeItem('outboundgen_user');
  localStorage.removeItem('userPersona');
  localStorage.removeItem('researchCriteria');
  localStorage.removeItem('generatedContent');
};

const clearSessionData = () => {
  // Keep user data, clear session data
  localStorage.removeItem('generatedContent');
  localStorage.removeItem('researchData');
};
```

## Data Migration Support

### Legacy Data Migration
**Purpose**: Migrate data from old formats to new structure
**Implementation**: Check for legacy keys, migrate to new format
```javascript
useEffect(() => {
  // Check for old signup data
  const signupPersonalInfo = localStorage.getItem('userPersonalInfo');
  const oldPersonaData = localStorage.getItem('oldPersonaKey');

  if (signupPersonalInfo && !state.userPersona.name) {
    // Migrate signup data to new persona format
    const persona = {
      name: signupPersonalInfo.name || '',
      company: signupPersonalInfo.company || '',
      role: 'User',
      targetAudience: '',
      targetPersona: '',
      valueProp: '',
      targetRoles: [],
      decisionPriorities: [],
      valuePropositions: []
    };

    dispatch({ type: 'SET_USER_PERSONA', payload: persona });

    // Clear old data after migration
    localStorage.removeItem('userPersonalInfo');
  }
}, []);
```

### Version Migration Pattern
**Purpose**: Handle data structure changes across versions
```javascript
const migrateData = (key, expectedVersion) => {
  const rawData = localStorage.getItem(key);
  if (!rawData) return null;

  try {
    const data = JSON.parse(rawData);

    // Check version
    if (data.version === expectedVersion) {
      return data;
    }

    // Migrate to new format
    const migratedData = transformToNewFormat(data);
    localStorage.setItem(key, JSON.stringify(migratedData));

    return migratedData;
  } catch (error) {
    console.error(`Migration error for ${key}:`, error);
    return null;
  }
};
```

## State Optimization Patterns

### Memoization Pattern
**Purpose**: Prevent unnecessary re-renders and calculations
**Implementation**: useMemo for computed values
```javascript
const MyComponent = ({ items, filter }) => {
  // Memoize filtered list
  const filteredItems = useMemo(
    () => items.filter(item => item.category === filter),
    [items, filter]
  );

  // Memoize total calculation
  const total = useMemo(
    () => filteredItems.reduce((sum, item) => sum + item.value, 0),
    [filteredItems]
  );

  return <div>Total: {total}</div>;
};
```

### Callback Stabilization Pattern
**Purpose**: Stable function references to prevent child re-renders
**Implementation**: useCallback for event handlers
```javascript
const ParentComponent = () => {
  const [data, setData] = useState(initialData);

  // Stable callback - only recreated when data changes
  const handleChange = useCallback((newValue) => {
    setData(newValue);
  }, []);

  // Callback with dependencies
  const handleSubmit = useCallback(() => {
    submitForm(data);
  }, [data]);

  return (
    <ChildComponent
      onChange={handleChange}
      onSubmit={handleSubmit}
    />
  );
};
```

### Component Memo Pattern
**Purpose**: Prevent unnecessary re-renders of pure components
**Implementation**: React.memo for functional components
```javascript
// Child component
const PureComponent = React.memo(({ data, onChange }) => {
  console.log('PureComponent rendered');
  return <div>{data}</div>;
});

// Parent component
const ParentComponent = ({ items }) => {
  // Only re-renders PureComponent when props change
  return items.map(item => (
    <PureComponent key={item.id} data={item.value} />
  ));
};
```

## State Validation

### Validation Pattern
**Purpose**: Validate state before persistence or API calls
```javascript
const validateUserPersona = (persona) => {
  const errors = [];

  if (!persona.name?.trim()) {
    errors.push('Name is required');
  }

  if (!persona.company?.trim()) {
    errors.push('Company is required');
  }

  if (persona.targetRoles?.length === 0) {
    errors.push('At least one target role is required');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};
```

### Error Display Pattern
```javascript
const FormComponent = () => {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
  };

  return (
    <div>
      <input onBlur={() => handleBlur('name')} />
      {touched.name && errors.name && (
        <span className="error">{errors.name}</span>
      )}
    </div>
  );
};
```

## When to Read This File

**Agents should read this file when:**
- ✅ **Working with state management** - Understand context structure
- ✅ **Creating new state features** - Follow established patterns
- ✅ **Debugging state issues** - Understand state flow
- ✅ **Optimizing performance** - Use optimization patterns
- ✅ **Implementing data persistence** - Use localStorage patterns

**Essential for**: Frontend Dev, Architect, Designer

## Cross-References

- **ARCHITECTURE.md** - State integration points in system
- **PROJECT_OVERVIEW.md** - High-level state architecture
- **COMPONENT_PATTERNS.md** - State patterns in components
- **AUTHENTICATION_FLOW.md** - AuthContext state management
- **API_CONTRACTS.md** - State patterns for API data

---
*State Management - Context API, hooks, and localStorage patterns for Outboundgen MVP 2.0*
