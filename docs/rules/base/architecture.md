# Architecture Documentation

## Purpose
Detailed architecture documentation for Outboundgen MVP 2.0, including component relationships, data flow, integration points, and design patterns.

## System Architecture

### High-Level Architecture
```
┌─────────────────────────────────────────────────────┐
│                Application Layer                 │
│  ┌────────────────────────────────────────┐   │
│  │      Main Application (App.jsx)    │   │
│  │  ├─→ User Persona System        │   │
│  │  ├─→ Research Criteria System     │   │
│  │  ├─→ Content Generation System  │   │
│  │  ├─→ Output Display System     │   │
│  │  └─→ Settings & Presets       │   │
│  └────────────────────────────────────────┘   │
└───────────────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────┐
│              State Management Layer             │
│  ┌────────────────────────────────────┐       │
│  │     AppContext              │       │
│  │  - User Persona                 │       │
│  │  - Research Criteria             │       │
│  │  - Generated Content            │       │
│  │  - Models Selection             │       │
│  └────────────────────────────────────┘       │
│  ┌────────────────────────────────────┐       │
│  │  AppStateContext          │       │
│  │  - Current Page               │       │
│  │  - Output Data                │       │
│  │  - Loading States             │       │
│  └────────────────────────────────────┘       │
│  ┌────────────────────────────────────┐       │
│  │     AuthContext               │       │
│  │  - JWT Token                 │       │
│  │  - User Data                 │       │
│  │  - Login/Logout Functions     │       │
│  └────────────────────────────────────┘       │
└───────────────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────┐
│                API Layer                      │
│  ┌────────────────────────────────────┐       │
│  │    Central API Client (api.js)  │       │
│  │  - Auth Token Injection        │       │
│  │  - Error Handling             │       │
│  │  - Logging                   │       │
│  └────────────────────────────────────┘       │
│  ┌────────────────────────────────────┐       │
│  │  Generate API (generate.js)    │       │
│  │  - OpenRouter Integration      │       │
│  │  - Content Generation         │       │
│  └────────────────────────────────────┘       │
│  ┌────────────────────────────────────┐       │
│  │   Research API (research.js)    │       │
│  │  - Company Research           │       │
│  │  - Summarization              │       │
│  └────────────────────────────────────┘       │
└───────────────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────┐
│           External Services                     │
│  ┌────────────────────────────────────┐       │
│  │  OpenRouter AI Models           │       │
│  │  - Content Generation          │       │
│  │  - Model Selection            │       │
│  └────────────────────────────────────┘       │
│  ┌────────────────────────────────────┐       │
│  │  Backend API (localhost:5001)    │       │
│  │  - User Authentication         │       │
│  │  - Data Persistence           │       │
│  └────────────────────────────────────┘       │
└───────────────────────────────────────────────────┘
```

### Component Hierarchy
```
App.jsx (Main Application)
├── PersonaCriteria
│   └── PersonaRoleTreeSelector
├── ResearchCriteria
│   └── FourFieldResearchCriteria
│       ├── MultiSelectField (x4)
│       └── DropdownField
├── CompanyInput
├── GenerateButton
├── OutputViewer
│   ├── TypewriterProgressIndicator
│   └── EditableResearch
├── NewResearchForm
├── ContextSettingsPanel
├── ToneSelector
├── Sidebar
│   ├── HistorySidebar
│   └── UnifiedPresetManager
└── LandingPage
```

## Data Flow

### User Data Flow
```
User Input
    ↓
PersonaCriteria (User Persona)
    ↓
AppContext (stores persona)
    ↓
ResearchCriteria (Research Parameters)
    ↓
AppContext (stores criteria)
    ↓
GenerateButton (Trigger Generation)
    ↓
API Layer (generate.js)
    ↓
OpenRouter (AI Model)
    ↓
Generated Content
    ↓
AppContext (stores content)
    ↓
OutputViewer (Display to User)
    ↓
LocalStorage (Persist for next session)
```

### Authentication Flow
```
User Login/Signup
    ↓
Login/Signup Component
    ↓
AuthContext.login() / .signup()
    ↓
API Call to /api/login or /api/signup
    ↓
Receive JWT Token + User Data
    ↓
Store in localStorage
    ↓
AuthContext updates isAuthenticated = true
    ↓
ProtectedRoute allows access
    ↓
User can access /app route
```

### API Integration Flow
```
Component Action
    ↓
AppContext update (state change)
    ↓
API Call (generate.js or research.js)
    ↓
Central API Client (api.js)
    ↓
Inject JWT Token (from AuthContext)
    ↓
Send Request to Backend/OpenRouter
    ↓
Receive Response
    ↓
Process Response (handle errors, format data)
    ↓
Update AppContext with new data
    ↓
Auto-save to localStorage
    ↓
Component Re-renders with new data
```

## Integration Points

### Context Integration
```
App.jsx
    ├─→ AppContext (Provider)
    │   └─→ All child components consume via useContext()
    ├─→ AppStateContext (Provider)
    │   └─→ UI state management across app
    └─→ AuthContext (wrapped in AppRouter)
        └─→ Authentication state available globally
```

### API Integration Points
1. **Content Generation Integration**
   - `src/api/generate.js` calls OpenRouter
   - Uses models from `public/models.json`
   - Returns generated content to AppContext

