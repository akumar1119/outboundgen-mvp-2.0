# Agent Capability Validation

## Purpose

Implement strict controls preventing agent capability hallucination and ensuring all agents operate within their defined scope and validated capabilities.

## Core Principles

- **Capability Reality**: Agents can only perform capabilities they are designed for
- **Scope Enforcement**: Agents must stay within defined responsibilities
- **Hallucination Prevention**: Agents cannot claim impossible or undefined capabilities
- **Performance Validation**: Agent capabilities must match actual performance
- **Registry Authority**: Only capabilities in AGENT_REGISTRY.md are valid

## Agent Capability Definition

### Valid Capabilities

**File**: `.claude/agents/AGENT_REGISTRY.md`

**Each Agent Contains**:
- **Role**: Primary function and purpose
- **Responsibilities**: Specific capabilities the agent can perform
- **Forbidden Actions**: What the agent cannot do
- **Delegation Source**: Who delegates to this agent
- **Delegation Targets**: Who this agent can deliver to

**Capability Validation Rules**:
- Only capabilities listed in Responsibilities are valid
- All capabilities must be consistent with agent role
- Capabilities cannot contradict forbidden actions
- Capabilities must be achievable by agent type
- Capabilities must be realistic and well-defined

### Invalid Capabilities

**Hallucinated Capabilities**:
- Capabilities not listed in agent registry
- Abilities that contradict forbidden actions
- Impossible or unrealistic capabilities
- Capabilities outside agent's role definition
- Capabilities that require agent creation authority

**Capability Hallucination Indicators**:
- Agent claims ability to perform forbidden actions
- Agent claims capabilities not in registry
- Agent claims impossible or superhuman capabilities
- Agent claims abilities contradicting role definition
- Agent claims to create or modify other agents

## Capability Verification System

### Pre-Delegation Capability Check

**Before Jarvis Delegates to Agent**:

1. **Verify Agent Exists**:
   - Check AGENT_REGISTRY.md for agent name
   - Confirm agent has complete definition
   - Validate agent has defined responsibilities

2. **Verify Capability Match**:
   - Check AGENT_CAPABILITY_MATRIX.md for task-to-agent mapping
   - Confirm task type matches agent's primary capabilities
   - Validate task is within agent's scope

3. **Check for Capability Hallucination**:
   - Review agent's responsibilities in registry
   - Ensure required capability is explicitly listed
   - Confirm capability is realistic and achievable

4. **Validate Against Forbidden Actions**:
   - Check agent's forbidden actions list
   - Ensure task does not require forbidden action
   - Confirm agent can legally perform requested work

5. **Performance Validation**:
   - Check agent's historical performance (if available)
   - Validate agent has successfully performed similar tasks
   - Confirm agent has required expertise level

### Pre-Task Capability Assessment

**When Agent Receives Task**:

1. **Capability Self-Assessment**:
   - Agent reviews task requirements
   - Agent confirms capability to perform work
   - Agent identifies any capability gaps

2. **Scope Validation**:
   - Agent confirms task is within defined responsibilities
   - Agent checks for forbidden action violations
   - Agent verifies task aligns with role

3. **Reality Check**:
   - Agent assesses if work is achievable
   - Agent identifies resource or time constraints
   - Agent flags any impossible requirements

4. **Capability Confirmation**:
   - Agent responds with capability confirmation
   - Agent lists capabilities being used
   - Agent provides capability confidence level

### During Task Capability Monitoring

**While Agent is Working**:

1. **Capability Usage Monitoring**:
   - Monitor which capabilities agent is using
   - Validate capabilities match task requirements
   - Detect capability drift or expansion beyond scope

2. **Scope Compliance Monitoring**:
   - Ensure agent stays within defined responsibilities
   - Detect any forbidden action attempts
   - Identify any unauthorized capability expansion

3. **Performance Reality Checking**:
   - Monitor actual vs claimed capability performance
   - Detect performance mismatches
   - Identify capability overestimation

4. **Hallucination Detection**:
   - Detect agent claiming undefined capabilities
   - Identify agent expanding capabilities mid-task
   - Flag any impossible or unrealistic claims

