# Testing Strategy

## Purpose
Comprehensive documentation of component testing patterns, API testing approach, integration testing, test organization, and mocking strategies for Outboundgen MVP 2.0.

## Testing Infrastructure

### Testing Framework
**Framework**: Jest + React Testing Library
**Configuration**: `package.json`
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  },
  "devDependencies": {
    "@testing-library/react": "^14.0.0",
    "@testing-library/jest-dom": "^6.0.0",
    "jest": "^29.0.0",
    "jest-environment-jsdom": "^29.0.0"
  }
}
```

### Test Organization
```
src/
├── components/
│   ├── __tests__/
│   │   ├── ResearchCriteria.test.jsx
│   │   ├── PersonaCriteria.test.jsx
│   │   ├── OutputViewer.test.jsx
│   │   └── [component tests]
│   └── [other components]
├── api/
│   ├── __tests__/
│   │   ├── generate.test.js
│   │   ├── research.test.js
│   │   └── [api tests]
└── utils/
    ├── __tests__/
    │   ├── api.test.js
    │   ├── [utility tests]
    └── [other utilities]
```

## Component Testing Patterns

### Testing Framework Setup
**File**: `src/components/__tests__/[ComponentName].test.jsx`
```javascript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AppProvider } from '../../context/AppContext';
import ComponentName from '../ComponentName';

