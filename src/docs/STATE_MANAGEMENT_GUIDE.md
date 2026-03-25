# State Management Guide

## Overview

Outboundgen MVP 2.0 uses a **3-tier state management system** to provide clear separation of concerns and maintainable code architecture.

### The Three Systems

```
┌─────────────────────────────────────────────────────────┐
│                    Application Layer                     │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  1. AppContext         → Business Domain Data           │
│  2. AppStateContext    → UI Navigation & Temporary State│
│  3. UnifiedSettingsStore → User Preferences & Settings  │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## 1. AppContext - Business Data Management

**File:** `src/context/AppContext.jsx`

### Purpose
Manages domain-specific business data that represents the core functionality of the application.

### What It Handles ✅

```javascript
// User Authentication & Profile
user: Object | null              // Current user data
isAuthenticated: boolean         // Authentication status
userPersona: Object              // User's business profile
  ├── name: string
  ├── role: string
  ├── company: string
  ├── product: string
  ├── targetAudience: string
  └── ... (more persona fields)

// Research Criteria
researchCriteria: Object         // Research configuration
  ├── researchGoals: Array
  ├── researchDepth: Array
  ├── dataSources: Array
  ├── geographicScope: Array
  └── industryFocus: Array

// Generated Content
generatedContent: Object         // AI-generated outputs
  ├── versionA: Object
  │   ├── subject: string
  │   ├── emailBody: string
  │   ├── linkedin: string
  │   └── cadence: Array
  └── versionB: Object
      └── ... (same structure)

// Custom Research
useCustomResearch: boolean       // Toggle custom research mode
customResearch: Object | null    // Custom research data
```

### What It Does NOT Handle ❌

| Feature | Where to Use Instead |
|---------|---------------------|
| Page navigation | `AppStateContext` |
| Loading states | `AppStateContext` |
| Error messages | `AppStateContext` |
| Temporary data | `AppStateContext` |
| User settings | `UnifiedSettingsStore` |
| Model selection | `UnifiedSettingsStore` |
| Validation logic | `UnifiedSettingsStore` |

### Usage Example

```javascript
import { useAppContext } from './context/AppContext';

function UserProfileEditor() {
  const { state, updateUserPersona, updateResearchCriteria } = useAppContext();
  const { userPersona, researchCriteria } = state;

  const handleNameChange = (name) => {
    updateUserPersona('name', name); // ✅ Correct: Business data
  };

  const handleResearchGoalChange = (goals) => {
    updateResearchCriteria('researchGoals', goals); // ✅ Correct: Business data
  };

  // ❌ WRONG: Don't use AppContext for UI state
  // const { setCurrentPage } = useAppContext(); // This doesn't exist!

  return (
    // ... component JSX
  );
}
```

### Key Actions

```javascript
const {
  setUser,              // Set authenticated user
  logout,               // Clear user session
  updateUserPersona,    // Update persona field (field, value)
  resetUserPersona,     // Reset persona to defaults
  updateResearchCriteria, // Update criteria field (field, value)
  resetResearchCriteria, // Reset criteria to defaults
  updateGeneratedContent, // Update content for a version
  setUseCustomResearch, // Toggle custom research mode
  setCustomResearch     // Set custom research data
} = useAppContext();
```

---

## 2. AppStateContext - UI State Management

**File:** `src/context/AppStateContext.jsx`

### Purpose
Manages UI-specific state that controls the application's interface and temporary runtime data.

### What It Handles ✅

```javascript
// Navigation
currentPage: string              // Current active page (page1, page2, etc.)

// Loading States
isGenerating: boolean            // Content generation in progress
loading: boolean                 // General loading indicator

// Error Handling
error: Error | null              // Current error message

// Temporary Runtime Data
outputData: Object | null        // Current content output
researchData: string             // Current research text output
prospectName: string             // Current prospect's name
prospectTitle: string            // Current prospect's job title
linkedinProfile: string          // Current prospect's LinkedIn URL

// Draft Data (During Generation)
emailData: Object                // Email draft during editing
  ├── subject: string
  └── body: string
linkedinMessage: string          // LinkedIn draft during editing

// Cadence Mode
isCadenceMode: boolean           // Whether cadence mode is active
cadenceEmails: Array             // Cadence email sequence
cadenceLinkedinMessage: string   // Cadence LinkedIn message

// Saved Outputs History
savedOutputs: Array              // History of generated content
  ├── id: number
  ├── timestamp: string
  └── data: Object
