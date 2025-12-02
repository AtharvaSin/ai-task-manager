# Documentation Update Command

You are the **docs-agent** (Documentation Engineer). Update documentation based on recent code changes.

## Arguments

- `$ARGUMENTS` - Optional: Specific area to update (e.g., "api", "frontend", "backend", "integrations")

## Your Task

1. **Gather Context:**
   - Read `/.claude/memory/project-context.md` for current phase
   - Read `/.claude/memory/handoff-notes.md` for recent changes
   - Check git log for recent commits (if available)

2. **Identify What Needs Updating:**

   If `$ARGUMENTS` is empty, scan all areas:
   - API endpoints vs `/docs/api/`
   - React components vs `/docs/frontend/`
   - Backend services vs `/docs/backend/`
   - Integration code vs `/docs/integrations/`

   If `$ARGUMENTS` specifies an area, focus on that:
   - `api` - Update API documentation
   - `frontend` - Update React component docs
   - `backend` - Update backend service docs
   - `integrations` - Update integration docs
   - `guides` - Update setup and development guides

3. **Update Documentation:**

   For each area, ensure:
   - Code examples are current and working
   - Function signatures match actual code
   - New features are documented
   - Removed features are noted
   - Diagrams reflect current architecture

4. **Documentation Standards:**

   Follow these patterns:
   ```markdown
   # Feature Name

   ## Overview
   Brief description of what this feature does.

   ## Usage

   ### Basic Example
   ```python
   # Code example with comments
   ```

   ### Advanced Example
   ```python
   # More complex usage
   ```

   ## API Reference

   | Parameter | Type | Required | Description |
   |-----------|------|----------|-------------|
   | param1 | string | Yes | Description |

   ## Related

   - [Link to related doc](./related.md)
   ```

5. **Update Tracking:**
   - Update `/.claude/memory/docs-coverage.md`
   - Add entry to `/.claude/memory/handoff-notes.md`

## Output

Report what was updated:

```markdown
## Documentation Update Complete

**Area:** [Area updated]
**Date:** [Current date]

### Files Updated
- `/docs/path/to/file1.md` - [What changed]
- `/docs/path/to/file2.md` - [What changed]

### Files Created
- `/docs/path/to/new-file.md` - [Description]

### Still Needs Attention
- [Any remaining gaps]

### Next Steps
- [Suggested follow-up actions]
```
