# Frontend Architecture Overview

> React 18 single-page application for the AI Task Manager.

**Last Updated:** 2024-11-30
**Framework:** React 18 + TypeScript + Vite

---

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Layout.tsx          # Main layout with navigation
│   │   └── ui/                 # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       ├── tabs.tsx
│   │       └── textarea.tsx
│   │
│   ├── pages/
│   │   ├── DashboardPage.tsx   # Home dashboard
│   │   ├── TasksPage.tsx       # Task management
│   │   ├── CalendarPage.tsx    # Meeting management
│   │   ├── JournalPage.tsx     # Journal entries
│   │   └── index.ts            # Barrel export
│   │
│   ├── services/
│   │   ├── api.ts              # Axios configuration
│   │   ├── taskService.ts      # Task API client
│   │   ├── meetingService.ts   # Meeting API client
│   │   ├── journalService.ts   # Journal API client
│   │   └── index.ts            # Barrel export
│   │
│   ├── lib/
│   │   └── utils.ts            # Utility functions (cn)
│   │
│   ├── App.tsx                 # Root component with routing
│   ├── main.tsx                # Application entry point
│   └── index.css               # Global styles + Tailwind
│
├── public/                     # Static assets
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

---

## Architecture Diagram

```mermaid
graph TB
    subgraph Entry["Entry Point"]
        A[main.tsx]
    end

    subgraph Core["Core Components"]
        B[App.tsx<br/>Router + QueryClient]
        C[Layout.tsx<br/>Navigation]
    end

    subgraph Pages["Page Components"]
        D[DashboardPage]
        E[TasksPage]
        F[CalendarPage]
        G[JournalPage]
    end

    subgraph Services["API Layer"]
        H[api.ts<br/>Axios Config]
        I[taskService]
        J[meetingService]
        K[journalService]
    end

    subgraph State["State Management"]
        L[React Query<br/>Server State]
        M[Zustand<br/>Client State]
    end

    A --> B
    B --> C
    C --> D
    C --> E
    C --> F
    C --> G

    D --> I
    D --> J
    D --> K
    E --> I
    F --> J
    G --> K

    I --> H
    J --> H
    K --> H

    D --> L
    E --> L
    F --> L
    G --> L

    style M stroke-dasharray: 5 5
```

---

## Key Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.x | UI framework |
| TypeScript | 5.9 | Type safety |
| Vite | 7.2 | Build tool |
| React Router | 7.9 | Client routing |
| React Query | 5.90 | Server state |
| Axios | 1.13 | HTTP client |
| Tailwind CSS | 3.4 | Styling |
| shadcn/ui | latest | Components |
| Lucide | 0.555 | Icons |

---

## Routing

### Route Configuration

```typescript
// App.tsx
<Routes>
  <Route element={<Layout />}>
    <Route path="/" element={<DashboardPage />} />
    <Route path="/tasks" element={<TasksPage />} />
    <Route path="/calendar" element={<CalendarPage />} />
    <Route path="/journal" element={<JournalPage />} />
  </Route>
</Routes>
```

### Navigation Structure

| Route | Page | Description |
|-------|------|-------------|
| `/` | DashboardPage | Overview with metrics |
| `/tasks` | TasksPage | Task management |
| `/calendar` | CalendarPage | Meeting management |
| `/journal` | JournalPage | Journal entries |

---

## State Management

### React Query (Server State)

Used for all API data fetching and mutations:

```typescript
// Query configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      retry: 3,
    },
  },
});
```

**Query Keys:**
```typescript
['tasks']                    // All tasks
['tasks', { status }]        // Filtered tasks
['meetings']                 // All meetings
['meetings', { from, to }]   // Date-filtered
['journals']                 // All journals
['journals', { sentiment }]  // Filtered
```

### Zustand (Client State)

Installed but not yet used. Planned for:
- UI preferences (theme, sidebar state)
- Form drafts
- Offline state

---

## Component Patterns

### Page Component Pattern

```typescript
// Standard page structure
export function TasksPage() {
  // 1. Data fetching
  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskService.list()
  });

  // 2. Mutations
  const createMutation = useMutation({
    mutationFn: taskService.create,
    onSuccess: () => queryClient.invalidateQueries(['tasks'])
  });

  // 3. Local state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [filter, setFilter] = useState<string>('all');

  // 4. Render
  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {/* Page content */}
    </div>
  );
}
```

### Dialog Pattern

```typescript
// Create/Edit dialog pattern
<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogTrigger asChild>
    <Button>Add Item</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Create Item</DialogTitle>
    </DialogHeader>
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <Button type="submit">Save</Button>
    </form>
  </DialogContent>
</Dialog>
```

---

## Styling

### Tailwind Configuration

```javascript
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Custom colors via CSS variables
      }
    }
  },
  plugins: [require('tailwindcss-animate')]
}
```

### CSS Variables

```css
/* index.css */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  --secondary: 210 40% 96.1%;
  /* ... */
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  /* ... */
}
```

### Class Merging

```typescript
// lib/utils.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Usage
<div className={cn(
  'base-classes',
  condition && 'conditional-classes',
  className
)} />
```

---

## API Integration

### Service Layer

Each domain has a dedicated service:

```typescript
// services/taskService.ts
import api from './api';

export const taskService = {
  list: (status?: string) =>
    api.get('/tasks/', { params: { status } }).then(r => r.data),

  get: (id: string) =>
    api.get(`/tasks/${id}`).then(r => r.data),

  create: (task: TaskCreate) =>
    api.post('/tasks/', task).then(r => r.data),

  update: (id: string, task: TaskUpdate) =>
    api.put(`/tasks/${id}`, task).then(r => r.data),

  delete: (id: string) =>
    api.delete(`/tasks/${id}`)
};
```

### Axios Configuration

```typescript
// services/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

// Auth interceptor (for future use)
api.interceptors.request.use(config => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Error handling
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Handle unauthorized
    }
    return Promise.reject(error);
  }
);
```

---

## Environment Variables

```bash
# frontend/.env
VITE_API_BASE_URL=http://localhost:8000
VITE_API_V1_PREFIX=/api/v1
```

**Access in code:**
```typescript
const baseUrl = import.meta.env.VITE_API_BASE_URL;
```

---

## Build & Development

### Development

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### Production Build

```bash
npm run build
# Output: frontend/dist/

npm run preview
# Preview production build
```

### Type Checking

```bash
npm run typecheck
```

---

## Related Documentation

- [Pages Documentation](pages.md)
- [Components](components.md)
- [State Management](state-management.md)
- [API Client](api-client.md)
