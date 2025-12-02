# Frontend State Management

> Server state with React Query and client state patterns.

**Last Updated:** 2024-11-30

---

## State Architecture

```mermaid
graph LR
    subgraph Server["Server State (React Query)"]
        A[Tasks Cache]
        B[Meetings Cache]
        C[Journals Cache]
    end

    subgraph Client["Client State (Zustand/React)"]
        D[UI State]
        E[Form State]
        F[Preferences]
    end

    subgraph API["Backend API"]
        G[FastAPI]
    end

    A --> G
    B --> G
    C --> G
    D --> A
    D --> B
    D --> C
```

---

## React Query Configuration

### Query Client Setup

```typescript
// App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,      // 1 minute
      gcTime: 1000 * 60 * 5,     // 5 minutes (formerly cacheTime)
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* App content */}
    </QueryClientProvider>
  );
}
```

### Configuration Explained

| Option | Value | Purpose |
|--------|-------|---------|
| `staleTime` | 60s | Data considered fresh for 1 minute |
| `gcTime` | 5min | Unused cache garbage collected after 5 min |
| `retry` | 3 | Retry failed requests 3 times |
| `refetchOnWindowFocus` | true | Refetch when window regains focus |
| `refetchOnReconnect` | true | Refetch when network reconnects |

---

## Query Patterns

### Basic Query

```typescript
import { useQuery } from '@tanstack/react-query';
import { taskService } from '@/services';

function TasksPage() {
  const {
    data: tasks,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskService.list()
  });

  if (isLoading) return <Spinner />;
  if (isError) return <Error message={error.message} onRetry={refetch} />;

  return <TaskList tasks={tasks} />;
}
```

### Query with Parameters

```typescript
// Filter by status
const { data: tasks } = useQuery({
  queryKey: ['tasks', { status: filter }],
  queryFn: () => taskService.list(filter),
  enabled: filter !== undefined  // Only run if filter is set
});

// Date range filter
const { data: meetings } = useQuery({
  queryKey: ['meetings', { from: fromDate, to: toDate }],
  queryFn: () => meetingService.list(fromDate, toDate)
});
```

### Query Key Patterns

```typescript
// Entity list
['tasks']
['meetings']
['journals']

// Filtered list
['tasks', { status: 'todo' }]
['journals', { sentiment: 'positive' }]
['meetings', { from: '2024-12-01', to: '2024-12-31' }]

// Single entity
['tasks', taskId]
['meetings', meetingId]
['journals', journalId]
```

---

## Mutation Patterns

### Basic Mutation

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';

function TaskForm() {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: taskService.create,
    onSuccess: () => {
      // Invalidate and refetch tasks
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (error) => {
      console.error('Failed to create task:', error);
    }
  });

  const handleSubmit = (data: TaskCreate) => {
    createMutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <Button disabled={createMutation.isPending}>
        {createMutation.isPending ? 'Creating...' : 'Create'}
      </Button>
    </form>
  );
}
```

### Mutation with Callbacks

```typescript
const updateMutation = useMutation({
  mutationFn: ({ id, data }: { id: string; data: TaskUpdate }) =>
    taskService.update(id, data),

  onMutate: async ({ id, data }) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries({ queryKey: ['tasks'] });

    // Snapshot previous value
    const previousTasks = queryClient.getQueryData(['tasks']);

    // Optimistically update
    queryClient.setQueryData(['tasks'], (old: Task[]) =>
      old.map(t => t.id === id ? { ...t, ...data } : t)
    );

    return { previousTasks };
  },

  onError: (err, variables, context) => {
    // Rollback on error
    queryClient.setQueryData(['tasks'], context?.previousTasks);
  },

  onSettled: () => {
    // Refetch to ensure consistency
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  }
});
```

### Delete Mutation

```typescript
const deleteMutation = useMutation({
  mutationFn: taskService.delete,

  onMutate: async (deletedId) => {
    await queryClient.cancelQueries({ queryKey: ['tasks'] });

    const previousTasks = queryClient.getQueryData(['tasks']);

    // Optimistically remove
    queryClient.setQueryData(['tasks'], (old: Task[]) =>
      old.filter(t => t.id !== deletedId)
    );

    return { previousTasks };
  },

  onError: (err, deletedId, context) => {
    queryClient.setQueryData(['tasks'], context?.previousTasks);
  },

  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  }
});
```

---

## Cache Invalidation Strategy

### After Mutations

```typescript
// Create - invalidate list
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: ['tasks'] });
}

