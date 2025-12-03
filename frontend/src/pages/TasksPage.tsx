import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LayoutList, LayoutGrid, Filter } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuickDatePicker } from "@/components/ui/quick-date-picker";
import { taskService, type Task, type TaskStatus } from "@/services";
import { UnifiedTaskModal, TaskRow } from "@/components/task";
import { taskUpdateSchema, type TaskUpdateFormData } from "@/schemas";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcuts";

type ViewMode = "list" | "cards";
type FilterPreset = "all" | "today" | "week" | "overdue";

export function TasksPage() {
  const queryClient = useQueryClient();
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [filterPreset, setFilterPreset] = useState<FilterPreset>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Edit form
  const editForm = useForm<TaskUpdateFormData>({
    resolver: zodResolver(taskUpdateSchema),
  });

  // Populate edit form when editing task changes
  useEffect(() => {
    if (editingTask) {
      editForm.reset({
        title: editingTask.title,
        description: editingTask.description,
        priority: editingTask.priority,
        status: editingTask.status,
        due_date: editingTask.due_date,
      });
    }
  }, [editingTask, editForm]);

  // Keyboard shortcut: Ctrl+N to open create modal
  useKeyboardShortcut("n", () => setCreateModalOpen(true), { ctrl: true });

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => taskService.list(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Task> }) =>
      taskService.update(id, data),
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setEditingTask(null);
      toast.success(`Task "${task.title}" updated`);
    },
    onError: () => {
      toast.error("Failed to update task");
    },
  });

  const handleUpdate = (data: TaskUpdateFormData) => {
    if (!editingTask) return;
    updateMutation.mutate({
      id: editingTask.id,
      data: {
        title: data.title,
        description: data.description || null,
        priority: data.priority,
        status: data.status,
        due_date: data.due_date || null,
      },
    });
  };

  // Filter logic
  const filteredTasks = useMemo(() => {
    let result = tasks;

    // Status filter
    if (statusFilter !== "all") {
      result = result.filter((t) => t.status === statusFilter);
    }

    // Date preset filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() + 7);

    if (filterPreset === "today") {
      result = result.filter((t) => {
        if (!t.due_date) return false;
        const dueDate = new Date(t.due_date);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate.getTime() === today.getTime();
      });
    } else if (filterPreset === "week") {
      result = result.filter((t) => {
        if (!t.due_date) return false;
        const dueDate = new Date(t.due_date);
        return dueDate >= today && dueDate <= weekEnd;
      });
    } else if (filterPreset === "overdue") {
      result = result.filter((t) => {
        if (!t.due_date || t.status === "completed") return false;
        return new Date(t.due_date) < today;
      });
    }

    return result;
  }, [tasks, statusFilter, filterPreset]);

  const taskCounts = useMemo(() => ({
    all: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    completed: tasks.filter((t) => t.status === "completed").length,
  }), [tasks]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tasks</h1>
          <p className="text-muted-foreground">Manage your tasks and track progress</p>
        </div>

        <UnifiedTaskModal
          onTaskCreated={() => setCreateModalOpen(false)}
        />
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <div className="flex gap-1 p-1 bg-secondary rounded-lg">
            {(["all", "today", "week", "overdue"] as FilterPreset[]).map((preset) => (
              <button
                key={preset}
                onClick={() => setFilterPreset(preset)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  filterPreset === preset
                    ? "bg-background shadow text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {preset === "all" ? "All" : preset === "today" ? "Today" : preset === "week" ? "This Week" : "Overdue"}
              </button>
            ))}
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1 p-1 bg-secondary rounded-lg">
          <button
            onClick={() => setViewMode("list")}
            className={`p-2 rounded-md transition-colors ${
              viewMode === "list" ? "bg-background shadow" : "text-muted-foreground hover:text-foreground"
            }`}
            title="List View"
          >
            <LayoutList className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("cards")}
            className={`p-2 rounded-md transition-colors ${
              viewMode === "cards" ? "bg-background shadow" : "text-muted-foreground hover:text-foreground"
            }`}
            title="Card View"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Status Tabs */}
      <Tabs defaultValue="all" onValueChange={(v) => setStatusFilter(v as TaskStatus | "all")}>
        <TabsList>
          <TabsTrigger value="all">All ({taskCounts.all})</TabsTrigger>
          <TabsTrigger value="todo">To Do ({taskCounts.todo})</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress ({taskCounts.in_progress})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({taskCounts.completed})</TabsTrigger>
        </TabsList>

        <TabsContent value={statusFilter} className="mt-4">
          {isLoading ? (
            <p className="text-muted-foreground">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">
                  {filterPreset !== "all"
                    ? `No tasks matching "${filterPreset}" filter.`
                    : "No tasks found. Create your first task!"}
                </p>
              </CardContent>
            </Card>
          ) : viewMode === "list" ? (
            /* List View - Compact rows */
            <div className="space-y-2">
              {filteredTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onEdit={setEditingTask}
                />
              ))}
            </div>
          ) : (
            /* Card View - Original expanded cards */
            <div className="grid gap-4">
              {filteredTasks.map((task) => (
                <Card key={task.id} className="hover:shadow-sm transition-shadow">
                  <CardContent className="p-4">
                    <TaskRow
                      task={task}
                      onEdit={setEditingTask}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Task Dialog */}
      <Dialog open={!!editingTask} onOpenChange={() => setEditingTask(null)}>
        <DialogContent>
          <form onSubmit={editForm.handleSubmit(handleUpdate)}>
            <DialogHeader>
              <DialogTitle>Edit Task</DialogTitle>
              <DialogDescription>Update task details</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  autoFocus
                  {...editForm.register("title")}
                />
                {editForm.formState.errors.title && (
                  <p className="text-sm text-destructive">
                    {editForm.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Status</Label>
                  <Controller
                    name="status"
                    control={editForm.control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todo">To Do</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Priority</Label>
                  <Controller
                    name="priority"
                    control={editForm.control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label>Due Date</Label>
                <Controller
                  name="due_date"
                  control={editForm.control}
                  render={({ field }) => (
                    <QuickDatePicker
                      value={field.value}
                      onChange={field.onChange}
                      showTime
                      placeholder="Select due date"
                    />
                  )}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  rows={3}
                  {...editForm.register("description")}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingTask(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
