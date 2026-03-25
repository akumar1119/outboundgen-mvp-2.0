# Rules Index
This file is intentionally minimal.
Rules files in .claude/rules/ are loaded JIT by agents only.
Do not load files from this index at startup.

## Available rule categories (load only when task requires):
- .claude/rules/base/ — architecture, API contracts, component patterns, auth, state, testing
- .claude/rules/agents/ — individual agent specifications
- .claude/rules/communication/ — handoff and coordination protocols
- .claude/rules/framework/ — governance and operational procedures
- .claude/rules/reference/ — decision tracking, context management
