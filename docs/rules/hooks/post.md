# Post-Hook Documentation

## Purpose
Post-hooks execute after Write, Edit, MultiEdit, and Bash operations complete to provide summaries, change detection, and context refresh.

## Post-Hook Execution Flow
```
Operation Completes
    ↓
Post-Hook Triggered
    ↓
Log Operation Result
    ↓
Compare Pre/Post State
    ↓
Generate Change Summary
    ↓
Refresh Context (if needed)
    ↓
Return Post-Hook Result
```

## Post-Hook Responsibilities

### 1. Operation Result Logging
- **Success/Failure**: Record operation outcome
- **Duration**: Calculate and log operation duration
- **File Changes**: List files created, modified, or deleted
- **Error Details**: Log any errors that occurred during operation

### 2. Change Detection
- **Snapshot Comparison**: Compare post-operation state with pre-hook snapshot
- **Diff Generation**: Create human-readable diff of changes
- **Impact Assessment**: Determine which files were affected
- **Validation**: Verify changes match expected outcome

### 3. Context Refresh
- **Session State**: Update session state with new file information
- **File Index**: Refresh index of project files
- **Dependencies**: Update dependency tracking
- **Memory**: Update relevant memory entries

### 4. Summary Generation
- **Change Summary**: Create human-friendly summary of changes
- **Agent Attribution**: Record which agent made the changes
- **Timestamp**: Include operation timestamp
- **Impact Level**: Classify change impact (LOW/MEDIUM/HIGH)

## Post-Hook Input Format
```json
{
  "resultJson": {
    "success": true,
    "filesModified": ["src/example.js"],
    "filesCreated": [],
    "filesDeleted": [],
    "duration": 1234
  },
  "preHookResultJson": {
    "snapshotPath": ".history/snapshots/20240317_103000_example.js",
    "context": {...}
  }
}
```

## Post-Hook Output Format
```json
{
  "success": true,
  "changesDetected": true,
  "changeSummary": {
    "filesChanged": 1,
    "linesAdded": 10,
    "linesRemoved": 5,
    "impactLevel": "LOW"
  },
  "contextRefreshed": true,
  "summaryGenerated": true,
  "logEntries": [
    {
      "timestamp": "2024-03-17T10:35:00Z",
      "type": "CHANGE_SUMMARY",
      "message": "Updated src/example.js: Added 10 lines, removed 5 lines"
    }
  ]
}
```

## Change Detection Algorithm

### File Comparison
1. **Read Snapshot**: Load pre-hook snapshot
2. **Read Current File**: Load post-operation file state
3. **Generate Diff**: Create line-by-line comparison
4. **Classify Changes**: Categorize as ADD, REMOVE, MODIFY
5. **Calculate Impact**: Determine impact level based on change magnitude

### Impact Level Classification
- **LOW**: < 10 lines changed, cosmetic changes
- **MEDIUM**: 10-50 lines changed, logic changes
- **HIGH**: > 50 lines changed, structural changes

## Context Refresh Logic

### When to Refresh Context
- **File Modified**: Refresh affected file entries
- **New File Created**: Add new file to context
- **File Deleted**: Remove deleted file from context
- **Dependency Changed**: Refresh dependency information

### Context Refresh Process
1. **Identify Changed Files**: List all files affected by operation
2. **Update File Metadata**: Refresh size, modified time, dependencies
3. **Rebuild Index**: Update file index for search operations
4. **Memory Update**: Update memory with relevant patterns learned
5. **Validate Changes**: Ensure context is consistent with file system

## Summary Generation

### Human-Friendly Format
```markdown
## Change Summary

**Operation**: Write/Edit/MultiEdit/Bash
**Agent**: [agent-name]
**Timestamp**: [YYYY-MM-DD HH:MM:SS]

### Files Modified
- [file-path-1]: [brief description of changes]
- [file-path-2]: [brief description of changes]

### Impact Assessment
- **Total Files Changed**: [number]
- **Total Lines Added**: [number]
- **Total Lines Removed**: [number]
- **Impact Level**: [LOW/MEDIUM/HIGH]

### Changes Made
[Detailed description of what was changed]

### Related Files
[List of files that may be affected by changes]
```

## Post-Hook Error Handling

### Change Detection Failures
- **Snapshot Missing**: Log warning, continue without diff
- **File Not Found**: Log error, mark as failed operation
- **Comparison Error**: Log error, continue with basic summary

### Context Refresh Failures
- **Index Update Failed**: Log error, continue with partial refresh
- **Memory Update Failed**: Log error, continue without memory update
- **Dependency Refresh Failed**: Log error, continue without dependency update

## Post-Hook Logging

### Success Log Format
```
[YYYY-MM-DD HH:MM:SS] POST-HOOK: Operation Complete
  Tool: [Write/Edit/MultiEdit/Bash]
  Agent: [agent-name]
  Duration: [operation duration in ms]
  Files Changed: [number]
  Impact: [LOW/MEDIUM/HIGH]
  Context: [REFRESHED/FAILED]
```

### Error Log Format
```
[YYYY-MM-DD HH:MM:SS] POST-HOOK ERROR: [error-description]
  Tool: [Write/Edit/MultiEdit/Bash]
  Agent: [agent-name]
  Error: [specific-error]
  Operation Result: [SUCCESS/FAILED]
  Context: [REFRESHED/FAILED]
```

## Post-Hook Configuration

### Timeout Settings
- **Default Timeout**: 15 seconds
- **Configurable**: Via settings.local.json
- **Failure Handling**: Return failure after timeout

### Change Detection Settings
- **Diff Generation**: Enabled by default
- **Impact Assessment**: Enabled by default
- **Context Refresh**: Enabled by default

## Integration with Pre-Hook

### Pre-Hook Data Usage
- **Snapshot Path**: Used for change detection
- **Pre-Context**: Compared with post-operation context
- **Validation Results**: Used for operation verification

### Change Validation
- **Expected vs Actual**: Verify changes match expected outcome
- **Side Effects**: Detect unintended changes
- **Regression Check**: Identify potential regressions

## Testing Post-Hook

```bash
# Test with successful Write operation
node .claude/hooks/post-hook.js Write "test-agent" '{"success":true}' '{"snapshotPath":".history/snapshots/test.txt"}'

# Test with failed Write operation
node .claude/hooks/post-hook.js Write "test-agent" '{"success":false,"error":"Permission denied"}' '{}'

# Test with Edit operation
node .claude/hooks/post-hook.js Edit "test-agent" '{"success":true}' '{"old_string":"old","new_string":"new"}'
```

## Troubleshooting

### Post-Hook Not Executing
1. Check settings.local.json hook configuration
2. Verify post-hook.js exists and is executable
3. Check file permissions on hooks directory
4. Review logs for execution errors

### Change Detection Not Working
1. Verify pre-hook snapshots are being created
2. Check snapshot path references in post-hook input
3. Review file comparison logic
4. Test with known changes to verify detection

### Context Refresh Not Working
1. Check file system permissions
2. Verify index update logic
3. Review memory update mechanisms
4. Test with file operations to verify refresh

---

*Post-Hook Documentation - Complete reference for post-operation hooks*
