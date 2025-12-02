import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Edit2, Check, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuickDatePicker } from "@/components/ui/quick-date-picker";
import { taskService, type Task, type TaskStatus, type TaskPriority } from "@/services";
import { SmartTaskInput } from "@/components/ai";
import { taskCreateSchema, taskUpdateSchema, type TaskCreateFormData, type TaskUpdateFormData } from "@/schemas";
import { useKeyboardShortcut, getShortcutDisplay } from "@/hooks/useKeyboardShortcuts";
import { useTaskModal, getSmartTaskDefaults } from "@/store/modalStore";

const priorityColors: Record<TaskPriority, string> = {
  low: "bg-priority-low",
  medium: "bg-priority-medium",
  high: "bg-priority-high",
  urgent: "bg-priority-urgent",
};

const statusLabels: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function TasksPage() {
  const queryClient = useQueryClient();
  const [isSmartInputOpen, setIsSmartInputOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showEditAdvanced, setShowEditAdvanced] = useState(false);

  // Modal store for draft preservation
  const taskModal = useTaskModal();

  // Create form with Zod validation
  const createForm = useForm<TaskCreateFormData>({
    resolver: zodResolver(taskCreateSchema),
    defaultValues: {
      title: "",
      description: null,
      priority: "medium",
      due_date: null,
      status: "todo",
    },
  });

  // Edit form with Zod validation
  const editForm = useForm<TaskUpdateFormData>({
    resolver: zodResolver(taskUpdateSchema),
  });

  // Apply smart defaults when modal opens
  useEffect(() => {
    if (taskModal.isOpen && !taskModal.editingId) {
      const defaults = getSmartTaskDefaults();
      // Restore draft if exists, otherwise use defaults
      if (taskModal.hasDraft && taskModal.draft) {
        createForm.reset({ ...defaults, ...taskModal.draft });
      } else {
        createForm.reset(defaults);
      }
    }
  }, [taskModal.isOpen, taskModal.editingId, taskModal.hasDraft, taskModal.draft, createForm]);

  // Save draft on form change
  useEffect(() => {
    const subscription = createForm.watch((data) => {
      if (taskModal.isOpen && data.title) {
        taskModal.setDraft(data as Partial<TaskCreateFormData>);
      }
    });
    return () => subscription.unsubscribe();
  }, [createForm, taskModal]);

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

  // Keyboard shortcut: Ctrl+N to create new task
  useKeyboardShortcut("n", () => taskModal.open(), { ctrl: true });

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => taskService.list(),
  });

  const createMutation = useMutation({
    mutationFn: taskService.create,
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      taskModal.close();
      taskModal.clearDraft();
      createForm.reset();
      setShowAdvanced(false);
      toast.success(`Task "${task.title}" created`, {
        description: task.due_date
          ? `Due: ${new Date(task.due_date).toLocaleDateString()}`
          : undefined,
      });
    },
    onError: () => {
      toast.error("Failed to create task");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Task> }) =>
      taskService.update(id, data),
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setEditingTask(null);
      setShowEditAdvanced(false);
      toast.success(`Task "${task.title}" updated`);
    },
    onError: () => {
      toast.error("Failed to update task");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: taskService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task deleted");
    },
    onError: () => {
      toast.error("Failed to delete task");
    },
  });

  const handleCreate = (data: TaskCreateFormData) => {
    createMutation.mutate({
      title: data.title,
      description: data.description || null,
      priority: data.priority,
      due_date: data.due_date || null,
    });
  };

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

  const handleModalClose = (open: boolean) => {
    if (!open) {
      taskModal.close();
      // Don't clear form immediately - draft is preserved
    } else {
      taskModal.open();
    }
  };

  const filteredTasks = statusFilter === "all"
    ? tasks
    : tasks.filter((t) => t.status === statusFilter);

  const tasksByStatus = {
    todo: filteredTasks.filter((t) => t.status === "todo"),
    in_progress: filteredTasks.filter((t) => t.status === "in_progress"),
    completed: filteredTasks.filter((t) => t.status === "completed"),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tasks</h1>
          <p className="text-muted-foreground">Manage your tasks and track progress</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsSmartInputOpen(!isSmartInputOpen)}
            className="border-accent/30 hover:bg-accent/10 hover:border-accent/50"
          >
            <Sparkles className="h-4 w-4 mr-2 text-accent" />
            <span className="text-accent">Smart Input</span>
          </Button>
          <Dialog open={taskModal.isOpen} onOpenChange={handleModalClose}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Task
                <kbd className="ml-2 text-xs opacity-70">
                  {getShortcutDisplay("N", { ctrl: true })}
                </kbd>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={createForm.handleSubmit(handleCreate)}>
                <DialogHeader>
                  <DialogTitle>Create New Task</DialogTitle>
                  <DialogDescription>
                    Add a new task to your list
                    {taskModal.hasDraft && (
                      <span className="ml-2 text-xs text-amber-500">(Draft restored)</span>
                    )}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  {/* Title - Always visible */}
                  <div className="grid gap-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      placeholder="What needs to be done?"
                      autoFocus
                      {...createForm.register("title")}
                    />
                    {createForm.formState.errors.title && (
                      <p className="text-sm text-destructive">
                        {createForm.formState.errors.title.message}
                      </p>
                    )}
                  </div>

                  {/* Due Date - Always visible with quick picker */}
                  <div className="grid gap-2">
                    <Label>Due Date</Label>
                    <Controller
                      name="due_date"
                      control={createForm.control}
                      render={({ field }) => (
                        <QuickDatePicker
                          value={field.value}
                          onChange={field.onChange}
                          showTime
                          placeholder="Select due date (optional)"
                        />
                      )}
                    />
                  </div>

                  {/* Progressive Disclosure - Advanced Options */}
                  <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    {showAdvanced ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                    {showAdvanced ? "Hide" : "Show"} more options
                  </button>

                  {showAdvanced && (
                    <>
                      <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          placeholder="Add details..."
                          {...createForm.register("description")}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="priority">Priority</Label>
                        <Controller
                          name="priority"
                          control={createForm.control}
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
                    </>
                  )}
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleModalClose(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Creating..." : "Create Task"}
                    <kbd className="ml-2 text-xs opacity-70">
                      {getShortcutDisplay("Enter", { ctrl: true })}
                    </kbd>
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Smart Task Input Panel */}
      {isSmartInputOpen && (
        <SmartTaskInput
          onTaskCreated={() => setIsSmartInputOpen(false)}
          onClose={() => setIsSmartInputOpen(false)}
          className="mb-4"
        />
      )}

      <Tabs defaultValue="all" onValueChange={(v) => setStatusFilter(v as TaskStatus | "all")}>
        <TabsList>
          <TabsTrigger value="all">All ({tasks.length})</TabsTrigger>
          <TabsTrigger value="todo">To Do ({tasksByStatus.todo.length})</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress ({tasksByStatus.in_progress.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({tasksByStatus.completed.length})</TabsTrigger>
        </TabsList>

        <TabsContent value={statusFilter} className="mt-4">
          {isLoading ? (
            <p className="text-muted-foreground">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">No tasks found. Create your first task!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredTasks.map((task) => (
                <Card key={task.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`h-3 w-3 rounded-full ${priorityColors[task.priority]}`} />
                        <CardTitle className="text-lg text-foreground">{task.title}</CardTitle>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={task.status === "completed" ? "secondary" : "outline"}>
                          {statusLabels[task.status]}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingTask(task)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(task.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                    {task.description && (
                      <CardDescription className="mt-2">{task.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Priority: {task.priority}</span>
                      {task.due_date && (
                        <span>Due: {new Date(task.due_date).toLocaleDateString()}</span>
                      )}
                      <span>Created: {new Date(task.created_at).toLocaleDateString()}</span>
                    </div>
                    {task.status !== "completed" && (
                      <div className="mt-3 flex gap-2">
                        {task.status === "todo" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateMutation.mutate({ id: task.id, data: { status: "in_progress" } })
                            }
                          >
                            Start Working
                          </Button>
                        )}
                        {task.status === "in_progress" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              updateMutation.mutate({ id: task.id, data: { status: "completed" } })
                            }
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Mark Complete
                          </Button>
                        )}
                      </div>
                    )}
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
              {/* Title - Always visible */}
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

              {/* Status - Always visible for edit */}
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

              {/* Due Date with quick picker */}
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

              {/* Progressive Disclosure */}
              <button
                type="button"
                onClick={() => setShowEditAdvanced(!showEditAdvanced)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
              >
                {showEditAdvanced ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
                {showEditAdvanced ? "Hide" : "Show"} more options
              </button>

              {showEditAdvanced && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-description">Description</Label>
                    <Textarea
                      id="edit-description"
                      {...editForm.register("description")}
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
                </>
              )}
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
