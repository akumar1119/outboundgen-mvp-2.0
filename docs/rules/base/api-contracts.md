# API Contracts

## Purpose
Comprehensive documentation of all API endpoints, request/response formats, authentication requirements, and error handling patterns for Outboundgen MVP 2.0.

## API Architecture

### Central API Client
**File**: `src/utils/api.js`
**Purpose**: Single entry point for all API calls
**Features**:
- Automatic JWT token injection
- Consistent error handling
- Request/response logging
- CORS configuration
- Environment-aware URLs

### API Integration Points
1. **OpenRouter API** - AI model integration for content generation
2. **Backend API** - User authentication, data persistence (localhost:5001 or production)
3. **Research API** - Company research and summarization

## API Endpoints

### Authentication Endpoints

#### POST /api/login
**Purpose**: User login and JWT token generation
**Location**: Backend API (localhost:5001 or production)
**Authentication**: None (public endpoint)
**Request Format**:
```javascript
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response Format** (Success):
```javascript
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name"
  }
}
```

**Response Format** (Error):
```javascript
{
  "success": false,
  "error": "Invalid email or password"
}
```

**Error Codes**:
- `401`: Invalid credentials
- `400`: Invalid request format
- `500`: Server error

#### POST /api/signup
**Purpose**: User account creation
**Location**: Backend API (localhost:5001 or production)
**Authentication**: None (public endpoint)
**Request Format**:
```javascript
{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  // Additional signup fields as needed
}
```

**Response Format** (Success):
```javascript
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name"
  }
}
```

**Response Format** (Error):
```javascript
{
  "success": false,
  "error": "Email already exists"
}
```

**Error Codes**:
- `400`: Invalid request format
- `409`: Email already exists
- `500`: Server error

### Content Generation Endpoints

#### POST /api/generate
**Purpose**: Generate content using AI models
**Location**: Backend API (routes to OpenRouter)
**Authentication**: Required (Bearer token in Authorization header)
**Request Format**:
```javascript
{
  "userPersona": {
    "name": "Company Name",
    "role": "Sales Manager",
    "company": "Tech Corp",
    "targetAudience": "Enterprise CTOs",
    "targetPersona": "Decision Maker",
    "valueProp": "Increase efficiency",
    "targetRoles": ["CTO", "VP Engineering"],
    "decisionPriorities": ["Cost", "Quality"],
    "valuePropositions": ["ROI", "Time savings"]
  },
  "researchCriteria": {
    "keyInformation": ["Company size", "Industry"],
    "businessAreas": ["Sales", "Marketing"],
    "businessChallenges": ["Low conversion"],
    "opportunityTriggers": ["New product"],
    "valueAlignment": ["Revenue growth"]
  },
  "researchData": {
    "companyResearch": "Research content...",
    "summary": "Summary of research..."
  },
  "model": {
    "id": "model_id",
    "name": "Model Name",
    "provider": "OpenRouter"
  },
  "tone": "professional",
  "context": "Additional context for generation"
}
```

**Response Format** (Success):
```javascript
{
  "success": true,
  "generatedContent": {
    "versionA": {
      "subject": "Email Subject Line",
      "emailBody": "Full email content...",
      "linkedin": "LinkedIn post content...",
      "personalizationLevel": "high"
    },
    "versionB": {
      "subject": "Alternative Subject",
      "emailBody": "Alternative email content...",
      "linkedin": "Alternative LinkedIn post...",
      "personalizationLevel": "medium"
    }
  },
  "modelUsed": "Model Name",
  "tokensUsed": 1234,
  "cost": 0.00123
}
```

**Response Format** (Error):
```javascript
{
  "success": false,
  "error": "Insufficient credits",
  "details": "Not enough API credits for this request"
}
```

**Error Codes**:
- `401`: Invalid or expired token
- `400`: Invalid request format
- `429`: Rate limit exceeded
- `500`: Server error
- `503`: Model unavailable

### Research Endpoints

#### POST /api/research
**Purpose**: Perform company research
**Location**: Backend API (routes to research service)
**Authentication**: Required (Bearer token in Authorization header)
**Request Format**:
```javascript
{
  "company": "Company Name",
  "researchGoals": ["Company overview", "Products", "Customers"],
  "researchDepth": "standard", // "standard" or "quick"
  "dataSources": ["web", "news", "company-website"],
  "geographicScope": "global",
  "industryFocus": "technology"
}
```

**Response Format** (Success):
```javascript
{
  "success": true,
  "research": {
    "companyOverview": "Comprehensive overview...",
    "products": "Product information...",
    "customers": "Customer base information...",
    "challenges": "Business challenges...",
    "opportunities": "Market opportunities...",
    "wordCount": 850,
    "sources": ["source1", "source2"]
  },
  "modelUsed": "Research Model Name",
  "tokensUsed": 567,
  "cost": 0.000567
}
```

#### POST /api/research/summary
**Purpose**: Summarize existing research data
**Location**: Backend API
**Authentication**: Required (Bearer token in Authorization header)
**Request Format**:
```javascript
{
  "research": "Full research content to summarize...",
  "maxLength": 500, // Optional: target word count
  "focus": "key insights" // Optional: what to focus on
}
```

**Response Format** (Success):
```javascript
{
  "success": true,
  "summary": "Concise summary of research...",
  "wordCount": 498,
  "keyInsights": [
    "Insight 1",
    "Insight 2",
    "Insight 3"
  ]
}
```

**Error Codes**:
- `401`: Invalid or expired token
- `400`: Invalid request format
- `429`: Rate limit exceeded
- `500`: Server error

## Authentication Requirements

### JWT Token Management
**Token Storage**: `localStorage.getItem('outboundgen_token')`
**Token Format**: Standard JWT (Header.Payload.Signature)
**Token Validation**: Automatic validation on app load
**Token Refresh**: Automatic refresh 1 hour before expiration

### Authentication Headers
**Header Name**: `Authorization`
**Header Format**: `Bearer <token>`
**Implementation**: Automatically injected by `src/utils/api.js`

**Example**:
```javascript
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

