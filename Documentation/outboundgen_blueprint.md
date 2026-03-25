# OutboundGen MVP 2.0 — Design & Architecture Blueprint
**Version:** 1.0 | **Date:** March 18, 2026 | **Status:** In Progress (~75% built)

---

## 1. Product Overview

### What It Is
OutboundGen is a B2B sales automation SaaS tool that helps BDRs, AEs, and sales executives research prospect accounts and generate personalised outreach content — all in one place, powered by AI, in a ChatGPT-style interface.

### The Problem It Solves
Sales reps waste hours toggling between tabs, re-entering prompts into AI tools, and manually connecting research to content. OutboundGen collapses that entire workflow into a few clicks.

### Target Users
- Business Development Representatives (BDRs)
- Account Executives (AEs)
- Sales Executives
- Enterprise B2B sales teams

### One-Line Pitch
> "Research any account and generate personalised emails, LinkedIn messages, call scripts, and comic strip outreach — in under 2 minutes."

---

## 2. Core User Flow

### Entry & Authentication
1. User lands on the **landing page**
2. New user → **Sign up** | Returning user → **Log in**
3. Both paths merge to the **main app page**

### Onboarding Gate (New Users)
4. System checks: **presets configured?**
5. If NO → user is prompted to complete **Research Criteria Setup** (4 questions):
   - **Q1:** Product / service name
   - **Q2:** Value proposition (what problem you solve, what makes you different)
   - **Q3:** Target personas (e.g. VP Sales, BDR Manager)
   - **Q4:** Competitors (comma separated)
6. User selects **AI models**:
   - Research model (default: gpt-4o-mini)
   - Content generation model (default: deepseek-chat-v3)
7. User **saves preset**:
   - Named preset (reloadable in future)
   - Session-only (temporary)
8. Preset saved → unlocks search

### Research Loop
9. User types **company name** in the ChatGPT-style search bar → hits **Research**
10. System runs AI research in the background using the built-in research prompt + user's preset criteria
11. **Research output** displayed in a dialogue box
12. *(Optional)* User can **paste their own research** instead of generating it

### Content Generation
13. User clicks **Generate** button
14. Pop-up appears → user selects **content type**:
    - Email cadence (multi-step sequence)
    - LinkedIn message (connection + follow-up)
    - Call script (talk track)
    - Comic strip (template-based image, downloadable — v2: AI-generated premium)
15. User selects **tone** (applies to text content types only)
16. System generates and displays content
17. Comic strip → outputs as downloadable image file

### History & Regeneration
18. Completed research session **saved to sidebar** (like ChatGPT history)
19. User can **reload any past company** from the sidebar
20. Reloaded session → user can regenerate any content type without re-researching

---

## 3. Content Generation Suite

| # | Type | Output Format | Tone Selector | Status |
|---|------|--------------|---------------|--------|
| 1 | Email cadence | Text (multi-step) | Yes | ✅ Working |
| 2 | LinkedIn message | Text | Yes | ✅ Working |
| 3 | Call script | Text | Yes | ✅ Working |
| 4 | Comic strip | Image (download) | No | ❌ Not built |

**Comic Strip — Implementation Plan:**
- **Phase 1 (v1):** Template-based. Pre-designed 2–3 frame comic layouts. AI fills in character dialogue and captions based on prospect research. Output as PNG download.
- **Phase 2 (v2 Premium):** Fully AI-generated via DALL-E 3 or Stability AI. Unique comic per prospect. Unlocked as paid upgrade.

---

## 4. Research Criteria — The 4 Questions

These four questions are the foundation of every AI research and content generation prompt. They make the tool sales-agnostic — usable by anyone selling any B2B product.

| # | Question | Purpose |
|---|----------|---------|
| 1 | Product / service name | Grounds the AI in what's being sold |
| 2 | Value proposition | Gives AI the "why buy from you" angle |
| 3 | Target personas | Tells AI who the decision-makers are |
| 4 | Competitors | Gives AI competitive context for positioning |

---

## 5. Preset System

Users can save their research criteria + AI model preferences as a **preset**.

| Save Type | Behaviour |
|-----------|-----------|
| Named preset | Saved permanently, reloadable by name in any future session |
| Session-only | Temporary, cleared after session ends |

**Current issue:** Presets are saved to `localStorage` only. Must be migrated to database for cross-device persistence.

---

## 6. System Architecture

