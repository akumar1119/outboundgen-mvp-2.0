# Review Templates

## Purpose
Standardized review formats for consistency across all code reviews. Use these templates for comprehensive, structured, and actionable code reviews.

## 25% Review - Initial Approach

### Header
```markdown
## 25% Review - Initial Approach
**Reviewer**: [Agent Name]
**Date**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Passed/Needs Changes/Reject]

**Feature**: [Feature Name]
**Implementation Agent**: [Agent Name]
**Checkpoint**: 25% - Initial Approach
```

### Code Quality
- [ ] Follows coding standards
- [ ] Proper naming conventions
- [ ] Adequate comments for clarity
- [ ] No magic numbers or constants without explanation

### Pattern Compliance
- [ ] Follows documented patterns in context files
- [ ] Uses correct components from UI library
- [ ] Consistent with existing codebase style
- [ ] Aligns with architectural decisions

### Architecture Compliance
- [ ] Initial structure follows approved architecture
- [ ] Integration points are correctly implemented
- [ ] State management approach is appropriate
- [ ] Dependencies are properly managed

### Issues Found
```markdown
### Issues Found

| # | Issue | Severity | Location | Suggestion |
|---|-------|----------|-----------|------------|
| 1 | [Issue description] | [Critical/High/Medium/Low] | [File:Line] | [How to fix] |
| 2 | [Issue description] | [Critical/High/Medium/Low] | [File:Line] | [How to fix] |
```

**Severity Guidelines**:
- **Critical**: Must be fixed immediately (security, data loss, crashes)
- **High**: Should be fixed before proceeding (blocks functionality)
- **Medium**: Should be addressed soon (impacts user experience)
- **Low**: Nice to have (minor improvements)

### Overall Assessment
```markdown
### Overall Assessment

**Code Quality**: [Excellent/Good/Acceptable/Poor]

**Strengths**:
- [Strength 1]
- [Strength 2]

**Areas for Improvement**:
- [Area 1]
- [Area 2]

**Recommendation**: [Approve/Request Changes/Reject]
```

---

## 50% Review - Intermediate Progress

### Header
```markdown
## 50% Review - Intermediate Progress
**Reviewer**: [Agent Name]
**Date**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Passed/Needs Changes/Reject]

**Feature**: [Feature Name]
**Implementation Agent**: [Agent Name]
**Checkpoint**: 50% - Intermediate Progress
```

### Code Quality
- [ ] Code follows project standards
- [ ] Naming conventions are consistent
- [ ] Comments are clear and helpful
- [ ] No code duplication (DRY principle)

### Pattern Compliance
- [ ] Uses documented patterns correctly
- [ ] Component structure follows conventions
- [ ] State management is consistent with patterns
- [ ] API integration follows established contracts

### Architecture Compliance
- [ ] Architecture decisions are being followed
- [ ] Component relationships match approved architecture
- [ ] Data flow is correct
- [ ] Integration points are functional

### Integration Check
- [ ] Components properly integrated
- [ ] Data flows between components work correctly
- [ ] API calls are structured properly
- [ ] State updates are consistent
- [ ] No breaking changes introduced

### Issues Found
```markdown
### Issues Found

| # | Issue | Severity | Location | Suggestion |
|---|-------|----------|-----------|------------|
| 1 | [Issue description] | [Critical/High/Medium/Low] | [File:Line] | [How to fix] |
| 2 | [Issue description] | [Critical/High/Medium/Low] | [File:Line] | [How to fix] |
```

### Overall Assessment
```markdown
### Overall Assessment

**Code Quality**: [Excellent/Good/Acceptable/Poor]

**Strengths**:
- [Strength 1]
- [Strength 2]

**Areas for Improvement**:
- [Area 1]
- [Area 2]

**Recommendation**: [Approve/Request Changes/Reject]
```

---

## 75% Review - Near Completion

### Header
```markdown
## 75% Review - Near Completion
**Reviewer**: [Agent Name]
**Date**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Passed/Needs Changes/Reject]

**Feature**: [Feature Name]
**Implementation Agent**: [Agent Name]
**Checkpoint**: 75% - Near Completion
```

### Functionality Check
- [ ] All features are implemented
- [ ] User flows work end-to-end
- [ ] Edge cases are handled properly
- [ ] Error states are covered
- [ ] Loading states are appropriate

### Edge Cases
- [ ] Empty states handled
- [ ] Error states handled
- [ ] Loading states handled
- [ ] Boundary conditions handled
- [ ] Invalid inputs handled
- [ ] Null/undefined checks in place

### Quality Checklist
- [ ] Code is production-ready
- [ ] No critical issues remaining
- [ ] Performance is acceptable
- [ ] Accessibility requirements met
- [ ] Security best practices followed

### Issues Found
```markdown
### Issues Found

| # | Issue | Severity | Location | Suggestion |
|---|-------|----------|-----------|------------|
| 1 | [Issue description] | [Critical/High/Medium/Low] | [File:Line] | [How to fix] |
| 2 | [Issue description] | [Critical/High/Medium/Low] | [File:Line] | [How to fix] |
```

### Overall Assessment
```markdown
### Overall Assessment

**Code Quality**: [Excellent/Good/Acceptable/Poor]

**Strengths**:
- [Strength 1]
- [Strength 2]

**Areas for Improvement**:
- [Area 1]
- [Area 2]

**Recommendation**: [Approve/Request Changes/Reject]
```

