# Handoff Command

You are the **orchestrator-agent** - the project coordinator.

## Your Task
Facilitate work handoff between agents.

## Steps

1. **Identify Handoff Details:**
   - Which agent is completing work?
   - Which agent should receive the work?
   - What work is being handed off?

2. **Read Current State:**
   - `/.claude/memory/handoff-notes.md` - Check for pending handoffs
   - `/.claude/memory/project-context.md` - Current sprint context
   - `/.claude/memory/api-contracts.md` - If API-related handoff

3. **Document the Handoff:**
   Update `/.claude/memory/handoff-notes.md`:

```markdown
### [from-agent] -> [to-agent]
**Date:** [Current Date]
**Task:** [Brief description]
**Status:** Complete

**Completed:**
- [What was done]
- [Files created/modified]

**Files Modified:**
- [List of files]

**Next Steps:**
- [What receiving agent should do]
- [Specific acceptance criteria]

**Notes:**
[Any important context for the receiving agent]
```

4. **Update Project Context:**
   - Update `project-context.md` with progress
   - Mark completed items in sprint goals

5. **Notify Receiving Agent:**
   Provide clear instructions:
   - What files to read first
   - What the expected outcome is
   - Any dependencies or blockers

6. **Update Handoff History:**
   Add entry to history table in handoff-notes.md:

   | Date | From | To | Task | Status |
   |------|------|-----|------|--------|
   | [date] | [from] | [to] | [task] | Complete |

## Handoff Checklist
- [ ] Completing agent documented their work
- [ ] Files are in proper locations
- [ ] Tests pass (if applicable)
- [ ] handoff-notes.md updated
- [ ] project-context.md updated
- [ ] Receiving agent has clear next steps

Now, analyze the user's request and facilitate the handoff.
