# Parallel Task Coordination

## Purpose
This document defines how parallel work is coordinated between agents to ensure smooth collaboration and avoid conflicts.

## Parallel Work Scenarios

### Scenario 1: Backend + Frontend Implementation
**Description**: Backend Dev and Frontend Dev work simultaneously on a feature

**Parallel Tasks**:
- **Backend Dev**: API endpoints, services, database operations
- **Frontend Dev**: UI components, state management, frontend integration

**Dependencies**:
- Frontend may depend on Backend for API contracts
- Both may need shared data models or types

**Coordination Needs**:
- API contract agreement
- Shared type definitions
- Integration point planning

---

### Scenario 2: Multiple Component Implementation
**Description**: Multiple Frontend Dev agents work on different components

**Parallel Tasks**:
- **Frontend Dev 1**: Component A implementation
- **Frontend Dev 2**: Component B implementation
- **Frontend Dev 3**: Component C implementation

**Dependencies**:
- Components may share state or utilities
- Components may depend on each other

**Coordination Needs**:
- Shared state management approach
- Shared utility usage
- Component integration order

---

### Scenario 3: Multiple Service Implementation
**Description**: Multiple Backend Dev agents work on different services

**Parallel Tasks**:
- **Backend Dev 1**: Service A implementation
- **Backend Dev 2**: Service B implementation
- **Backend Dev 3**: Service C implementation

**Dependencies**:
- Services may share database models
- Services may call each other

**Coordination Needs**:
- Shared model definitions
- Service contract agreement
- Integration point planning

---

## Parallel Work Coordination Process

### Phase 1: Planning
**Orchestrator Tasks**:
1. **Identify Parallelizable Work**: Determine what can be done simultaneously
2. **Assess Dependencies**: Map dependencies between parallel tasks
3. **Plan Integration**: Define how parallel work will integrate
4. **Assign Agents**: Delegate tasks to appropriate agents
5. **Set Expectations**: Define what each agent should deliver

**Output**: Parallel work plan with:
- Tasks to be done in parallel
- Agents assigned to each task
- Dependencies between tasks
- Integration approach
- Expected deliverables from each agent

---

### Phase 2: Execution
**Orchestrator Tasks**:
1. **Start Parallel Agents**: Send tasks to all agents at once
2. **Monitor Progress**: Track each agent's progress independently
3. **Handle Questions**: Answer agent questions as they arise
4. **Coordinate Dependencies**: Manage dependent tasks
5. **Resolve Conflicts**: Handle any conflicts that arise

**Agent Tasks**:
1. **Receive Task**: Get task and context from Orchestrator
2. **Work Independently**: Work on assigned task without waiting for other agents
3. **Report Progress**: Provide status updates to Orchestrator
4. **Ask Questions**: Ask Orchestrator for clarification on issues
5. **Complete Deliverable**: Provide final deliverable to Orchestrator

---

### Phase 3: Integration
**Orchestrator Tasks**:
1. **Wait for Completion**: Wait for all parallel agents to complete
2. **Receive Deliverables**: Get final deliverables from all agents
3. **Review Integration**: Check how deliverables fit together
4. **Identify Conflicts**: Find any conflicts or integration issues
5. **Resolve Issues**: Work with agents to resolve any issues
6. **Combine Results**: Integrate all deliverables
7. **Present to User**: Show combined results for approval

**Output**: Integrated deliverable with:
- All individual agent deliverables
- Integration approach used
- Any conflicts found and resolved
- Combined result
- Testing approach

---

## Conflict Resolution

### Type 1: API Contract Conflicts
**Scenario**: Backend and Frontend disagree on API contracts

**Symptoms**:
- Frontend expects different API structure than Backend provides
- Data types don't match
- Response format differs

