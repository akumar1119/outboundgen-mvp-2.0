# Component Surgery Plan

**Status**: Phase 3 - Analysis Complete, Implementation Deferred
**Date**: 2026-03-17
**Phase**: 3 of 4 (Component Surgery)

---

## 🎯 Phase 3 Analysis

### Components Requiring Surgery (>300 lines)

| Component | Lines | Complexity | Priority | Refactoring Strategy |
|-----------|--------|------------|-------------------|
| `src/App.jsx` | 3336 | Critical | 🔴 **DEFERRED** - Too large for single refactoring |
| `OutputViewer.jsx` | 991 | High | 🟡 Extract sub-components |
| `SettingsPage.jsx` | 680 | High | 🟡 Extract modal/content sections |
| `ResearchPromptGeneratorDialog.jsx` | 672 | High | 🟡 Extract prompt builders |
| `Sidebar.jsx` | 652 | Medium | 🟢 Extract navigation sections |
| `ExpandableResearchDisplay.jsx` | 399 | Medium | 🟢 Extract view modes |
| `AnalyticsDashboardPage.jsx` | 350 | Medium | 🟢 Extract chart components |
| `RegenerationReasonPopover.jsx` | 338 | Medium | 🟢 Extract reason selection |
| `BatchProcessor.jsx` | 321 | Medium | 🟢 Extract upload/progress/results |
| `HistorySidebar.jsx` | 320 | Low | 🟢 Extract history item component |
| `EnhancedProgressIndicator.jsx` | 302 | Low | 🟢 Extract progress states |

**Total Components >300 lines**: 11 components

---

## 📋 Detailed Refactoring Plans

### 🔴 DEFERRED: src/App.jsx (3336 lines)

**Issues:**
- Single massive component handling multiple pages and concerns
- Direct business logic mixed with UI
- Hard to maintain and test
- Multiple hooks and state management systems used

**Recommended Approach: Complete Rewrite as Multiple Pages**

Instead of splitting App.jsx, restructure as:

```
src/pages/
  ├── Page1.jsx           // Research criteria page (~300 lines)
  ├── Page2.jsx           // Output and generation page (~400 lines)
  ├── DashboardPage.jsx    // Analytics and metrics (~300 lines)
  └── SettingsPage.jsx    // Already exists, move from components/
```

**Migration Strategy:**
1. Keep existing App.jsx as-is during transition
2. Create new page structure in parallel
3. Test each new page thoroughly
4. Switch AppRouter to use new pages
5. Deprecate old App.jsx

**Estimated Effort**: 2-3 days
**Risk**: Very High (affects entire app structure)
**Recommendation**: Do in dedicated refactoring sprint

---

### 🟡 HIGH PRIORITY: OutputViewer.jsx (991 lines)

**Current Structure:**
- Email output display with tabs (A/B versions)
- LinkedIn message output
- Call script output
- Cadence emails display
- Copy functionality
- Edit functionality
- Regeneration controls

**Proposed Split:**

```
src/components/output/
  ├── OutputViewer.jsx          // Main container (~150 lines)
  ├── EmailOutputTab.jsx        // Email A/B display (~200 lines)
  ├── LinkedInOutput.jsx         // LinkedIn message display (~100 lines)
  ├── CallScriptOutput.jsx       // Call script display (~100 lines)
  ├── CadenceOutput.jsx         // Cadence emails display (~200 lines)
  ├── OutputActions.jsx          // Copy, edit, regenerate (~100 lines)
  └── OutputTabs.jsx            // Tab navigation (~50 lines)
```

**Benefits:**
- Each output type is independently testable
- Reusable output display components
- Easier to add new output types
- Clear separation of concerns

**Estimated Effort**: 4-6 hours
**Risk**: Medium (well-defined boundaries)

---

### 🟡 HIGH PRIORITY: SettingsPage.jsx (680 lines)

**Current Structure:**
- Modal wrapper
- Research criteria section (4-field)
- User profile section
- AI model preferences
- Field guidance
- Save/reset actions

**Proposed Split:**

