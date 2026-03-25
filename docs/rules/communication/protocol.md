# Agent Communication Protocol

## Purpose
This document defines how agents communicate with each other in the agentic development system.

## Core Principle
**All agent communication flows through the Orchestrator**

## Communication Architecture

```
User (CEO/CTO)
    ↓ (Direct Communication)
Orchestrator Agent
    ↓ (Delegates to)
┌───────────┬───────────┬───────────┬───────────┐
│           │           │           │           │
Architect   Designer    Backend Dev  Frontend Dev
           │           │           │           │
           └───────────┴───────────┴───────────┘
                        ↓ (Results to)
                 Orchestrator
                        ↓ (Delegates to)
              ┌────────┬────────┐
              │        │        │
        QA Engineer  Researcher  Code Reviewer
                        ↓
                 Orchestrator
                        ↓
                 User (CEO/CTO)
```

## Communication Rules

### Rule 1: Orchestrator is the Only Hub
- All agents communicate ONLY through Orchestrator
- No direct agent-to-agent communication
- Orchestrator manages all handoffs
- Orchestrator presents all information to user

### Rule 2: User Communication is Direct
- User communicates ONLY with Orchestrator
- Orchestrator is the user's primary interface
- User never communicates directly with specialized agents
- All user decisions go through Orchestrator

### Rule 3: Communication is Logged
- Every agent communication is logged
- Logs include timestamp, agents involved, and content
- Logs are stored in `.claude/logs/agent-communication-log.md`
- Logs are accessible to user for visibility

### Rule 4: Communication is Structured
- Agents use structured deliverables
- Deliverables follow defined formats
- Clear action items and status indicators
- Consistent formatting across all agents

### Rule 5: Communication is Sequential
- Follow workflow-defined sequences
- Each stage completes before moving to next
- User approvals required at transition points
- No skipping workflow stages

## Agent Communication Responsibilities

### Orchestrator
- **Receive**: User requests and agent deliverables
- **Delegate**: Tasks to appropriate specialized agents
- **Present**: Information and deliverables to user
- **Coordinate**: Manage workflow progression
- **Log**: All communications to central log
- **Update**: Dashboard with current status

### Specialized Agents (Architect, Designer, Devs, QA, Researcher, Code Reviewer)
- **Receive**: Tasks only from Orchestrator
- **Execute**: Work according to specifications
- **Provide**: Structured deliverables to Orchestrator
- **Log**: Status updates to Orchestrator
- **Never**: Communicate directly with user or other agents

## Communication Message Format

### From Orchestrator to Agent
```markdown
## Task: [Task Name]

**From**: Orchestrator
**To**: [Agent Name]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]

### Context
- **Feature/Task**: [Description]
- **Requirements**: [What needs to be done]
- **Deliverables**: [What is expected]
- **Constraints**: [Any limitations or requirements]
- **Previous Work**: [Reference to previous agent work]

### Expected Deliverable Format
[Specify the expected format for the deliverable]

### Timeline
- **Expected Completion**: [Time estimate]
- **Dependencies**: [What this depends on]

### Communication Reference
**Workflow**: [Feature/Bugfix/Refactor Flow]
**Stage**: [Current workflow stage]
**Log Entry**: [Reference to communication log entry]
```

### From Agent to Orchestrator
```markdown
## Deliverable: [Deliverable Name]

**From**: [Agent Name]
**To**: Orchestrator
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Complete/Blocked/Needs Review]

### Deliverable
[The actual deliverable content - follows agent-specific format]

### Files Affected
- **Created**: [List of files created]
- **Modified**: [List of files modified]
- **Deleted**: [List of files deleted]

### Testing Done
- **Tests Written**: [Number and type of tests]
- **Tests Passing**: [Number of passing tests]
- **Manual Testing**: [Manual testing performed]

### Known Issues
- **[Issue 1]**: [Description, severity]
- **[Issue 2]**: [Description, severity]

### Recommendations
- **[Recommendation 1]**: [Suggestion]
- **[Recommendation 2]**: [Suggestion]

### Ready for Next Stage: [YES/NO]
```

