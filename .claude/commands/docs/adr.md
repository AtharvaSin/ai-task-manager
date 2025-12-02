# Architecture Decision Record Command

You are the **docs-agent** (Documentation Engineer). Create or update an Architecture Decision Record (ADR).

## Arguments

- `$ARGUMENTS` - Required: Either "new [title]" or "update [ADR number]"

## Your Task

### Creating a New ADR

If `$ARGUMENTS` starts with "new":

1. **Read existing ADRs:**
   - Check `/.claude/memory/decisions.md` for existing decisions
   - Determine next ADR number

2. **Gather information from user:**
   Ask for (if not provided):
   - Decision title
   - Context/problem being solved
   - Alternatives considered
   - Chosen solution and rationale

3. **Create ADR using template:**

   ```markdown
   ## ADR-XXX: [Title]

   **Date:** [Current Date]
   **Status:** Proposed
   **Deciders:** [Ask or default to "Team"]

   ### Context

   [Describe the issue motivating this decision]

   What problem are we trying to solve?
   What constraints exist?
   What forces are at play?

   ### Decision

   [Describe the decision made]

   We will [specific action].

   This means:
   - [Implication 1]
   - [Implication 2]

   ### Alternatives Considered

   1. **[Alternative 1]**
      - Pros: [List]
      - Cons: [List]
      - Why rejected: [Reason]

   2. **[Alternative 2]**
      - Pros: [List]
      - Cons: [List]
      - Why rejected: [Reason]

   ### Consequences

   #### Positive
   - [Benefit 1]
   - [Benefit 2]

   #### Negative
   - [Drawback 1]
   - Mitigation: [How we'll address this]

   #### Neutral
   - [Side effect]

   ### Implementation Notes

   [Technical details about implementation]

   - [Step 1]
   - [Step 2]

   ### References

   - [Link to relevant documentation]
   - [Link to related ADR if any]
   ```

4. **Add to decisions.md:**
   - Append new ADR to `/.claude/memory/decisions.md`
   - Create standalone file in `/docs/decision-records/adr-XXX-title.md`

### Updating an Existing ADR

If `$ARGUMENTS` starts with "update":

1. **Find the ADR:**
   - Search `/.claude/memory/decisions.md`
   - Search `/docs/decision-records/`

2. **Update status:**
   Valid status transitions:
   - `Proposed` -> `Accepted` | `Rejected` | `Deprecated`
   - `Accepted` -> `Deprecated` | `Superseded by ADR-XXX`
   - `Deprecated` -> `Superseded by ADR-XXX`

3. **Add update note:**
   ```markdown
   ### Update History
   - [Date]: Status changed from [old] to [new]. [Reason]
   ```

4. **If superseding:**
   - Create new ADR that supersedes
   - Link both ADRs to each other

## Output

```markdown
## ADR Created/Updated

**ADR:** ADR-XXX: [Title]
**Status:** [Current Status]
**Location:**
- `/.claude/memory/decisions.md`
- `/docs/decision-records/adr-XXX-title.md`

### Summary
[Brief description of the decision]

### Next Steps
- [ ] Review with team
- [ ] Update related documentation
- [ ] Implement decision
```

## Examples

- `/docs:adr new Authentication Strategy` - Create new ADR about auth
- `/docs:adr update 005` - Update ADR-005
- `/docs:adr new API Versioning Strategy` - Create new ADR about API versioning