// Wrap component in necessary providers
const renderWithProviders = (component) => {
  return render(
    <AppProvider>
      {component}
    </AppProvider>
  );
};
```

### Basic Component Rendering Test
**Purpose**: Verify component renders without errors
```javascript
describe('ComponentName', () => {
  it('renders without crashing', () => {
    renderWithProviders(<ComponentName />);
    // Test passes if no error thrown
  });

  it('renders expected elements', () => {
    renderWithProviders(<ComponentName />);

    expect(screen.getByText('Expected Text')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });
});
```

### User Interaction Test
**Purpose**: Verify component responds to user actions
```javascript
describe('ComponentName', () => {
  it('handles user input correctly', async () => {
    renderWithProviders(<ComponentName />);

    const input = screen.getByLabelText('Input Label');
    fireEvent.change(input, { target: { value: 'test value' }});

    await waitFor(() => {
      expect(input.value).toBe('test value');
    });
  });

  it('handles button clicks', () => {
    const handleClick = jest.fn();
    renderWithProviders(<ComponentName onClick={handleClick} />);

    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### State Change Test
**Purpose**: Verify state updates render correctly
```javascript
describe('ComponentName', () => {
  it('updates display when state changes', () => {
    const { result } = renderWithProviders(<ComponentName />);

    const { rerender } = result;
    rerender(<ComponentName value="new value" />);

    expect(screen.getByText('new value')).toBeInTheDocument();
  });
});
```

### Props Rendering Test
**Purpose**: Verify component renders props correctly
```javascript
describe('ComponentName', () => {
  it('renders with required props', () => {
    const props = {
      title: 'Test Title',
      content: 'Test Content'
    };

    renderWithProviders(<ComponentName {...props} />);

    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('renders default values when props not provided', () => {
    renderWithProviders(<ComponentName />);

    expect(screen.getByText('Default Title')).toBeInTheDocument();
  });
});
```

### Conditional Rendering Test
**Purpose**: Verify conditional rendering works correctly
```javascript
describe('ComponentName', () => {
  it('shows content when condition is true', () => {
    renderWithProviders(<ComponentName showContent={true} />);

    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('hides content when condition is false', () => {
    renderWithProviders(<ComponentName showContent={false} />);

    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });
});
```

## API Testing Patterns

### API Unit Testing
**File**: `src/api/__tests__/[apiName].test.js`
```javascript
import { generateContent } from '../generate';
import { apiCall } from '../../utils/api';

// Mock the centralized API client
jest.mock('../../utils/api', () => ({
  apiCall: jest.fn()
}));

describe('generateContent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls API with correct endpoint', async () => {
    await generateContent(mockData);

    expect(apiCall).toHaveBeenCalledWith('/api/generate', expect.any(Object));
  });

  it('handles successful response', async () => {
    const mockResponse = { success: true, generatedContent: {} };
    apiCall.mockResolvedValue(mockResponse);

    const result = await generateContent(mockData);

    expect(result).toEqual(mockResponse.generatedContent);
  });

  it('handles error response', async () => {
    const mockError = { success: false, error: 'Test error' };
    apiCall.mockRejectedValue(mockError);

    await expect(generateContent(mockData)).rejects.toThrow('Test error');
  });
});
```

### API Integration Testing
**Purpose**: Test API integration with actual backend (when available)
```javascript
describe('API Integration', () => {
  it('successful login returns valid token', async () => {
    const response = await fetch('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    expect(response.ok).toBe(true);
    const data = await response.json();
    expect(data.token).toBeDefined();
    expect(data.user).toBeDefined();
  });

  it('invalid credentials returns 401', async () => {
    const response = await fetch('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'invalid', password: 'invalid' })
    });

    expect(response.status).toBe(401);
  });
});
```

### API Error Handling Test
**Purpose**: Verify error handling works correctly
```javascript
describe('API Error Handling', () => {
  it('handles 401 unauthorized', async () => {
    apiCall.mockRejectedValue({
      response: { status: 401 },
      message: 'Unauthorized'
    });

    await expect(apiFunction()).rejects.toThrow('Unauthorized');
  });

  it('handles network errors', async () => {
    apiCall.mockRejectedValue(new Error('Network error'));

    await expect(apiFunction()).rejects.toThrow('Network error');
  });
});
```

## Integration Testing

### Workflow Integration Test
**Purpose**: Test complete user workflows end-to-end
```javascript
describe('Content Generation Workflow', () => {
  it('completes full generation workflow', async () => {
    renderWithProviders(<App />);

    // 1. Set persona
    const personaInput = screen.getByLabelText('Name');
    fireEvent.change(personaInput, { target: { value: 'Test Company' }});

    // 2. Set research criteria
    const criteriaInput = screen.getByLabelText('Business Areas');
    fireEvent.change(criteriaInput, { target: { value: ['Sales'] }});

    // 3. Trigger generation
    const generateButton = screen.getByText('Generate');
    fireEvent.click(generateButton);

    // 4. Wait for results
    await waitFor(() => {
      expect(screen.getByText('Generated Content')).toBeInTheDocument();
    });
  });
});
```

### Authentication Flow Test
**Purpose**: Test complete authentication flow
```javascript
describe('Authentication Flow', () => {
  it('logs in user and updates state', async () => {
    renderWithProviders(<Login />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const loginButton = screen.getByText('Login');

    fireEvent.change(emailInput, { target: { value: 'test@example.com' }});

    fireEvent.change(passwordInput, { target: { value: 'password' }});

    fireEvent.click(loginButton);

    await waitFor(() => {
      expect(localStorage.getItem('outboundgen_token')).toBeDefined();
      expect(localStorage.getItem('outboundgen_user')).toBeDefined();
    });
  });
});
```

### State Persistence Test
**Purpose**: Verify state persists correctly
```javascript
describe('State Persistence', () => {
  it('persists persona to localStorage', () => {
    const { setUserPersona } = renderHook(() => useUserPersona());

    act(() => {
      setUserPersona({ name: 'Test', company: 'Test Corp' });
    });

    expect(localStorage.getItem('userPersona')).toEqual(JSON.stringify({
      name: 'Test',
      company: 'Test Corp'
    }));
  });

  it('loads persona from localStorage on mount', () => {
    localStorage.setItem('userPersona', JSON.stringify({
      name: 'Saved',
      company: 'Saved Corp'
    }));

    const { result } = renderHook(() => useUserPersona());

    expect(result.current.userPersona).toEqual({
      name: 'Saved',
      company: 'Saved Corp'
    });
  });
});
```

## Test Organization

### Test File Naming
**Pattern**: `[ComponentName].test.jsx` or `[fileName].test.js`
**Examples**:
- `ResearchCriteria.test.jsx`
- `generate.test.js`
- `api.test.js`

### Test Grouping
**Purpose**: Organize related tests together
```javascript
describe('ComponentName', () => {
  describe('Rendering', () => {
    // Rendering tests
  });

  describe('User Interaction', () => {
    // Interaction tests
  });

  describe('State Management', () => {
    // State tests
  });
});
```

### Test Organization
```
src/
├── components/
│   ├── ResearchCriteria.jsx
│   └── __tests__/
│       ├── ResearchCriteria.test.jsx
│       ├── PersonaCriteria.test.jsx
│       └── OutputViewer.test.jsx
├── api/
│   ├── generate.js
│   ├── research.js
│   └── __tests__/
│       ├── generate.test.js
│       └── research.test.js
└── utils/
    ├── api.js
    └── __tests__/
        └── api.test.js
```

## Mocking Strategies

### Mocking External APIs
**Purpose**: Avoid actual API calls during tests
```javascript
// Mock OpenRouter API
jest.mock('openrouter', () => ({
  createChatCompletion: jest.fn().mockResolvedValue({
    choices: [{ message: { content: 'Generated content' } }]
  })
}));
```

### Mocking localStorage
**Purpose**: Isolate tests from localStorage side effects
```javascript
// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
};

global.localStorage = mockLocalStorage;

// Restore after tests
afterEach(() => {
  mockLocalStorage.getItem.mockClear();
  mockLocalStorage.setItem.mockClear();
  mockLocalStorage.removeItem.mockClear();
  mockLocalStorage.clear.mockClear();
});
```

### Mocking Context
**Purpose**: Provide controlled context state for testing
```javascript
// Mock context provider
const MockAppProvider = ({ children, state }) => {
  return (
    <AppContext.Provider value={{ state, dispatch: jest.fn() }}>
      {children}
    </AppContext.Provider>
  );
};

// Usage in tests
render(
  <MockAppProvider state={mockState}>
    <ComponentUnderTest />
  </MockAppProvider>
);
```

### Mocking API Responses
**Purpose**: Simulate various API response scenarios
```javascript
const mockApiResponse = (success, data, error = null) => ({
  ok: success,
  json: async () => success ? data : { success: false, error }
});

global.fetch = jest.fn()
  .mockResolvedValueOnce(mockApiResponse(true, { token: 'mock-token' }))
  .mockResolvedValueOnce(mockApiResponse(false, null, 'API Error'));
```

## Test Coverage Goals

### Coverage Thresholds
**Statement Coverage**: Minimum 80%
**Branch Coverage**: Minimum 75%
**Function Coverage**: Minimum 80%
**Line Coverage**: Minimum 75%

### Critical Areas
**Must Cover**:
- Authentication flow
- State management
- API integration
- Main user workflows
- Error handling paths
- Critical business logic

### Optional Areas
**Nice to Have**:
- Edge cases
- Error UI states
- Loading states
- Accessibility features

## Accessibility Testing

### Screen Reader Testing
**Purpose**: Verify components work with screen readers
```javascript
it('has proper ARIA labels', () => {
  renderWithProviders(<Component />);

  const button = screen.getByRole('button');
  expect(button).toHaveAttribute('aria-label');
});

it('supports keyboard navigation', () => {
  renderWithProviders(<Component />);

  const button = screen.getByRole('button');
  button.focus();
  fireEvent.keyDown(button, { key: 'Enter' });

  // Verify action triggered
  expect(mockCallback).toHaveBeenCalled();
});
```

### Semantic HTML Testing
```javascript
it('uses semantic HTML elements', () => {
  renderWithProviders(<Component />);

  expect(screen.getByRole('main')).toBeInTheDocument();
  expect(screen.getByRole('navigation')).toBeInTheDocument();
  expect(screen.getByRole('contentinfo')).toBeInTheDocument();
});
```

## Performance Testing

### Render Performance Test
**Purpose**: Ensure components render quickly
```javascript
it('renders efficiently', () => {
  const startTime = performance.now();

  renderWithProviders(<Component />);

  const endTime = performance.now();
  const renderTime = endTime - startTime;

  expect(renderTime).toBeLessThan(100); // Less than 100ms
});
```

### Large Data Rendering Test
**Purpose**: Verify performance with large datasets
```javascript
it('handles large data sets efficiently', () => {
  const largeData = Array(1000).fill({ id: 1, name: 'Item' });

  renderWithProviders(<ListComponent items={largeData} />);

  // Should complete in reasonable time
  expect(performance.now() - startTime).toBeLessThan(500);
});
```

## Best Practices

### Test Independence
**Rule**: Each test should be independent
```javascript
describe('Component', () => {
  beforeEach(() => {
    // Reset state before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Cleanup after each test
    cleanup();
  });
});
```

### Descriptive Test Names
**Rule**: Test names should describe what's being tested
```javascript
it('renders correctly when user is authenticated', () => {
  // Clear and descriptive
});

it('shows error message when API call fails', () => {
  // Clear and descriptive
});
```

### AAA Pattern
**Arrange, Act, Assert**: Structure tests clearly
```javascript
it('handles user input correctly', () => {
  // Arrange
  const mockValue = 'test value';
  renderWithProviders(<Component />);

  // Act
  const input = screen.getByLabelText('Input');
  fireEvent.change(input, { target: { value: mockValue } });

  // Assert
  expect(input.value).toBe(mockValue);
});
```

### Testing User Flows
**Rule**: Test complete user workflows, not just individual functions
```javascript
describe('User Registration Flow', () => {
  it('completes registration successfully', async () => {
    // Test entire flow from form to API to state update
  });

  it('handles errors in registration flow', async () => {
    // Test error scenarios
  });
});
```

## When to Read This File

**Agents should read this file when:**
- ✅ **Writing tests** - Follow testing patterns
- ✅ **Debugging test failures** - Understand test structure
- ✅ **Planning test coverage** - Know coverage goals
- ✅ **Creating new features** - Write tests alongside implementation

**Essential for**: QA Engineer, Backend Dev, Frontend Dev

## Cross-References

- **COMPONENT_PATTERNS.md** - Component patterns to test
- **ARCHITECTURE.md** - System architecture for integration testing
- **API_CONTRACTS.md** - API endpoints to test
- **PROJECT_OVERVIEW.md** - High-level testing strategy

---
*Testing Strategy - Comprehensive testing patterns and strategies for Outboundgen MVP 2.0*
