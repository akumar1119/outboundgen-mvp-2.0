# Agent Handoff Checklist

## Purpose
This document defines the checklist used to verify completeness of agent handoffs in the workflow.

## Universal Knowledge Sharing Checklist (ALL Stages)

**Before ANY handoff, all agents must complete these items:**

- [ ] **Review completed work** for new patterns discovered
- [ ] **Document discoveries** in appropriate context files
  - Identify which context file to update
  - Add new patterns with clear examples
  - Include usage guidelines and when to apply
- [ ] **Update CONTEXT_INDEX.md** if new context sections added
- [ ] **Create knowledge sharing entry** for team announcement
  - Format: Agent name, discovery, category, impact
  - Include context files updated
  - Note status (Available for review/Adopted/Standard practice)
- [ ] **Log to communication viewer** in Knowledge Feed section
- [ ] **Verify context updates** are complete and accurate
- [ ] **Notify relevant agents** who should review discoveries
- [ ] **Ready for handoff**: All discoveries documented and shared

**If Knowledge Sharing Checklist Not Complete:**
- Agent must complete knowledge sharing before handoff
- Orchestrator returns agent to complete missing items
- Handoff paused until knowledge sharing complete

**If Knowledge Sharing Checklist Complete:**
- Proceed with stage-specific handoff checklist
- Log knowledge sharing completion
- Update dashboard with knowledge feed

---

## Handoff Stages

### Stage 1: Architect → Designer
**Purpose**: Verify architecture plan is complete and ready for design phase

**Checklist**:
- [ ] Architecture plan document exists and is complete
- [ ] All components are identified and described
- [ ] Integration points are clearly defined
- [ ] Technical approach is feasible and well-planned
- [ ] Dependencies are documented
- [ ] Risks are identified with mitigation strategies
- [ ] Testing strategy is defined
- [ ] Architecture decisions are well-documented
- [ ] Plan follows existing project patterns
- [ ] User has approved architecture plan

**Handoff Ready**: All items must be checked

**If Not Ready**:
- Return to Architect with missing items
- Update communication log with handoff status
- Wait for Architect to complete missing items

**If Ready**:
- Proceed with Designer handoff
- Log successful handoff
- Update dashboard status

---

### Stage 2: Designer → Implementation (Backend + Frontend)
**Purpose**: Verify UI/UX design is complete and ready for implementation

**Checklist**:
- [ ] UI/UX design document exists and is complete
- [ ] Component hierarchy is clearly defined
- [ ] User flow is complete and logical
- [ ] Component descriptions include props, state, and behavior
- [ ] Design system compliance is verified
- [ ] Accessibility considerations are included
- [ ] Responsive design is specified for all breakpoints
- [ ] State management needs are clearly identified
- [ ] Visual design is consistent with existing UI
- [ ] User has approved UI/UX design

**Handoff Ready**: All items must be checked

**If Not Ready**:
- Return to Designer with missing items
- Update communication log with handoff status
- Wait for Designer to complete missing items

**If Ready**:
- Proceed with parallel handoff to Backend Dev and Frontend Dev
- Log successful handoff
- Update dashboard status

---

### Stage 3: Implementation → QA
**Purpose**: Verify code implementation is complete and ready for testing

**Checklist** (for each dev agent):
- [ ] Implementation is complete per specifications
- [ ] All files created/modified/deleted as planned
- [ ] Code follows project patterns and standards
- [ ] Error handling is properly implemented
- [ ] Security best practices are followed
- [ ] Tests are written and comprehensive
- [ ] Tests are passing
- [ ] Manual testing has been performed
- [ ] Functionality works as expected
- [ ] No critical blockers remain
- [ ] User has reviewed implementation

**Handoff Ready**: All items for each dev agent must be checked

**If Not Ready**:
- Return to dev agent with missing items
- Update communication log with handoff status
- Wait for dev agent to complete missing items

**If Ready**:
- Proceed with QA handoff
- Log successful handoff
- Update dashboard status

---

### Stage 4: QA → Code Review
**Purpose**: Verify QA testing is complete and ready for code review

**Checklist**:
- [ ] QA report document exists and is complete
- [ ] All required tests have been executed
- [ ] Test results are documented
- [ ] Bugs and issues are clearly identified
- [ ] Severity levels are assigned to all issues
- [ ] Regression testing is complete
- [ ] Accessibility testing is performed
- [ ] Performance testing is performed
- [ ] Security review is complete
- [ ] Recommendations are clear and actionable
- [ ] User has reviewed QA results

**Handoff Ready**: All items must be checked

**If Not Ready**:
- Return to QA with missing items
- Update communication log with handoff status
- Wait for QA to complete missing items

**If Ready**:
- Proceed with Code Reviewer handoff
- Log successful handoff
- Update dashboard status

---

### Stage 5: Code Review → Final Approval
**Purpose**: Verify code review is complete and ready for final approval

**Checklist**:
- [ ] Code review document exists and is complete
- [ ] All code changes have been reviewed
- [ ] Security vulnerabilities are identified
- [ ] Performance issues are noted
- [ ] Best practices violations are documented
- [ ] Code quality is assessed
- [ ] Maintainability is evaluated
- [ ] Recommendations are provided with priorities
- [ ] User has reviewed code review

**Handoff Ready**: All items must be checked

**If Not Ready**:
- Return to Code Reviewer with missing items
- Update communication log with handoff status
- Wait for Code Reviewer to complete missing items

**If Ready**:
- Present final review to user
- Log successful handoff
- Update dashboard status
- Request final approval

---

