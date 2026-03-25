# Agent Capability Matrix

## Purpose
This matrix maps development tasks to the most appropriate agent for execution. Jarvis (orchestrator) must use this matrix for agent selection and delegation decisions.

## Capability Mapping

### Architecture & Design Tasks

| Task | Primary Agent | Secondary Agents | Notes |
|-------|----------------|-------------------|---------|
| System architecture planning | Iron Man (Architect) | Doctor Strange (Researcher) | Iron Man creates plans, Researcher provides codebase insights |
| Technical feasibility assessment | Iron Man (Architect) | Friday (Backend Dev) | Iron Man assesses, Backend Dev provides technical input |
| API contract design | Iron Man (Architect) | Friday (Backend Dev) | Iron Man designs, Backend Dev validates feasibility |
| Data model planning | Iron Man (Architect) | Friday (Backend Dev) | Iron Man models, Backend Dev validates database implications |
| UI/UX design | Vision (Designer) | Spiderman (Frontend Dev) | Vision designs, Frontend Dev provides implementation perspective |
| Component structure planning | Vision (Designer) | Spiderman (Frontend Dev) | Vision plans structure, Frontend Dev validates implementation |
| User flow design | Vision (Designer) | Doctor Strange (Researcher) | Vision designs flows, Researcher provides existing flow insights |
| Design system compliance | Vision (Designer) | Spiderman (Frontend Dev) | Vision ensures compliance, Frontend Dev validates |

### Backend Development Tasks

| Task | Primary Agent | Secondary Agents | Notes |
|-------|----------------|-------------------|---------|
| API endpoint implementation | Friday (Backend Dev) | Iron Man (Architect) | Friday implements, Architect validates against plan |
| Service layer development | Friday (Backend Dev) | Iron Man (Architect) | Friday develops services, Architect validates architecture |
| Database schema changes | Friday (Backend Dev) | Iron Man (Architect) | Friday implements schema, Architect validates data model |
| Authentication implementation | Friday (Backend Dev) | Black Panther (Code Reviewer) | Friday implements, Reviewer validates security |
| Backend error handling | Friday (Backend Dev) | Shuri (QA Engineer) | Friday implements, QA validates error scenarios |
| Backend testing | Friday (Backend Dev) | Shuri (QA Engineer) | Friday writes tests, QA validates test coverage |
| API documentation | Friday (Backend Dev) | Vision (Designer) | Friday documents, Designer validates for API consumers |

### Frontend Development Tasks

| Task | Primary Agent | Secondary Agents | Notes |
|-------|----------------|-------------------|---------|
| UI component implementation | Spiderman (Frontend Dev) | Vision (Designer) | Spiderman implements, Designer validates against design |
| State management implementation | Spiderman (Frontend Dev) | Iron Man (Architect) | Spiderman implements, Architect validates data flow |
| API integration | Spiderman (Frontend Dev) | Friday (Backend Dev) | Spiderman integrates, Backend Dev validates contracts |
| Frontend testing | Spiderman (Frontend Dev) | Shuri (QA Engineer) | Spiderman writes tests, QA validates coverage |
| Responsive design implementation | Spiderman (Frontend Dev) | Vision (Designer) | Spiderman implements, Designer validates breakpoints |
| Frontend error handling | Spiderman (Frontend Dev) | Shuri (QA Engineer) | Spiderman implements, QA validates error scenarios |
| Accessibility implementation | Spiderman (Frontend Dev) | Vision (Designer) | Spiderman implements, Designer validates accessibility |

### Specialized UI Development

| Task | Primary Agent | Secondary Agents | Notes |
|-------|----------------|-------------------|---------|
| Complex UI patterns | UI Agent | Vision (Designer) | UI Agent implements, Designer provides design guidance |
| Visual polish and styling | UI Agent | Vision (Designer) | UI Agent styles, Designer validates design consistency |
| Component library development | UI Agent | Spiderman (Frontend Dev) | UI Agent develops, Frontend Dev validates usability |

### Specialized Debugging

| Task | Primary Agent | Secondary Agents | Notes |
|-------|----------------|-------------------|---------|
| React rendering issues | React Debug Fixer | Spiderman (Frontend Dev) | Debug Fixer diagnoses, Frontend Dev provides context |
| React hook problems | React Debug Fixer | Spiderman (Frontend Dev) | Debug Fixer fixes, Frontend Dev validates solution |
| React performance issues | React Debug Fixer | Black Panther (Code Reviewer) | Debug Fixer optimizes, Reviewer validates improvements |
| React state management bugs | React Debug Fixer | Iron Man (Architect) | Debug Fixer fixes, Architect validates approach |

### Quality & Testing Tasks

| Task | Primary Agent | Secondary Agents | Notes |
|-------|----------------|-------------------|---------|
| Test plan creation | Shuri (QA Engineer) | Iron Man (Architect) | QA Engineer creates, Architect validates test coverage |
| Test execution | Shuri (QA Engineer) | Friday/Spiderman (Devs) | QA Engineer executes, Devs provide test cases |
| Bug tracking and analysis | Shuri (QA Engineer) | Doctor Strange (Researcher) | QA Engineer tracks, Researcher provides codebase context |
| Regression testing | Shuri (QA Engineer) | Black Panther (Code Reviewer) | QA Engineer tests, Reviewer validates test approach |
| Accessibility testing | Shuri (QA Engineer) | Vision (Designer) | QA Engineer tests, Designer validates against standards |
| Performance testing | Shuri (QA Engineer) | Iron Man (Architect) | QA Engineer tests, Architect validates performance approach |

### Code Review Tasks

