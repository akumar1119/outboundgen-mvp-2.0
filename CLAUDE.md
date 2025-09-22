# BMAD Method Framework Configuration

This project is configured with the **BMAD (Business Model Architecture Development) Method** framework for agile AI development. The framework enables collaborative development through specialized AI agents working together as a unified team.

## Project Overview

- **Project Name**: Outboundgen MVP 2.0
- **Framework**: BMAD Method for AI-powered development
- **Working Directory**: `C:\Users\aman1\Outboundgen_Revamp\Outboundgen_mvp2.0`
- **BMAD Core Location**: `.bmad-core/`

## BMAD Core Structure

The BMAD core contains essential framework files:
- **Agents**: `.bmad-core/agents/` - Individual AI agent specifications
- **Teams**: `.bmad-core/agent-teams/` - Pre-configured agent teams
- **Workflows**: `.bmad-core/workflows/` - Development process definitions
- **Templates**: `.bmad-core/templates/` - Code and documentation templates
- **Checklists**: `.bmad-core/checklists/` - Quality assurance checklists
- **Configuration**: `.bmad-core/core-config.yaml` - Core framework settings

## BMAD Agents

The framework includes specialized AI agents for different development aspects:

### 1. **BMAD Analyst** (`/bmad-analyst`)
- **Role**: Requirements analysis, user research, business logic
- **Specialties**: Data analysis, user stories, market research
- **Command**: `/bmad-analyst <task>`

### 2. **BMAD Product Manager** (`/bmad-pm`)
- **Role**: Product strategy, roadmap, PRD creation
- **Specialties**: Feature prioritization, product documentation
- **Command**: `/bmad-pm <task>`

### 3. **BMAD Architect** (`/bmad-architect`)
- **Role**: System design, technical architecture, scalability
- **Specialties**: API design, database architecture, infrastructure
- **Command**: `/bmad-architect <task>`

### 4. **BMAD Product Owner** (`/bmad-po`)
- **Role**: Stakeholder management, sprint planning, backlog grooming
- **Specialties**: User acceptance criteria, sprint ceremonies
- **Command**: `/bmad-po <task>`

### 5. **BMAD Scrum Master** (`/bmad-scrum`)
- **Role**: Process facilitation, impediment removal, team velocity
- **Specialties**: Agile ceremonies, team coordination, metrics
- **Command**: `/bmad-scrum <task>`

### 6. **BMAD Developer** (`/bmad-dev`)
- **Role**: Implementation, coding, debugging, testing
- **Specialties**: Full-stack development, code reviews, optimization
- **Command**: `/bmad-dev <task>`

### 7. **BMAD QA Engineer** (`/bmad-qa`)
- **Role**: Quality assurance, testing, bug tracking
- **Specialties**: Test automation, regression testing, quality metrics
- **Command**: `/bmad-qa <task>`

## Epic and Story Management

- **Epics Path**: `.bmad-core/epics/` - High-level feature epics
- **Stories Path**: `.bmad-core/stories/` - Detailed user stories
- **Format**: YAML files with standardized BMAD structure

## Technology Stack

Based on `package.json` and project structure:
- **Frontend**: React with Vite
- **Styling**: Tailwind CSS
- **Build Tools**: Vite, ESLint
- **Testing**: Test suite configured
- **Backend**: Node.js server support

## Development Commands

### Build & Development
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Testing
```bash
npm test             # Run tests (check package.json for exact command)
```

## Project-Specific Configuration

### Environment Variables
- Use `.env.example` as template
- Environment: Production mode configured
- Port: Dynamic port assignment (5002, 5003)

### Code Standards
- **Linting**: ESLint configuration present
- **Styling**: Tailwind CSS with consistent design system
- **Structure**: Component-based architecture in `src/`
- **API**: RESTful API structure in `api/`

### Security & Permissions
- **Read Access**: Full project directory access
- **Write Access**: Project and BMAD core directories
- **Restricted**: Secrets, system files, external directories
- **Network**: Local development only, no external API access unless configured

## BMAD Agent Collaboration

Agents work collaboratively through:
- **Task Delegation**: Agents can spawn sub-agents for specialized tasks
- **Context Sharing**: Shared understanding of project state and requirements
- **Sequential Processing**: Handoff between agents for complex workflows
- **Quality Gates**: Each agent validates work before handoff

