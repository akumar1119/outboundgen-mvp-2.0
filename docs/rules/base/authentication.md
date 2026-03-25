# Authentication Flow

## Purpose
Comprehensive documentation of JWT token management, login/logout flow, token refresh mechanism, protected routes, and authentication bypass methods for Outboundgen MVP 2.0.

## Authentication Architecture

### JWT-Based Authentication
**Token Type**: JSON Web Token (JWT)
**Token Storage**: `localStorage`
**Token Keys**:
- `outboundgen_token` - JWT access token
- `outboundgen_user` - User data object

### AuthContext Structure
**File**: `src/context/AuthContext.jsx`
**Purpose**: Global authentication state and JWT management
**State**:
```javascript
{
  isAuthenticated: boolean,    // User login status
  user: object | null,         // User data (id, email, name)
  token: string | null,        // JWT access token
  loading: boolean,           // Auth operation in progress
  error: string | null          // Auth error message
}
```

## Login Flow

### User Login Process
```
User enters credentials
    ↓
Login Component (src/components/auth/Login.jsx)
    ↓
validate form input
    ↓
AuthContext.login(email, password)
    ↓
API Call: POST /api/login
    ↓
Backend validates credentials
    ↓
JWT Token generated
    ↓
Token stored in localStorage
    ├─ localStorage.setItem('outboundgen_token', token)
    └─ localStorage.setItem('outboundgen_user', JSON.stringify(user))
    ↓
AuthContext state updated
    ├─ isAuthenticated = true
    ├─ user = userData
    └─ token = jwtToken
    ↓
ProtectedRoute allows access
    ↓
User redirected to /app
```

### Login Implementation
**File**: `src/context/AuthContext.jsx`
```javascript
const login = async (email, password) => {
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (data.success) {
      localStorage.setItem('outboundgen_token', data.token);
      localStorage.setItem('outboundgen_user', JSON.stringify(data.user));

      setAuthState({
        isAuthenticated: true,
        user: data.user,
        token: data.token,
        loading: false,
        error: null
      });
    } else {
      throw new Error(data.error);
    }
  } catch (error) {
    setAuthState({
      isAuthenticated: false,
      user: null,
      token: null,
      loading: false,
      error: error.message
    });
  }
};
```

## Signup Flow

### User Signup Process
```
User enters registration details
    ↓
Signup Component (src/components/auth/Signup.jsx)
    ↓
validate form input
    ↓
AuthContext.signup(name, email, password)
    ↓
API Call: POST /api/signup
    ↓
Backend creates user account
    ↓
JWT Token generated
    ↓
Token stored in localStorage
    ├─ localStorage.setItem('outboundgen_token', token)
    └─ localStorage.setItem('outboundgen_user', JSON.stringify(user))
    ↓
AuthContext state updated
    ├─ isAuthenticated = true
    ├─ user = userData
    └─ token = jwtToken
    ↓
User redirected to /app
```

### Signup Implementation
**File**: `src/context/AuthContext.jsx`
```javascript
const signup = async (name, email, password) => {
  try {
    const response = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();

    if (data.success) {
      localStorage.setItem('outboundgen_token', data.token);
      localStorage.setItem('outboundgen_user', JSON.stringify(data.user));

      setAuthState({
        isAuthenticated: true,
        user: data.user,
        token: data.token,
        loading: false,
        error: null
      });
    } else {
      throw new Error(data.error);
    }
  } catch (error) {
    setAuthState({
      isAuthenticated: false,
      user: null,
      token: null,
      loading: false,
      error: error.message
    });
  }
};
```

## Logout Flow

### User Logout Process
```
User clicks logout
    ↓
AuthContext.logout()
    ↓
Token cleared from localStorage
    ├─ localStorage.removeItem('outboundgen_token')
    └─ localStorage.removeItem('outboundgen_user')
    ↓
AuthContext state updated
    ├─ isAuthenticated = false
    ├─ user = null
    └─ token = null
    ↓
User redirected to /login
    (or /app in dev mode)
```

