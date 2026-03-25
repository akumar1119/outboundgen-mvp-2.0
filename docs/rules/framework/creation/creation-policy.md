# Agent Creation Policy

## Purpose
This policy defines controlled agent creation to prevent uncontrolled agent proliferation while allowing necessary capability expansion. Agent creation is permitted only when a genuine capability gap exists.

## Core Principle

**Dynamic agent creation is allowed but strictly controlled.**

New agents may only be created when existing agents cannot fulfill a required capability.

## Creation Conditions

A new agent may only be created if ALL of the following conditions are true:

### Condition 1: No Existing Agent Capability
- No existing registered agent can perform the task
- The task falls outside the scope of all current agent responsibilities
- The AGENT_CAPABILITY_MATRIX.md does not map the task to any agent

### Condition 2: No Multi-Agent Solution
- The task cannot be solved by combining existing agents
- Sequential or parallel work of existing agents cannot accomplish the task
- No existing agent combination provides the required capability

### Condition 3: Capability Gap Documentation
- Jarvis (the orchestrator) must document the capability gap
- Documentation must include:
  - Task that cannot be accomplished
  - Why existing agents cannot perform it
  - Why agent combination cannot solve it
  - Business impact of the capability gap

### Condition 4: Registry Addition
- The new agent must be added to AGENT_REGISTRY.md before use
- New agent must have complete definition:
  - Agent name and role
  - Clear responsibilities
  - Explicit forbidden actions
  - Delegation source (always Jarvis)
  - Delegation targets (always Jarvis)

## Agent Creation Process

### Phase 1: Capability Gap Analysis

**Performed by Jarvis**

1. **Analyze Task Requirements**
   - Break down what needs to be accomplished
   - Identify technical requirements and constraints
   - Determine expected deliverables

2. **Consult Agent Registry**
   - Review AGENT_REGISTRY.md for all valid agents
   - Check each agent's responsibilities and capabilities
   - Identify if any agent can perform the task

3. **Consult Capability Matrix**
   - Review AGENT_CAPABILITY_MATRIX.md
   - Check if task maps to existing agent
   - Identify if agent combination could work

4. **Evaluate Multi-Agent Solutions**
   - Consider if sequential agent work could solve it
   - Consider if parallel agent collaboration could solve it
   - Assess if existing agents could be temporarily extended

### Phase 2: Capability Gap Confirmation

**If gap exists, Jarvis must:**

1. **Document the Gap**
   ```markdown
   ## Capability Gap Analysis

   **Date**: [YYYY-MM-DD HH:MM:SS]
   **Analyzed By**: Jarvis (Orchestrator)

   ### Task That Cannot Be Accomplished
   [Detailed description of task]

   ### Why Existing Agents Cannot Perform It
   - [Agent 1]: Reason this agent cannot perform the task
   - [Agent 2]: Reason this agent cannot perform the task
   - [Agent N]: Reason this agent cannot perform the task

   ### Why Agent Combination Cannot Solve It
   - [Combination 1]: Why this doesn't work
   - [Combination 2]: Why this doesn't work
   - [Combination N]: Why this doesn't work

   ### Business Impact
   - What functionality is blocked
   - What projects are affected
   - Priority level of the gap
   ```

2. **Propose Solution Approach**
   - Recommend creating a new agent
   - Define the new agent's role and responsibilities
   - Specify what the new agent can do that existing ones cannot

3. **Present to CTO**
   - Present capability gap analysis
   - Recommend new agent creation
   - Request approval to proceed

### Phase 3: Agent Proposal

**If CTO approves capability gap analysis, Jarvis must:**

1. **Create Agent Definition**
   - Define agent name and role
   - List clear responsibilities
   - Specify forbidden actions
   - Set delegation source as Jarvis
   - Set delegation target as Jarvis

2. **Update Agent Registry**
   - Add new agent to AGENT_REGISTRY.md
   - Ensure complete agent definition
   - Maintain Marvel theme consistency

