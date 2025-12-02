# Frontend Components Documentation

> UI component library and patterns for the AI Task Manager.

**Last Updated:** 2024-11-30

---

## Component Architecture

```
src/components/
├── Layout.tsx           # Main layout wrapper
└── ui/                  # shadcn/ui components
    ├── button.tsx
    ├── card.tsx
    ├── dialog.tsx
    ├── input.tsx
    ├── label.tsx
    ├── select.tsx
    ├── tabs.tsx
    ├── textarea.tsx
    └── badge.tsx
```

---

## Layout Component

**File:** `src/components/Layout.tsx`

The main layout wrapper that provides consistent navigation and structure.

### Features

- Navigation bar with 4 main sections
- Active route highlighting
- Responsive design
- Footer with app info

### Structure

```typescript
export function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="border-b bg-background">
        <div className="container flex items-center h-16">
          <Link to="/" className="font-bold text-xl">
            AI Task Manager
          </Link>

          <div className="ml-auto flex gap-4">
            <NavLink to="/" icon={<Home />}>Dashboard</NavLink>
            <NavLink to="/tasks" icon={<CheckSquare />}>Tasks</NavLink>
            <NavLink to="/calendar" icon={<Calendar />}>Calendar</NavLink>
            <NavLink to="/journal" icon={<BookOpen />}>Journal</NavLink>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 container py-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t py-4 text-center text-sm text-muted-foreground">
        AI Task Manager v0.1.0
      </footer>
    </div>
  );
}
```

### Navigation Links

| Link | Route | Icon |
|------|-------|------|
| Dashboard | `/` | `Home` |
| Tasks | `/tasks` | `CheckSquare` |
| Calendar | `/calendar` | `Calendar` |
| Journal | `/journal` | `BookOpen` |

### Responsive Behavior

```typescript
// Labels hidden on small screens
<NavLink to="/tasks" icon={<CheckSquare />}>
  <span className="hidden sm:inline">Tasks</span>
</NavLink>
```

---

## shadcn/ui Components

All UI components use [shadcn/ui](https://ui.shadcn.com/) built on Radix primitives.

### Button

```typescript
import { Button } from '@/components/ui/button';

// Variants
<Button>Default</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

// Sizes
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
<Button size="icon"><Plus /></Button>

// With icon
<Button>
  <Plus className="mr-2 h-4 w-4" />
  Add Item
</Button>

// Loading state
<Button disabled>
  <Loader className="mr-2 h-4 w-4 animate-spin" />
  Loading...
</Button>
```

### Card

```typescript
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter
} from '@/components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Task Title</CardTitle>
    <CardDescription>Optional description</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Card content goes here</p>
  </CardContent>
  <CardFooter className="flex justify-between">
    <Button variant="outline">Cancel</Button>
    <Button>Save</Button>
  </CardFooter>
</Card>
```

### Dialog

```typescript
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';

const [open, setOpen] = useState(false);

<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Dialog Title</DialogTitle>
      <DialogDescription>
        Optional description text
      </DialogDescription>
    </DialogHeader>

    <div className="py-4">
      {/* Dialog body content */}
    </div>

    <DialogFooter>
      <Button variant="outline" onClick={() => setOpen(false)}>
        Cancel
      </Button>
      <Button onClick={handleSubmit}>Save</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

### Input

```typescript
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

<div className="space-y-2">
  <Label htmlFor="title">Title</Label>
  <Input
    id="title"
    placeholder="Enter title..."
    value={title}
    onChange={(e) => setTitle(e.target.value)}
  />
</div>

// With icon
<div className="relative">
  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
  <Input className="pl-10" placeholder="Search..." />
</div>
```

### Textarea

```typescript
import { Textarea } from '@/components/ui/textarea';

<div className="space-y-2">
  <Label htmlFor="content">Journal Entry</Label>
  <Textarea
    id="content"
    placeholder="Write your thoughts..."
    value={content}
    onChange={(e) => setContent(e.target.value)}
    rows={6}
  />
</div>
```

### Select

```typescript
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select';

<div className="space-y-2">
  <Label>Priority</Label>
  <Select value={priority} onValueChange={setPriority}>
    <SelectTrigger>
      <SelectValue placeholder="Select priority" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="low">Low</SelectItem>
      <SelectItem value="medium">Medium</SelectItem>
      <SelectItem value="high">High</SelectItem>
      <SelectItem value="urgent">Urgent</SelectItem>
    </SelectContent>
  </Select>
</div>
```

### Tabs

```typescript
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent
} from '@/components/ui/tabs';

