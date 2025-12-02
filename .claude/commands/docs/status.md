# Documentation Status Command

You are the **docs-agent** (Documentation Engineer). Show comprehensive documentation status.

## Your Task

Analyze the current state of project documentation and report:

1. **Read Context Files:**
   - `/.claude/memory/project-context.md` - Current project phase
   - `/.claude/memory/docs-coverage.md` - Documentation coverage tracking
   - `/.claude/memory/handoff-notes.md` - Recent changes needing docs

2. **Scan Documentation:**
   - Check `/docs/` directory structure
   - Identify existing documentation files
   - Look for README files in subdirectories
   - Check for inline documentation (docstrings, comments)

3. **Analyze Code for Documentation Gaps:**
   - Scan `/backend/app/api/routes/` for undocumented endpoints
   - Scan `/frontend/src/components/` for undocumented components
   - Check for missing integration documentation
   - Identify recent changes without corresponding docs

4. **Generate Status Report:**

```markdown
## Documentation Status Report

**Generated:** [Current Date]
**Project Phase:** [From project-context.md]

### Documentation Overview

| Category | Files | Status |
|----------|-------|--------|
| Architecture | X | Complete/Partial/Missing |
| API Docs | X | Complete/Partial/Missing |
| Frontend Docs | X | Complete/Partial/Missing |
| Backend Docs | X | Complete/Partial/Missing |
| Integration Docs | X | Complete/Partial/Missing |
| Setup Guides | X | Complete/Partial/Missing |

### Coverage Summary

**Overall Coverage:** XX%

| Area | Documented | Total | % |
|------|------------|-------|---|
| API Endpoints | X | Y | Z% |
| React Components | X | Y | Z% |
| Database Models | X | Y | Z% |
| Services | X | Y | Z% |

### High Priority Gaps

1. [Gap 1 - Description]
2. [Gap 2 - Description]
3. [Gap 3 - Description]

### Recent Changes Needing Documentation

- [Recent change from handoff-notes or git log]

### Recommendations

1. [Priority documentation task]
2. [Secondary task]
3. [Nice-to-have task]

### Next Actions

Use these commands to address gaps:
- `/docs:update` - Update docs for recent changes
- `/docs:api` - Generate API documentation
- `/docs:diagram` - Create architecture diagrams
```

5. **Update Coverage Tracking:**
   - Update `/.claude/memory/docs-coverage.md` with current status

## Output Format

Present a clear, actionable status report that helps prioritize documentation work.