| Task | Primary Agent | Secondary Agents | Notes |
|-------|----------------|-------------------|---------|
| Code quality review | Black Panther (Code Reviewer) | Iron Man (Architect) | Code Reviewer reviews, Architect validates architecture compliance |
| Security review | Black Panther (Code Reviewer) | Friday (Backend Dev) | Code Reviewer reviews, Backend Dev validates security context |
| Performance review | Black Panther (Code Reviewer) | Spiderman (Frontend Dev) | Code Reviewer reviews, Frontend Dev validates frontend performance |
| Best practices validation | Black Panther (Code Reviewer) | All Agents | Code Reviewer validates, provides feedback to relevant agents |
| Maintainability assessment | Black Panther (Code Reviewer) | Doctor Strange (Researcher) | Code Reviewer assesses, Researcher provides codebase context |

### Codebase Research Tasks

| Task | Primary Agent | Secondary Agents | Notes |
|-------|----------------|-------------------|---------|
| Pattern identification | Doctor Strange (Researcher) | Iron Man (Architect) | Researcher identifies, Architect validates patterns |
| Dependency mapping | Doctor Strange (Researcher) | Friday (Backend Dev) | Researcher maps, Backend Dev validates dependencies |
| Codebase exploration | Doctor Strange (Researcher) | Jarvis (Orchestrator) | Researcher explores, Orchestrator directs exploration focus |
| Documentation research | Doctor Strange (Researcher) | All Agents | Researcher documents, provides insights to relevant agents |
| Code smell detection | Doctor Strange (Researcher) | Black Panther (Code Reviewer) | Researcher detects, Code Reviewer validates findings |

### Bug Fix Tasks

| Task | Primary Agent | Secondary Agents | Notes |
|-------|----------------|-------------------|---------|
| Bug investigation | Doctor Strange (Researcher) | React Debug Fixer (if React bug) | Researcher investigates, Debug Fixer handles React-specific issues |
| Root cause analysis | Doctor Strange (Researcher) | Iron Man (Architect) | Researcher analyzes, Architect validates technical accuracy |
| Fix implementation | Friday/Spiderman (Dev Agents) | Black Panther (Code Reviewer) | Devs implement, Code Reviewer validates fix quality |
| Fix verification | Shuri (QA Engineer) | Dev Agents | QA Engineer verifies, Devs provide test cases |

### Refactoring Tasks

| Task | Primary Agent | Secondary Agents | Notes |
|-------|----------------|-------------------|---------|
| Code analysis for refactoring | Doctor Strange (Researcher) | Iron Man (Architect) | Researcher analyzes, Architect validates refactoring approach |
| Refactoring planning | Iron Man (Architect) | Doctor Strange (Researcher) | Architect plans, Researcher provides codebase insights |
| Refactoring implementation | Friday/Spiderman (Dev Agents) | Black Panther (Code Reviewer) | Devs implement, Code Reviewer validates refactoring quality |
| Refactoring validation | Shuri (QA Engineer) | Dev Agents | QA Engineer validates, Devs provide context |

## Agent Selection Rules

### Primary Agent Selection
- Use the Primary Agent for the task type
- Primary agents have primary responsibility and expertise
- Secondary agents provide validation and support

### Secondary Agent Involvement
- Secondary agents provide validation and perspective
- Secondary agents do not implement primary work
- Secondary agents ensure quality and consistency

### Parallel Work Selection
- When multiple agents can work in parallel, Jarvis must:
  1. Identify parallelizable tasks
  2. Select appropriate primary agents from matrix
  3. Enable direct communication for coordination
  4. Monitor progress independently

### Specialized Agent Selection
- React Debug Fixer: Only for React-specific debugging issues
- UI Agent: Only for specialized UI development tasks
- Do not use specialized agents for general development work

## Capability Overlap Resolution

### When Multiple Agents Can Handle Task
1. **Check Primary vs Secondary**: Primary agent takes precedence
2. **Consider Expertise**: Choose agent with most relevant expertise
3. **Evaluate Workload**: Balance agent utilization across tasks
4. **Validate with Matrix**: Ensure decision aligns with matrix mapping

### When No Agent Can Handle Task
1. **Consult Agent Registry**: Verify no agent has the capability
2. **Consider Agent Combination**: Evaluate if multiple agents could collaborate
3. **Perform Capability Gap Analysis**: Follow AGENT_CREATION_POLICY.md
4. **Document Gap**: Record why existing agents cannot accomplish task

## Matrix Maintenance

### Regular Updates
- Update matrix when new agents are added
- Update matrix when new task types emerge
- Review matrix quarterly for accuracy

### Capability Validation
- Validate that matrix mappings align with agent responsibilities
- Ensure no task types are unmapped
- Confirm that primary agents have appropriate expertise

### Agent Feedback
- Incorporate agent feedback on task assignments
- Adjust matrix if agents consistently receive unsuitable tasks
- Update agent capabilities in registry based on performance

## Usage Guidelines for Jarvis

### Before Delegation
1. **Analyze Task**: Understand what needs to be accomplished
2. **Consult Matrix**: Find appropriate agent(s) for task type
3. **Check Agent Registry**: Verify agent is valid and available
4. **Consider Dependencies**: Identify if other agents need to be involved
5. **Plan Parallel Work**: Determine if tasks can be done in parallel

### During Delegation
1. **Use Matrix Mapping**: Delegate to primary agent identified in matrix
2. **Specify Secondary Roles**: If needed, involve secondary agents for validation
3. **Enable Direct Communication**: For parallel work, allow agent coordination
4. **Monitor Progress**: Track agent work and provide support

### After Completion
1. **Validate Matrix**: Confirm that matrix mapping was appropriate
2. **Document Exceptions**: Record if matrix mapping needed adjustment
3. **Update if Needed**: Propose matrix updates based on task execution

---

*Agent Capability Matrix - Task-to-agent mapping for optimized delegation*