**Resolution Process**:
1. **Identify Conflict**: Orchestrator identifies the mismatch
2. **Document Both Sides**: Record both Backend and Frontend perspectives
3. **Assess Impact**: Determine which approach is better
4. **Consult Architect**: Get architectural guidance if needed
5. **Present to User**: Show conflict and options
6. **User Decides**: User chooses correct approach
7. **Communicate Decision**: Orchestrator tells both agents what to do

**User Options**:
- Choose Backend approach: Frontend adapts to Backend
- Choose Frontend approach: Backend adapts to Frontend
- Choose hybrid: Both make changes

---

### Type 2: Shared Resource Conflicts
**Scenario**: Parallel agents need to modify same file or resource

**Symptoms**:
- Both agents need to modify same file
- Both agents need to create same component
- Both agents need to modify same state

**Resolution Process**:
1. **Detect Conflict**: Orchestrator identifies shared resource
2. **Pause Affected Agents**: Stop agents working on shared resource
3. **Coordinate Access**: Decide which agent works first or if both can work
4. **Define Division**: Split work if both can contribute
5. **Communicate Plan**: Tell each agent what to do
6. **Resume Agents**: Restart agents with clear plan

**Resolution Approaches**:
- **Sequential Access**: One agent completes, then other starts
- **Parallel Collaboration**: Both work together with coordination
- **Divide and Conquer**: Split work so no overlap

---

### Type 3: Integration Point Conflicts
**Scenario**: Parallel agents create code that doesn't integrate

**Symptoms**:
- Components don't connect properly
- Data flow is broken
- State management conflicts

**Resolution Process**:
1. **Identify Integration Issue**: Orchestrator finds where integration fails
2. **Analyze Root Cause**: Determine why integration doesn't work
3. **Consult Agents**: Get input from both agents
4. **Design Fix Approach**: Plan how to fix integration
5. **Present to User**: Show issue and fix options
6. **User Approves**: User approves fix approach
7. **Implement Fix**: Agents implement integration fix

---

### Type 4: Performance Conflicts
**Scenario**: Parallel work causes performance issues

**Symptoms**:
- Combined work is slow
- Resource contention
- Performance degradation

**Resolution Process**:
1. **Identify Performance Issue**: Orchestrator finds performance problem
2. **Profile Performance**: Determine which agent/work causes issue
3. **Optimize Approach**: Plan performance optimization
4. **Consult Agents**: Get input on optimization approach
5. **Implement Fix**: Agents implement performance improvements
6. **Verify Fix**: Test that performance improves

---

## Parallel Work Dashboard

### What Orchestrator Shows
```markdown
## Parallel Work Status

**Workflow**: [Feature/Bugfix/Refactor Flow]
**Stage**: Parallel Implementation

### Parallel Tasks
1. **Backend Dev - [Feature Name]**
   - **Status**: [Working/Complete/Blocked]
   - **Progress**: [X%]
   - **Last Update**: [Timestamp]
   - **Next Milestone**: [Expected next completion]

2. **Frontend Dev - [Feature Name]**
   - **Status**: [Working/Complete/Blocked]
   - **Progress**: [X%]
   - **Last Update**: [Timestamp]
   - **Next Milestone**: [Expected next completion]

### Integration Status
- **Overall Progress**: [X%]
- **Dependencies**: [List of dependencies and their status]
- **Conflicts**: [Any conflicts and their status]
- **Expected Completion**: [Date/Time]
```

---

## Parallel Work Communication Protocol

### From Orchestrator to Parallel Agents
```markdown
## Parallel Task Assignment

**From**: Orchestrator
**To**: [Multiple Agents]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Type**: Parallel Work

### Parallel Tasks
[Agent 1]: [Task description]
[Agent 2]: [Task description]
[Agent 3]: [Task description]

### Dependencies
- **[Dependency 1]**: [Description]
- **[Dependency 2]**: [Description]

### Integration Plan
[How the parallel work will be integrated]

### Coordination Rules
- **Work Independently**: Work on your task without waiting for others
- **Report Progress**: Provide status updates regularly
- **Ask Questions**: Ask Orchestrator for clarification, not other agents
- **Handle Dependencies**: Coordinate with Orchestrator for dependent tasks

### Expected Deliverables
[Format of what each agent should deliver]

### Timeline
- **Start**: [Now]
- **Expected Completion**: [Date/Time]
- **Check-in Points**: [When to provide progress updates]
```

