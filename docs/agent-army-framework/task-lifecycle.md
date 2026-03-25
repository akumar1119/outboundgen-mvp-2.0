# Task Lifecycle

## Purpose
This document defines the systematic task lifecycle and state management for all tasks executed within the Agent Army Framework. All workflows must reference these states and transitions.

## Task States

### 1. PLANNED
**Definition**: Task has been identified and is awaiting delegation
**Characteristics**:
- Task requirements are understood
- Appropriate agent has been identified
- Task is queued for delegation
- No agent is currently assigned

**Entry Conditions**:
- User (CTO) submits a new task request
- Jarvis (orchestrator) analyzes and categorizes the task
- Task is added to the work queue

**Exit Conditions**:
- Jarvis delegates task to appropriate agent
- State transitions to IN_PROGRESS

**Responsibility**: Jarvis (orchestrator)

### 2. ANALYSIS
**Definition**: Task is being analyzed to understand requirements and approach
**Characteristics**:
- Agent is reviewing task specifications
- Research and exploration may be occurring
- Approach is being formulated
- No implementation work has begun

**Entry Conditions**:
- Task is delegated to research or analysis agent
- Agent begins investigating requirements

**Exit Conditions**:
- Analysis complete and approach determined
- State transitions to DESIGN (for planning tasks) or IMPLEMENTATION (for direct tasks)

**Responsibility**: Doctor Strange (Researcher), Iron Man (Architect), Vision (Designer)

### 3. DESIGN
**Definition**: Solution or approach is being designed and planned
**Characteristics**:
- Architecture plans are being created
- UI/UX designs are being developed
- Technical approaches are being defined
- Implementation specifications are being documented

**Entry Conditions**:
- Analysis phase is complete
- Task requires architectural or design planning
- Agent begins design work

**Exit Conditions**:
- Design deliverable is complete
- State transitions to UNDER_REVIEW (awaiting CTO approval)

**Responsibility**: Iron Man (Architect), Vision (Designer)

### 4. IMPLEMENTATION
**Definition**: Code or solution is being implemented
**Characteristics**:
- Production code is being written
- Features are being developed
- Implementation is in progress
- Testing may be occurring within implementation

**Entry Conditions**:
- Design has been approved
- Task moves to development phase
- Agent begins implementation work

**Exit Conditions**:
- Implementation is complete
- State transitions to UNDER_REVIEW (awaiting approval) or TESTING (for testing phase)

**Responsibility**: Friday (Backend Dev), Spiderman (Frontend Dev), React Debug Fixer, UI Agent

### 5. TESTING
**Definition**: Implementation is being tested and validated
**Characteristics**:
- Test plans are being executed
- Bugs and issues are being identified
- Quality validation is occurring
- Test results are being documented

**Entry Conditions**:
- Implementation is complete and approved
- Testing agent receives task
- Testing work begins

**Exit Conditions**:
- Testing is complete with documented results
- State transitions to UNDER_REVIEW (awaiting CTO approval)

**Responsibility**: Shuri (QA Engineer)

### 6. REVIEW
**Definition**: Work is being reviewed for quality, security, and compliance
**Characteristics**:
- Code changes are being reviewed
- Security vulnerabilities are being identified
- Best practices are being validated
- Quality assessments are being performed

**Entry Conditions**:
- Testing is complete and approved
- Code reviewer receives task
- Review work begins

**Exit Conditions**:
- Review is complete with documented findings
- State transitions to UNDER_REVIEW (awaiting CTO approval)

**Responsibility**: Black Panther (Code Reviewer)

### 7. UNDER_REVIEW
**Definition**: Deliverable has been submitted and is awaiting CTO approval
**Characteristics**:
- Work phase is complete
- Deliverable is ready for evaluation
- Awaiting CTO decision on approval
- Task is temporarily paused pending decision

**Entry Conditions**:
- Any agent completes their phase deliverable
- Jarvis presents deliverable to CTO
- CTO has not yet made decision

**Exit Conditions**:
- CTO approves work → State transitions to next phase (e.g., IMPLEMENTATION if design approved)
- CTO requests changes → State transitions back to previous phase (e.g., DESIGN if changes needed)
- CTO rejects work → State transitions to BLOCKED