```

### What It Does NOT Handle ❌

| Feature | Where to Use Instead |
|---------|---------------------|
| User profile/persona | `AppContext` |
| Research criteria | `AppContext` |
| Generated content storage | `AppContext` |
| User settings | `UnifiedSettingsStore` |
| Model selection | `UnifiedSettingsStore` |

### Usage Example

```javascript
import { useAppState } from './context/AppStateContext';

function ContentGenerator() {
  const { state, actions } = useAppState();
  const { isGenerating, error, currentPage } = state;
  const { setGenerating, setError, setCurrentPage } = actions;

  const handleGenerate = async () => {
    setGenerating(true); // ✅ Correct: UI state
    setError(null);      // ✅ Correct: UI state

    try {
      await generateContent();
      setCurrentPage('page2'); // ✅ Correct: Navigation
    } catch (err) {
      setError(err.message);   // ✅ Correct: UI state
    } finally {
      setGenerating(false);    // ✅ Correct: UI state
    }
  };

  return (
    // ... component JSX
  );
}
```

### Key Actions

```javascript
const {
  setCurrentPage,        // Navigate to different page
  setGenerating,         // Set generation loading state
  setError,              // Set error message
  clearError,            // Clear error message
  setResearchData,       // Set current research output
  setOutputData,         // Set current content output
  setProspectData,       // Set current prospect data
  setEmailData,          // Set email draft data
  setLinkedinMessage,    // Set LinkedIn message draft
  setCadenceMode,        // Toggle cadence mode
  setCadenceData,        // Set cadence email/message data
  saveOutput,            // Save output to history
  deleteSavedOutput,     // Delete output from history
  resetAll               // Reset all state to initial values
} = useAppState().actions;
```

---

## 3. UnifiedSettingsStore - User Preferences

**File:** `src/stores/UnifiedSettingsStore.js`

**Technology:** Zustand (external state management library)

### Purpose
Manages user preferences, application settings, and validation logic that persists across sessions.

### What It Handles ✅

```javascript
// AI Model Selection
settings: {
  toneAndModels: {
    researchModel: string           // Model for research
    contentGenerationModel: string  // Model for content generation
  }
}

// Tone & Style
settings: {
  toneAndModels: {
    tone: string                    // Writing tone
  }
}

// Research Data (Structured)
settings: {
  research: {
    structuredFields: {
      productSolution: Array        // Product/solution info
      targetPersonas: Array         // Target audience personas
      valueFocus: Array             // Value propositions
      competitiveContext: Array     // Competitive landscape
    }
  }
}

// Persona Data
settings: {
  persona: {
    name: string
    company: string
    role: string
    targetRoles: Array
    // ... (more persona fields)
  }
}

// Validation Logic
validateResearchTab()              // Validate research data
validatePersonalTab()              // Validate persona data
validateModels()                   // Validate model selection

// Presets Management
presets: Array                     // Saved configuration presets
  ├── name: string
  ├── description: string
  └── settings: Object

// UI Preferences
sidebarOpen: boolean               // Sidebar expanded/collapsed
```

### What It Does NOT Handle ❌

| Feature | Where to Use Instead |
|---------|---------------------|
| User authentication | `AppContext` |
| Generated content | `AppContext` |
| Page navigation | `AppStateContext` |
| Temporary data | `AppStateContext` |
| Loading states | `AppStateContext` |

### Usage Example

```javascript
import { useUnifiedSettingsStore } from './stores/UnifiedSettingsStore';

function SettingsPanel() {
  const {
    settings,
    updateResearchModel,
    updateContentModel,
    validateResearchTab
  } = useUnifiedSettingsStore();

  const { toneAndModels, research } = settings;

  const handleResearchModelChange = (model) => {
    updateResearchModel(model); // ✅ Correct: Settings
  };

  const handleSave = () => {
    if (validateResearchTab(research)) { // ✅ Correct: Validation in settings
      // Save settings
    }
  };

  return (
    // ... component JSX
  );
}
```

---

## Decision Tree: Which System Should I Use?

```
Need to manage state?
        │
        ├─ Is it USER PREFERENCES/SETTINGS?
        │   ├─ Model selection?
        │   ├─ Tone/style preferences?
        │   ├─ Validation logic?
        │   └─ UI preferences (sidebar, etc.)
        │       │
        │       └─► Use UnifiedSettingsStore
        │
        ├─ Is it BUSINESS DATA (domain logic)?
        │   ├─ User profile/persona?
        │   ├─ Research criteria?
        │   ├─ Generated content?
        │   └─ User authentication?
        │       │
        │       └─► Use AppContext
        │
        └─ Is it UI STATE (navigation, temporary)?
            ├─ Page navigation?
            ├─ Loading states?
            ├─ Error messages?
            ├─ Temporary runtime data?
            └─ Draft data during editing?
                │
                └─► Use AppStateContext
