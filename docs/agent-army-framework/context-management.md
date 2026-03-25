# Context Management System

## Purpose
Prevent context overflow and optimize context usage for complex, long-running workflows while maintaining framework simplicity.

## Core Principles
- **Budget-Based**: Allocate and enforce context budgets per task phase
- **Prioritization**: Ensure critical information always fits in context
- **Compression**: Reduce context size through summarization
- **Monitoring**: Detect and prevent context overflow proactively
- **Simplicity**: Maintain ease of use without excessive complexity

## Context Size Limits

### Per-Agent Limits
- **Maximum Context Size**: 40,000 characters per agent task
- **Maximum Handoff Context**: 25,000 characters between agents
- **Maximum Total System Context**: 150,000 characters across all agents
- **Maximum Concurrent Tasks**: 5 tasks with full context each

### Context Budgeting by Task Phase

### Planning Phase
- **Budget**: 15,000 characters total
- **Allocation**: 10,000 for analysis, 5,000 for architecture/design
- **Monitoring**: Warn at 80% usage, block at 90% usage

### Design Phase
- **Budget**: 20,000 characters total
- **Allocation**: 12,000 for design, 8,000 for specifications
- **Monitoring**: Warn at 75% usage, block at 85% usage

### Implementation Phase
- **Budget**: 35,000 characters total
- **Allocation**: 25,000 for implementation, 10,000 for testing
- **Monitoring**: Warn at 70% usage, block at 80% usage

### Testing & Review Phase
- **Budget**: 30,000 characters total
- **Allocation**: 20,000 for testing/review, 10,000 for deliverables
- **Monitoring**: Warn at 75% usage, block at 85% usage

## Context Optimization

### Compression Strategies

### Pre-Handoff Compression
- **Summarize Previous Outputs**: Create executive summaries of previous agent work
- **Key Information Extraction**: Extract only critical data points, not full details
- **Pattern Recognition**: Identify and compress repeated patterns
- **Remove Redundancy**: Eliminate duplicate information across handoffs

### During Task Execution
- **Progressive Summarization**: Periodically summarize work-in-progress
- **Hierarchical Information**: Use structured formats instead of verbose descriptions
- **Template-Based Responses**: Use templates for routine communications

### Automatic Compression
- **Token Counting**: Track token usage in real-time
- **Context Pruning**: Remove least important information when approaching limits
- **Structured Formats**: Use JSON, tables, or lists instead of prose

### Post-Handoff Cleanup
- **Detail Restoration**: Expand summaries when full detail needed
- **Archival**: Store compressed versions and original data
- **Invalidation Management**: Mark stale context for refresh

## Context Prioritization

### Priority Levels

### CRITICAL Priority
- **Must Include**: Task requirements, architectural decisions, security considerations
- **Never Drop**: Essential for task completion and framework integrity
- **Examples**: User instructions, CTO decisions, critical technical details

### HIGH Priority
- **Must Include**: Agent capabilities, implementation specifications, test results
- **Never Drop**: Important for quality and correctness but can be summarized if needed
- **Examples**: Implementation approaches, code patterns, test cases

### MEDIUM Priority
- **Should Include**: Progress updates, status information, minor decisions
- **Drop If Needed**: Can be summarized or compressed if space constrained
- **Examples**: Agent updates, milestone achievements, process improvements

### LOW Priority
- **May Include**: Supplementary information, examples, background details
- **First to Drop**: Can be omitted if context space constrained
- **Examples**: Supporting documentation, nice-to-have information, debug logs

### Dynamic Context Adjustment

### Usage Monitoring
- **Real-Time Tracking**: Monitor context usage during task execution
- **Budget Alerts**: Automatic alerts when approaching context limits
- **Phase Transition Management**: Reallocate budget between task phases

### Automatic Budget Enforcement
- **Hard Limits**: Block task execution when budget exceeded
- **Soft Limits**: Warn and allow continuation with context optimization
- **Budget Reclamation**: Reclaim unused budget when agents complete early

### Context Invalidation

### Stale Context Detection
- **Time-Based Invalidation**: Mark context as stale after 2 hours of non-use
- **Event-Based Invalidation**: Invalidate when significant changes occur
- **Agent-Based Invalidation**: Refresh context when agent capabilities change

### Refresh Mechanisms
- **Selective Refresh**: Only refresh changed portions, not entire context
- **Incremental Updates**: Update context with new information only
- **Version Management**: Track context versions for rollback capability

## Overflow Detection and Prevention

### Early Warning System
- **Warning Thresholds**: Alert at 80% of budget, critical at 90%
- **Prevention Actions**: Automatic context compression at warning thresholds
- **User Notification**: Jarvis must alert CTO to context pressure situations

### Recovery Procedures

### Context Overflow Response
- **Task Pause**: Suspend task execution and notify Jarvis
- **Emergency Compression**: Aggressive compression to regain context space
- **Context Reorganization**: Reprioritize and compress current context
- **Task Restart**: Restart task with optimized context if needed

### Rollback Procedures
- **Context Restoration**: Revert to last known good state
- **Partial Recovery**: Continue with available context if possible
- **Task Termination**: Terminate task if recovery impossible

## Jarvis Responsibilities

### Context Budget Enforcement
- **Allocate budgets**: Set context budgets for each task phase
- **Monitor usage**: Track context consumption in real-time
- **Enforce limits**: Block or compress when approaching limits
- **Alert CTO**: Notify of context pressure situations

### Context Optimization Commands
- **Trigger Compression**: Request summarization when context large
- **Adjust Priorities**: Reprioritize information based on remaining space
- **Emergency Actions**: Implement overflow recovery procedures when needed

### Dashboard Integration
- **Context Usage Display**: Show current context usage in dashboard
- **Budget Progress**: Visual context budget consumption by task
- **Alert Display**: Show context warnings and critical situations

## Quality Standards

### Context Management Effectiveness
- **Zero Overflow Rate**: No tasks fail due to context overflow
- **Efficient Communication**: All critical information fits within context limits
- **Quick Adaptation**: Context adjusts dynamically to changing requirements
- **Predictable Behavior**: Context usage patterns are consistent and measurable

---

*Context Management System - Comprehensive context budgeting, optimization, and overflow prevention*