### From Orchestrator to User
```markdown
## Status Update: [Update Type]

**From**: Orchestrator
**To**: User (CEO/CTO)
**Timestamp**: [YYYY-MM-DD HH:MM:SS]

### Current Status
- **Active Workflow**: [Feature/Bugfix/Refactor]
- **Current Stage**: [Workflow stage]
- **Active Agents**: [List of agents working]
- **Progress**: [Percentage complete or current state]

### Deliverable to Review
[Present the deliverable from the agent]

### Communication Log
**Agent**: [Agent Name]
**Task**: [What the agent was doing]
**Status**: [Complete/InProgress/Blocked]

### Requested Action
- **Approve**: [Description of what to approve]
- **Review**: [Description of what to review]
- **Decision Required**: [Choice user needs to make]

### Options
1. ✅ **Approve**: [What happens if approved]
2. 🔄 **Request Changes**: [What happens if changes requested]
3. ❌ **Reject**: [What happens if rejected]

### Additional Context
[Any relevant additional information or warnings]

### Recommendation
[Orchestrator's recommendation based on deliverable]
```

## Parallel Communication Handling

### When Multiple Agents Work Simultaneously
1. **Orchestrator Coordinates**: Orchestrator manages parallel work
2. **Independent Communication**: Each agent communicates independently with Orchestrator
3. **Status Tracking**: Orchestrator tracks each agent's status
4. **Conflict Resolution**: Orchestrator resolves any conflicts
5. **Completion Coordination**: Orchestrator waits for all agents to complete
6. **Result Integration**: Orchestrator combines results before presenting to user

### Parallel Communication Example
```markdown
## [TIMESTAMP] Orchestrator → Backend Dev, Frontend Dev
**Task**: Parallel implementation of [feature]
**Status**: Delegated

## [TIMESTAMP] Backend Dev → Orchestrator
**Status**: Implementation complete
**Files**: [List of files]
**Ready**: YES

## [TIMESTAMP] Frontend Dev → Orchestrator
**Status**: Implementation complete
**Files**: [List of files]
**Ready**: YES

## [TIMESTAMP] Orchestrator → User
**Status**: Parallel implementation complete
**Deliverables**: [Combined summary of both implementations]
**Request**: Review and approve
```

## Communication Failure Handling

### Agent Fails to Respond
1. **Log Timeout**: Record agent failure in communication log
2. **Update Dashboard**: Show agent as unresponsive
3. **Inform User**: Present failure and options
4. **Provide Options**:
   - Retry agent task
   - Reassign to different agent
   - Cancel task
   - Manually investigate

### Communication Ambiguity
1. **Log Issue**: Record ambiguity in communication log
2. **Update Dashboard**: Show communication issue
3. **Inform User**: Present ambiguous communication
4. **Request Clarification**: Ask user for guidance

### Deliverable Format Violation
1. **Log Issue**: Record format violation in communication log
2. **Request Correct Format**: Return deliverable to agent with correct format
3. **Update Dashboard**: Show agent as needing revision
4. **Continue Workflow**: Wait for correctly formatted deliverable

## Communication Visibility

### User Can Always See
- All agent communications via communication log viewer
- Real-time dashboard updates
- Agent status and activities
- Pending approvals and decisions
- Progress tracking for all workflows

### Transparency Principles
- No hidden communications
- All decisions are logged
- All agent activities are visible
- All failures and errors are reported

## Quality Standards

### Communication Quality
- **Clarity**: All communications are clear and unambiguous
- **Completeness**: All necessary information is included
- **Accuracy**: Information is accurate and up-to-date
- **Timeliness**: Communications are timely
- **Structure**: Follows defined formats

### Protocol Compliance
- **No Direct Agent-to-Agent**: All communication goes through Orchestrator
- **No Direct User-to-Agent**: All user communication goes through Orchestrator
- **All Communications Logged**: Every interaction is recorded
- **Structured Formats**: All communications follow defined formats

## Continuous Oversight Communication

### During Implementation

When implementation agent reaches a checkpoint (25%, 50%, 75%, 100%):

#### From Implementation Agent to Orchestrator

**Checkpoint Reached Notification**:
```markdown
## Checkpoint Reached - [Feature Name]

**Agent**: [Implementation Agent]
**Checkpoint**: [25%/50%/75%/100%]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Status**: Ready for Oversight Review

### Progress Summary
- **Completed**: [What's been done]
- **In Progress**: [What's being worked on]
- **Remaining**: [What's left to do]

### Requesting Oversight From:
- [Oversight Agent 1]: [Specific review needed]
- [Oversight Agent 2]: [Specific review needed]

### Any Concerns or Questions
[Concerns, blockers, or questions]
```