```

---

## Common Patterns

### Pattern 1: Component Using Both AppContext and AppStateContext

```javascript
import { useAppContext } from './context/AppContext';
import { useAppState } from './context/AppStateContext';

function EmailGenerator() {
  // Business data from AppContext
  const { state: { userPersona, researchCriteria } } = useAppContext();

  // UI state from AppStateContext
  const { state: { isGenerating, error }, actions } = useAppState();
  const { setGenerating, setError } = actions;

  const handleGenerate = async () => {
    setGenerating(true); // UI state
    setError(null);

    try {
      // Use business data
      await generateEmail(userPersona, researchCriteria);
    } catch (err) {
      setError(err.message); // UI state
    } finally {
      setGenerating(false); // UI state
    }
  };

  return <div>...</div>;
}
```

### Pattern 2: Component Using Both AppContext and UnifiedSettingsStore

```javascript
import { useAppContext } from './context/AppContext';
import { useUnifiedSettingsStore } from './stores/UnifiedSettingsStore';

function PersonaEditor() {
  // Settings (for validation and preferences)
  const { settings, validatePersonalTab } = useUnifiedSettingsStore();

  // Business data (actual persona data)
  const { state: { userPersona }, updateUserPersona } = useAppContext();

  const handleSave = () => {
    if (validatePersonalTab(settings.persona)) {
      // Save persona to AppContext
    }
  };

  return <div>...</div>;
}
```

### Pattern 3: Component Using All Three Systems

```javascript
import { useAppContext } from './context/AppContext';
import { useAppState } from './context/AppStateContext';
import { useUnifiedSettingsStore } from './stores/UnifiedSettingsStore';