### From Parallel Agent to Orchestrator
```markdown
## Parallel Task Progress

**From**: [Agent Name]
**To**: Orchestrator
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Working/Complete/Blocked/Waiting]

### Progress Update
- **Work Completed**: [Description of what's done]
- **Progress**: [X%]
- **Next Steps**: [What remains to be done]

### Dependencies
- **Blocked By**: [Any dependencies that are blocking progress]
- **Waiting For**: [What this agent is waiting for]

### Issues or Conflicts
- **[Issue 1]**: [Description, severity]
- **[Issue 2]**: [Description, severity]

### Questions for Orchestrator
- **[Question 1]**: [What clarification is needed]
```

---

## Parallel Work Best Practices

### For Orchestrator
1. **Clear Assignment**: Clearly define each agent's scope
2. **Manage Dependencies**: Track and coordinate dependencies
3. **Monitor Progress**: Regularly check on agent progress
4. **Handle Issues Promptly**: Resolve conflicts and blockers quickly
5. **Facilitate Communication**: Enable communication through Orchestrator

### For Parallel Agents
1. **Work Independently**: Don't wait for other agents
2. **Report Regularly**: Provide status updates to Orchestrator
3. **Ask Through Orchestrator**: Direct questions to Orchestrator, not other agents
4. **Follow Plan**: Stick to assigned scope
5. **Communicate Issues**: Tell Orchestrator about problems immediately

---

## Parallel Work Metrics

### Tracking Metrics
- **Total Parallel Tasks**: [Count of parallel tasks executed]
- **Parallel Tasks by Type**: [Backend+Frontend: X, Multiple Frontend: Y, Multiple Backend: Z]
- **Average Completion Time**: [Time from start to all complete]
- **Conflict Rate**: [Percentage of parallel tasks with conflicts]
- **Integration Success Rate**: [Percentage of parallel work that integrates successfully]

### Success Indicators
- **High Completion Rate**: All parallel agents complete successfully
- **Low Conflict Rate**: Most parallel work completes without conflicts
- **Good Integration**: Results integrate smoothly
- **Efficient Coordination**: Coordination doesn't slow down work

---

## Parallel Work Templates

### Template 1: Backend + Frontend Parallel Work
```markdown
## Parallel Work: [Feature Name]

### Tasks in Parallel
1. **Backend Dev**: [Backend task description]
2. **Frontend Dev**: [Frontend task description]

### Integration Points
- **API Contract**: [Expected API structure]
- **Data Models**: [Shared data models]
- **State Management**: [How state will be managed]

### Expected Deliverables
- **Backend Dev**: API endpoints, services, database changes
- **Frontend Dev**: UI components, state, integration

### Integration Approach
[How backend and frontend will be integrated]
```

### Template 2: Multiple Component Parallel Work
```markdown
## Parallel Work: Multiple Component Implementation

### Tasks in Parallel
1. **Frontend Dev - Component A**: [Description]
2. **Frontend Dev - Component B**: [Description]
3. **Frontend Dev - Component C**: [Description]

### Dependencies
- **Shared State**: [State components will share]
- **Shared Utilities**: [Utilities components will share]
- **Component Dependencies**: [Dependencies between components]

### Expected Deliverables
- **Component A**: [What Component A should include]
- **Component B**: [What Component B should include]
- **Component C**: [What Component C should include]

### Integration Approach
[How components will be integrated together]
```

---

*Parallel Task Coordination - Managing Simultaneous Agent Work*
