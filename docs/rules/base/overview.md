# Project Overview

## Purpose
Comprehensive overview of Outboundgen MVP 2.0 project for all agents to understand the codebase structure and architecture.

## Project Information

**Project Name:** Outboundgen MVP 2.0
**Purpose:** AI-powered content generation platform
**Framework:** React 18 + Vite + Tailwind CSS + Zustand
**Architecture:** Component-based with Context API for state management

## Technology Stack

### Frontend
- **React 18**: Latest React with hooks (useState, useEffect, useMemo, useCallback)
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **React Router v6**: Client-side routing
- **Zustand**: Lightweight state management library

### State Management
- **Context API**: React Context for global state
- **AppContext**: User persona, research criteria, generated content, models
- **AppStateContext**: UI-specific state (currentPage, outputData, loading states)
- **Local Storage**: Auto-save for persistence

### API Layer
- **OpenRouter**: Direct API calls for AI models
- **REST API**: Backend integration (http://localhost:5001 or production API)
- **JWT Authentication**: Token-based auth with auto-refresh

### Component Library
- **Radix UI Primitives**: Accessible UI components
- **Custom UI Components**: Located in `src/components/ui/`
- **Design System**: Dark theme with consistent styling (bg-[#252525], border-white/10)

## Application Structure

### Directory Layout
```
src/
├── App.jsx                      # Main application component (32,242 tokens)
├── AppRouter.jsx                # Routing configuration with authentication bypass
├── index.js                     # Application entry point with error boundaries
├── components/                  # React components
│   ├── ui/                   # Reusable UI components (Radix UI based)
│   ├── auth/                  # Authentication components (Login, Signup)
│   ├── LandingPage.jsx         # Public landing page
│   ├── ProtectedRoute.jsx       # Route protection with dev bypass
│   └── [feature components]    # Feature-specific components
├── context/                     # React Context providers
│   ├── AuthContext.jsx        # Authentication state and JWT management
│   ├── AppContext.jsx         # Application state (persona, criteria, content)
│   └── AppStateContext.jsx    # UI state (pages, outputs, loading)
├── api/                         # API integration layer
│   ├── generate.js            # Content generation API
│   ├── research.js             # Research API calls
│   └── [other api files]     # Additional API integrations
├── utils/                       # Utility functions
│   ├── api.js                 # Centralized API client
│   ├── sharedConstants.js      # API endpoints and constants
│   └── [utility files]       # Helper functions
├── hooks/                       # Custom React hooks
├── config/                      # Configuration files
├── stores/                      # Zustand stores
│   ├── UnifiedPresetStore.js   # Preset management
│   └── UnifiedSettingsStore.js # Settings management
└── prompts/                     # Prompt templates
```

## Key Architectural Decisions

### Authentication
- **JWT Token-based**: Stored in localStorage with automatic validation
- **Development Bypass**: Direct route access for faster iteration
- **Auto-refresh**: Token refresh 1 hour before expiration
- **Protected Routes**: ProtectedRoute component with dev mode bypass

### State Management
- **Context-based**: React Context for global state
- **Auto-persistence**: All state changes saved to localStorage
- **Migration Support**: Handles legacy data from signup process
- **Validation System**: Built-in field validation with error messages

### API Architecture
- **Centralized API Client**: Single entry point in `src/utils/api.js`
- **Auth Integration**: Automatic token injection in API headers
- **Error Handling**: Comprehensive error categorization and logging
- **CORS Support**: Proper configuration for cross-origin requests

### Component Organization
- **Modular Components**: Feature-based organization
- **Reusable UI Library**: Centralized in `src/components/ui/`
- **Props Conventions**: Controlled components with validation
- **State Patterns**: useState for local state, Context for global state

## Entry Points

### Application Entry
- **`src/index.js`**: Main entry point with global error handling

### Routing Entry
- **`src/AppRouter.jsx`**: Routing configuration wrapped in AuthProvider

### Main Component
- **`src/App.jsx`**: Primary application interface with state management

## Critical Files (Top 15)

### Core Application
1. `src/App.jsx` - Main application component (32,242 tokens)
2. `src/AppRouter.jsx` - Routing configuration
3. `src/index.js` - Application entry point

### Authentication
4. `src/context/AuthContext.jsx` - Auth state and JWT management
5. `src/components/ProtectedRoute.jsx` - Route protection with dev bypass
6. `src/components/auth/Login.jsx` - Login component
7. `src/components/auth/Signup.jsx` - Signup component

### State Management
8. `src/context/AppContext.jsx` - Application state (persona, criteria, content)
9. `src/context/AppStateContext.jsx` - UI state (pages, outputs, loading)

### API Layer
10. `src/utils/api.js` - Centralized API client
11. `src/api/generate.js` - Content generation API
12. `src/api/research.js` - Research API with optimized processing

### Key Components
13. `src/components/ResearchCriteria.jsx` - Research patterns (4-field system)
14. `src/components/PersonaCriteria.jsx` - Persona patterns with role tree
15. `src/components/OutputViewer.jsx` - Output display and regeneration

### Model Management
16. `public/models.json` - Available AI models configuration
17. `src/utils/modelAccess.js` - Model selection and fallbacks

### State Stores
18. `src/stores/UnifiedPresetStore.js` - Preset management
19. `src/stores/UnifiedSettingsStore.js` - Settings management

### Presets
20. `src/presets/` - Preset management components

## Application Flow

```
User Access
    ↓
AppRouter.jsx (with AuthProvider)
    ↓
Route Determination
    ├─→ /app → App.jsx (main application)
    ├─→ /login → Login.jsx (bypassed in dev)
    ├─→ /signup → Signup.jsx (bypassed in dev)
    └─→ / → App.jsx (bypassed in dev)
        ↓
App.jsx (Main Interface)
    ├─→ State Management (AppContext + AppStateContext)
    ├─→ Component Rendering
    ├─→ API Calls (generate.js, research.js)
    └─→ Auto-save to localStorage
```

## Development Notes

### Current Development Mode
- **Authentication Disabled**: All routes redirect to `/app` for development
- **No Login Required**: Direct access to application features
- **API Calls Working**: Direct integration with AI models

### Re-enabling Authentication
To re-enable authentication when ready:
1. Revert `src/AppRouter.jsx` to original routing configuration
2. Restore LandingPage, Login, Signup routes
3. Re-add ProtectedRoute wrapper to `/app` route

## When to Read This File

**All agents should read this file:**
- ✅ **Before starting any task** - Understand project structure
- ✅ **When planning architecture** - Know system layout
- ✅ **When implementing features** - Know where to place files
- ✅ **When troubleshooting** - Understand system architecture
- ✅ **New agents** - First file to read for onboarding

## Cross-References

- **ARCHITECTURE.md** - Deep dive into system architecture
- **COMPONENT_PATTERNS.md** - Component organization and patterns
- **API_CONTRACTS.md** - API endpoints and contracts
- **AUTHENTICATION_FLOW.md** - Authentication system details
- **STATE_MANAGEMENT.md** - State management patterns
- **CONTEXT_INDEX.md** - Quick reference to all context files

---
*Project Overview - Reference for all agents working on Outboundgen MVP 2.0*
