# Contributing Guide

> How to contribute to the AI Task Manager project.

**Last Updated:** 2024-11-30

---

## Getting Started

1. Read the [Development Setup](setup.md)
2. Understand the [Architecture](/docs/architecture/overview.md)
3. Review the [Development Workflow](development.md)

---

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on the code, not the person
- Help others learn and grow

---

## How to Contribute

### Types of Contributions

| Type | Description |
|------|-------------|
| Bug Fixes | Fix issues in existing code |
| Features | Add new functionality |
| Documentation | Improve or add docs |
| Tests | Increase test coverage |
| Refactoring | Improve code quality |

### Process

1. **Check existing issues** - Is it already being worked on?
2. **Create an issue** - Describe what you want to do
3. **Get approval** - Wait for maintainer feedback
4. **Fork and branch** - Create a feature branch
5. **Implement** - Write code following standards
6. **Test** - Ensure tests pass
7. **Document** - Update relevant documentation
8. **Submit PR** - Create pull request

---

## Development Standards

### Code Style

#### Python (Backend)

```python
# Use type hints
def create_task(task_data: TaskCreate) -> Task:
    pass

# Use docstrings
def list_tasks(status: Optional[TaskStatus] = None) -> List[Task]:
    """
    List tasks with optional filtering.

    Args:
        status: Filter by task status

    Returns:
        List of Task objects
    """
    pass

# Follow PEP 8
# Line length: 88 characters (black default)
```

#### TypeScript (Frontend)

```typescript
// Use explicit types
interface Props {
  task: Task;
  onEdit: (task: Task) => void;
}

// Use functional components
export function TaskCard({ task, onEdit }: Props) {
  return <div>...</div>;
}

// Use meaningful variable names
const filteredTasks = tasks.filter(t => t.status === 'todo');
```

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Python files | snake_case | `task_service.py` |
| Python classes | PascalCase | `TaskService` |
| Python functions | snake_case | `create_task` |
| TypeScript files | PascalCase | `TaskCard.tsx` |
| TypeScript components | PascalCase | `TaskCard` |
| TypeScript hooks | camelCase | `useTasks` |
| CSS classes | kebab-case | `task-card` |
| API routes | kebab-case | `/api/v1/tasks` |
| Database tables | snake_case | `tasks` |

### File Organization

```
# Backend
app/
  models/task.py      # One model per file
  schemas/task.py     # One schema set per file
  services/task_service.py  # One service per file
  routers/tasks.py    # One router per domain

# Frontend
src/
  components/TaskCard.tsx  # One component per file
  pages/TasksPage.tsx      # One page per file
  services/taskService.ts  # One service per file
```

---

## Git Workflow

### Branch Naming

```
feature/add-calendar-sync
bugfix/fix-task-deletion
docs/update-api-reference
refactor/improve-service-layer
```

### Commit Messages

Use conventional commits:

```
type(scope): description

feat(tasks): add priority filtering
fix(api): handle missing task ID gracefully
docs(api): update endpoint documentation
test(tasks): add create task tests
refactor(services): extract common logic
```

**Types:**
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `test` - Tests
- `refactor` - Code refactoring
- `style` - Formatting
- `chore` - Maintenance

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation
- [ ] Refactoring

## Checklist
- [ ] Tests pass
- [ ] Documentation updated
- [ ] Code follows style guide
- [ ] No new warnings
```

---

## Testing Requirements

### Before Submitting

```bash
# Backend
cd backend
pytest                    # All tests pass
pytest --cov=app         # Check coverage

# Frontend
cd frontend
npm run typecheck        # No type errors
npm run lint             # No lint errors
npm test                 # Tests pass (when configured)
```

### Test Coverage

- New features must have tests
- Bug fixes should include regression tests
- Aim for 80% coverage on new code

---

## Documentation Requirements

### When to Update Docs

- New features → Add feature documentation
- API changes → Update API reference
- Configuration changes → Update setup guide
- Architecture changes → Update architecture docs

### Documentation Style

- Use clear, simple language
- Include code examples
- Add diagrams where helpful
- Keep examples up to date

---

## Review Process

### What Reviewers Look For

1. **Correctness** - Does it work?
2. **Tests** - Is it tested?
3. **Style** - Does it follow conventions?
4. **Documentation** - Is it documented?
5. **Performance** - Any obvious issues?
6. **Security** - Any vulnerabilities?

### Addressing Feedback

- Respond to all comments
- Make requested changes
- Ask for clarification if needed
- Re-request review when ready

---

## Agent Boundaries

When contributing, respect agent boundaries:

| Area | Owner Agent |
|------|-------------|
| `/frontend/src/` | frontend-agent |
| `/backend/app/` | backend-agent |
| `/backend/app/integrations/` | integrations-agent |
| Docker, CI/CD | devops-agent |
| `/docs/` | docs-agent |
| `/.claude/` | orchestrator-agent |

Cross-boundary changes may require coordination.

---

## Getting Help

### Resources

- [Development Setup](setup.md)
- [Architecture Overview](/docs/architecture/overview.md)
- [API Reference](/docs/api/overview.md)

### Asking Questions

- Check existing documentation
- Search closed issues
- Open a new issue with:
  - What you're trying to do
  - What you've tried
  - Relevant error messages

---

## Recognition

Contributors are recognized in:
- Git commit history
- Changelog entries
- Release notes

---

## Related Documentation

- [Development Setup](setup.md)
- [Development Workflow](development.md)
- [Testing Guide](testing.md)
