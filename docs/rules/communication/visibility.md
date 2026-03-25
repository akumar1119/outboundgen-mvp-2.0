# Communication Visibility Guide

## Purpose
This document defines how communication visibility is provided to the user (CEO/CTO) to see all agent conversations and activities.

## Visibility Architecture

```
User (CEO/CTO)
    ↓ (Views)
Dashboard System
    ├─→ Main Dashboard
    ├─→ Communication Log Viewer
    ├─→ Agent Status Monitor
    ├─→ Decision Log
    └─→ Progress Tracker
```

## Dashboard System Components

### 1. Main Dashboard (`dashboard.md`)
**Purpose**: Provide real-time overview of project status

**Sections**:
- **Project Status**: Overall health and phase
- **Active Workflows**: Current workflows in progress
- **Agent Activities**: What each agent is doing
- **Pending Approvals**: Items needing user decision
- **Recent Communications**: Latest agent conversations
- **Blockers and Risks**: Issues preventing progress
- **Next Actions**: Recommended next steps

**Update Frequency**: Real-time (after each agent communication)

---

### 2. Communication Log Viewer (`communication-viewer.md`)
**Purpose**: Show all agent conversations in real-time

**Features**:
- **Real-time Updates**: New communications appear immediately
- **Filter by Agent**: View only specific agent's communications
- **Filter by Time**: View communications within time range
- **Search**: Search by keywords or content
- **Expand/Collapse**: Show or hide detailed content
- **Status Indicators**: Color-coded status (Complete, In Progress, Blocked)

**Display Format**:
```markdown
## Communication Log

### Filters
- **Agent**: [All/Orchestrator/Architect/Designer/etc.]
- **Time Range**: [All/Today/This Week/Custom]
- **Status**: [All/Complete/In Progress/Blocked]

### Recent Communications (Latest 50)
- **[TIMESTAMP]** Orchestrator → Architect: [Task] [Status]
- **[TIMESTAMP]** Architect → Orchestrator: [Deliverable] [Status]
- **[TIMESTAMP]** Orchestrator → User: [Presentation] [Status]
- [TIMESTAMP]** User Decision: [Decision] [Status]
```

**Update Frequency**: Real-time (each logged communication)

---

### 3. Agent Status Monitor (`agent-status.md`)
**Purpose**: Show real-time status of all agents

**Display Format**:
```markdown
## Agent Status

### Agent Overview
| Agent | Status | Current Task | Progress | Last Update |
|--------|--------|--------------|----------|--------------|
| Orchestrator | Active | Coordinating [workflow] | 75% | 2 mins ago |
| Architect | Idle | None | - | 1 hour ago |
| Designer | Idle | None | - | 1 hour ago |
| Backend Dev | Working | Implementing [feature] | 45% | 5 mins ago |
| Frontend Dev | Working | Implementing [feature] | 60% | 3 mins ago |
| QA Engineer | Idle | None | - | 2 hours ago |
| Code Reviewer | Idle | None | - | 4 hours ago |
| Researcher | Idle | None | - | 3 hours ago |

### Status Legend
- **Active**: Agent is currently working
- **Idle**: Agent is available for work
- **Blocked**: Agent is blocked by dependency or issue
- **Unresponsive**: Agent is not responding
```

**Update Frequency**: Every 30 seconds or on status change

---

### 4. Decision Log (`decision-log.md`)
**Purpose**: Track all user decisions with timestamps

**Display Format**:
```markdown
## Decision Log

### Recent Decisions
- **[DATE]** [DEC-ID]: [Decision Title] - [Status]
- **[DATE]** [DEC-ID]: [Decision Title] - [Status]
- **[DATE]** [DEC-ID]: [Decision Title] - [Status]

### Pending Decisions
- **[DEC-ID]**: [Decision Title] - [Urgency]
- **[DEC-ID]**: [Decision Title] - [Urgency]

### Decision Summary
- **Total Decisions**: [Count]
- **This Week**: [Count]
- **Approved**: [Count]
- **Rejected**: [Count]
- **Deferred**: [Count]
```

**Update Frequency**: Real-time (each new decision)

---

### 5. Progress Tracker (`progress-tracker.md`)
**Purpose**: Track progress of all active workflows

**Display Format**:
```markdown
## Progress Tracker

### Active Workflows

#### [Workflow 1]: [Feature Name]
**Stage**: [Current workflow stage]
**Progress**: ████████░░ 60%
**Started**: [Date/Time]
**Estimated Completion**: [Date/Time]
**Agents Involved**: [List of agents]

#### [Workflow 2]: [Bug Fix]
**Stage**: [Current workflow stage]
**Progress**: ███████████ 80%
**Started**: [Date/Time]
**Estimated Completion**: [Date/Time]
**Agents Involved**: [List of agents]

### Completed Workflows
- **[Workflow 1]**: Completed on [Date] - [Duration]
- **[Workflow 2]**: Completed on [Date] - [Duration]
```

**Update Frequency**: Every 1 minute or on progress change

---

## Real-Time Updates