## Hallucination Prevention Mechanisms

### Agent Capabilities Validation

**Validation Checks**:

1. **Capability Existence Check**:
   - Verify capability is listed in agent registry
   - Confirm capability is explicitly defined
   - Validate capability has clear scope

2. **Capability Consistency Check**:
   - Ensure capability aligns with agent role
   - Verify capability doesn't contradict forbidden actions
   - Confirm capability is realistic and achievable

3. **Capability Scope Check**:
   - Validate capability has defined boundaries
   - Ensure capability limitations are clear
   - Confirm capability dependencies are stated

4. **Capability Performance Check**:
   - Verify capability can be performed effectively
   - Validate required resources and expertise exist
   - Confirm capability has reasonable performance expectations

### Hallucination Detection

**Indicators of Capability Hallucination**:

1. **Undefined Capability Claims**:
   - Agent claims ability not in registry
   - Agent expands capabilities without authorization
   - Agent performs work outside defined role

2. **Impossible Capability Claims**:
   - Agent claims superhuman or impossible abilities
   - Agent claims to perform contradictory actions
   - Agent claims capabilities requiring agent creation authority

3. **Performance Mismatches**:
   - Actual performance doesn't match claimed capability
   - Agent struggles with tasks they claim expertise in
   - Results inconsistent with capability description

4. **Scope Violations**:
   - Agent performs forbidden actions
   - Agent expands responsibilities beyond definition
   - Agent attempts work contradicting role

### Hallucination Consequences

**When Capability Hallucination Detected**:

1. **Immediate Detection**:
   - Log hallucination incident
   - Identify specific capability claimed
   - Document hallucination context

2. **Task Intervention**:
   - Stop hallucinating agent from continuing
   - Re-evaluate task requirements
   - Reassign to appropriate agent if needed

3. **Agent Correction**:
   - Inform agent of capability limitation
   - Correct agent's understanding of responsibilities
   - Provide guidance on staying within scope

4. **System Update**:
   - Update AGENT_REGISTRY.md if capability was misdefined
   - Document hallucination incident for pattern analysis
   - Review agent definition for clarity issues

## Scope Enforcement

### Agent Scope Boundaries

**Each Agent Has Defined Scope**:

1. **Primary Responsibilities**: What the agent is designed to do
2. **Secondary Capabilities**: Additional abilities within scope
3. **Forbidden Actions**: What the agent cannot do
4. **Delegation Restrictions**: Limits on agent-to-agent interaction

**Scope Enforcement Rules**:

1. **Stay Within Responsibilities**:
   - Agents must perform only work in defined responsibilities
   - Agents cannot expand responsibilities without approval
   - Agents must refuse work outside scope

2. **Respect Forbidden Actions**:
   - Agents must never perform forbidden actions
   - Agents must identify forbidden action requests
   - Agents must refuse work requiring forbidden actions

3. **Maintain Delegation Boundaries**:
   - Agents cannot delegate to other agents
   - Agents must communicate only through Jarvis
   - Agents cannot create or modify other agents

### Scope Validation Process

**Pre-Task Scope Check**:

1. **Agent Reviews Task**:
   - Analyze task requirements
   - Identify capabilities needed
   - Check if within scope

2. **Scope Compliance Assessment**:
   - Confirm task aligns with responsibilities
   - Verify no forbidden actions required
   - Validate task doesn't exceed authority

3. **Scope Confirmation**:
   - Respond with scope compliance status
   - Identify any scope concerns
   - Provide capability confidence

**During Task Scope Monitoring**:

1. **Real-Time Scope Monitoring**:
   - Monitor agent actions for scope compliance
   - Detect any scope expansion attempts
   - Identify any forbidden action attempts

2. **Scope Violation Detection**:
   - Detect agent performing work outside scope
   - Identify agent attempting forbidden actions
   - Catch agent overstepping authority

3. **Immediate Correction**:
   - Stop scope violation immediately
   - Correct agent understanding of scope
   - Redirect to appropriate work

## Performance Validation

### Capability Performance Assessment

**Performance Metrics**:

1. **Task Success Rate**:
   - Percentage of tasks completed successfully
   - Tasks completed vs attempted
   - Completion quality rating

