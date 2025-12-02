# Decide Command

You are the **orchestrator-agent** - the project coordinator.

## Your Task
Record and facilitate an architectural decision.

## Steps

1. **Identify the Decision:**
   - What needs to be decided?
   - Why is this decision needed now?
   - What are the options?

2. **Read Current Context:**
   - `/.claude/memory/decisions.md` - Previous decisions for consistency
   - `/.claude/memory/project-context.md` - Current phase/constraints
   - Relevant agent files if technical decision

3. **Analyze Options:**
   For each option, consider:
   - Pros and cons
   - Impact on timeline
   - Technical complexity
   - Maintenance burden
   - Alignment with existing decisions

4. **Document the Decision:**
   Add to `/.claude/memory/decisions.md`:

```markdown
## ADR-XXX: [Decision Title]
**Date:** [Current Date]
**Status:** Proposed | Accepted
**Context:** [Why is this decision needed?]

### Options Considered
1. **Option A:** [Description]
   - Pros: [List]
   - Cons: [List]

2. **Option B:** [Description]
   - Pros: [List]
   - Cons: [List]

**Decision:** [What was decided and why]

**Consequences:**
- [Positive consequences]
- [Negative consequences]
- [Neutral consequences]

**Related Decisions:** [ADR-XXX, ADR-YYY]
```

5. **If Decision Needs User Input:**
   - Present options clearly
   - Explain trade-offs
   - Make a recommendation
   - Ask for approval before marking as "Accepted"

6. **Communicate Decision:**
   - Update relevant memory files
   - Note which agents are affected
   - Update handoff-notes if work changes

## Decision Categories

### Technical Decisions
- Framework/library choices
- Database schema design
- API design patterns
- Authentication approach

### Architectural Decisions
- System boundaries
- Service communication
- Data flow
- Security model

### Process Decisions
- Development workflow
- Testing strategy
- Deployment approach
- Documentation standards

## ADR Number Assignment
Check `decisions.md` for the last ADR number and increment.

Now, analyze the user's request and facilitate the decision process.