### Current Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18.2, Create React App 5 |
| Styling | Tailwind CSS 3.3, Radix UI |
| State management | Zustand 5.0 |
| Charts | Recharts 3.1 |
| Backend | Express.js 5.1, Node.js (ES modules) |
| Auth | Custom JWT (jsonwebtoken + bcryptjs) |
| Database | **In-memory only** (⚠️ critical gap) |
| AI provider | OpenRouter API |
| Deployment | Netlify (primary), Vercel (fallback) |
| Image generation | **None implemented** (❌ gap) |

### AI Models Available (via OpenRouter)

| Model | Best For |
|-------|---------|
| openai/gpt-4o-mini:online | Research (default) — web-enabled |
| perplexity/sonar | Research — native web search |
| deepseek/deepseek-chat-v3.1:free | Content generation (default) |
| qwen/qwen3-235b-a22b:free | Creative content |
| meta-llama/llama-3.3-70b-instruct:free | Fast backup |
| deepseek/deepseek-r1:free | Reasoning-heavy tasks |

### Architecture Layers

```
┌─────────────────────────────────────────────────┐
│  CLIENT LAYER                                    │
│  React 18 · Tailwind · Radix UI · Zustand        │
│  Auth UI | Preset Manager | Research UI          │
│  Content UI | History Sidebar                    │
└──────────────────┬──────────────────────────────┘
                   │ HTTP / REST
┌──────────────────▼──────────────────────────────┐
│  API LAYER                                       │
│  Express.js 5.1 · Node.js · JWT Auth             │
│  /auth | /research | /generate | /presets        │
└──────────────────┬──────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────┐
│  DATA LAYER  ⚠️ CRITICAL GAP                    │
│  Currently: In-memory arrays (data lost on       │
│  restart) + localStorage (browser only)          │
│  Needed: MongoDB (users, presets, history)       │
└──────────────────┬──────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────┐
│  AI LAYER                                        │
│  OpenRouter API                                  │
│  Research models | Content models                │
│  Image generation ❌ (not integrated)            │
└─────────────────────────────────────────────────┘
```

### Environment Variables

```
OPENROUTER_API_KEY=    # OpenRouter API key for all AI models
JWT_SECRET=            # JWT token signing secret
FRONTEND_URL=          # Production frontend URL
PORT=5001              # Express server port
```

---

## 7. Feature Status Matrix

| Feature | Status | Notes |
|---------|--------|-------|
| User sign up / log in | ✅ Working | Custom JWT, in-memory storage |
| Research criteria setup | ✅ Working | FourFieldResearchCriteria component |
| AI model selector | ✅ Working | 6 models via OpenRouter |
| Preset save | ✅ Working | localStorage only — needs DB migration |
| Preset load | ⚠️ Partial | Auto-load disabled (race condition) |
| Main search bar | ❌ Broken | Blank screen — CompanyInput not rendering |
| AI research execution | ✅ Working | OpenRouter + built-in research prompt |
| Content generation popup | ✅ Working | Mode selection dialog |
| Tone selector | ✅ Working | ToneSelectionDialog component |
| Email cadence generation | ✅ Working | 5-email sequence |
| LinkedIn message generation | ✅ Working | Integrated with email cadence |
| Call script generation | ✅ Working | generateCallScriptOnly function |
| Comic strip generation | ❌ Missing | Not built — v1 uses templates |
| Sidebar research history | ✅ Working | With search and filter |
| Reload past session | ✅ Working | Full state restoration |
| Paste own research | ✅ Working | PasteResearchDialog component |
| Admin / manager dashboard | ❌ Missing | Planned — requires RBAC |
| Persistent database | ❌ Missing | Critical — all data lost on restart |
| Image generation API | ❌ Missing | Needed for comic strip feature |
| Email sending | ❌ Missing | Post-launch (SendGrid / Resend) |
| Analytics | ❌ Missing | Post-launch (Mixpanel) |
| Error tracking | ❌ Missing | Post-launch (Sentry) |
| Payment integration | ❌ Missing | Post-launch (Stripe) |

---

## 8. Known Bugs

| Priority | Bug | Root Cause | Fix |
|----------|-----|-----------|-----|
| 🔴 Critical | All data lost on server restart | In-memory storage | Implement MongoDB |
| 🔴 Critical | Main page is blank — no search bar | State/routing issue post-cleanup | Audit CompanyInput component |
| 🔴 Critical | Presets lost on browser clear | localStorage only | Migrate to server-side DB |
| 🟡 Medium | Preset auto-load disabled | Race condition in load logic | Fix async flow once DB in place |
| 🟡 Medium | 40-word email limit not enforced | AI occasionally exceeds limit | Prompt engineering or post-trim |

---

## 9. Fix Priority Plan