3. **Update Capability Matrix**
   - Map new agent capabilities to AGENT_CAPABILITY_MATRIX.md
   - Define what tasks the new agent handles
   - Ensure no overlap conflicts

4. **Update Onboarding**
   - If needed, update AGENT_ONBOARDING.md with new agent context
   - Add role-specific context file requirements

### Phase 4: Delegation Authorization

**Once registered, the new agent is:**

1. **Authorized for Use**
   - Jarvis can now delegate tasks to the new agent
   - New agent follows standard workflow protocols
   - New agent must respect all framework rules

2. **Integrated into Workflows**
   - Update relevant workflow definitions if needed
   - Add to handoff checklists if applicable
   - Update dashboard monitoring to include new agent

## Creation Constraints

### Only Jarvis May Propose
- ❌ Agents may never propose or create new agents
- ❌ Only Jarvis (orchestrator) may identify capability gaps
- ❌ Only Jarvis may request new agent creation

### No Self-Creation
- ❌ Agents may never create other agents
- ❌ No agent spawning during execution
- ❌ No agent replication or duplication

### Complete Definition Required
- ✅ New agents must have clearly defined responsibilities
- ✅ New agents must have explicit forbidden actions
- ✅ New agents must follow Marvel naming convention
- ✅ New agents must specify delegation rules

### Registry Prerequisite
- ✅ Agents must be added to AGENT_REGISTRY.md before first use
- ✅ Agents must be added to AGENT_CAPABILITY_MATRIX.md before delegation
- ❌ Unregistered agents may never receive tasks

## Examples of Valid vs Invalid Agent Creation

### Valid Agent Creation Example

**Scenario**: Need specialized Kubernetes deployment automation

**Analysis**:
1. Friday (Backend Dev) - Can implement but not specialized for K8s
2. Existing agents can implement but lack K8s expertise
3. Business needs reliable, automated K8s deployments
4. Multi-agent combination would be inefficient

**Result**: ✅ Valid to create "Hulk (Deployment Specialist)" agent

### Invalid Agent Creation Example

**Scenario**: Need to implement a simple login form

**Analysis**:
1. Vision (Designer) - Can design the form UI
2. Spiderman (Frontend Dev) - Can implement the form
3. Iron Man (Architect) - Can plan the integration
4. Existing agents can accomplish this task

**Result**: ❌ Invalid to create new agent - use existing Spiderman + Vision

## Emergency Agent Creation

**In Critical Situations**:

If a critical blocker requires immediate action and existing agents cannot help:

1. **Jarvis Documents Emergency**
   - Explain why immediate agent creation is necessary
   - Show why existing agents cannot help
   - Demonstrate business criticality

2. **Jarvis Proposes Temporary Agent**
   - Define temporary, focused scope
   - Set expiration date or conditions
   - Temporary agent must be registered

3. **CTO Approval Required**
   - Emergency creation requires explicit CTO approval
   - Regular agent creation process still required for permanent agent

## Monitoring and Review

### Agent Usage Tracking
- Track how often new agents are used
- Monitor if new agents fill genuine gaps
- Review if existing agents could have handled tasks

### Periodic Registry Review
- Quarterly review of AGENT_REGISTRY.md
- Identify agents that are rarely used
- Consider if agents can be consolidated
- Remove agents that no longer provide value

### Capability Gap Analysis Review
- Review documented capability gaps
- Validate that new agents filled intended gaps
- Identify if new gaps have emerged

## Framework Stability

This policy maintains framework stability by:

- **Preventing Agent Proliferation**: Strict conditions prevent unnecessary agents
- **Ensuring Quality**: Complete definitions required before agent use
- **Maintaining Consistency**: Marvel theme and workflow compliance required
- **Enforcing Accountability**: Only Jarvis can propose, CTO must approve
- **Preserving Structure**: New agents integrate into existing workflows

---

*Agent Creation Policy - Controlled agent creation with capability gap validation*
