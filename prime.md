# Outboundgen MVP 2.0 - Project Configuration

## Quick Launch
Use `/project` command to load this project and activate the Marvel Agent Army system.

---

## Project Overview
- **Name**: Outboundgen MVP 2.0
- **Purpose**: AI-powered outbound generation system for sales and marketing
- **Location**: `C:\Users\aman1\Outboundgen_Revamp\Outboundgen_mvp2.0`

## Technology Stack
- **Frontend**: React with Vite
- **Styling**: Tailwind CSS
- **State**: React Context (AppContext, AppStateContext)
- **Testing**: Jest test suite configured
- **Build**: Vite build system

## Development Commands
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm test             # Run tests
npm run lint         # Run ESLint
```

---

## Optimized Claude Code Configuration

This project uses optimized Claude Code configuration with lazy-loading for maximum efficiency:

### Project-Specific Configuration
**Location**: `docs/rules/` - Modular, lazy-loaded structure (MOVED to prevent auto-loading)

#### Base Layer (Always Loaded - ~20,000 tokens)
```
docs/rules/base/
├── overview.md              # Project overview and structure
├── architecture.md          # System architecture and design patterns
├── state-management.md      # State patterns and approaches
├── component-patterns.md    # UI component patterns
├── api-contracts.md        # API documentation
├── authentication.md       # Authentication flow
├── testing.md             # Testing strategy
└── review-templates.md     # Review templates
```

#### Agent System (Conditionally Loaded - ~45,000 tokens when needed)
```
docs/rules/agents/
├── registry.md             # Agent overview and roles
├── orchestrator.md          # Jarvis - Primary interface
├── architect.md            # Iron Man - Architecture
├── designer.md             # Vision - UI/UX design
├── backend-dev.md          # Friday - Backend
├── frontend-dev.md         # Spiderman - Frontend
├── qa-engineer.md          # Shuri - Quality assurance
├── code-reviewer.md        # Black Panther - Code review
├── researcher.md           # Doctor Strange - Research
├── specialized/
    ├── react-debug-fixer.md
    └── ui-agent.md
```

#### Communication (Conditionally Loaded - ~5,000 tokens when needed)
```
docs/rules/communication/
├── protocol.md              # Agent communication rules
├── handoff.md              # Handoff procedures
├── visibility.md           # Communication transparency
└── parallel-coordination.md  # Parallel work coordination
```

#### Framework (Conditionally Loaded - ~75,000 tokens when needed)
```
docs/rules/framework/
├── governance/             # Agent validation and authority
├── operational/            # Operational procedures
├── creation/               # Agent creation policy
└── analysis/               # Framework analysis
```

#### Hooks (Conditionally Loaded - ~2,000 tokens when needed)
```
docs/rules/hooks/
├── system.md               # Hook system documentation
├── pre.md                  # Pre-hook procedures
└── post.md                 # Post-hook procedures
```

#### Reference (Rarely Loaded - ~10,000 tokens when needed)
```
docs/rules/reference/
├── onboarding.md           # Agent onboarding
├── index.md               # Context file index
├── context-management.md    # Context management
├── decision-tracking.md     # Decision tracking
└── archived/              # Historical analysis
```

### Token Efficiency
- **Always Loaded**: ~20,000 tokens (base context)
- **Typical Session**: ~15,000-25,000 tokens (base + agents)
- **Full Workflow**: ~50,000-60,000 tokens (all systems)
- **Savings**: 81-93% reduction vs. monolithic loading

---

## Agent System

### Marvel Agent Army
This project includes a Marvel-themed "Agent Army" system with specialized AI agents for software development:

#### Primary Agent
**Jarvis (Orchestrator)** 🤖
- **Role**: Primary interface and coordinator
- **Responsibilities**:
  - Task coordination and workflow progression
  - Agent selection and delegation
  - Approval management and communication with CEO/CTO
  - Handoff sequence management
  - Progress tracking and dashboard updates
  - Communication logging and transparency
  - Conflict resolution and escalation
- **File**: `docs/rules/agents/orchestrator.md`

#### Architecture & Design Agents
**Iron Man (Architect)** 🦾
- **Role**: System design and architecture planning
- **File**: `docs/rules/agents/architect.md`

**Vision (Designer)** 💎
- **Role**: UI/UX design planning
- **File**: `docs/rules/agents/designer.md`

#### Development Agents
**Friday (Backend Developer)** 📊
- **Role**: Backend implementation and development
- **File**: `docs/rules/agents/backend-dev.md`

**Spiderman (Frontend Developer)** 🕸️
- **Role**: Frontend implementation and development
- **File**: `docs/rules/agents/frontend-dev.md`

#### Quality Agents
**Shuri (QA Engineer)** 🔬
- **Role**: Quality assurance and testing
- **File**: `docs/rules/agents/qa-engineer.md`

**Black Panther (Code Reviewer)** 🐾
- **Role**: Code quality and security reviews
- **File**: `docs/rules/agents/code-reviewer.md`

#### Research Agent
**Doctor Strange (Researcher)** 🪄
- **Role**: Codebase exploration and analysis
- **File**: `docs/rules/agents/researcher.md`

#### Specialized Agents
**React Debug Fixer** 🐛
- **Role**: Specialized React application debugging
- **File**: `docs/rules/agents/specialized/react-debug-fixer.md`

**UI Agent** 🎨
- **Role**: Specialized UI development tasks
- **File**: `docs/rules/agents/specialized/ui-agent.md`

### Agent Registry
All agents are registered in `docs/rules/agents/registry.md` with defined roles, responsibilities, delegation rules, and forbidden actions.

---

## Project Structure
```
src/                    # Source code
├── components/      # React components
├── context/        # React contexts (AppContext, AppStateContext)
├── api/            # API integrations
├── utils/          # Utility functions
└── styles/         # Styling files