**Responsibility**: Jarvis (orchestrator) for presentation, CTO for decision

### 8. COMPLETE
**Definition**: Task has been fully completed and approved
**Characteristics**:
- All workflow stages are complete
- Final CTO approval has been received
- Deliverable is ready for deployment or use
- Task is archived and closed

**Entry Conditions**:
- Final workflow stage is approved
- CTO gives final approval
- All requirements have been met

**Exit Conditions**:
- Task is closed and archived
- No further state transitions

**Responsibility**: Jarvis (orchestrator) for archiving

### 9. BLOCKED
**Definition**: Task cannot proceed due to blockers or issues
**Characteristics**:
- Progress has stopped
- Blockers prevent continuation
- Resolution is required to proceed
- Task is paused pending resolution

**Entry Conditions**:
- CTO rejects work without rework path
- Critical blockers are identified
- Dependencies are unavailable
- Technical issues prevent continuation

**Exit Conditions**:
- Blockers are resolved → State transitions to previous phase
- Task is cancelled → State transitions to COMPLETE (cancelled)

**Responsibility**: Jarvis (orchestrator) for resolution coordination

## State Transition Rules

### Valid Transitions

```
PLANNED → ANALYSIS
  [When] Task delegated to research agent
  [By] Jarvis delegation

PLANNED → IMPLEMENTATION
  [When] Task delegated directly to implementation agent
  [By] Jarvis delegation

ANALYSIS → DESIGN
  [When] Analysis complete, design required
  [By] Researcher completion

ANALYSIS → IMPLEMENTATION
  [When] Analysis complete, no design needed
  [By] Researcher completion

DESIGN → UNDER_REVIEW
  [When] Design deliverable complete
  [By] Designer completion

UNDER_REVIEW → IMPLEMENTATION
  [When] CTO approves design
  [By] CTO approval

IMPLEMENTATION → UNDER_REVIEW
  [When] Implementation complete, awaiting approval
  [By] Dev agent completion

UNDER_REVIEW → TESTING
  [When] CTO approves implementation
  [By] CTO approval

TESTING → UNDER_REVIEW
  [When] Testing complete, awaiting approval
  [By] QA agent completion

UNDER_REVIEW → REVIEW
  [When] CTO approves testing results
  [By] CTO approval

REVIEW → UNDER_REVIEW
  [When] Code review complete, awaiting approval
  [By] Code reviewer completion

UNDER_REVIEW → COMPLETE
  [When] CTO gives final approval
  [By] CTO final approval

UNDER_REVIEW → BLOCKED
  [When] CTO rejects work
  [By] CTO rejection

UNDER_REVIEW → [Previous Phase]
  [When] CTO requests changes
  [By] CTO change request

BLOCKED → [Previous Phase]
  [When] Blockers resolved
  [By] Resolution completion
```

### Invalid Transitions

❌ **Prohibited**:
- PLANNED → COMPLETE (skipping all phases)
- IMPLEMENTATION → COMPLETE (skipping testing and review)
- TESTING → COMPLETE (skipping review and approval)
- Any direct transition to COMPLETE without proper approvals
- Skipping UNDER_REVIEW state for any approval-requiring phase

## Workflow State Mapping

### Feature Development Flow States
```
PLANNED → ANALYSIS → DESIGN → UNDER_REVIEW → IMPLEMENTATION → UNDER_REVIEW → TESTING → UNDER_REVIEW → REVIEW → UNDER_REVIEW → COMPLETE
```

### Bug Fix Flow States
```
PLANNED → ANALYSIS → UNDER_REVIEW → IMPLEMENTATION → UNDER_REVIEW → TESTING → UNDER_REVIEW → COMPLETE
```

### Refactor Flow States
```
PLANNED → ANALYSIS → UNDER_REVIEW → DESIGN → UNDER_REVIEW → IMPLEMENTATION → UNDER_REVIEW → TESTING → UNDER_REVIEW → COMPLETE
```

## State Persistence