// Update - invalidate list and specific item
onSuccess: (data, variables) => {
  queryClient.invalidateQueries({ queryKey: ['tasks'] });
  queryClient.invalidateQueries({ queryKey: ['tasks', variables.id] });
}

// Delete - invalidate list
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: ['tasks'] });
}
```

### Manual Invalidation

```typescript
// Invalidate all tasks
queryClient.invalidateQueries({ queryKey: ['tasks'] });

// Invalidate specific task
queryClient.invalidateQueries({ queryKey: ['tasks', taskId] });

// Invalidate all queries starting with 'tasks'
queryClient.invalidateQueries({ queryKey: ['tasks'], exact: false });
```

---

## Local Component State

### Form State

```typescript
function CreateTaskDialog() {
  // Form state (local to component)
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');

  // Reset form
  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
  };

  // Handle submit
  const handleSubmit = () => {
    createMutation.mutate({
      title,
      description: description || undefined,
      priority,
      due_date: dueDate || undefined
    });
  };
}
```

### UI State

```typescript
function TasksPage() {
  // Dialog state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Filter state
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
}
```

---

## Zustand Store (Planned)

For more complex client state, Zustand is installed but not yet used.

### Planned Store Structure

```typescript
// stores/uiStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  // Theme
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;

  // Sidebar
  sidebarOpen: boolean;
  toggleSidebar: () => void;

  // Preferences
  defaultPriority: Priority;
  setDefaultPriority: (priority: Priority) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),

      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

      defaultPriority: 'medium',
      setDefaultPriority: (priority) => set({ defaultPriority: priority }),
    }),
    {
      name: 'ui-preferences',
    }
  )
);
```

### Usage

```typescript
function Settings() {
  const { theme, setTheme, defaultPriority, setDefaultPriority } = useUIStore();

  return (
    <div>
      <Select value={theme} onValueChange={setTheme}>
        <SelectItem value="light">Light</SelectItem>
        <SelectItem value="dark">Dark</SelectItem>
        <SelectItem value="system">System</SelectItem>
      </Select>

      <Select value={defaultPriority} onValueChange={setDefaultPriority}>
        <SelectItem value="low">Low</SelectItem>
        <SelectItem value="medium">Medium</SelectItem>
        <SelectItem value="high">High</SelectItem>
      </Select>
    </div>
  );
}
```

---

## Best Practices

### 1. Query Keys

- Use arrays for query keys
- Include all dependencies that affect the query
- Be consistent across the app

```typescript
// Good
['tasks']
['tasks', { status }]
['tasks', id]

// Avoid
'tasks'
['tasks-' + status]
```

### 2. Separate Server and Client State

```typescript
// Server state (React Query)
const { data: tasks } = useQuery(...);

// Client state (useState/Zustand)
const [filter, setFilter] = useState('all');
```

### 3. Optimistic Updates for Better UX

```typescript
// Immediate feedback, revert on error
onMutate: async (newData) => {
  await queryClient.cancelQueries({ queryKey: ['tasks'] });
  const previous = queryClient.getQueryData(['tasks']);
  queryClient.setQueryData(['tasks'], (old) => [...old, newData]);
  return { previous };
},
onError: (err, newData, context) => {
  queryClient.setQueryData(['tasks'], context.previous);
}
```

### 4. Error Handling

```typescript
const { data, isError, error, refetch } = useQuery({
  queryKey: ['tasks'],
  queryFn: taskService.list,
});

if (isError) {
  return (
    <ErrorDisplay
      message={error.message}
      onRetry={refetch}
    />
  );
}
```

---

## Related Documentation

- [Frontend Overview](overview.md)
- [API Client](api-client.md)
- [Pages Documentation](pages.md)
