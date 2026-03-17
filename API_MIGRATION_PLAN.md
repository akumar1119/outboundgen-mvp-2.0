# API Layer Migration Plan

**Status**: Phase 2 Complete - Foundation Laid
**Date**: 2026-03-17
**Phase**: 2 of 4 (API Layer Centralization)

---

## 🎯 Phase 2 Achievements

### What Was Completed

1. **Created Unified API Client** (`src/api/client.js`)
   - Centralized error handling with `APIError` class
   - Built-in retry logic with exponential backoff
   - Request timeout handling (30 seconds default)
   - Convenience methods: `get()`, `post()`, `put()`, `del()`
   - API endpoint wrappers: `researchAPI`, `generationAPI`
   - Security-safe logging (no sensitive data exposed)
   - CORS mode support
   - Proper request/response standardization

2. **Removed Duplicate/Dead Code**
   - Removed `src/utils/apiHelpers.js` (unused duplicate `generateContent`)
   - Client-side code was conflicting with server-side implementations

3. **Established Migration Path**
   - New unified client is ready for incremental adoption
   - Existing API utilities remain functional to avoid breaking changes
   - Clear documentation for future migration work

---

## 📁 Current API Layer Structure

### Client-Side Files (Frontend)

| File | Purpose | Status | Migration Path |
|------|---------|--------|----------------|
| `src/api/client.js` | **NEW** - Unified API client | ✅ Created - Ready to use |
| `src/utils/api.js` | Basic fetch wrapper | 🔄 Migrate to `client.js` |
| `src/utils/apiCostTracker.js` | API cost tracking | Keep (complementary to `client.js`) |
| `src/utils/apiResponseFormatter.js` | Response formatting | Keep (complementary to `client.js`) |
| `src/utils/apiHelpers.js` | ❌ Removed - Duplicate `generateContent` | ✅ Deleted |

### Server-Side Files (Backend Routes)

| File | Purpose | Status |
|------|---------|--------|
| `src/api/generate.js` | Express router for `/generate` endpoint | Keep - Server-side route |
| `src/api/research.js` | Research logic with timing | Keep - Server-side logic |
| `src/api/optimized_generation.js` | Content generation algorithms | Keep - Core business logic |
| `src/api/regenerationEngine.js` | Regeneration logic | Keep - Core business logic |

---

## 🛣️ Migration Guide for Future Work

### Step 1: Replace Simple API Calls

**Files to update**:
- Any component using `src/utils/api.js` directly

**Before**:
```javascript
import apiCall from './utils/api.js';
const data = await apiCall('/api/generate', { method: 'POST', body: {...} });
```

**After**:
```javascript
import { post } from './api/client.js';
const data = await post('/api/generate', { body: {...} });
```

### Step 2: Update Research API Calls

**Files to update**:
- `src/App.jsx` (imports `processResearch`)

**Note**: The `processResearch` function in `src/api/research.js` is server-side business logic that calls OpenRouter API directly. This should remain on the server. The migration is about how the frontend calls the backend endpoints.

**Before** (current state):
```javascript
import { processResearch } from './api/research.js';
const result = await processResearch(...); // Calls backend via API
```

**After** (recommended):
```javascript
import { researchAPI } from './api/client.js';
const result = await researchAPI.research(...); // Unified approach
```

**Backend Update Required**:
The backend `src/api/research.js` should export a function that uses the unified client internally, or keep as-is since it's server-side logic that makes direct API calls.

### Step 3: Update Generation API Calls

**Files to update**:
- `src/App.jsx` (imports from `optimized_generation.js`)

**Note**: These functions (`generateOptimizedEmail`, `generateCallScriptOnly`, etc.) are server-side business logic that generates prompts and calls OpenRouter. These should remain server-side.

**Frontend Migration**:
The frontend should continue to call backend endpoints via the unified client:

```javascript
import { generationAPI } from './api/client.js';
const result = await generationAPI.generate(...);
```

### Step 4: Update Endpoints Configuration

**Current**: Endpoints defined in `src/utils/sharedConstants.js`

**Recommended**: Move endpoint configuration to `src/api/client.js` for centralized management:

```javascript
// In src/api/client.js
const API_ENDPOINTS = {
  GENERATE: '/api/generate',
  RESEARCH: '/api/research',
  SUMMARIZE: '/api/research/summary',
};
```

---

## 📋 Remaining Migration Tasks (Future Work)

### High Priority (Core API Calls)

- [ ] Update `src/App.jsx` to use `researchAPI` wrapper
- [ ] Update `src/App.jsx` to use `generationAPI` wrapper
- [ ] Move `API_ENDPOINTS` to `src/api/client.js`
- [ ] Add request/response interceptors for common patterns

### Medium Priority (Error Handling)

- [ ] Standardize error messages across all API calls
- [ ] Add loading state management to API client
- [ ] Add request cancellation support
- [ ] Add offline detection/handling

### Low Priority (Optimizations)

- [ ] Add request batching support
- [ ] Add request caching for idempotent operations
- [ ] Add metrics/telemetry integration

---

## ⚠️ Migration Risks & Mitigation

### Risk 1: Breaking Existing Functionality

**Potential**: Changing how API calls are made could break existing features

**Mitigation**:
- Incremental migration - migrate one API call at a time
- Comprehensive testing after each migration
- Keep old code available as fallback during transition

### Risk 2: Server-Side vs Client-Side Confusion

**Potential**: Mixing server-side business logic with client-side API calls

**Mitigation**:
- Clear separation: `src/api/` = server-side routes, `src/api/client.js` = client-side calls
- Server files should NOT import from `src/api/client.js`
- Client files should NOT import business logic from `src/api/` (only via endpoints)

### Risk 3: Type Safety Loss

**Potential**: JavaScript has no compile-time type checking

**Mitigation**:
- Document all API request/response shapes in comments
- Consider TypeScript migration in future phase
- Add runtime validation for critical responses

---

## ✅ Phase 2 Verification Checklist

- [x] Unified API client created (`src/api/client.js`)
- [x] Duplicate code removed (`src/utils/apiHelpers.js`)
- [x] Error handling standardized
- [x] Retry logic implemented
- [x] Security-safe logging
- [x] Documentation created
- [x] Migration path defined

**Status**: Phase 2 Complete - Foundation Laid for Incremental Migration

---

**End of Phase 2** - Ready for Phase 3: Component Surgery