2. **Research Integration**
   - `src/api/research.js` calls research API
   - Optimized single call with optional summarization
   - Returns research data to AppContext

3. **Authentication Integration**
   - `src/context/AuthContext.jsx` manages auth state
   - `src/utils/api.js` injects auth headers
   - `src/components/ProtectedRoute.jsx` enforces access

### State Persistence Integration
```
State Change
    ↓
useEffect detects state change
    ↓
Save to localStorage
    ↓
Component unmounts/reloads
    ↓
Read from localStorage
    ↓
Restore State
```

## Scalability Considerations

### Current Architecture Strengths
- **Component Modularity**: Easy to add new features
- **Context-based State**: Efficient state management at scale
- **API Abstraction**: Centralized API client easy to extend
- **Separation of Concerns**: Clear separation between UI, state, and API layers

### Scalability Recommendations
1. **Code Splitting**: Implement route-based code splitting for larger bundles
2. **Memoization**: Use React.memo for expensive components
3. **Virtual Scrolling**: For large lists (not currently needed)
4. **State Normalization**: Consider normalized state if data grows complex
5. **API Caching**: Implement caching for frequently accessed data
6. **Service Workers**: Add for offline functionality (future enhancement)

## Design Patterns Used

### 1. Context API Pattern
**Purpose**: Global state management
**Implementation**: React Context with useContext hooks
**Benefits**: Clean API, avoid prop drilling, centralized state

### 2. Higher-Order Components (HOCs)
**Purpose**: Route protection and shared functionality
**Implementation**: ProtectedRoute wraps routes with authentication logic
**Benefits**: Reusable authentication logic, clean composition

### 3. Custom Hooks Pattern
**Purpose**: Encapsulate reusable state logic
**Implementation**: Custom hooks (useResearchHistory, etc.)
**Benefits**: Logic reuse, cleaner components

### 4. Controlled Components Pattern
**Purpose**: Form and input management
**Implementation**: Parent controls form state via props
**Benefits**: Single source of truth, validation control

### 5. Container/Presentational Pattern
**Purpose**: Separate logic from presentation
**Implementation**: Components manage state (container) and display UI (presentational)
**Benefits**: Testability, reusability, clear separation

### 6. API Client Pattern
**Purpose**: Centralized API communication
**Implementation**: Single api.js module with auth integration
**Benefits**: Consistent error handling, auth injection, logging

### 7. Auto-save Pattern
**Purpose**: Automatic state persistence
**Implementation**: useEffect on state changes triggers localStorage save
**Benefits**: Data persistence across sessions, no manual save needed

### 8. 4-Field Research System Pattern
**Purpose**: Structured research input
**Implementation**: FourFieldResearchCriteria with specific fields
**Benefits**: Consistent data structure, clear user intent, better AI prompts

## Technology Choices Justification

### React 18 with Hooks
**Why**: Modern, performant, large ecosystem
**Alternatives Considered**: Class components, other frameworks
**Decision**: Hooks provide cleaner code and better composition

### Vite Build Tool
**Why**: Fast dev server, optimized production builds
**Alternatives Considered**: Webpack, Create React App
**Decision**: Vite provides better DX and faster builds

### Tailwind CSS
**Why**: Utility-first, consistent design, small bundle
**Alternatives Considered**: Styled Components, CSS Modules
**Decision**: Tailwind offers rapid development with consistent design system

### Context API vs Redux
**Why**: Simpler for current state complexity
**Alternatives Considered**: Redux, MobX, Zustand for all state
**Decision**: Context API sufficient, less boilerplate

### Zustand for Presets/Settings
**Why**: Lightweight, TypeScript-friendly, good for local state
**Alternatives Considered**: Redux, Context API
**Decision**: Zustand ideal for preset/settings management

## Architecture Trade-offs

### Current Trade-offs
1. **Context vs Redux**: Context API chosen for simplicity, but may struggle with complex updates
2. **localStorage vs DB**: localStorage chosen for quick iteration, but not production-ready persistence
3. **Central API vs Modular**: Central API chosen for consistency, but adds coupling

### Future Considerations
1. **Database Integration**: Replace localStorage with proper database when scaling
2. **State Normalization**: Consider normalized state if app complexity grows
3. **Micro-frontends**: Consider if application grows significantly
4. **API Gateway**: Implement for better API management and rate limiting

## When to Read This File

**Agents should read this file when:**
- ✅ **Planning new features** - Understand integration points
- ✅ **Designing components** - Know component hierarchy
- ✅ **Integrating APIs** - Understand data flow
- ✅ **Architecting solutions** - Know design patterns used
- ✅ **Debugging issues** - Understand system behavior
- ✅ **Refactoring code** - Know architecture decisions

**Essential for**: Architect, Designer, Backend Dev, Frontend Dev

## Cross-References

- **PROJECT_OVERVIEW.md** - High-level project structure
- **COMPONENT_PATTERNS.md** - Component organization details
- **STATE_MANAGEMENT.md** - State management patterns
- **API_CONTRACTS.md** - API endpoint documentation
- **AUTHENTICATION_FLOW.md** - Authentication system details

---
*Architecture Documentation - System design and integration points for Outboundgen MVP 2.0*