<Tabs defaultValue="all" onValueChange={setFilter}>
  <TabsList>
    <TabsTrigger value="all">All</TabsTrigger>
    <TabsTrigger value="todo">To Do</TabsTrigger>
    <TabsTrigger value="in_progress">In Progress</TabsTrigger>
    <TabsTrigger value="completed">Completed</TabsTrigger>
  </TabsList>

  <TabsContent value="all">
    {/* All tasks */}
  </TabsContent>
  <TabsContent value="todo">
    {/* Todo tasks only */}
  </TabsContent>
</Tabs>
```

### Badge

```typescript
import { Badge } from '@/components/ui/badge';

// Default
<Badge>Default</Badge>

// Variants
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Error</Badge>
<Badge variant="outline">Outline</Badge>

// Status badges
<Badge className="bg-yellow-500">todo</Badge>
<Badge className="bg-blue-500">in_progress</Badge>
<Badge className="bg-green-500">completed</Badge>

// Priority badges
const priorityColors = {
  low: 'bg-green-500',
  medium: 'bg-yellow-500',
  high: 'bg-orange-500',
  urgent: 'bg-red-500'
};
<Badge className={priorityColors[task.priority]}>
  {task.priority}
</Badge>
```

---

## Custom Component Patterns

### TaskCard

A compound component for displaying tasks:

```typescript
interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: string) => void;
}

export function TaskCard({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg">{task.title}</CardTitle>
          <div className="flex gap-2 mt-1">
            <Badge>{task.status}</Badge>
            <Badge className={priorityColors[task.priority]}>
              {task.priority}
            </Badge>
          </div>
        </div>
        {task.due_date && (
          <span className="text-sm text-muted-foreground">
            Due: {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </CardHeader>

      {task.description && (
        <CardContent>
          <p className="text-muted-foreground">{task.description}</p>
        </CardContent>
      )}

      <CardFooter className="flex gap-2">
        {task.status === 'todo' && (
          <Button
            size="sm"
            onClick={() => onStatusChange(task.id, 'in_progress')}
          >
            Start
          </Button>
        )}
        {task.status === 'in_progress' && (
          <Button
            size="sm"
            onClick={() => onStatusChange(task.id, 'completed')}
          >
            Complete
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={() => onEdit(task)}>
          Edit
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => onDelete(task.id)}
        >
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
```

### FormDialog

Reusable dialog pattern for create/edit forms:

```typescript
interface FormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  onSubmit: () => void;
  isLoading?: boolean;
  submitLabel?: string;
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  isLoading,
  submitLabel = 'Save'
}: FormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>{description}</DialogDescription>
          )}
        </DialogHeader>

        <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
          <div className="space-y-4 py-4">
            {children}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

---

## Styling Utilities

### cn() Function

Combines class names with conflict resolution:

```typescript
// lib/utils.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Usage
<div className={cn(
  'base-class',
  isActive && 'active-class',
  className // Allow override from props
)} />
```

### Common Utility Classes

```typescript
// Flexbox
'flex items-center justify-between'
'flex flex-col gap-4'

// Grid
'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'

// Spacing
'space-y-4'  // Vertical spacing between children
'space-x-2'  // Horizontal spacing

// Text
'text-sm text-muted-foreground'
'font-medium'
'line-clamp-3'  // Truncate to 3 lines

// Interactive
'cursor-pointer hover:bg-accent'
'transition-colors'
```

---

## Icons

Using Lucide React icons:

```typescript
import {
  Home,
  CheckSquare,
  Calendar,
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Loader,
  Search,
  X
} from 'lucide-react';

// Usage
<Home className="h-4 w-4" />
<Plus className="h-4 w-4 mr-2" />
<Loader className="h-4 w-4 animate-spin" />
```

---

## Related Documentation

- [Frontend Overview](overview.md)
- [Pages Documentation](pages.md)
- [State Management](state-management.md)
