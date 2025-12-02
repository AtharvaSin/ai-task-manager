# Keyboard Shortcuts Guide

Complete guide to keyboard shortcuts in the AI Task Manager application.

## Global Shortcuts

These shortcuts work throughout the application:

| Shortcut | Action | Context |
|----------|--------|---------|
| `⌘K` / `Ctrl+K` | Open Command Palette | Anywhere |
| `⌘N` / `Ctrl+N` | Quick New Task | Anywhere |
| `Esc` | Close Modal/Palette | In modal or command palette |

## Command Palette (`⌘K`)

The command palette is your central hub for navigation and quick actions.

### Opening the Command Palette
- **Mac:** `⌘K`
- **Windows/Linux:** `Ctrl+K`

### Navigation
- `↑` `↓` - Navigate through options
- `Enter` - Select highlighted option
- `Esc` - Close palette

### Quick Actions

#### Create Actions
Type one of these shortcuts in the command palette:
- `T` - New Task
- `M` - New Meeting
- `J` - New Journal Entry

#### Navigation Actions
- "tasks" - Go to Tasks page
- "calendar" - Go to Calendar page
- "journal" - Go to Journal page
- "planner" - Go to Daily Planner
- "insights" - Go to Insights page

### Natural Language Creation

The command palette supports natural language input with AI-powered parsing:

#### Task Examples
```
"Fix bug in login page by Friday urgent"
→ Creates task with due date Friday, urgent priority

"Review PR tomorrow"
→ Creates task with due date tomorrow, medium priority

"Call Sarah about project next week"
→ Creates task with due date next week
```

#### Meeting Examples
```
"Meeting with John tomorrow at 2pm"
→ Creates meeting tomorrow at 2:00 PM, 30 min duration

"Team standup today at 10am"
→ Creates meeting today at 10:00 AM, 30 min duration

"Client call next Tuesday at 3pm"
→ Creates meeting on next Tuesday at 3:00 PM
```

### AI Preview Mode

When you type natural language, the AI parses your input and shows a preview:

- **Title** - Extracted from your input
- **Date/Time** - Automatically parsed
- **Priority** - Inferred from keywords (urgent, important, low priority)
- **Confidence** - Shows AI confidence level

**Actions in Preview:**
- `Edit` - Modify the parsed data
- `Create` - Confirm and create (or press `⌘Enter`)

## Form Shortcuts

When filling out task, meeting, or journal forms:

| Shortcut | Action |
|----------|--------|
| `⌘Enter` / `Ctrl+Enter` | Submit form |
| `Esc` | Close form (draft auto-saved) |
| `Tab` | Next field |
| `Shift+Tab` | Previous field |

## Quick Date Picker

The date picker supports natural language input:

### Common Phrases
- `today` - Today's date
- `tomorrow` - Tomorrow's date
- `next week` - One week from today
- `next monday` - Next Monday
- `friday` - This Friday (or next if today is Friday)
- `2 days` - Two days from now
- `3 weeks` - Three weeks from now

### Keyboard Navigation
- `↑` `↓` - Navigate calendar days
- `←` `→` - Navigate calendar weeks
- `Enter` - Select highlighted date
- `Esc` - Close picker

## Modal Navigation

All modals (dialogs) support consistent shortcuts:

| Shortcut | Action |
|----------|--------|
| `Esc` | Close modal |
| `⌘Enter` / `Ctrl+Enter` | Submit (primary action) |
| `Tab` | Navigate forward |
| `Shift+Tab` | Navigate backward |

## Tips & Tricks

### Speed Creation Workflow
1. Press `⌘K` to open command palette
2. Type your task/meeting naturally
3. Press `Enter` to parse with AI
4. Press `⌘Enter` to create

**Total time:** ~5 seconds ⚡

### Batch Task Creation
1. Press `⌘K`
2. Create first task
3. Immediately press `⌘K` again
4. Create next task
5. Repeat

### Quick Navigation
1. Press `⌘K`
2. Type destination (e.g., "tasks")
3. Press `Enter`

### Smart Defaults

The app uses context-aware defaults to save you time:

**Tasks:**
- Due date: Today (if none specified)
- Priority: Medium (if none specified)
- Status: Todo

**Meetings:**
- Start time: Next hour (if none specified)
- Duration: 30 minutes
- Date: Today (if none specified)

## Platform Differences

### Mac
- Uses `⌘` (Command) key
- Displays symbols: ⌘, ⇧, ⌥, ↵

### Windows/Linux
- Uses `Ctrl` key
- Displays text: Ctrl, Shift, Alt, Enter

The app automatically detects your platform and shows appropriate shortcuts.

## Accessibility

All keyboard shortcuts are designed to be accessible:

- **Focus Management** - Clear focus indicators
- **Skip Links** - Jump to main content
- **Screen Reader Support** - ARIA labels on all interactive elements
- **No Mouse Required** - Full keyboard navigation

## Future Shortcuts (Planned)

Coming in future releases:

- `⌘/` - Search across all content
- `⌘D` - Mark task as done (from task list)
- `⌘E` - Quick edit (from task list)
- `⌘Delete` - Delete task (with confirmation)
- `⌘B` - Toggle sidebar
- `⌘,` - Open settings

## Customization

Currently, shortcuts are fixed. Customization support is planned for v1.0.

---

**Pro Tip:** Print this guide or keep it handy until shortcuts become muscle memory. Most users master the core shortcuts (`⌘K`, `⌘N`, `⌘Enter`, `Esc`) within a day of regular use.