### Stage 6: Bug Fix Handoffs
**Purpose**: Verify bug investigation and fix are complete

#### Investigation → Fix Implementation
**Checklist**:
- [ ] Investigation report exists and is complete
- [ ] Root causes are identified
- [ ] Affected code locations are documented
- [ ] Fix approaches are proposed
- [ ] Risk assessment is provided
- [ ] User has approved fix approach

**Handoff Ready**: All items must be checked

#### Fix Implementation → QA Verification
**Checklist**:
- [ ] Fix is implemented according to approved approach
- [ ] Bug is verified as resolved
- [ ] Tests are written or updated
- [ ] Tests are passing
- [ ] Manual testing confirms fix works
- [ ] No regressions are introduced
- [ ] User has reviewed fix

**Handoff Ready**: All items must be checked

---

### Stage 7: Refactoring Handoffs
**Purpose**: Verify refactoring analysis and implementation are complete

#### Analysis → Refactoring Planning
**Checklist**:
- [ ] Code analysis report exists and is complete
- [ ] Code smells and anti-patterns are identified
- [ ] Duplicate code is documented
- [ ] Complexity metrics are provided
- [ ] Performance issues are identified
- [ ] Improvement recommendations are clear
- [ ] User has approved refactoring approach

**Handoff Ready**: All items must be checked

#### Refactoring Implementation → QA Testing
**Checklist**:
- [ ] Refactoring is implemented according to plan
- [ ] New structure/architecture is in place
- [ ] Functionality still works correctly
- [ ] Tests are updated
- [ ] Tests are passing
- [ ] Performance improvements are verified
- [ ] No regressions are introduced
- [ ] User has reviewed refactored code

**Handoff Ready**: All items must be checked

---

## Handoff Communication Format

### From Orchestrator to Receiving Agent
```markdown
## Handoff: [Handoff Name]

**From**: Orchestrator
**To**: [Receiving Agent]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Status**: Handoff Complete - Ready for Your Work

### Previous Work Completed
[Summary of previous agent's work]

### Deliverables Received
[List of documents, plans, code from previous agent]

### Handoff Checklist Status
**Total Items**: [X]
**Completed**: [X] - [percentage]%
**Status**: [Ready/Needs More Work]

### Items Ready
- [Item 1]: [Description]
- [Item 2]: [Description]
- [Item 3]: [Description]

### Items Pending (if any)
- [Item 1]: [Description, what's needed]
- [Item 2]: [Description, what's needed]

### Your Tasks
1. [Task 1]: [Description]
2. [Task 2]: [Description]
3. [Task 3]: [Description]

### Expected Deliverable
[Format of what's expected back]

### Timeline
- **Start**: [YYYY-MM-DD HH:MM:SS]
- **Expected Completion**: [YYYY-MM-DD HH:MM:SS]

### Communication Reference
**Workflow**: [Feature/Bugfix/Refactor Flow]
**Stage**: [Current workflow stage]
**Previous Stage**: [Stage just completed]
```

### From Receiving Agent to Orchestrator
```markdown
## Handoff Complete: [Handoff Name]

**From**: [Agent Name]
**To**: Orchestrator
**Timestamp**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Complete/Blocked/Needs More Work]

### Work Completed
[Description of what was completed]

### Deliverables Provided
[The deliverable content]

### Files Affected
- **Created**: [List of files]
- **Modified**: [List of files]
- **Deleted**: [List of files]

### Handoff Checklist Items Addressed
- [Item 1]: [Status - Complete/Partial/Not Started]
- [Item 2]: [Status - Complete/Partial/Not Started]

### Any Issues or Blockers
- [Issue 1]: [Description, severity]
- [Issue 2]: [Description, severity]

### Testing Done
- **Tests**: [Status of testing]
- **Results**: [Test results summary]

### Ready for Next Stage: [YES/NO]
```

## Handoff Verification Process

### Orchestrator Responsibilities
1. **Verify Checklist**: Review handoff checklist
2. **Confirm Completion**: Ensure all items are done
3. **Log Handoff**: Record successful handoff
4. **Update Dashboard**: Show current stage and progress
5. **Proceed to Next Stage**: Only when handoff is complete

### If Handoff Not Complete
1. **Return to Agent**: Send incomplete items back to agent
2. **Update Status**: Mark handoff as incomplete
3. **Log Issue**: Record what's missing
4. **Set Follow-up**: Schedule follow-up check

### If Handoff Has Issues
1. **Document Issues**: Record all issues found
2. **Assess Impact**: Determine if issues block progress
3. **Inform User**: Present issues with options
4. **Decide Next Step**: Fix issues, proceed, or pause

## Handoff Metrics

### Tracking Metrics
- **Total Handoffs**: [Count of handoffs performed]
- **Handoffs by Stage**: [Breakdown by workflow stage]
- **Handoff Completion Rate**: [Percentage of handoffs complete on first attempt]
- **Average Handoff Time**: [Time from start to completion]
- **Handoff Issues**: [Count of issues found during handoffs]

### Success Indicators
- **High Completion Rate**: Most handoffs complete without issues
- **Low Iteration Rate**: Most handoffs complete on first attempt
- **Good Quality**: Deliverables meet standards
- **Smooth Transitions**: Workflow progresses without delays

## Quality Standards

### Handoff Quality
- **Completeness**: All checklist items are verified
- **Accuracy**: Deliverables match specifications
- **Clarity**: Handoff communication is clear
- **Timeliness**: Handoffs happen promptly
- **Documentation**: All handoffs are logged

---
*Agent Handoff Checklist - Verifying Completeness of Agent Transitions*