### Logout Implementation
**File**: `src/context/AuthContext.jsx`
```javascript
const logout = () => {
  localStorage.removeItem('outboundgen_token');
  localStorage.removeItem('outboundgen_user');

  setAuthState({
    isAuthenticated: false,
    user: null,
    token: null,
    loading: false,
    error: null
  });

  // Optional: Clear user-specific data
  localStorage.removeItem('userPersona');
  localStorage.removeItem('researchCriteria');
};
```

## Token Management

### JWT Token Structure
**Header**: Algorithm and token type
**Payload**: User data and expiration
**Signature**: Cryptographic signature

**Example JWT Payload**:
```json
{
  "userId": "user_123",
  "email": "user@example.com",
  "name": "User Name",
  "iat": 1234567890,
  "exp": 1234571490
}
```

### Token Validation
**When**: On app initialization
**Implementation**:
```javascript
const validateToken = (token) => {
  try {
    const decoded = jwtDecode(token); // Decode JWT without verification
    const now = Date.now() / 1000;

    if (decoded.exp < now) {
      return false; // Token expired
    }

    return true; // Token valid
  } catch (error) {
    return false; // Invalid token format
  }
};
```

### Auto Token Refresh
**Purpose**: Refresh token before expiration
**Implementation**:
```javascript
useEffect(() => {
  const checkTokenExpiration = () => {
    const token = localStorage.getItem('outboundgen_token');

    if (!token) return;

    try {
      const decoded = jwtDecode(token);
      const now = Date.now() / 1000;
      const timeUntilExpiry = decoded.exp - now;

      // Refresh 1 hour before expiration
      if (timeUntilExpiry < 3600) {
        // Optional: Implement token refresh logic
        // For now, user will be prompted to login on next auth-required action
      }
    } catch (error) {
      // Invalid token - clear and logout
      logout();
    }
  };

  // Check every 5 minutes
  const interval = setInterval(checkTokenExpiration, 300000);

  return () => clearInterval(interval);
}, []);
```

## Protected Routes

### ProtectedRoute Component
**File**: `src/components/ProtectedRoute.jsx`
**Purpose**: Route protection with authentication check
**Development Bypass**: Always allow access in development mode

### ProtectedRoute Implementation
```javascript
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const location = useLocation();

  // Development mode bypass
  const isDevelopment = process.env.NODE_ENV === 'development';

  if (isDevelopment) {
    return children; // Always allow in dev mode
  }

  if (!isAuthenticated) {
    // Redirect to login
    return <Navigate to="/login" state={{ from: location }} />;
  }

  return children;
};
```

### Usage in AppRouter
```javascript
// Production routing (with authentication)
<Route path="/app" element={
  <ProtectedRoute>
    <App />
  </ProtectedRoute>
} />

// Development routing (bypassed for current work)
<Route path="/app" element={<App />} />
```

## Authentication Bypass for Development

### Purpose
Allow rapid development without authentication requirements

### Current Implementation
**File**: `src/AppRouter.jsx`
**Changes Made**:
- `/` → redirects to `/app`
- `/login` → redirects to `/app`
- `/signup` → redirects to `/app`
- `/app` → renders `<App />` directly (no ProtectedRoute wrapper)
- `*` → redirects to `/app`

### Effect
- ✅ No login page ever shown
- ✅ No signup page ever shown
- ✅ No API calls to authentication endpoint
- ✅ No authentication checks required
- ✅ Direct access to application features

### Re-enabling Authentication
To re-enable authentication when ready:
```javascript
// Revert src/AppRouter.jsx to:
<Route path="/" element={<LandingPage />} />
<Route path="/login" element={<Login />} />
<Route path="/signup" element={<Signup />} />
<Route path="/app" element={
  <ProtectedRoute>
    <App />
  </ProtectedRoute>
} />
<Route path="*" element={<Navigate to="/" />} />
```

