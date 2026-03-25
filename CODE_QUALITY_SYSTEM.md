# 🛡️ Preventing Code Corruption Across AI Sessions

## The Problem You Described

**Real Issues That Happen:**
- ❌ Code duplication (same function written 3 times)
- ❌ Corrupted files (incomplete edits, broken syntax)
- ❌ Garbage code (commented-out blocks, unused imports)
- ❌ Inconsistent styles (different agents, different approaches)
- ❌ Missing context (new agent doesn't know previous decisions)
- ❌ Broken imports (wrong file paths)

---

## ✅ Solution: Multi-Layer Quality Defense

### **Layer 1: Automated Quality Gate** ⭐ **MOST IMPORTANT**

After EVERY significant change, run:
```bash
npm run quality
```

**What it checks:**
- ✅ File integrity (critical files exist, not corrupted)
- ✅ Duplicate code detection
- ✅ Syntax issues (debugger statements, excessive console.log)
- ✅ Component quality (size, documentation)
- ✅ Garbage detection (commented-out code, unused imports)
- ✅ Store consistency (no dangerous mutations)
- ✅ Import organization

**Example output:**
```
🔍 OUTBOUNDGEN CODE QUALITY GATE
============================================================

✅ CHECK 1: File Integrity...
  ✅ src/App.jsx - OK
  ✅ src/components/SettingsPage.jsx - OK

⚠️  CHECK 2: Duplicate Code Detection...
  ⚠️  Import used 12 times: import { Button } from './ui/button.jsx'

✅ CHECK 3: Syntax & Structure Issues...
  ⚠️  src/components/SettingsPage.jsx - 47 console.log() calls

✅ CHECK 4: Component Quality...
  ⚠️  src/App.jsx - 1523 lines (consider splitting)

============================================================
📊 QUALITY CHECK SUMMARY
============================================================
  ❌ Critical Issues: 0
  ⚠️  Warnings: 3
  ℹ️  Info: 12

✅ QUALITY GATE PASSED WITH WARNINGS.
```

---

### **Layer 2: Pre-Commit Hooks (Automatic)**

Already set up via Husky! Before every git commit:
- Runs quality check
- Runs linter
- Formats code
- Runs E2E tests

**To commit code, you MUST pass:**
```bash
git add .
git commit -m "my changes"
# → Automatically runs npm run pre-commit
# → Blocks commit if quality fails
```

---

### **Layer 3: Code Review Skill (Systematic)**

After completing work, ALWAYS run:
```bash
/skill
```

Then select: **superpowers:code-reviewer**

This agent:
- ✅ Reviews your changes against the plan
- ✅ Checks for best practices
- ✅ Identifies potential issues
- ✅ Ensures consistency with codebase

---

### **Layer 4: Session Context Management**

**Before starting work, run:**
```bash
cat CLAUDE.md
cat prime.md
```

**After completing work, run:**
```bash
npm run quality
```

**If quality gate fails:**
1. Fix the issues
2. Run `npm run quality:fix` (auto-fixes most issues)
3. Run `npm run quality` again
4. Only commit when it passes

---

### **Layer 5: Documentation Standards**

**Every file MUST have:**
```javascript
/**
 * ComponentName - Brief description
 *
 * @param {type} prop - Description
 * @returns {type} Description
 *
 * @example
 * <ComponentName prop="value" />
 */
```

**Every complex function MUST have:**
```javascript
/**
 * functionName - What it does
 *
 * Context: Why this exists
 * Input: What it expects
 * Output: What it returns
 * Side effects: What it changes
 */
```

---

## 🚀 How to Use (Step-by-Step)

### **Before Making Changes:**
```bash
# 1. Run quality check to establish baseline
npm run quality

# 2. Make your changes
# (edit files...)
```

### **After Making Changes:**
```bash
# 3. Run quality check
npm run quality

# 4. If it fails, fix issues
npm run quality:fix

# 5. Run quality check again
npm run quality

# 6. Only commit when it passes
git add .
git commit -m "my changes"
# → Pre-commit hook runs automatically
```

---

## 🤖 For AI Agents (Instructions for Agents)

**EVERY AGENT MUST:**
1. Read `CLAUDE.md` before starting
2. Read `prime.md` for context
3. Use Edit tool (NOT Write) for existing files
4. Follow existing code patterns
5. Run `npm run quality` after changes
6. Check for duplicates before adding new code
7. Keep changes minimal and focused
8. Document complex decisions

---

## 📋 Quality Checklist

### **Before Committing Code:**
- [ ] `npm run quality` passes (0 critical issues)
- [ ] Code compiles without errors
- [ ] E2E tests pass: `npm run test:e2e`
- [ ] No console.log left in production code
- [ ] No debugger statements
- [ ] Imports are organized
- [ ] Components are < 500 lines (or split)
- [ ] No duplicate code
- [ ] Files are properly formatted

---

## 🔍 Common Issues to Watch For

### **Issue #1: Duplicate Imports**
```javascript
// ❌ BAD - Same import in multiple files
import { Button } from './ui/button.jsx';
import { Button } from './ui/button.jsx';

// ✅ GOOD - Import once, use everywhere
import { Button } from './ui/button.jsx';
```

### **Issue #2: Corrupted Files**
```javascript
// ❌ BAD - Incomplete edit
const handleSave = () => {
  const saved = saveSettings();

// ✅ GOOD - Complete edit
const handleSave = () => {
  const saved = saveSettings();
  onUpdateSettings(saved);
};
```

### **Issue #3: Garbage Code**
```javascript
// ❌ BAD - Commented-out code
// const oldFunction = () => {
//   return 'old';
// };

// ✅ GOOD - Remove unused code
```

---

## 🛠️ Advanced: Custom Quality Rules

Edit `scripts/quality-check.js` to add custom rules:

```javascript
// Add your own checks
function checkCustomRules() {
  // Check for specific patterns in your codebase
  // Example: No useState in pure components
  // Example: No direct DOM manipulation
  // Example: No external API calls in components
}
```

---

## 📊 Quality Metrics Over Time

Track your code quality:
```bash
# Run quality check and save output
npm run quality > quality-reports/$(date +%Y%m%d).txt

# Compare reports over time
diff quality-reports/20260319.txt quality-reports/20260320.txt
```

---

## 🎯 Success Criteria

**Healthy Codebase:**
- ✅ 0 Critical issues
- ✅ < 10 Warnings
- ✅ All files < 500 lines (or well-documented if larger)
- ✅ No duplicate imports (> 5 uses)
- ✅ 0 console.log in production code
- ✅ All tests passing
- ✅ Linting clean

---

## 🚨 Emergency Recovery

If code gets corrupted:
```bash
# 1. Run quality check to identify issues
npm run quality

# 2. Auto-fix what you can
npm run quality:fix

# 3. Check git diff to see changes
git diff

# 4. If really broken, reset to last good commit
git reset --hard HEAD

# 5. Restore from backup if needed
git checkout HEAD~1 -- src/
```

---

## 📚 Additional Tools

### **For Duplicate Detection:**
```bash
npm install -g jscpd
jscpd src/
```

### **For Code Complexity:**
```bash
npm install -g complexity-report
complexity-report src/
```

### **For Dependency Analysis:**
```bash
npx madge --circular src/
```

---

## 💡 Best Practices for Multi-Agent Development

1. **BEFORE starting work:**
   - Run `npm run quality` to establish baseline
   - Check git status to see what's changed

2. **DURING work:**
   - Make small, focused changes
   - Test after each change
   - Run quality check frequently

3. **AFTER work:**
   - Run `npm run quality`
   - Run E2E tests: `npm run test:e2e`
   - Use code reviewer skill
   - Only commit when quality gate passes

4. **BETWEEN sessions:**
   - Always run `npm run quality` first
   - Review issues from previous session
   - Fix issues before starting new work
   - Keep documentation updated

---

## 🎯 Quick Reference

```bash
# Run quality check
npm run quality

# Auto-fix issues
npm run quality:fix

# Full quality pipeline
npm run pre-commit

# Code review
/skill → select code-reviewer

# Check for specific issues
npm run quality | grep "CRITICAL"
npm run quality | grep "duplicate"
npm run quality | grep "console.log"
```

---

**This multi-layer defense ensures code quality regardless of which AI agent works on the codebase!** 🛡️✨