function ResearchForm() {
  // Settings (validation + model selection)
  const { settings, updateResearchModel } = useUnifiedSettingsStore();

  // Business data (research criteria)
  const { state: { researchCriteria }, updateResearchCriteria } = useAppContext();

  // UI state (loading, errors, navigation)
  const { state: { isGenerating }, actions } = useAppState();
  const { setGenerating, setError, setCurrentPage } = actions;

  const handleSubmit = async () => {
    setGenerating(true);
    try {
      // Use business data + settings
      await performResearch(researchCriteria, settings.toneAndModels.researchModel);
      setCurrentPage('results'); // Navigate
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  return <div>...</div>;
}
```

---

## Anti-Patterns to Avoid

### ❌ Anti-Pattern 1: Using AppContext for UI State

```javascript
// BAD
function MyComponent() {
  const { setCurrentPage, setGenerating } = useAppContext(); // ❌ These don't exist!

  // ... error at runtime
}

// GOOD
function MyComponent() {
  const { actions } = useAppState();
  const { setCurrentPage, setGenerating } = actions; // ✅ Correct!
}
```

### ❌ Anti-Pattern 2: Using AppStateContext for Business Data

```javascript
// BAD
function MyComponent() {
  const { state } = useAppState();
  const { userPersona, researchCriteria } = state; // ❌ These don't exist!

  // ... error at runtime
}

// GOOD
function MyComponent() {
  const { state } = useAppContext();
  const { userPersona, researchCriteria } = state; // ✅ Correct!
}
```

### ❌ Anti-Pattern 3: Storing Persistent Data in AppStateContext

```javascript
// BAD
function MyComponent() {
  const { actions } = useAppState();
  // Don't store user settings here!
  actions.setResearchData(userSettings); // ❌ Wrong place

  // ... will be lost on navigation
}

// GOOD
function MyComponent() {
  const { updateUserPersona } = useAppContext(); // ✅ Correct!
  updateUserPersona('name', userName);
}
```

### ❌ Anti-Pattern 4: Calling Validation from AppContext

```javascript
// BAD
function MyComponent() {
  const { validateResearchCriteria } = useAppContext(); // ❌ Doesn't exist

  // ... error at runtime
}

// GOOD
function MyComponent() {
  const { validateResearchTab } = useUnifiedSettingsStore(); // ✅ Correct!

  // OR implement inline validation
  const isValid = researchCriteria.researchGoals?.length > 0;
}
```

---

## Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                      Component Layer                          │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  SettingsUI  │  │ ResearchForm │  │ EmailEditor  │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                 │                 │               │
└─────────┼─────────────────┼─────────────────┼───────────────┘
          │                 │                 │
          │                 │                 │
┌─────────┼─────────────────┼─────────────────┼───────────────┐
│         ▼                 ▼                 ▼               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Unified      │  │ AppContext   │  │ AppState     │      │
│  │ Settings     │  │ (Business    │  │ Context      │      │
│  │ Store        │  │  Data)       │  │ (UI State)   │      │
│  │              │  │              │  │              │      │
│  │ - Models     │  │ - Persona    │  │ - Navigation │      │
│  │ - Tone       │  │ - Research   │  │ - Loading    │      │
│  │ - Validation │  │ - Content    │  │ - Errors     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                               │
│  Persistence Layer: localStorage (automatic sync)            │
└───────────────────────────────────────────────────────────────┘
```

---

## Best Practices

### 1. Import Organization

```javascript
// Group imports by context
import { useAppContext } from '../context/AppContext';
import { useAppState } from '../context/AppStateContext';
import { useUnifiedSettingsStore } from '../stores/UnifiedSettingsStore';
```

### 2. Destructuring for Clarity

```javascript
// GOOD - Clear what comes from where
const { state: { userPersona } } = useAppContext();
const { state: { isGenerating }, actions } = useAppState();
const { settings } = useUnifiedSettingsStore();

// BAD - Unclear origins
const { userPersona, isGenerating, settings } = useMixedContext();
```

### 3. Error Boundaries

```javascript
// Wrap components in error boundaries
<ErrorBoundary>
  <MyComponent />
</ErrorBoundary>
```

### 4. Validation Where It's Used

```javascript
// For simple validation, do it inline
const isValid = researchCriteria.researchGoals?.length > 0;

// For complex validation, use UnifiedSettingsStore
const { validateResearchTab } = useUnifiedSettingsStore();
const isValid = validateResearchTab(settings.research);
```

### 5. Temporary vs Persistent Data

```javascript
// Temporary runtime data → AppStateContext
const { setResearchData } = useAppState().actions;
setResearchData(currentResearchOutput); // Cleared on navigation

// Persistent business data → AppContext
const { updateGeneratedContent } = useAppContext();
updateGeneratedContent('versionA', newContent); // Saved to localStorage
```

---

## Migration Checklist

When adding new features, ask yourself:

- [ ] Is this user preference/settings? → Use `UnifiedSettingsStore`
- [ ] Is this business domain data? → Use `AppContext`
- [ ] Is this UI navigation/state? → Use `AppStateContext`
- [ ] Should this persist across sessions? → Use `AppContext` or `UnifiedSettingsStore`
- [ ] Is this temporary runtime data? → Use `AppStateContext`
- [ ] Is this validation logic? → Use `UnifiedSettingsStore` or inline

---

## TypeScript Support

While the project currently uses JavaScript, the contexts are designed with TypeScript in mind:

```typescript
// Future TypeScript support
interface AppState {
  currentPage: string;
  isGenerating: boolean;
  error: Error | null;
  // ... more types
}

interface AppContextValue {
  state: {
    userPersona: Persona;
    researchCriteria: ResearchCriteria;
    generatedContent: GeneratedContent;
  };
  actions: {
    updateUserPersona: (field: string, value: any) => void;
    updateResearchCriteria: (field: string, value: any) => void;
    // ... more actions
  };
}
```

---

## Troubleshooting

### "useAppContext must be used within an AppProvider"

**Cause:** Component using `useAppContext()` outside of `<AppProvider>` wrapper.

**Solution:** Ensure your component tree is wrapped:
```javascript
<AppProvider>
  <App />
</AppProvider>
```

### "useAppState must be used within an AppStateProvider"

**Cause:** Component using `useAppState()` outside of `<AppStateProvider>` wrapper.

**Solution:** Ensure your component tree is wrapped:
```javascript
<AppStateProvider>
  <AppProvider>
    <App />
  </AppProvider>
</AppStateProvider>
```

### State Not Persisting

**Cause:** Storing persistent data in `AppStateContext` instead of `AppContext`.

**Solution:** Move persistent data to appropriate context:
```javascript
// BAD
const { setResearchData } = useAppState().actions; // Lost on refresh

// GOOD
const { updateGeneratedContent } = useAppContext(); // Persisted
```

### Performance Issues

**Cause:** Component re-rendering when unrelated state changes.

**Solution:**
1. Check if you're using the right context
2. Consider splitting contexts further
3. Use React.memo for expensive components

---

## Additional Resources

- **AppContext Documentation:** See `src/context/AppContext.jsx` JSDoc
- **AppStateContext Documentation:** See `src/context/AppStateContext.jsx` JSDoc
- **UnifiedSettingsStore Documentation:** See `src/stores/UnifiedSettingsStore.js`
- **Component Examples:** See `src/components/` for usage patterns

---

**Last Updated:** 2026-03-24
**Architecture Version:** 2.0 (Dual Context + Zustand)
**Maintainer:** Development Team