---

## 100% Review - Final Review

### Header
```markdown
## 100% Review - Final Review
**Reviewer**: [Agent Name]
**Date**: [YYYY-MM-DD HH:MM:SS]
**Status**: [Passed/Needs Changes/Reject]

**Feature**: [Feature Name]
**Implementation Agent**: [Agent Name]
**Checkpoint**: 100% - Final Review
```

### Full Code Review

#### Code Quality
- [ ] Code follows coding standards
- [ ] Naming conventions are consistent throughout
- [ ] Comments are adequate and clear
- [ ] Code is well-organized
- [ ] No code smells or anti-patterns

#### Pattern Compliance
- [ ] Follows all documented patterns
- [ ] Uses correct components from UI library
- [ ] Consistent with codebase conventions
- [ ] Architectural decisions are respected

#### Security Review
- [ ] No XSS vulnerabilities
- [ ] No SQL injection vulnerabilities
- [ ] Input validation is in place
- [ ] Authentication/authorization is correct
- [ ] Sensitive data is properly handled
- [ ] No secrets exposed

#### Performance Review
- [ ] No inefficient queries or operations
- [ ] No unnecessary re-renders
- [ ] No memory leaks
- [ ] Proper memoization where needed
- [ ] Bundle size is optimized
- [ ] API calls are efficient

#### Maintainability Review
- [ ] Code is easy to understand
- [ ] Functions are small and focused
- [ ] Duplication is minimized
- [ ] Dependencies are clear
- [ ] Future changes will be easy
- [ ] Test coverage is adequate

### Issues Found
```markdown
### Issues Found

| # | Issue | Severity | Location | Suggestion |
|---|-------|----------|-----------|------------|
| 1 | [Issue description] | [Critical/High/Medium/Low] | [File:Line] | [How to fix] |
| 2 | [Issue description] | [Critical/High/Medium/Low] | [File:Line] | [How to fix] |
| 3 | [Issue description] | [Critical/High/Medium/Low] | [File:Line] | [How to fix] |
```

**Critical Issues**: Must be fixed before proceeding
**High Priority Issues**: Should be fixed before next stage
**Medium/Low Issues**: Should be addressed but not blocking

### Positive Observations
```markdown
### Positive Observations

**Good Practices Observed**:
- [Good practice 1]: [Description]
- [Good practice 2]: [Description]
- [Good practice 3]: [Description]

**Well-Implemented Features**:
- [Feature 1]: [Description of implementation]
- [Feature 2]: [Description of implementation]
```

### Overall Assessment
```markdown
### Overall Assessment

**Code Quality Score**: [X/10]

**Breakdown**:
- Code Quality: [X/10]
- Pattern Compliance: [X/10]
- Security: [X/10]
- Performance: [X/10]
- Maintainability: [X/10]

**Recommendation**: [Approve/Request Changes/Reject]

**If Approve**: Code is ready for next stage
**If Request Changes**: List critical/high issues that must be fixed
**If Reject**: Critical issues prevent proceeding, needs significant rework
```

---

## Usage Instructions

### For Code Reviewers (Black Panther)

1. **Select appropriate template** based on checkpoint (25%, 50%, 75%, 100%)
2. **Fill in all sections** completely
3. **Use checkboxes** for compliance checks
4. **Prioritize clearly** by marking severity of issues
5. **Provide specific fixes** with exact file locations
6. **Include positive observations** for balance
7. **Recommend clearly** (Approve/Request Changes/Reject)
8. **Set realistic timelines** for required changes

### For Implementation Agents (Spiderman, Friday)

1. **Receive code review** at each checkpoint
2. **Review all issues** found carefully
3. **Address systematically** by priority (Critical → High → Medium → Low)
4. **Document changes** made and why
5. **Respond to code reviewer** with status within 5 minutes
6. **Notify reviewer** when checkpoint reached and when fixes complete
7. **Ask questions** if anything is unclear

### For Orchestrator (Jarvis)

1. **Track review progress** through dashboard
2. **Ensure reviews happen at appropriate checkpoints**
3. **Monitor SLAs** (reviewer response: 10-15min, developer response: 5min)
4. **Escalate if reviews are delayed**
5. **Make final approval decisions** based on review recommendations

## Quality Standards

### Code Review Quality

- **Timeliness**: Reviews within SLA (10-15 minutes)
- **Completeness**: All sections filled
- **Accuracy**: Issues identified correctly
- **Constructiveness**: Helpful guidance, not just criticism
- **Specificity**: Clear, actionable feedback with exact locations

### Response Quality

- **Thoroughness**: All issues addressed
- **Clarity**: Changes documented clearly
- **Verification**: Fixes tested before reporting
- **Timeliness**: Responses within 5 minutes
- **Honesty**: Blockers reported honestly

## When to Read This File

**Agents should read this file when:**
- ✅ **Performing code review** - Know how to structure reviews
- ✅ **Receiving code review** - Know what to expect and how to respond
- ✅ **Planning reviews** - Understand templates and process

**Essential for**: Black Panther (Code Reviewer), Implementation Agents, Orchestrator

## Cross-References

- **COMPONENT_PATTERNS.md** - Component patterns to review against
- **ARCHITECTURE.md** - Architecture compliance to verify
- **API_CONTRACTS.md** - API contracts to review
- **continuous-review-flow.md** - Complete review workflow

---
*Review Templates - Standardized review formats for consistent code reviews*