#### From Orchestrator to Oversight Agents

**Oversight Request**:
```markdown
## Oversight Request - [Feature Name]

**From**: Orchestrator
**To**: [Oversight Agents]
**Checkpoint**: [25%/50%/75%/100%]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Task**: [Feature Name]
**Implementation Agent**: [Agent Name]

### Implementation Progress
- **Current Checkpoint**: [25%/50%/75%/100%]
- **Completed**: [What's been done]
- **In Progress**: [What's being worked on]

### Oversight Required
- [Oversight Agent 1]: [Specific review needed]
- [Oversight Agent 2]: [Specific review needed]

### Expected Deliverable
[Oversight report with findings and recommendations]

### Timeline
- **Start**: [YYYY-MM-DD HH:MM:SS]
- **Expected Completion**: [YYYY-MM-DD HH:MM:SS]
```

#### From Oversight Agent to Implementation Agent

**Oversight Report**:
```markdown
## [X]% Oversight Review - [Feature Name]

**Reviewer**: [Oversight Agent Name]
**Checkpoint**: [25%/50%/75%/100%]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]

### Compliance Check
- [✅/❌] Follows approved architecture/design
- [✅/❌] Correct patterns used
- [✅/❌] No major concerns

### Issues Found
- [Issue 1]: [Description, severity, suggested fix]
- [Issue 2]: [Description, severity, suggested fix]

### Required Changes
- [Change 1]: [Description, priority]
- [Change 2]: [Description, priority]

### Can Continue: [YES/NO]

If NO: Must address required changes before continuing.
```

#### From Implementation Agent to Orchestrator (After Receiving Oversight)

**Response to Oversight**:
```markdown
## Oversight Response - [Feature Name]

**From**: [Implementation Agent]
**To**: Orchestrator
**Checkpoint**: [25%/50%/75%/100%]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Feedback Received/Continuing]

### Issues Addressed
- [Issue 1]: [Status - Addressed/Resolved]
- [Issue 2]: [Status - Addressed/Resolved]

### Changes Made
- [Change 1]: [Description]
- [Change 2]: [Description]

### Can Continue: [YES/NO]

If NO: Waiting on required changes.
```

#### From Orchestrator to Implementation Agent (After Oversight Response)

**Approval to Continue**:
```markdown
## Continue Approval - [Feature Name]

**From**: Orchestrator
**To**: [Implementation Agent]
**Checkpoint**: [25%/50%/75%/100%]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Approved/Changes Required]

### Oversight Status
- [Oversight Agent 1]: [Approved/Review Complete]
- [Oversight Agent 2]: [Approved/Review Complete]

### Required Changes
- [Change 1]: [Status - Required/Optional]
- [Change 2]: [Status - Required/Optional]

### Next Steps
1. [Step 1]: [Description]
2. [Step 2]: [Description]

### Expected Next Checkpoint
- **Checkpoint**: [Next checkpoint percentage]
- **Approximate Time**: [Estimated time to reach]

### Can Proceed: [YES/NO]
```

### Oversight Communication Timeline

**Expected Response Times:**
- **Implementation Agent**: Notify within 5 minutes of reaching checkpoint
- **Oversight Agent**: Provide oversight within 10-15 minutes of request
- **Implementation Agent**: Respond to feedback within 5 minutes
- **Orchestrator**: Approve continue request within 5 minutes

**Total Oversight Cycle Time**: ~25-30 minutes per checkpoint

### Oversight Escalation

**If Oversight Not Provided Within 30 Minutes:**
1. Orchestrator follows up with oversight agent
2. Checks for blockers or issues
3. Reschedules or escalates if needed

**If Implementation Agent Not Responding Within 15 Minutes:**
1. Orchestrator follows up with implementation agent
2. Checks for blockers or issues
3. Provides support if needed

---

## Continuous Code Review Communication

### During Implementation

When implementation agent reaches a checkpoint (25%, 50%, 75%, 100%):

#### From Implementation Agent to Orchestrator

