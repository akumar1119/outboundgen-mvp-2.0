# Hook System Documentation

## Purpose
This project uses comprehensive pre/post hooks for enhanced auditing, traceability, and context management.

## Hook Architecture
```
.claude/hooks/
├── pre-hook.js    # Pre-operation logging and snapshots
├── post-hook.js   # Post-operation summaries and context refresh
└── utils.js       # Common hook functions
```

## Configuration
Hooks are configured in `.claude/settings.local.json`:
- **PreToolUse**: Execute before Write, Edit, MultiEdit, Bash
- **PostToolUse**: Execute after Write, Edit, MultiEdit, Bash
- **Timeout**: Pre-hooks (10s), Post-hooks (15s)

## Automatic Hook Execution
- **Pre-Hooks**: Execute before file operations (Write, Edit, MultiEdit, Bash)
- **Post-Hooks**: Execute after operations complete
- **Logging**: Detailed operation tracking with timestamps and agent attribution
- **Snapshots**: Automatic file backups before modifications
- **Context**: Session state preservation and refresh

## Hook Features
- **File Change Tracking**: Automatic snapshot creation in `.history/snapshots/`
- **Audit Trail**: Comprehensive logging in `logs/hooks/`
- **Change Summaries**: Human-friendly operation summaries in `logs/change-summary.md`
- **Context Management**: Session state preservation and validation
- **Retention Policies**: 30-day automatic cleanup of old files

## Hook Files
- **Pre-Hook**: `.claude/hooks/pre-hook.js` - Pre-operation logging and snapshots
- **Post-Hook**: `.claude/hooks/post-hook.js` - Post-operation summaries and context refresh
- **Utilities**: `.claude/hooks/utils.js` - Common hook functions

## Security & Privacy
- **Sensitive Data Redaction**: Automatic redaction of passwords, tokens, secrets
- **Controlled Access**: File operations governed by Claude Code permissions
- **Local Processing**: No external network access required
- **Retention Management**: Automatic cleanup based on configurable policies

## Log Files
- `logs/hooks/pre-hook.log` - Pre-operation execution
- `logs/hooks/post-hook.log` - Post-operation execution
- `logs/change-summary.md` - Human-friendly change summaries
- `logs/hooks/pre-hook-errors.log` - Pre-hook errors
- `logs/hooks/post-hook-errors.log` - Post-hook errors

## Testing Hooks
```bash
# Test pre-hook functionality
node .claude/hooks/pre-hook.js Write "test-agent" '{"file_path":"test.txt"}'

# Test post-hook functionality
node .claude/hooks/post-hook.js Write "test-agent" '{"success":true}' '{}'
```

## Usage
Hooks execute automatically for all configured operations. No manual intervention required.

## Troubleshooting
- **Hook Not Executing**: Check settings.local.json configuration
- **Missing Logs**: Verify hooks/ directory permissions
- **Performance Issues**: Check timeout settings in configuration
- **Context Issues**: Review context refresh logic in post-hook

---

*Hook System Documentation - Complete reference for pre/post operation hooks*