### Dashboard Update Triggers
Dashboard should update when:
1. **Agent Communication**: Any agent communicates with Orchestrator
2. **User Decision**: User makes a decision
3. **Workflow Stage Change**: Workflow moves to next stage
4. **Agent Status Change**: Agent starts, stops, or is blocked
5. **Error or Issue**: Error or blocker is identified
6. **Timer Triggers**: Periodic updates (every 30-60 seconds)

### Update Process
1. **Trigger Occurs**: Event that triggers update
2. **Gather Data**: Collect current state information
3. **Update Dashboard**: Refresh dashboard with new data
4. **Log Update**: Record dashboard update in update log
5. **Notify User**: Visual indicator that dashboard updated

---

## Communication Logging

### Log Location
All communications are logged to: `.claude/logs/agent-communication-log.md`

### Log Entry Format
```markdown
## [TIMESTAMP] [Agent A] → [Agent B]

**Type**: [Task/Deliverable/Status Update/Question/Decision]
**Workflow**: [Feature/Bugfix/Refactor Flow]
**Stage**: [Current workflow stage]

### Content
[The actual communication content]

### Status
[Complete/In Progress/Blocked/Pending Decision]

### Files Referenced
[List of files mentioned in communication]

### Related Decisions
[Any related decision IDs]

### Next Expected
[What happens next in the workflow]
```

### Log Management
- **Append Only**: New entries are appended, existing entries not modified
- **Automatic Timestamps**: Each entry has timestamp
- **Immutable**: Log entries are never changed or deleted
- **Searchable**: Can search by agent, time, content

---

## User Access and Controls

### Viewing Options
User can:
1. **View All Communications**: See everything that's happening
2. **Filter by Agent**: Focus on specific agent's communications
3. **Filter by Workflow**: See communications for specific workflow
4. **Filter by Time**: View recent or custom time range
5. **Search**: Search for specific content or keywords

### Dashboard Controls
User can:
1. **Refresh Dashboard**: Manually trigger dashboard update
2. **Pause Updates**: Temporarily pause real-time updates
3. **Resume Updates**: Resume real-time updates after pause
4. **Change Update Frequency**: Adjust how often dashboard updates
5. **Export Logs**: Download communication logs

---

## Visibility Levels

### Level 1: Basic Visibility
**What User Sees**:
- Agent status (working/idle/blocked)
- Current workflow stage
- Pending approvals needed
- High-level progress

**Update Frequency**: Every 1 minute

---

### Level 2: Standard Visibility
**What User Sees**:
- Everything from Level 1
- Agent tasks and progress
- Communication summaries (not full content)
- Decision history
- Recent deliverables

**Update Frequency**: Every 30 seconds

---

### Level 3: Full Visibility (Default)
**What User Sees**:
- Everything from Level 2
- Full communication content
- Real-time communication log
- Detailed progress tracking
- All agent activities

**Update Frequency**: Real-time (on every event)

---

## Communication Transparency Principles

### Principle 1: No Hidden Communications
- All agent communications are visible
- No secret or private communications
- All decisions are logged
- All issues are reported

### Principle 2: Complete Context
- User sees full communication content
- Context is preserved and not lost
- Communication history is maintained
- Related communications are linked

### Principle 3: Real-Time Awareness
- User sees updates as they happen
- No delayed or batched updates
- Current state is always visible
- Agent status is accurate

### Principle 4: Actionable Information
- User can make informed decisions
- Clear approval/rejection options
- Impact of decisions is shown
- Next steps are recommended

---

## Performance Considerations

### Dashboard Performance
- **Update Frequency**: Balance real-time updates with performance
- **Data Volume**: Don't overwhelm user with too much data
- **Visual Indicators**: Use color, icons, status badges
- **Lazy Loading**: Load details on demand

### Log Management
- **Log Rotation**: Keep logs manageable (e.g., last 1000 entries)
- **Log Archiving**: Archive old logs periodically
- **Search Indexing**: Maintain search index for quick lookups

---

## Privacy and Security

### What's Visible
- Agent communications
- Task descriptions and progress
- Deliverables and results
- Decisions and approvals
- Error messages and issues

### What's Not Visible
- Agent internal reasoning (unless shared)
- Confidential data (unless project-related)
- System commands and internals
- Other users' activities

### Security Controls
- **Access Control**: Only authorized users can view
- **Audit Trail**: Track who viewed communications when
- **Data Protection**: Sensitive data is redacted if needed

---

## User Interface Guide

### How to Use Dashboard
1. **Open Dashboard**: View main dashboard for overview
2. **Check Status**: Review agent status and active workflows
3. **Review Pending**: Check for decisions or approvals needed
4. **View Communications**: Use communication viewer for details
5. **Track Progress**: Monitor progress of active workflows
6. **Make Decisions**: Approve or reject pending items
7. **Take Actions**: Follow recommended next steps

### Navigation
- **Main Dashboard**: Click on dashboard link
- **Communication Log**: Click on communications link
- **Agent Status**: Click on agent status link
- **Decision Log**: Click on decisions link
- **Progress Tracker**: Click on progress link

---

*Communication Visibility Guide - Providing Full Transparency of Agent Activities*