```
src/components/settings/
  ├── SettingsModal.jsx         // Modal container (~100 lines)
  ├── ResearchSettingsPanel.jsx  // 4-field criteria (~150 lines)
  ├── UserProfilePanel.jsx       // User profile form (~100 lines)
  ├── ModelPreferencesPanel.jsx   // AI model selection (~150 lines)
  ├── SettingsActions.jsx        // Save/reset buttons (~50 lines)
  └── FieldGuidance.jsx        // Already exists (~130 lines)
```

**Benefits:**
- Each settings section is independently testable
- Can be reused in different contexts
- Easier to add new settings panels
- Clear separation of concerns

**Estimated Effort**: 3-4 hours
**Risk**: Medium (well-defined boundaries)

---

### 🟡 HIGH PRIORITY: ResearchPromptGeneratorDialog.jsx (672 lines)

**Current Structure:**
- Modal for generating custom research prompts
- Prompt building logic
- Research criteria integration
- Preview functionality
- Copy/save functionality

**Proposed Split:**

```
src/components/prompt/
  ├── PromptGeneratorDialog.jsx  // Modal container (~100 lines)
  ├── PromptBuilder.jsx          // Prompt building logic (~200 lines)
  ├── CriteriaSelector.jsx        // Research criteria integration (~150 lines)
  ├── PromptPreview.jsx          // Preview display (~100 lines)
  └── PromptActions.jsx           // Copy/save actions (~50 lines)
```

**Benefits:**
- Prompt builder can be reused elsewhere
- Each section independently testable
- Clear separation of concerns
- Easier to extend with new prompt types

**Estimated Effort**: 3-4 hours
**Risk**: Medium (well-defined boundaries)

---

### 🟢 MEDIUM PRIORITY: Sidebar.jsx (652 lines)

**Current Structure:**
- Navigation sections (Page 1, Page 2, Analytics, Settings)
- Research criteria display
- Persona selection
- Model selection
- History sidebar integration

**Proposed Split:**

```
src/components/navigation/
  ├── Sidebar.jsx                 // Main container (~100 lines)
  ├── NavigationSection.jsx       // Nav items (~80 lines)
  ├── CriteriaSummary.jsx        // Research display (~100 lines)
  ├── PersonaSelector.jsx         // Already exists (~130 lines)
  ├── ModelSelector.jsx           // Already exists (~150 lines)
  └── SidebarActions.jsx         // Save/export actions (~50 lines)
```

**Benefits:**
- Navigation logic separated from content
- Reusable summary displays
- Cleaner separation of concerns
- Easier to maintain

**Estimated Effort**: 2-3 hours
**Risk**: Low-Medium (uses existing components)

---

### 🟢 MEDIUM PRIORITY: BatchProcessor.jsx (321 lines)

**Current Structure:**
- CSV file upload
- Company list management
- Batch processing loop
- Progress tracking
- Results display

**Proposed Split:**

```
src/components/batch/
  ├── BatchProcessor.jsx         // Main container (~100 lines)
  ├── CompanyUploader.jsx       // CSV upload and parsing (~80 lines)
  ├── CompanyList.jsx           // List display (~60 lines)
  ├── BatchProgress.jsx         // Progress tracking (~50 lines)
  └── BatchResults.jsx          // Results display (~80 lines)
```

**Benefits:**
- Upload logic reusable in other contexts
- Progress tracking reusable
- Results display reusable
- Clear separation of concerns

**Estimated Effort**: 2-3 hours
**Risk**: Low (well-defined boundaries)

---

### 🟢 MEDIUM PRIORITY: ExpandableResearchDisplay.jsx (399 lines)

**Current Structure:**
- Collapsible research display
- Multiple view modes (list, cards, table)
- Research data formatting
- Expand/collapse logic

**Proposed Split:**

```
src/components/research/
  ├── ResearchDisplay.jsx        // Main container (~100 lines)
  ├── ResearchListView.jsx        // List view mode (~80 lines)
  ├── ResearchCardsView.jsx       // Cards view mode (~80 lines)
  ├── ResearchTableView.jsx       // Table view mode (~80 lines)
  └── ViewModeToggle.jsx         // View mode switching (~30 lines)
```