**Checkpoint Reached Notification**:
```markdown
## Checkpoint Reached for Code Review - [Feature Name]

**Agent**: [Implementation Agent]
**Checkpoint**: [25%/50%/75%/100%]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Status**: Ready for Code Review

### Progress Summary
- **Completed**: [What's been done]
- **In Progress**: [What's being worked on]
- **Remaining**: [What's left to do]

### Requesting Code Review From
- **Black Panther**: [Specific review needed]

### Any Concerns or Questions
[Concerns, blockers, or questions]
```

#### From Orchestrator to Code Reviewer

**Code Review Request**:
```markdown
## Code Review Request - [Feature Name]

**From**: Orchestrator
**To**: Black Panther
**Checkpoint**: [25%/50%/75%/100%]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Task**: [Feature Name]
**Implementation Agent**: [Agent Name]

### Implementation Progress
- **Current Checkpoint**: [25%/50%/75%/100%]
- **Completed**: [What's been done]
- **In Progress**: [What's being worked on]

### Review Required
- **Black Panther**: [Specific review needed]

### Expected Deliverable
[Code review with findings and recommendations]

### Timeline
- **Start**: [YYYY-MM-DD HH:MM:SS]
- **Expected Completion**: [YYYY-MM-DD HH:MM:SS]
```

#### From Code Reviewer to Implementation Agent

**Code Review Deliverable**:
```markdown
## [X]% Code Review - [Feature Name]

**Reviewer**: Black Panther
**Checkpoint**: [25%/50%/75%/100%]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]

### Compliance Check
- [✅/❌] Follows approved architecture/design
- [✅/❌] Correct patterns used
- [✅/❌] No major concerns

### Issues Found
- [Issue 1]: [Description, severity, suggested fix]
- [Issue 2]: [Description, severity, suggested fix]

### Required Changes
- [Change 1]: [Description, priority]
- [Change 2]: [Description, priority]

### Can Continue: [YES/NO]

If NO: Must address required changes before continuing.
```

#### From Implementation Agent to Orchestrator (After Receiving Review)

**Response to Code Review**:
```markdown
## Code Review Response - [Feature Name]

**From**: [Implementation Agent]
**To**: Orchestrator
**Checkpoint**: [25%/50%/75%/100%]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Feedback Received/Continuing]

### Issues Addressed
- [Issue 1]: [Status - Addressed/Resolved]
- [Issue 2]: [Status - Addressed/Resolved]

### Changes Made
- [Change 1]: [Description]
- [Change 2]: [Description]

### Can Continue: [YES/NO]

If NO: Waiting on required changes.
```

#### From Orchestrator to Implementation Agent (After Code Review Response)

**Approval to Continue**:
```markdown
## Continue Approval - [Feature Name]

**From**: Orchestrator
**To**: [Implementation Agent]
**Checkpoint**: [25%/50%/75%/100%]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Approved/Changes Required]

### Code Review Status
- [Code Reviewer 1]: [Approved/Review Complete]
- [Code Reviewer 2]: [Approved/Review Complete]

### Required Changes
- [Change 1]: [Status - Required/Optional]
- [Change 2]: [Status - Required/Optional]

### Next Steps
1. [Step 1]: [Description]
2. [Step 2]: [Description]

### Expected Next Checkpoint
- **Checkpoint**: [Next checkpoint percentage]
- **Approximate Time**: [Estimated time to reach]

### Can Proceed: [YES/NO]
```

### Code Review Communication Timeline

**Expected Response Times:**
- **Implementation Agent**: Notify within 5 minutes of reaching checkpoint
- **Code Reviewer**: Provide code review within 10-15 minutes of request
- **Implementation Agent**: Respond to feedback within 5 minutes
- **Orchestrator**: Approve continue request within 5 minutes

**Total Code Review Cycle Time**: ~20-30 minutes per checkpoint

### Code Review Escalation

**If Code Reviewer Not Provided Within 20 Minutes:**
1. Orchestrator follows up with code reviewer
2. Checks for blockers or issues
3. Reschedules or escalates if needed

**If Implementation Agent Not Responding Within 10 Minutes:**
1. Orchestrator follows up with implementation agent
2. Checks for blockers or issues
3. Provides support if needed

---

*Agent Communication Protocol - Rules and Guidelines for Agent Communication*
