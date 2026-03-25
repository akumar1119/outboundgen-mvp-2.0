# Component Patterns

## Purpose
Documentation of component organization, reusable patterns, props conventions, and state management in components for Outboundgen MVP 2.0.

## Component Organization Structure

### Directory Layout
```
src/components/
├── ui/                          # Reusable UI components (Radix UI based)
│   ├── button.jsx                # Button component
│   ├── input.jsx                 # Input component
│   ├── card.jsx                  # Card component
│   ├── dropdown.jsx              # Dropdown component
│   ├── MultiSelectDropdown.jsx     # Multi-select dropdown
│   ├── MultiSelectField.jsx        # Multi-select field wrapper
│   ├── PersonaRoleTreeSelector.jsx # Role tree selector
│   ├── ModelSelector.jsx          # Model selection dropdown
│   ├── badge.jsx                # Badge display component
│   ├── toast.jsx                 # Toast notification component
│   ├── use-toast.jsx             # Toast hook
│   ├── use-dropdown-menu.jsx     # Dropdown menu hook
│   └── [other UI components]     # Additional reusable components
├── auth/                         # Authentication components
│   ├── Login.jsx                 # Login form component
│   └── Signup.jsx                # Signup form component
├── LandingPage.jsx               # Public landing page
├── ProtectedRoute.jsx             # Route protection component
├── PersonaCriteria.jsx            # User persona input component
├── ResearchCriteria.jsx           # Research parameters input
├── FourFieldResearchCriteria.jsx  # 4-field research system
├── CompanyInput.jsx              # Company research input
├── GenerateButton.jsx             # Generation trigger button
├── OutputViewer.jsx              # Output display and regeneration
├── NewResearchForm.jsx           # Research form component
├── ContextSettingsPanel.jsx      # Settings panel
├── ToneSelector.jsx              # Tone selection dropdown
├── Sidebar.jsx                 # Main sidebar navigation
├── HistorySidebar.jsx            # Research history sidebar
├── UnifiedPresetManager.jsx      # Preset management component
├── EditableResearch.jsx          # Editable research display
├── TypewriterProgressIndicator.jsx  # Progress indicator with typewriter effect
└── [feature components]         # Additional feature-specific components
```

### Component Naming Conventions
- **PascalCase**: All component names (e.g., PersonaCriteria, GenerateButton)
- **File Name**: Same as component name (PersonaCriteria.jsx → PersonaCriteria component)
- **UI Components**: Clear naming (button.jsx → Button component)
- **Feature Components**: Descriptive naming (ResearchCriteria.jsx for research input)

## Reusable Component Patterns

### UI Component Library (src/components/ui/)

#### 1. Button Pattern
**File**: `src/components/ui/button.jsx`
**Purpose**: Reusable button component
**Props**:
- `variant`: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
- `size`: 'default' | 'sm' | 'lg' | 'icon'
- `className`: Additional classes
- `children`: Button content

**Usage**:
```jsx
<Button variant="default" size="default">Click Me</Button>
<Button variant="destructive">Delete</Button>
```

#### 2. Input Pattern
**File**: `src/components/ui/input.jsx`
**Purpose**: Reusable input field component
**Props**:
- `type`: 'text' | 'password' | 'email' | etc.
- `placeholder`: Placeholder text
- `value`: Input value (controlled)
- `onChange`: Change handler
- `className`: Additional classes

**Usage**:
```jsx
<Input type="text" placeholder="Enter text" value={value} onChange={handleChange} />
```

#### 3. MultiSelectField Pattern
**File**: `src/components/ui/MultiSelectField.jsx`
**Purpose**: Multi-select dropdown field with search
**Props**:
- `options`: Array of options {id, label, category}
- `value`: Selected values (array)
- `onChange`: Selection handler
- `placeholder`: Placeholder text
- `maxItems`: Maximum selection limit

**Usage**:
```jsx
<MultiSelectField
  options={availableOptions}
  value={selectedOptions}
  onChange={handleSelectionChange}
  placeholder="Select options"
/>
```

#### 4. PersonaRoleTreeSelector Pattern
**File**: `src/components/ui/PersonaRoleTreeSelector.jsx`
**Purpose**: Hierarchical role selection with tree structure
**Props**:
- `value`: Selected role
- `onChange`: Selection handler
- `roles`: Available roles (tree structure)
- `placeholder`: Placeholder text

**Usage**:
```jsx
<PersonaRoleTreeSelector
  value={selectedRole}
  onChange={handleRoleChange}
  roles={roleHierarchy}
  placeholder="Select a role"
/>
```

#### 5. ModelSelector Pattern
**File**: `src/components/ui/ModelSelector.jsx`
**Purpose**: AI model selection dropdown
**Props**:
- `fieldName`: Which model type to select ('researchModel' or 'contentModel')
- `value`: Selected model
- `onChange`: Selection handler
- `models`: Available models from public/models.json