## File Structure

```
src/                    # Source code
├── components/         # React components
├── pages/             # Page components
├── utils/             # Utility functions
├── api/               # API integrations
└── styles/            # Styling files

api/                   # API endpoints and logic
agents/                # Custom agent implementations
public/                # Static assets
Documentation/         # Project documentation
.bmad-core/            # BMAD framework core
├── agents/           # Agent specifications
├── agent-teams/     # Team configurations
├── workflows/        # Process definitions
├── templates/        # Code templates
└── checklists/       # QA checklists
```

## Getting Started with BMAD

1. **Invoke BMAD Agents**: Use slash commands to engage specific agents
2. **Reference Epics/Stories**: Mention epic/story IDs for context
3. **Collaborative Development**: Agents work together automatically
4. **Quality Assurance**: Built-in validation and testing workflows

## Common BMAD Workflows

### Feature Development
1. **Analyst** → Analyze requirements
2. **PM** → Create PRD
3. **Architect** → Design system
4. **Developer** → Implement feature
5. **QA** → Test and validate

### Bug Fixes
1. **Analyst** → Investigate issue
2. **Developer** → Fix bug
3. **QA** → Verify fix

### Architecture Changes
1. **Architect** → Propose changes
2. **PM** → Assess impact
3. **Developer** → Implement
4. **QA** → Validate changes

## Configuration Files

- **BMAD Core**: `.bmad-core/core-config.yaml`
- **Claude Settings**: `.claude/settings.local.json`
- **Environment**: `.env` (from `.env.example`)
- **Build**: `vite.config.js`, `tailwind.config.js`

## Version Control

- **Branch**: `main`
- **Recent Changes**: Hero text font size optimization
- **Workflow**: Standard git flow with BMAD agent collaboration

## BMAD Hooks & Auditing

The project includes comprehensive pre and post hooks for enhanced auditing, traceability, and context management:

### Automatic Hook Execution
- **Pre-Hooks**: Execute before file operations (Write, Edit, MultiEdit, Bash)
- **Post-Hooks**: Execute after operations complete
- **Logging**: Detailed operation tracking with timestamps and agent attribution
- **Snapshots**: Automatic file backups before modifications
- **Context**: Session state preservation and refresh

### Hook Features
- **File Change Tracking**: Automatic snapshot creation in `.history/snapshots/`
- **Audit Trail**: Comprehensive logging in `logs/hooks/`
- **Change Summaries**: Human-friendly operation summaries in `logs/change-summary.md`
- **BMAD Reference Tracking**: Automatic extraction of epic/story references
- **Context Management**: Session state preservation and validation
- **Retention Policies**: 30-day automatic cleanup of old files

### Hook Files
- **Pre-Hook**: `.claude/hooks/pre-hook.js` - Pre-operation logging and snapshots
- **Post-Hook**: `.claude/hooks/post-hook.js` - Post-operation summaries and context refresh
- **Utilities**: `.claude/hooks/utils.js` - Common hook functions
- **Configuration**: `.claude/settings.local.json` - Hook trigger definitions

### Security & Privacy
- **Sensitive Data Redaction**: Automatic redaction of passwords, tokens, secrets
- **Controlled Access**: File operations governed by Claude Code permissions
- **Local Processing**: No external network access required
- **Retention Management**: Automatic cleanup based on configurable policies

### Log Files
- `logs/hooks/pre-hook.log` - Pre-operation execution
- `logs/hooks/post-hook.log` - Post-operation execution
- `logs/change-summary.md` - Human-friendly change summaries
- `logs/hooks/pre-hook-errors.log` - Pre-hook errors
- `logs/hooks/post-hook-errors.log` - Post-hook errors

### Testing Hooks
```bash
# Test pre-hook functionality
node .claude/hooks/pre-hook.js Write "test-agent" '{"file_path":"test.txt"}'

# Test post-hook functionality
node .claude/hooks/post-hook.js Write "test-agent" '{"success":true}' '{}'
```

---

*This CLAUDE.md file serves as the primary reference for BMAD framework usage and project configuration. Update it as the project evolves.*