### Where Task State is Stored
- **Dashboard Files**: `.claude/dashboard/` for real-time tracking
- **Communication Logs**: `.claude/logs/agent-communication-log.md` for state transitions
- **Decision Log**: `.claude/dashboard/decision-log.md` for approval decisions

### State Update Triggers
State must be updated when:
- Task is created or delegated
- Agent begins or completes work
- Deliverable is submitted
- CTO makes approval decision
- Blockers are identified or resolved
- Task is completed or cancelled

## State Monitoring

### Jarvis Responsibilities
- Track all active tasks and their current states
- Monitor task duration in each state
- Identify tasks stuck in a state too long
- Alert CTO to tasks in UNDER_REVIEW awaiting decision
- Coordinate state transitions and handoffs

### Dashboard Updates
Task state must be reflected in:
- **Progress Tracker**: Visual representation of task progress
- **Agent Status**: Which agents are working on which tasks
- **Interactive Task Board**: Kanban-style task management
- **Communication Viewer**: Recent state transitions and decisions

## State-Based Actions

### When Task is PLANNED
- Jarvis analyzes task requirements
- Jarvis selects appropriate agent using capability matrix
- Jarvis prepares delegation specification
- Jarvis delegates task to agent

### When Task is IN_PROGRESS (Any Working State)
- Agent performs work according to task specification
- Jarvis monitors progress without interfering
- Agent provides status updates to Jarvis
- Jarvis updates dashboard with progress information

### When Task is UNDER_REVIEW
- Jarvis presents deliverable to CTO
- Jarvis waits for CTO decision
- Jarvis provides context and recommendations
- CTO reviews and makes decision

### When Task is BLOCKED
- Jarvis identifies blocker nature and severity
- Jarvis presents blocker to CTO with resolution options
- Jarvis coordinates resolution efforts
- Jarvis monitors for blocker resolution

### When Task is COMPLETE
- Jarvis archives task documentation
- Jarvis updates project completion status
- Jarvis records final metrics and outcomes
- Dashboard shows task as completed

## State Quality Metrics

### Metrics to Track
- **Time in State**: How long tasks spend in each state
- **State Transition Frequency**: How often tasks transition between states
- **BLOCKED Frequency**: How often tasks become blocked
- **UNDER_REVIEW Duration**: How long tasks wait for CTO approval
- **Completion Rate**: Percentage of tasks that reach COMPLETE state

### Quality Indicators
- **Smooth Progression**: Tasks move through states without excessive blocking
- **Appropriate Review Time**: UNDER_REVIEW state duration is reasonable
- **Low Rejection Rate**: Few tasks rejected or returned to previous states
- **Predictable Transitions**: State transitions follow expected patterns

## Error Handling

### Invalid State Transitions
If an invalid state transition is attempted:

1. **Detect Error**: Identify that transition is not permitted
2. **Log Error**: Record invalid transition attempt
3. **Prevent Transition**: Do not execute invalid state change
4. **Notify Jarvis**: Alert orchestrator to the error
5. **Correct Path**: Determine correct state transition path

### Stuck Task Detection
If task remains in state too long:

1. **Identify Stuck Task**: Find task exceeding expected duration
2. **Analyze Cause**: Determine why task is stuck
3. **Escalate if Needed**: Bring critical stuck tasks to CTO attention
4. **Provide Options**: Suggest resolution approaches

### State Conflicts
If conflicting state information exists:

1. **Identify Conflict**: Determine which state information is incorrect
2. **Resolve Conflict**: Use most recent and authoritative state
3. **Update All Systems**: Ensure consistent state across all tracking systems
4. **Log Resolution**: Document conflict and resolution

## Framework Integration

### Integration with Workflows
All workflow definitions must:
- Reference these task states
- Follow valid state transition rules
- Include state-based checkpoints and approvals
- Define expected duration for each state

### Integration with Agent Communication
Agent communications must include:
- Current task state
- State transition requests
- Blocker notifications
- Completion confirmations

### Integration with Dashboard
Dashboard must display:
- Current state of all active tasks
- State transition history
- Time spent in each state
- Tasks stuck in UNDER_REVIEW state

---

*Task Lifecycle - Systematic state management for all framework tasks*