api/                   # API endpoints and logic
public/                # Static assets
Documentation/         # Project documentation
docs/                 # Documentation directory
├── rules/           # Modular, lazy-loaded structure (MOVED from .claude)
│   ├── base/       # Always-loaded core context
│   ├── agents/     # Conditionally-loaded agent files
│   ├── communication/# Conditionally-loaded protocols
│   ├── framework/   # Conditionally-loaded governance
│   ├── hooks/      # Conditionally-loaded hook documentation
│   └── reference/   # Rarely-loaded reference materials
.claude/               # Claude Code configuration (minimal, no rules)
├── hooks/           # Pre/post operation hooks (implementation)
├── commands/        # Custom command scripts
└── archived-bmad-framework/  # Archived BMAD framework
```

---

## Permission Mode

### Global Settings
Your global Claude settings (`~/.claude/settings.local.json`) include permission mode configuration:

**Current Mode**: Check your global `permissions.defaultMode` setting
- `bypassPermissions` - Skip all permission prompts
- Other values - Normal modes with prompts as configured

### Mode Switching
When loading this project, you can switch between:
- **Skip Mode**: All operations auto-approved
- **Normal Mode**: Permission prompts as configured

Mode affects all tools: Read, Write, Edit, Bash, etc.

---

## Getting Started

### Quick Start
1. **Type `/project`** in Claude Code
2. **Select this project** from the numbered list
3. **Context loads automatically** from `.claude/rules/base/`
4. **Agents activate** and are ready for tasks
5. **Permission mode** as configured in global settings

### Agent Activation
The Marvel Agent Army system will be available for task delegation through the Orchestrator agent.

---

## Notes

### Recent Migration
This project recently completed a major optimization migration:
- Restructured to official Claude Code hierarchy
- Implemented lazy-loading for 81-93% token reduction
- Preserved 100% of all content, instructions, and capabilities
- Maintained zero breaking changes to existing functionality

### Quality Standards
- **Component Pattern**: Functional components with hooks
- **State Management**: React Context for global state
- **API Structure**: RESTful endpoints with documentation
- **Testing Strategy**: Comprehensive test coverage
- **Code Standards**: ESLint configured, Prettier for formatting

---

*This prime.md file enables quick project loading via the /project command*