**Benefits:**
- Each view mode independently testable
- Reusable view components
- Easier to add new view modes
- Clear separation of concerns

**Estimated Effort**: 2-3 hours
**Risk**: Low (well-defined boundaries)

---

### 🟢 LOWER PRIORITY: Remaining Components

| Component | Extract Into | Effort | Risk |
|-----------|---------------|---------|-------|
| `AnalyticsDashboardPage.jsx` | Chart components | 2-3 hours | Low |
| `RegenerationReasonPopover.jsx` | Reason selection list | 1-2 hours | Low |
| `HistorySidebar.jsx` | History item component | 1-2 hours | Low |
| `EnhancedProgressIndicator.jsx` | Progress state components | 1 hour | Low |

---

## 🛠️ Component Surgery Guidelines

### 1. Identify Natural Boundaries

**Good extraction boundaries:**
- Modal containers vs content
- Different display modes (tabs, views)
- Different data types (emails, LinkedIn, scripts)
- Different actions (upload, process, display)
- Form sections

**Poor extraction boundaries:**
- Cutting through related logic
- Splitting hooks across components
- Separating tightly coupled state

### 2. Preserve State Flow

**Guidelines:**
- Keep state lifting minimal
- Pass data down through props
- Use callbacks for child-to-parent communication
- Leverage existing stores (UnifiedSettingsStore, AppContext)
- Avoid prop drilling where Context works

### 3. Maintain Styling Consistency

**Approach:**
- Keep existing styling patterns
- Use shared Tailwind classes
- Extract reusable styled components
- Maintain dark theme consistency
- Preserve responsive behavior

### 4. Ensure Testability

**Principles:**
- Each component should be independently testable
- Mock inputs/outputs clearly
- No side effects in render
- Clear prop interfaces
- Document component behavior

### 5. Performance Considerations

**Optimizations:**
- Use React.memo() for display components
- Use useMemo() for expensive calculations
- Use useCallback() for event handlers
- Avoid unnecessary re-renders
- Lazy load large sub-components if needed

---

## 📊 Phase 3 Metrics

### Current State
- **Total Components >300 lines**: 11
- **Largest Component**: App.jsx (3336 lines)
- **Total Lines**: ~6,000 lines in large components

### After Refactoring (Projected)
- **Average Component Size**: <150 lines
- **Maximum Component Size**: <300 lines
- **Testability**: Significantly improved
- **Reusability**: Significantly improved

---

## ⚠️ Risks & Mitigation

### Risk 1: Breaking Component Functionality

**Potential**: Extracting components may break existing behavior

**Mitigation**:
- Incremental refactoring - one component at a time
- Comprehensive testing after each extraction
- Visual regression testing
- Keep parent component functional during transition

### Risk 2: State Management Complexity

**Potential**: Moving state may cause prop drilling or context issues

**Mitigation**:
- Leverage existing Context and Store solutions
- Create smaller, focused contexts if needed
- Document state flow clearly
- Use TypeScript to validate props (future)

### Risk 3: Styling Inconsistency

**Potential**: Extracted components may have inconsistent styles

**Mitigation**:
- Maintain Tailwind class patterns
- Create shared styled components
- Document styling conventions
- Review all components after extraction

---

## ✅ Phase 3 Status

**Current State**: Analysis Complete
**Implementation**: Deferred to dedicated refactoring sprint
**Reason**: Component surgery is high-risk, time-intensive work best done in focused sprint

**What's Ready:**
- ✅ Complete analysis of all large components
- ✅ Detailed refactoring plans for each component
- ✅ Component surgery guidelines defined
- ✅ Risk assessment and mitigation strategies

**What's Recommended:**
1. Complete Phase 4 (Dependency & Build Cleanup) first
2. Schedule dedicated refactoring sprint for Phase 3
3. Implement refactoring one component at a time
4. Test thoroughly after each extraction

---

**End of Phase 3 Analysis** - Ready for Phase 4: Dependency & Build Cleanup