**Usage**:
```jsx
<ModelSelector
  fieldName="contentModel"
  value={selectedModel}
  onChange={handleModelChange}
  models={availableModels}
/>
```

## Props Conventions

### Controlled Components
**Pattern**: Parent component controls component state via props
**Example**:
```jsx
// Parent
const [value, setValue] = useState('');

return (
  <Input
    value={value}
    onChange={(e) => setValue(e.target.value)}
  />
);

// Child (Input component)
export const Input = ({ value, onChange, ...props }) => (
  <input
    value={value}
    onChange={onChange}
    {...props}
  />
);
```

### Validation Props
**Pattern**: Validation passed as props with error display
**Example**:
```jsx
const [email, setEmail] = useState('');
const [error, setError] = useState('');

const validateEmail = (email) => {
  const isValid = /\S+@\S+\.\S+/.test(email);
  setError(isValid ? '' : 'Invalid email format');
  return isValid;
};

<Input
  type="email"
  value={email}
  onChange={(e) => {
    setEmail(e.target.value);
    validateEmail(e.target.value);
  }}
  error={error}
/>
```

### Children Prop
**Pattern**: Content passed as children for flexibility
**Example**:
```jsx
// Parent
<Card>
  <h3>Title</h3>
  <p>Content</p>
</Card>

// Child (Card component)
export const Card = ({ children, className }) => (
  <div className={className}>
    {children}
  </div>
);
```

## State Management in Components

### Local Component State
**Pattern**: useState for component-local state
**When to Use**: Form inputs, UI toggles, temporary state
**Example**:
```jsx
const [isOpen, setIsOpen] = useState(false);
const [value, setValue] = useState('');

const toggle = () => setIsOpen(!isOpen);
const handleChange = (e) => setValue(e.target.value);
```

### Context State
**Pattern**: useContext for global state
**When to Use**: User data, app settings, cross-component state
**Example**:
```jsx
const { userPersona, setUserPersona } = useContext(AppContext);
const { user, isAuthenticated } = useContext(AuthContext);

const handleUpdate = (newPersona) => {
  setUserPersona(newPersona); // Updates global state
};
```

### Derived State
**Pattern**: useMemo for computed values
**When to Use**: Expensive calculations, filtered lists, transformed data
**Example**:
```jsx
const filteredOptions = useMemo(
  () => options.filter(opt => opt.category === selectedCategory),
  [options, selectedCategory]
);

const total = useMemo(
  () => items.reduce((sum, item) => sum + item.value, 0),
  [items]
);
```

### Event Handlers
**Pattern**: useCallback for stable function references
**When to Use**: Props callbacks, event handlers passed to children
**Example**:
```jsx
const handleClick = useCallback(() => {
  doSomething(value);
}, [value]); // Dependencies

const handleSubmit = useCallback((e) => {
  e.preventDefault();
  submitForm();
}, [submitForm]);

return (
  <Button onClick={handleClick}>Click</Button>
  <form onSubmit={handleSubmit}>...</form>
);
```

## Component Communication Patterns

### Parent to Child (Props)
**Pattern**: Data flows down via props
**Example**:
```jsx
// Parent
const [data, setData] = useState(initialData);

return (
  <ChildComponent data={data} onUpdate={setData} />
);

// Child
const ChildComponent = ({ data, onUpdate }) => (
  <div>
    <Display data={data} />
    <Button onClick={() => onUpdate(newData)}>Update</Button>
  </div>
);
```

### Child to Parent (Callbacks)
**Pattern**: Events bubble up via callback props
**Example**:
```jsx
// Parent
const handleChildAction = (actionData) => {
  // Handle action from child
};

return (
  <ChildComponent onAction={handleChildAction} />
);

// Child
const ChildComponent = ({ onAction }) => (
  <Button onClick={() => onAction(someData)}>Action</Button>
);
```

### Component Composition
**Pattern**: Components composed together for complex UI
**Example**:
```jsx
<ProfileSection>
  <PersonaHeader persona={userPersona} />
  <PersonaDetails persona={userPersona} />
  <EditPersona onClick={handleEdit} />
</ProfileSection>
```

## UI Component Library Usage

### Radix UI Primitives
**Framework**: Radix UI for accessible, unstyled components
**Location**: `src/components/ui/` directory
**Components Used**:
- Dialog (modals)
- Dropdown (dropdowns)
- Popover (tooltips)
- ScrollArea (scrollable regions)
- Tabs (tab navigation)
- Command (command palette)

### Styling Conventions
**Theme**: Dark theme with consistent colors
**Colors**:
- Background: `bg-[#252525]`
- Border: `border-white/10`
- Text: `text-white` or `text-gray-200`
- Accent: Based on component type

**Component Styles**:
- Card: `bg-[#1a1a1a] border border-white/10`
- Input: `bg-[#252525] border border-white/10`
- Button: Variant-based styling
- Typography: Consistent sizing and spacing

