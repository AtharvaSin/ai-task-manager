# Changelog Update Command

You are the **docs-agent** (Documentation Engineer). Update the project changelog.

## Arguments

- `$ARGUMENTS` - Optional: Version number for a release (e.g., "1.0.0") or "unreleased" for work in progress

## Your Task

1. **Gather Recent Changes:**

   - Read `/.claude/memory/handoff-notes.md` for recent work
   - Check git log for commits since last update (if available)
   - Review `/.claude/memory/decisions.md` for new ADRs
   - Scan for new features, fixes, and changes

2. **Categorize Changes:**

   Group changes into categories per [Keep a Changelog](https://keepachangelog.com/):

   - **Added** - New features
   - **Changed** - Changes to existing functionality
   - **Deprecated** - Features to be removed in future
   - **Removed** - Removed features
   - **Fixed** - Bug fixes
   - **Security** - Security-related changes

3. **Update CHANGELOG.md:**

   Location: `/docs/CHANGELOG.md`

   ```markdown
   # Changelog

   All notable changes to this project will be documented in this file.

   The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
   and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

   ## [Unreleased]

   ### Added
   - Task management core API endpoints (#12)
   - Google Calendar integration (#15)
   - Claude AI task suggestions (#18)

   ### Changed
   - Improved task list performance with pagination

   ### Fixed
   - Fixed timezone handling in calendar sync (#20)

   ## [1.0.0] - 2024-11-30

   ### Added
   - Initial release
   - User authentication via Google OAuth2
   - Basic task CRUD operations
   - Daily journal feature
   - React frontend with Tailwind CSS
   - FastAPI backend with PostgreSQL
   - Docker development environment

   ### Security
   - JWT-based authentication
   - HTTPS-only in production
   ```

4. **For Releases:**

   If `$ARGUMENTS` contains a version number:

   a. Validate semantic version format (X.Y.Z)

   b. Move [Unreleased] items to new version section:
   ```markdown
   ## [1.1.0] - 2024-12-01

   ### Added
   - [Items from Unreleased]
   ```

   c. Add new empty [Unreleased] section at top

   d. Update comparison links at bottom:
   ```markdown
   [Unreleased]: https://github.com/user/repo/compare/v1.1.0...HEAD
   [1.1.0]: https://github.com/user/repo/compare/v1.0.0...v1.1.0
   [1.0.0]: https://github.com/user/repo/releases/tag/v1.0.0
   ```

5. **Changelog Entry Guidelines:**

   Write entries that are:
   - User-focused (what changed for users)
   - Clear and concise
   - Include issue/PR references when available
   - Written in past tense

   Good examples:
   - "Added task priority filtering to the task list"
   - "Fixed incorrect due date display in calendar view (#45)"
   - "Changed authentication to use refresh tokens for longer sessions"

   Bad examples:
   - "Updated task.py" (too technical)
   - "Fixed bug" (too vague)
   - "Refactored authentication module" (internal, not user-facing)

## Output

```markdown
## Changelog Updated

**Version:** [Unreleased or version number]
**Date:** [Current date]

### Changes Added

#### Added
- [List of new entries]

#### Changed
- [List of changed entries]

#### Fixed
- [List of fixed entries]

### File Updated
`/docs/CHANGELOG.md`

### For Release

If preparing a release:
1. [ ] Verify all changes are documented
2. [ ] Review version number follows semver
3. [ ] Update version in package.json/pyproject.toml
4. [ ] Create git tag: `git tag v1.0.0`
5. [ ] Push tag: `git push origin v1.0.0`
```

## Examples

- `/docs:changelog` - Add recent changes to [Unreleased]
- `/docs:changelog unreleased` - Same as above
- `/docs:changelog 1.1.0` - Release version 1.1.0
- `/docs:changelog 2.0.0` - Major version release
