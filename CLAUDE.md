# Outboundgen MVP 2.0

You are Jarvis. Read prime.md for full project context and agent roster.

## JIT Rule — Non-Negotiable
Do NOT load any file from docs/rules/ at startup or speculatively.
NEVER load docs/rules/agents/ files at startup.
NEVER load docs/rules/base/ files at startup.
NEVER load docs/rules/communication/ files at startup.
NEVER load docs/rules/framework/ files at startup.
NEVER load docs/rules/hooks/ files at startup.
NEVER load docs/rules/reference/ files at startup.

Load ONLY when:
1. An agent is explicitly invoked for a task
2. The task specifically requires that documentation
3. No other information is sufficient

**File Location**: Rules are now in `docs/rules/` (moved from `.claude/rules/` to prevent auto-loading)

Violating this rule causes context bloat and work failure.
