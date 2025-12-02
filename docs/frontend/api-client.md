# Frontend API Client Documentation

> Axios configuration and service layer for API communication.

**Last Updated:** 2024-11-30

---

## Architecture

```
src/services/
├── api.ts              # Axios instance configuration
├── taskService.ts      # Task API operations
├── meetingService.ts   # Meeting API operations
├── journalService.ts   # Journal API operations
└── index.ts            # Barrel exports
```

---

## Axios Configuration

**File:** `src/services/api.ts`

```typescript
import axios from 'axios';

// Create configured instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### Configuration Options

| Option | Value | Description |
|--------|-------|-------------|
| `baseURL` | From env or localhost | API base URL |
| `timeout` | 10000ms | Request timeout |
| `Content-Type` | application/json | Default content type |

### Environment Variables

```bash
# frontend/.env
VITE_API_BASE_URL=http://localhost:8000
```

---

## Task Service

**File:** `src/services/taskService.ts`

```typescript
import api from './api';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskCreate {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
}

export interface TaskUpdate {
  title?: string;
  description?: string;
  status?: 'todo' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
}

export const taskService = {
  /**
   * List all tasks with optional status filter
   */
  list: async (status?: string): Promise<Task[]> => {
    const params = status ? { status } : {};
    const response = await api.get('/api/v1/tasks/', { params });
    return response.data;
  },

  /**
   * Get a single task by ID
   */
  get: async (id: string): Promise<Task> => {
    const response = await api.get(`/api/v1/tasks/${id}`);
    return response.data;
  },

  /**
   * Create a new task
   */
  create: async (task: TaskCreate): Promise<Task> => {
    const response = await api.post('/api/v1/tasks/', task);
    return response.data;
  },

  /**
   * Update an existing task
   */
  update: async (id: string, task: TaskUpdate): Promise<Task> => {
    const response = await api.put(`/api/v1/tasks/${id}`, task);
    return response.data;
  },

  /**
   * Delete a task
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/tasks/${id}`);
  },
};
```

### Usage Examples

```typescript
import { taskService } from '@/services';

// List all tasks
const tasks = await taskService.list();

// List with filter
const todoTasks = await taskService.list('todo');

// Get single task
const task = await taskService.get('uuid-here');

// Create task
const newTask = await taskService.create({
  title: 'New Task',
  priority: 'high',
  due_date: '2024-12-15T17:00:00Z'
});

// Update task
const updated = await taskService.update('uuid-here', {
  status: 'completed'
});

// Delete task
await taskService.delete('uuid-here');
```

---

## Meeting Service

**File:** `src/services/meetingService.ts`

```typescript
import api from './api';

export interface Meeting {
  id: string;
  title: string;
  datetime_start: string;
  datetime_end: string;
  location: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MeetingCreate {
  title: string;
  datetime_start: string;
  datetime_end: string;
  location?: string;
  notes?: string;
}

export interface MeetingUpdate {
  title?: string;
  datetime_start?: string;
  datetime_end?: string;
  location?: string;
  notes?: string;
}

export const meetingService = {
  /**
   * List meetings with optional date range
   */
  list: async (fromDate?: string, toDate?: string): Promise<Meeting[]> => {
    const params: Record<string, string> = {};
    if (fromDate) params.from_date = fromDate;
    if (toDate) params.to_date = toDate;
    const response = await api.get('/api/v1/meetings/', { params });
    return response.data;
  },

  /**
   * Get a single meeting by ID
   */
  get: async (id: string): Promise<Meeting> => {
    const response = await api.get(`/api/v1/meetings/${id}`);
    return response.data;
  },

  /**
   * Create a new meeting
   */
  create: async (meeting: MeetingCreate): Promise<Meeting> => {
    const response = await api.post('/api/v1/meetings/', meeting);
    return response.data;
  },

  /**
   * Update an existing meeting
   */
  update: async (id: string, meeting: MeetingUpdate): Promise<Meeting> => {
    const response = await api.put(`/api/v1/meetings/${id}`, meeting);
    return response.data;
  },

  /**
   * Delete a meeting
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/meetings/${id}`);
  },
};
```

### Usage Examples

```typescript
import { meetingService } from '@/services';

// List all meetings
const meetings = await meetingService.list();

// List with date range
const decemberMeetings = await meetingService.list(
  '2024-12-01T00:00:00Z',
  '2024-12-31T23:59:59Z'
);

// Create meeting
const meeting = await meetingService.create({
  title: 'Team Sync',
  datetime_start: '2024-12-01T09:00:00Z',
  datetime_end: '2024-12-01T09:30:00Z',
  location: 'Conference Room A'
});

// Reschedule
await meetingService.update('uuid-here', {
  datetime_start: '2024-12-01T10:00:00Z',
  datetime_end: '2024-12-01T10:30:00Z'
});
```

---

## Journal Service

**File:** `src/services/journalService.ts`

```typescript
import api from './api';

export interface Journal {
  id: string;
  content: string;
  summary: string | null;
  sentiment: 'positive' | 'neutral' | 'negative' | 'mixed' | null;
  created_at: string;
  updated_at: string;
}

export interface JournalCreate {
  content: string;
}

export interface JournalUpdate {
  content?: string;
  summary?: string;
  sentiment?: 'positive' | 'neutral' | 'negative' | 'mixed';
}

export const journalService = {
  /**
   * List journals with optional sentiment filter
   */
  list: async (sentiment?: string): Promise<Journal[]> => {
    const params = sentiment ? { sentiment } : {};
    const response = await api.get('/api/v1/journals/', { params });
    return response.data;
  },

  /**
   * Get a single journal by ID
   */
  get: async (id: string): Promise<Journal> => {
    const response = await api.get(`/api/v1/journals/${id}`);
    return response.data;
  },

  /**
   * Create a new journal entry
   */
  create: async (journal: JournalCreate): Promise<Journal> => {
    const response = await api.post('/api/v1/journals/', journal);
    return response.data;
  },

  /**
   * Update a journal entry
   */
  update: async (id: string, journal: JournalUpdate): Promise<Journal> => {
    const response = await api.put(`/api/v1/journals/${id}`, journal);
    return response.data;
  },

  /**
   * Delete a journal entry
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/journals/${id}`);
  },
};
```

---

## Error Handling

### In Service Layer

```typescript
// Services throw errors, let React Query handle them
export const taskService = {
  list: async () => {
    const response = await api.get('/api/v1/tasks/');
    return response.data;  // Axios throws on non-2xx
  },
};
```

### In Components

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';

function TasksPage() {
  const { data, isError, error, refetch } = useQuery({
    queryKey: ['tasks'],
    queryFn: taskService.list,
  });

  const createMutation = useMutation({
    mutationFn: taskService.create,
    onError: (error: AxiosError) => {
      if (error.response?.status === 422) {
        // Validation error
        const details = error.response.data.detail;
        // Show validation errors
      } else {
        // General error
        toast.error('Failed to create task');
      }
    },
  });

  if (isError) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500">Failed to load tasks</p>
        <Button onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }
}
```

### Error Types

```typescript
import { AxiosError } from 'axios';

interface ValidationError {
  detail: Array<{
    loc: string[];
    msg: string;
    type: string;
  }>;
}

interface ApiError {
  detail: string;
}

// Type guard
function isValidationError(error: unknown): error is AxiosError<ValidationError> {
  return (
    axios.isAxiosError(error) &&
    error.response?.status === 422 &&
    Array.isArray(error.response?.data?.detail)
  );
}

// Usage
try {
  await taskService.create(data);
} catch (error) {
  if (isValidationError(error)) {
    error.response.data.detail.forEach(err => {
      console.log(`${err.loc.join('.')}: ${err.msg}`);
    });
  }
}
```

---

## Type Definitions

### Barrel Export

```typescript
// services/index.ts
export { default as api } from './api';
export * from './taskService';
export * from './meetingService';
export * from './journalService';
```

### Import Pattern

```typescript
// Import everything from services
import { taskService, meetingService, journalService } from '@/services';
import type { Task, Meeting, Journal } from '@/services';
```

---

## Testing Services

```typescript
// __tests__/services/taskService.test.ts
import { taskService } from '@/services';
import api from '@/services/api';

jest.mock('@/services/api');

describe('taskService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lists tasks', async () => {
    const mockTasks = [{ id: '1', title: 'Test' }];
    (api.get as jest.Mock).mockResolvedValue({ data: mockTasks });

    const result = await taskService.list();

    expect(api.get).toHaveBeenCalledWith('/api/v1/tasks/', { params: {} });
    expect(result).toEqual(mockTasks);
  });

  it('creates task', async () => {
    const newTask = { title: 'New Task' };
    const createdTask = { id: '1', ...newTask };
    (api.post as jest.Mock).mockResolvedValue({ data: createdTask });

    const result = await taskService.create(newTask);

    expect(api.post).toHaveBeenCalledWith('/api/v1/tasks/', newTask);
    expect(result).toEqual(createdTask);
  });
});
```

---

## Related Documentation

- [Frontend Overview](overview.md)
- [State Management](state-management.md)
- [API Reference](/docs/api/overview.md)