### Authentication Flow
```
User provides credentials
    ↓
POST /api/login or /api/signup
    ↓
Receive JWT token
    ↓
Store token in localStorage
    ↓
Set isAuthenticated = true in AuthContext
    ↓
All subsequent API calls include Authorization header
    ↓
Token expires or user logs out
    ↓
Clear token from localStorage
    ↓
Set isAuthenticated = false
```

### Development Mode Bypass
**Purpose**: Allow development without authentication
**Implementation**: `src/AppRouter.jsx` routes redirect to `/app`
**Effect**: No authentication checks, direct access to application
**Re-enabling**: Revert AppRouter.jsx to original routing configuration

## Error Handling Patterns

### Error Categorization
```javascript
const categorizeError = (error) => {
  if (error.status === 401) return 'AUTH_ERROR';
  if (error.status === 404) return 'NOT_FOUND';
  if (error.status === 429) return 'RATE_LIMIT';
  if (error.status >= 500) return 'SERVER_ERROR';
  if (error.message?.includes('network')) return 'NETWORK_ERROR';
  return 'UNKNOWN_ERROR';
};
```

### Error Response Structure
```javascript
{
  "success": false,
  "error": "Error message",
  "details": "Additional error details",
  "code": "ERROR_CODE"
}
```

### Error Handling in Components
```javascript
const [error, setError] = useState(null);

const handleApiCall = async () => {
  try {
    const response = await apiCall();
    // Handle success
  } catch (err) {
    setError(err.message);
    // Optionally: Show toast notification
  }
};

// Display error
{error && (
  <div className="error-message">
    {error}
  </div>
)}
```

### Automatic Logout on 401
```javascript
useEffect(() => {
  const handle401 = (error) => {
    if (error.status === 401) {
      // Auto-logout
      logout();
      // Redirect to login (or /app in dev mode)
    }
  };
}, []);
```

## Rate Limiting