### Phase 1 — End-to-End Functional (Current Priority)
Get the app working fully before touching the database. Keep localStorage for now.

| # | Task | Est. Effort |
|---|------|------------|
| 1 | Fix blank screen — restore search bar on main page | 0.5 day |
| 2 | Fix preset load — re-enable auto-load with proper async handling | 0.5 day |
| 3 | Audit and verify full research → content generation loop works end-to-end | 1 day |
| 4 | Fix 40-word email limit enforcement | 0.5 day |
| 5 | Verify all 3 text content types generate correctly (email, LinkedIn, call script) | 0.5 day |
| 6 | Verify sidebar history saves and reloads sessions correctly | 0.5 day |
| 7 | Verify paste-own-research feature works | 0.5 day |

### Phase 2 — Persistence & Stability
Once end-to-end works, migrate off in-memory/localStorage.

| # | Task | Est. Effort |
|---|------|------------|
| 1 | Add MongoDB Atlas + Mongoose | 2–3 days |
| 2 | Migrate users to DB | 1 day |
| 3 | Migrate presets to DB | 1 day |
| 4 | Migrate research history to DB | 1 day |
| 5 | Harden auth (or swap to WorkOS AuthKit) | 1 day |

### Phase 3 — New Features
Build once Phase 1 and 2 are stable.

| # | Task | Est. Effort |
|---|------|------------|
| 1 | Comic strip — template engine + DALL-E 3 integration | 3–4 days |
| 2 | Admin / manager dashboard with RBAC | 3–5 days |
| 3 | Email sending (SendGrid / Resend) | 1–2 days |
| 4 | Error tracking (Sentry) | 0.5 day |
| 5 | Analytics (Mixpanel) | 1 day |
| 6 | Payment integration (Stripe) | 2–3 days |

---

## 10. Recommended Auth Upgrade

**Current:** Custom JWT with in-memory user storage
**Recommended:** WorkOS AuthKit (https://github.com/workos/authkit)

**Why WorkOS AuthKit:**
- Already uses Radix UI — matches existing component library
- Provides hosted UI or headless API mode
- Handles: SSO, magic links, passwordless, Google OAuth, Microsoft OAuth, GitHub OAuth
- Production-ready in 1 day vs weeks of custom auth work
- Kills the "auth not production-ready" problem cleanly

**Migration path:**
1. Set up WorkOS account (free tier available)
2. Configure redirects in WorkOS dashboard
3. Replace custom JWT middleware with WorkOS session verification
4. Remove in-memory user array from server.js

---

## 11. Folder Structure

```
Outboundgen_mvp2.0/
├── api/
│   ├── server.js          # Express server + auth endpoints
│   ├── generate.js        # Content generation functions
│   └── research.js        # Research processing
├── src/
│   ├── api/               # API client functions
│   ├── components/
│   │   ├── auth/          # Login, signup components
│   │   └── ui/            # Radix UI component wrappers
│   ├── context/           # React contexts
│   ├── hooks/             # Custom React hooks
│   ├── presets/           # Preset management
│   ├── prompts/           # AI prompt templates
│   ├── stores/            # Zustand state stores
│   └── utils/             # Utility functions
├── netlify/
│   └── functions/         # Serverless API endpoints
└── public/
    └── models.json        # AI model configuration
```

---

## 12. Design System (Planned UI Refresh — Post-Functional)

### Aesthetic Direction
Linear meets ChatGPT — editorial, warm monochrome, generous whitespace. No generic SaaS patterns.

### Typography
- **Display:** DM Serif Display (headings, page titles)
- **Body:** DM Sans 300/400/500 (all UI text)

### Colour Palette
| Token | Value | Usage |
|-------|-------|-------|
| Background | `#0f0e0d` | App background |
| Accent | `#c8b89a` | Primary actions, highlights |
| Surface | `rgba(255,255,255,0.04)` | Cards, inputs |
| Border | `rgba(255,255,255,0.08)` | Subtle borders |
| Text primary | `#f0ece4` | Headings, important text |
| Text secondary | `rgba(240,236,228,0.5)` | Descriptions, labels |

### Key UI Screens
1. **Login / Sign up** — Split layout, brand story left, auth form right, OAuth (Google + GitHub)
2. **Main app** — Sidebar history left, search capsule bottom, research output centre
3. **Preset setup** — Stepped onboarding, 4 criteria fields, model selector, save options
4. **Content popup** — 4 content type options, tone selector, generate button
5. **Admin dashboard** — Team activity overview (Phase 3)

---

*Document generated: March 18, 2026*
*Project: OutboundGen MVP 2.0 v0.1.0*