## Auth Context Integration

### Providing Auth Context
**File**: `src/AppRouter.jsx`
```javascript
import { AuthProvider } from './context/AuthContext';

const AppRouter = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Routes */}
        </Routes>
      </Router>
    </AuthProvider>
  );
};
```

### Consuming Auth Context
**File**: Any component
```javascript
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const MyComponent = () => {
  const { isAuthenticated, user, logout } = useContext(AuthContext);

  if (!isAuthenticated) {
    return <div>Please login to access this feature</div>;
  }

  return (
    <div>
      Welcome, {user?.name}!
      <Button onClick={logout}>Logout</Button>
    </div>
  );
};
```

## API Authentication Integration

### Automatic Token Injection
**File**: `src/utils/api.js`
```javascript
const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('outboundgen_token');

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  // Inject auth token if available
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  return handleResponse(response);
};
```

### Handling 401 Unauthorized
**File**: `src/utils/api.js`
```javascript
const handleResponse = async (response) => {
  // 401 Unauthorized - token expired or invalid
  if (response.status === 401) {
    // Clear invalid token
    localStorage.removeItem('outboundgen_token');
    localStorage.removeItem('outboundgen_user');

    // Optional: Redirect to login
    // Or: Update AuthContext to trigger re-login

    throw new Error('Authentication expired. Please login again.');
  }

  return response.json();
};
```

## Error Handling

### Authentication Errors
```javascript
const handleAuthError = (error) => {
  if (error.response?.status === 401) {
    // Unauthorized - clear token
    logout();
    return 'Session expired. Please login again.';
  }

  if (error.response?.status === 400) {
    // Bad request - invalid credentials
    return 'Invalid email or password.';
  }

  if (error.message?.includes('network')) {
    // Network error
    return 'Connection error. Please check your internet.';
  }

  return 'An error occurred. Please try again.';
};
```

### Error Display in Login Component
```javascript
const Login = () => {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      // Success - navigation handled by AuthContext
    } catch (err) {
      setError(handleAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      {error && <div className="error">{error}</div>}
      <Button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </Button>
    </form>
  );
};
```

## Security Considerations

### Token Security
- ✅ **HTTPS Only**: Production API must use HTTPS
- ✅ **Secure Storage**: Only localStorage (avoid cookies for XSS prevention)
- ✅ **Token Expiration**: Use short-lived tokens (1-24 hours)
- ✅ **No Passwords in URLs**: Never include passwords in query strings
- ✅ **Rate Limiting**: Implement login attempt limits

### Password Security
- ✅ **Password Hashing**: Backend must hash passwords (bcrypt, argon2)
- ✅ **Minimum Length**: Enforce 8+ character passwords
- ✅ **Complexity**: Require mixed case, numbers, special characters
- ✅ **No Plain Text**: Never store or transmit plain text passwords

### Session Security
- ✅ **Automatic Logout**: Logout on token expiration
- ✅ **Single Session**: Invalidate old tokens on new login
- ✅ **CSRF Protection**: Implement CSRF tokens if needed
- ✅ **IP Validation**: Optional: Validate IP consistency

## When to Read This File

**Agents should read this file when:**
- ✅ **Working with authentication** - Understand auth flow and bypass
- ✅ **Debugging auth issues** - Understand token management
- ✅ **Integrating with protected routes** - Know how protection works
- ✅ **Planning security features** - Understand current security posture
- ✅ **Implementing auth-related features** - Know auth system structure

**Essential for**: All agents (critical for understanding access control)

## Cross-References

- **API_CONTRACTS.md** - Authentication endpoints and headers
- **ARCHITECTURE.md** - Auth integration points in system
- **PROJECT_OVERVIEW.md** - High-level authentication architecture
- **STATE_MANAGEMENT.md** - AuthContext state management

---
*Authentication Flow - JWT management and authentication system documentation*