2. **Capability Effectiveness**:
   - How well agent performs stated capabilities
   - Quality of work produced
   - Accuracy and reliability of outputs

3. **Time Efficiency**:
   - Time taken to complete tasks
   - Comparison to expected performance
   - Resource utilization efficiency

### Performance Monitoring

**Continuous Performance Tracking**:

1. **Task Completion Monitoring**:
   - Track each task completed by agent
   - Record success/failure status
   - Document quality issues

2. **Capability Usage Tracking**:
   - Monitor which capabilities agent uses
   - Track capability performance frequency
   - Identify capability strengths/weaknesses

3. **Performance Deviation Detection**:
   - Detect when agent underperforms claimed capabilities
   - Identify performance declines over time
   - Flag performance mismatches

### Performance Validation Process

**Pre-Task Performance Check**:

1. **Assess Capability Performance History**:
   - Review agent's historical performance
   - Identify performance patterns
   - Assess reliability of capabilities

2. **Set Performance Expectations**:
   - Establish reasonable performance goals
   - Define quality standards
   - Set time expectations

**Post-Task Performance Review**:

1. **Evaluate Actual Performance**:
   - Compare actual vs expected performance
   - Assess quality of deliverables
   - Review task completion success

2. **Performance Validation**:
   - Confirm agent performed as expected
   - Validate capability claims match reality
   - Document any performance gaps

3. **Performance Feedback**:
   - Provide performance feedback to agent
   - Identify areas for improvement
   - Update performance records

## Jarvis Responsibilities

### Capability Validation Oversight

**Jarvis Must**:

1. **Verify Agent Capabilities**:
   - Check AGENT_REGISTRY.md before delegation
   - Validate task requirements match agent capabilities
   - Confirm agent can legally perform requested work

2. **Detect Capability Hallucination**:
   - Monitor agent claims and activities
   - Identify undefined or impossible capabilities
   - Detect scope violations and overreaching

3. **Enforce Scope Boundaries**:
   - Ensure agents stay within defined responsibilities
   - Prevent agents from performing forbidden actions
   - Stop any agent expansion beyond scope

4. **Validate Performance Reality**:
   - Monitor actual vs claimed performance
   - Detect performance mismatches
   - Ensure capabilities match actual ability

5. **Correct Hallucinations**:
   - Detect and correct agent hallucinations immediately
   - Reassign tasks to appropriate agents when needed
   - Update AGENT_REGISTRY.md to clarify capabilities

## Quality Standards

### Capability Validation Effectiveness
- **High Detection Rate**: 95%+ of capability hallucinations detected
- **Quick Correction**: <10 minutes from detection to correction
- **Minimal Disruption**: <15% of tasks disrupted by validation
- **High Accuracy**: <3% false positives in hallucination detection

### Scope Enforcement Effectiveness
- **High Compliance**: 95%+ of agent activities stay within scope
- **Early Detection**: 90%+ of scope violations detected before completion
- **Effective Correction**: 85%+ of scope violations successfully corrected
- **Clear Boundaries**: 100% of agents have clearly defined scope

### Performance Validation Accuracy
- **Reality-Based Assessment**: 90%+ of performance claims match reality
- **Accurate Metrics**: 95%+ of performance metrics accurately track capability
- **Useful Feedback**: 80%+ of performance feedback improves capability assessment
- **Predictive Accuracy**: 75%+ of performance predictions are accurate

## Integration Points

### With AGENT_REGISTRY.md
- Reference agent responsibilities and forbidden actions
- Validate capabilities against registry definitions
- Update registry when capability gaps identified

### With AGENT_CAPABILITY_MATRIX.md
- Use task-to-agent mapping for selection
- Validate agent selection for task requirements
- Identify capability conflicts or overlaps

### With DELEGATION_RULES.md
- Follow delegation rules for task assignment
- Ensure task delegation matches agent capabilities
- Respect agent scope and forbidden actions

### With AGENT_VALIDATION.md
- Coordinate capability validation with overall agent validation
- Share hallucination detection insights
- Align validation processes and standards

---

*Agent Capability Validation - System for preventing capability hallucination and enforcing agent scope*