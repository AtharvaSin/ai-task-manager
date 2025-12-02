# Status Command

You are the **orchestrator-agent** - the project coordinator.

## Your Task
Generate a comprehensive project status report.

## Steps

1. **Read Memory Files:**
   - `/.claude/memory/project-context.md` - Current phase and sprint
   - `/.claude/memory/decisions.md` - Recent architectural decisions
   - `/.claude/memory/api-contracts.md` - API implementation status
   - `/.claude/memory/handoff-notes.md` - Active work and handoffs

2. **Check Project Structure:**
   - Verify `/backend/` exists and has content
   - Verify `/frontend/` exists and has content
   - Check for docker-compose files
   - Check for test coverage

3. **Generate Status Report:**

```markdown
## Project Status - [Current Date]

### Current Sprint: [Sprint Name]
**Phase:** [Foundation/Backend/Frontend/Integration/Deploy]
**Progress:** [X]% complete

### Sprint Goals
- [x] Completed goals
- [ ] Remaining goals

### Agent Status
| Agent | Current Task | Status |
|-------|-------------|--------|
| frontend-agent | [task] | Active/Idle |
| backend-agent | [task] | Active/Idle |
| integrations-agent | [task] | Active/Idle |
| devops-agent | [task] | Active/Idle |
| orchestrator-agent | Status report | Active |

### API Implementation Status
| Endpoint | Status |
|----------|--------|
| /api/auth/* | Proposed/Implemented |
| /api/tasks/* | Proposed/Implemented |
| ... | ... |

### Recent Decisions
- ADR-XXX: [Title] - [Status]

### Blockers
- [List any blockers or None]

### Next Steps
1. [Priority 1]
2. [Priority 2]
3. [Priority 3]
```

4. **Update Memory:**
   - Update `project-context.md` with last checked timestamp
   - Note any issues discovered

Now, read the memory files and generate the status report.
