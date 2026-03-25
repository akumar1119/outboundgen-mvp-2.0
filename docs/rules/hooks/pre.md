# Pre-Hook Documentation

## Purpose
Pre-hooks execute before Write, Edit, MultiEdit, and Bash operations to provide logging, snapshots, and validation.

## Pre-Hook Execution Flow
```
Operation Requested
    ↓
Pre-Hook Triggered
    ↓
Log Operation Start
    ↓
Create File Snapshot (if applicable)
    ↓
Validate Operation
    ↓
Return Pre-Hook Result
    ↓
Operation Executes
```

## Pre-Hook Responsibilities

### 1. Operation Logging
- **Timestamp**: Record when operation is initiated
- **Agent**: Log which agent is performing operation
- **Tool**: Record which tool is being used (Write, Edit, MultiEdit, Bash)
- **Arguments**: Log operation arguments (sanitized)
- **Context**: Include session context and file paths

### 2. File Snapshots
- **Before Modification**: Create snapshot of file before changes
- **Snapshot Location**: `.history/snapshots/[timestamp]_[filename]`
- **Compression**: Compress large files to save space
- **Metadata**: Include agent, operation, timestamp in snapshot metadata

### 3. Operation Validation
- **Permission Check**: Verify agent has permission for operation
- **File Existence**: Check target file exists (for Edit operations)
- **Path Validation**: Ensure file paths are within project scope
- **Safety Checks**: Prevent dangerous operations (rm -rf on critical files)

### 4. Context Preservation
- **Session State**: Capture current session state before operation
- **File Context**: Record related files and their state
- **Dependencies**: Note any dependencies that might be affected

## Pre-Hook Output Format
```json
{
  "success": true,
  "timestamp": "2024-03-17T10:30:00Z",
  "operation": "Write",
  "agent": "test-agent",
  "filePath": "src/example.js",
  "snapshotPath": ".history/snapshots/20240317_103000_example.js",
  "context": {
    "sessionState": "active",
    "relatedFiles": ["src/utils.js", "src/context.js"]
  },
  "validation": {
    "permissions": true,
    "fileExists": true,
    "pathValid": true,
    "safeOperation": true
  }
}
```

## Pre-Hook Error Handling

### Validation Failures
- **Missing Permissions**: Log error, return failure, block operation
- **Invalid Path**: Log error, return failure, block operation
- **Unsafe Operation**: Log error, return failure, block operation

### Snapshot Failures
- **File Not Found**: Log warning, continue without snapshot
- **Permission Denied**: Log error, return failure, block operation
- **Disk Full**: Log error, return failure, block operation

## Pre-Hook Logging

### Log Format
```
[YYYY-MM-DD HH:MM:SS] PRE-HOOK: Operation Started
  Tool: [Write/Edit/MultiEdit/Bash]
  Agent: [agent-name]
  File: [file-path]
  Snapshot: [snapshot-path or N/A]
  Validation: [PASSED/FAILED]
```

### Error Log Format
```
[YYYY-MM-DD HH:MM:SS] PRE-HOOK ERROR: [error-description]
  Tool: [Write/Edit/MultiEdit/Bash]
  Agent: [agent-name]
  Error: [specific-error]
  Action: [BLOCKED/CONTINUED]
```

## Pre-Hook Configuration

### Timeout Settings
- **Default Timeout**: 10 seconds
- **Configurable**: Via settings.local.json
- **Failure Handling**: Return failure after timeout

### Snapshot Settings
- **Enabled By Default**: Yes
- **Compress Large Files**: Files > 1MB
- **Retention**: 30 days

## Integration with Post-Hook
- **Pre-Hook Result**: Passed to post-hook as `preHookResultJson`
- **Snapshot Path**: Used by post-hook for change detection
- **Context State**: Compared with post-execution state

## Pre-Hook Best Practices
1. **Fast Execution**: Complete within timeout period
2. **Accurate Logging**: Record all relevant information
3. **Safe Snapshots**: Ensure snapshots are complete and valid
4. **Thorough Validation**: Check all security and permission constraints
5. **Clear Error Messages**: Provide actionable error descriptions

## Testing Pre-Hook
```bash
# Test with Write operation
node .claude/hooks/pre-hook.js Write "test-agent" '{"file_path":"test.txt"}'

# Test with Edit operation
node .claude/hooks/pre-hook.js Edit "test-agent" '{"file_path":"existing.txt","old_string":"old","new_string":"new"}'

# Test with Bash operation
node .claude/hooks/pre-hook.js Bash "test-agent" '{"command":"echo test"}'
```

## Troubleshooting

### Pre-Hook Not Executing
1. Check settings.local.json hook configuration
2. Verify pre-hook.js exists and is executable
3. Check file permissions on hooks directory
4. Review logs for execution errors

### Snapshot Creation Failing
1. Check disk space availability
2. Verify .history/snapshots/ directory permissions
3. Check file size limits
4. Review compression settings

### Validation Blocking Valid Operations
1. Review permission settings
2. Check path validation rules
3. Verify safe operation criteria
4. Update validation logic if needed

---

*Pre-Hook Documentation - Complete reference for pre-operation hooks*