### Rate Limit Headers
**Header Name**: `X-RateLimit-Limit`
**Current Usage**: `X-RateLimit-Remaining`
**Reset Time**: `X-RateLimit-Reset`

### Rate Limit Error Response
```javascript
{
  "success": false,
  "error": "Rate limit exceeded",
  "details": "You can make 100 requests per hour",
  "retryAfter": 3600 // seconds until reset
}
```

### Rate Limit Handling
```javascript
const handleRateLimit = (error) => {
  if (error.status === 429) {
    const retryAfter = error.headers['X-RateLimit-Reset'];
    const retryDate = new Date(retryAfter * 1000);

    // Show message with retry time
    showMessage(`Rate limited. Retry at ${retryDate.toLocaleTimeString()}`);

    // Optionally: Implement exponential backoff for retries
  }
};
```

## Versioning Strategy

### Current Version
**Version**: v1
**API Path**: `/api/v1/...` (currently using `/api/...`)
**Backward Compatibility**: Maintained for v1 clients

### Version Header
**Header Name**: `API-Version`
**Client Version**: `1.0.0`

### Version Deprecation Notice
```javascript
{
  "success": false,
  "error": "Version deprecated",
  "deprecatedVersion": "v0.9",
  "supportedVersions": ["v1.0", "v1.1"],
  "deprecationDate": "2026-06-01"
}
```

## API Integration Examples

### Making Authenticated Request
```javascript
// Using centralized API client
import { apiCall } from '../utils/api';

const getResearch = async (company) => {
  try {
    const response = await apiCall('/api/research', {
      method: 'POST',
      body: {
        company: company,
        researchGoals: ['overview'],
        researchDepth: 'standard'
      }
    });

    return response.research;
  } catch (error) {
    // Error handling
    console.error('Research failed:', error);
    throw error;
  }
};
```

### Direct OpenRouter Integration
```javascript
// For direct model access (advanced usage)
const generateContent = async (prompt, model) => {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: model.id,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1000
    })
  });

  return response.json();
};
```

### Research with Summarization
```javascript
const processResearch = async (company) => {
  // Step 1: Perform research
  const researchResponse = await apiCall('/api/research', {
    method: 'POST',
    body: { company, researchDepth: 'standard' }
  });

  // Step 2: Check if summarization needed
  const shouldSummarize = researchResponse.research.wordCount > 600;

  if (shouldSummarize) {
    // Step 3: Summarize (single optimized call)
    const summaryResponse = await apiCall('/api/research/summary', {
      method: 'POST',
      body: {
        research: researchResponse.research,
        maxLength: 500
      }
    });

    return {
      ...researchResponse,
      summary: summaryResponse.summary
    };
  }

  return researchResponse;
};
```

## Cost Tracking

### Token Estimation
**Research Models**:
- Standard (~800 words): ~567 tokens
- Quick (~500 words): ~356 tokens

**Content Generation Models**:
- Varies by model (see `public/models.json`)
- Typically 500-2000 tokens per generation

### Cost Calculation
**Formula**: `tokens × price_per_token = total_cost`
**Pricing**: See `public/models.json` for current pricing

### Cost Monitoring
**Tracking**: All API calls log token usage
**Budget Awareness**: Display costs to user
**Limits**: Implement user-defined spending limits

## When to Read This File

**Agents should read this file when:**
- ✅ **Integrating with APIs** - Know endpoints and contracts
- ✅ **Debugging API issues** - Understand error codes and responses
- ✅ **Planning data flow** - Know how data moves through system
- ✅ **Implementing new features** - Understand API integration points

**Essential for**: Backend Dev, Architect, Frontend Dev

## Cross-References

- **ARCHITECTURE.md** - System architecture and API integration points
- **AUTHENTICATION_FLOW.md** - Detailed authentication system
- **STATE_MANAGEMENT.md** - State patterns for API data
- **PROJECT_OVERVIEW.md** - High-level architecture overview

---
*API Contracts - Complete API documentation for Outboundgen MVP 2.0*
