# Frontend Pages Documentation

> Documentation for all page components in the AI Task Manager.

**Last Updated:** 2024-11-30

---

## Page Overview

| Page | Route | Purpose |
|------|-------|---------|
| [DashboardPage](#dashboardpage) | `/` | Summary view with metrics |
| [TasksPage](#taskspage) | `/tasks` | Task management |
| [CalendarPage](#calendarpage) | `/calendar` | Meeting management |
| [JournalPage](#journalpage) | `/journal` | Journal entries with AI |

---

## DashboardPage

**File:** `src/pages/DashboardPage.tsx`
**Route:** `/`

### Purpose

Provides an at-a-glance overview of tasks, meetings, and journals. Serves as the home screen and entry point.

### Features

- Task metrics (pending, in-progress counts)
- Upcoming meetings (next 7 days)
- Journal status (entries without summaries)
- Recent tasks list
- Quick navigation to other pages

### Data Fetching

```typescript
// Fetches all resources in parallel
const { data: tasks } = useQuery({
  queryKey: ['tasks'],
  queryFn: () => taskService.list()
});

const { data: meetings } = useQuery({
  queryKey: ['meetings'],
  queryFn: () => meetingService.list()
});

const { data: journals } = useQuery({
  queryKey: ['journals'],
  queryFn: () => journalService.list()
});
```

### Metrics Calculated

```typescript
const pendingTasks = tasks?.filter(t => t.status === 'todo').length || 0;
const inProgressTasks = tasks?.filter(t => t.status === 'in_progress').length || 0;

const upcomingMeetings = meetings?.filter(m =>
  new Date(m.datetime_start) > new Date()
).length || 0;

const journalsWithoutSummary = journals?.filter(j =>
  j.summary === null
).length || 0;
```

### Layout

```
┌─────────────────────────────────────────┐
│             Dashboard                    │
├─────────────┬─────────────┬─────────────┤
│   Pending   │ In Progress │  Meetings   │
│     12      │      3      │      5      │
├─────────────┴─────────────┴─────────────┤
│           Recent Tasks (5)               │
│  □ Task 1                               │
│  □ Task 2                               │
│  ...                                    │
├─────────────────────────────────────────┤
│         Upcoming Meetings (5)            │
│  📅 Meeting 1 - Dec 1, 9:00 AM          │
│  📅 Meeting 2 - Dec 2, 2:00 PM          │
└─────────────────────────────────────────┘
```

---

## TasksPage

**File:** `src/pages/TasksPage.tsx`
**Route:** `/tasks`

### Purpose

Full task management interface with CRUD operations, status tracking, and filtering.

### Features

- **List View:** Display all tasks with badges
- **Filtering:** By status (All, To Do, In Progress, Completed)
- **Create:** Add new task dialog
- **Edit:** Modify existing task
- **Delete:** Remove task with confirmation
- **Status Actions:** Start working, mark complete

### State Management

```typescript
// Filter state
const [filter, setFilter] = useState<string>('all');

// Dialog states
const [isCreateOpen, setIsCreateOpen] = useState(false);
const [editingTask, setEditingTask] = useState<Task | null>(null);

// Form state
const [title, setTitle] = useState('');
const [description, setDescription] = useState('');
const [priority, setPriority] = useState<string>('medium');
const [dueDate, setDueDate] = useState('');
```

### Mutations

```typescript
// Create task
const createMutation = useMutation({
  mutationFn: taskService.create,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    setIsCreateOpen(false);
    resetForm();
  }
});

// Update task
const updateMutation = useMutation({
  mutationFn: ({ id, data }) => taskService.update(id, data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    setEditingTask(null);
  }
});

// Delete task
const deleteMutation = useMutation({
  mutationFn: taskService.delete,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] })
});
```

### Task Card Structure

```typescript
<Card>
  <CardHeader>
    <CardTitle>{task.title}</CardTitle>
    <Badge>{task.status}</Badge>
    <Badge variant={priorityVariant}>{task.priority}</Badge>
  </CardHeader>
  <CardContent>
    <p>{task.description}</p>
    {task.due_date && <p>Due: {formatDate(task.due_date)}</p>}
  </CardContent>
  <CardFooter>
    <Button onClick={() => startWorking(task.id)}>Start</Button>
    <Button onClick={() => markComplete(task.id)}>Complete</Button>
    <Button onClick={() => setEditingTask(task)}>Edit</Button>
    <Button onClick={() => deleteTask(task.id)}>Delete</Button>
  </CardFooter>
</Card>
```

### Priority Badge Colors

| Priority | Color |
|----------|-------|
| `low` | Green |
| `medium` | Yellow |
| `high` | Orange |
| `urgent` | Red |

---

## CalendarPage

**File:** `src/pages/CalendarPage.tsx`
**Route:** `/calendar`

### Purpose

Meeting and calendar event management with time-based organization.

### Features

- **List View:** Upcoming and past meetings
- **Create:** Add new meeting dialog
- **Edit:** Modify meeting details
- **Delete:** Remove meeting
- **Time Display:** Formatted start/end times

### Data Fetching

```typescript
const { data: meetings, isLoading } = useQuery({
  queryKey: ['meetings'],
  queryFn: () => meetingService.list()
});

// Separate into upcoming and past
const now = new Date();
const upcoming = meetings?.filter(m =>
  new Date(m.datetime_start) >= now
).sort((a, b) =>
  new Date(a.datetime_start).getTime() - new Date(b.datetime_start).getTime()
);

const past = meetings?.filter(m =>
  new Date(m.datetime_start) < now
).sort((a, b) =>
  new Date(b.datetime_start).getTime() - new Date(a.datetime_start).getTime()
);
```

### Meeting Form Fields

```typescript
interface MeetingForm {
  title: string;           // Required
  datetime_start: string;  // Required, datetime-local input
  datetime_end: string;    // Required, datetime-local input
  location: string;        // Optional
  notes: string;           // Optional
}
```

### Time Formatting

```typescript
const formatMeetingTime = (start: string, end: string) => {
  const startDate = new Date(start);
  const endDate = new Date(end);

  const dateStr = startDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const startTime = startDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const endTime = endDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return `${dateStr}, ${startTime} - ${endTime}`;
};
// Output: "Mon, Dec 2, 9:00 AM - 10:00 AM"
```

### Layout

```
┌─────────────────────────────────────────┐
│  Calendar              [+ Add Meeting]   │
├─────────────────────────────────────────┤
│  Upcoming Meetings                       │
│  ┌─────────────────────────────────────┐│
│  │ Team Standup                        ││
│  │ Mon, Dec 2, 9:00 AM - 9:30 AM       ││
│  │ 📍 Conference Room A                ││
│  │ [Edit] [Delete]                     ││
│  └─────────────────────────────────────┘│
├─────────────────────────────────────────┤
│  Past Meetings                           │
│  (Collapsed by default)                  │
└─────────────────────────────────────────┘
```

---

## JournalPage

**File:** `src/pages/JournalPage.tsx`
**Route:** `/journal`

### Purpose

Daily journal entries with AI-powered summarization and sentiment analysis display.

### Features

- **List View:** Chronological journal entries
- **Create:** Add new journal entry
- **Edit:** Modify content
- **Delete:** Remove entry
- **AI Summary Display:** Show generated summaries
- **Sentiment Badge:** Visual sentiment indicator

### Data Fetching

```typescript
const { data: journals, isLoading } = useQuery({
  queryKey: ['journals'],
  queryFn: () => journalService.list()
});
```

### Entry Card Structure

```typescript
<Card>
  <CardHeader>
    <CardTitle>
      {formatDate(journal.created_at)}
    </CardTitle>
    {journal.sentiment && (
      <Badge variant={sentimentVariant(journal.sentiment)}>
        {journal.sentiment}
      </Badge>
    )}
  </CardHeader>
  <CardContent>
    <p className="line-clamp-3">{journal.content}</p>

    {journal.summary ? (
      <div className="mt-4 bg-muted p-3 rounded">
        <h4>AI Summary</h4>
        <p>{journal.summary}</p>
      </div>
    ) : (
      <p className="text-muted-foreground italic">
        AI summary pending...
      </p>
    )}
  </CardContent>
  <CardFooter>
    <Button onClick={() => setEditingJournal(journal)}>Edit</Button>
    <Button onClick={() => deleteJournal(journal.id)}>Delete</Button>
  </CardFooter>
</Card>
```

### Sentiment Badge Colors

| Sentiment | Color | Icon |
|-----------|-------|------|
| `positive` | Green | 😊 |
| `neutral` | Gray | 😐 |
| `negative` | Red | 😔 |
| `mixed` | Yellow | 🤔 |

### Content Expansion

```typescript
// Long content is truncated with line-clamp
<p className="line-clamp-3">{journal.content}</p>

// Click to expand (optional enhancement)
const [expanded, setExpanded] = useState(false);
<p className={expanded ? '' : 'line-clamp-3'}>
  {journal.content}
</p>
<button onClick={() => setExpanded(!expanded)}>
  {expanded ? 'Show less' : 'Read more'}
</button>
```

---

## Common Patterns

### Loading States

```typescript
if (isLoading) {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin h-8 w-8 border-4 border-primary rounded-full border-t-transparent" />
    </div>
  );
}
```

### Error States

```typescript
if (error) {
  return (
    <div className="text-center text-red-500 p-8">
      <p>Failed to load data</p>
      <Button onClick={() => refetch()}>Retry</Button>
    </div>
  );
}
```

### Empty States

```typescript
if (!data?.length) {
  return (
    <div className="text-center text-muted-foreground p-8">
      <p>No items yet</p>
      <Button onClick={() => setIsCreateOpen(true)}>
        Create your first item
      </Button>
    </div>
  );
}
```

---

## Related Documentation

- [Frontend Overview](overview.md)
- [Components](components.md)
- [API Client](api-client.md)
- [State Management](state-management.md)