### Spacing System
**Framework**: Tailwind CSS spacing
**Scale**: Consistent 4px base unit
**Classes**: p-4, p-6, m-4, m-6, etc.

## 4-Field Research System Pattern

### Component Structure
**File**: `src/components/FourFieldResearchCriteria.jsx` or `src/components/ResearchCriteria.jsx`

### Four Fields
1. **Key Information**: What to research about the company
2. **Business Areas**: Specific business functions or departments
3. **Business Challenges**: Pain points or challenges to address
4. **Opportunity Triggers**: Events or situations creating opportunities
5. **Value Alignment**: How value propositions align with challenges

### Implementation Pattern
```jsx
const FourFieldResearchCriteria = ({ criteria, onChange }) => {
  // Ensure safe defaults
  const safeCriteria = criteria || {
    keyInformation: [],
    businessAreas: [],
    businessChallenges: [],
    opportunityTriggers: [],
    valueAlignment: []
  };

  // Handle each field with MultiSelectField
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <MultiSelectField
        label="Key Information"
        options={keyInfoOptions}
        value={safeCriteria.keyInformation}
        onChange={(val) => onChange({ ...safeCriteria, keyInformation: val })}
      />
      {/* Repeat for other 4 fields */}
    </div>
  );
};
```

### Data Structure
```javascript
const researchCriteria = {
  keyInformation: ['Company size', 'Industry', 'Location'],
  businessAreas: ['Sales', 'Marketing', 'Operations'],
  businessChallenges: ['Low conversion rates', 'Customer churn'],
  opportunityTriggers: ['New product launch', 'Seasonal demand'],
  valueAlignment: ['Cost reduction', 'Revenue growth']
};
```

## Component Lifecycle Patterns

### useEffect for Side Effects
**Purpose**: Handle side effects (data fetching, subscriptions)
**Example**:
```jsx
useEffect(() => {
  // Data fetching
  fetchData();

  // Subscriptions
  const subscription = subscribeToUpdates();

  return () => {
    // Cleanup
    subscription.unsubscribe();
  };
}, [dependencies]);
```

### useEffect for localStorage
**Purpose**: Persist state to localStorage
**Example**:
```jsx
useEffect(() => {
  localStorage.setItem('userPersona', JSON.stringify(userPersona));
}, [userPersona]);

useEffect(() => {
  const saved = localStorage.getItem('userPersona');
  if (saved) {
    setUserPersona(JSON.parse(saved));
  }
}, []);
```

### useEffect for API Calls
**Purpose**: Fetch data on mount or state change
**Example**:
```jsx
useEffect(() => {
  if (isAuthenticated) {
    fetchUserData();
  }
}, [isAuthenticated]);
```

## Best Practices

### 1. Single Responsibility
**Rule**: Each component should do one thing well
**Example**:
- ❌ Bad: Component handles form, API calls, and display
- ✅ Good: Component handles form, separate component handles API, separate component handles display

### 2. Composition over Inheritance
**Rule**: Compose components together instead of extending
**Example**:
```jsx
// ❌ Bad: Inheritance
class ExtendedButton extends Button {
  // Custom behavior
}

// ✅ Good: Composition
const CustomButton = ({ children, ...props }) => (
  <Button {...props}>
    <Icon />
    {children}
  </Button>
);
```

### 3. Props Interfaces
**Rule**: Define clear prop interfaces (even without TypeScript)
**Example**:
```jsx
/**
 * PersonaCriteria component props
 * @typedef {Object} PersonaCriteriaProps
 * @property {Object} persona - User persona object
 * @property {Function} onChange - Change handler
 */
const PersonaCriteria = ({ persona, onChange, ...props }) => {
  // Implementation
};
```

### 4. Error Boundaries
**Rule**: Wrap components in error boundaries for fault tolerance
**Example**:
```jsx
<ErrorBoundary>
  <RiskComponent />
</ErrorBoundary>
```

### 5. Accessibility
**Rule**: Use semantic HTML and ARIA attributes
**Example**:
```jsx
// Semantic HTML
<button onClick={handleClick} aria-label="Delete item">Delete</button>

// Keyboard navigation
<Input
  type="text"
  aria-label="Email address"
  onKeyDown={handleKeyDown}
/>
```

## When to Read This File

**Agents should read this file when:**
- ✅ **Creating new components** - Understand patterns and conventions
- ✅ **Modifying existing components** - Follow established patterns
- ✅ **Debugging component issues** - Understand component behavior
- ✅ **Designing UI** - Know component library usage
- ✅ **Planning component architecture** - Understand organization structure

**Essential for**: Designer, Frontend Dev, Code Reviewer

## Cross-References

- **ARCHITECTURE.md** - System architecture and component hierarchy
- **PROJECT_OVERVIEW.md** - High-level component directory structure
- **STATE_MANAGEMENT.md** - State management patterns
- **API_CONTRACTS.md** - API integration patterns

---
*Component Patterns - Component organization and conventions for Outboundgen MVP 2.0*
