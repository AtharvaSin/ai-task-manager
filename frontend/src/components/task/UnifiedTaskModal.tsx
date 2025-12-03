import { useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Sparkles, Loader2, Check, X, Calendar, Flag, Plus, Wand2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAIOperation } from "@/hooks/useAIOperation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { aiService, type ParsedTask } from "@/services/aiService";
import { taskService, type Task } from "@/services/taskService";
import { cn } from "@/lib/utils";
import { PRIORITY_CONFIG } from "@/lib/constants";
import { formatDate } from "@/lib/dateUtils";

const taskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  due_date: z.string().optional(),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface UnifiedTaskModalProps {
  onTaskCreated?: (task: Task) => void;
  trigger?: React.ReactNode;
}

export function UnifiedTaskModal({ onTaskCreated, trigger }: UnifiedTaskModalProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"ai" | "manual">("ai");
  const [aiInput, setAiInput] = useState("");
  const [parsedPreview, setParsedPreview] = useState<ParsedTask | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      due_date: "",
    },
  });

  // AI Parse mutation
  const parseMutation = useAIOperation({
    type: "parse-task",
    message: "Parsing task...",
    mutationFn: (text: string) => aiService.parseTask(text),
    onSuccess: (data) => {
      setParsedPreview(data);
      setShowPreview(true);
    },
  });

  // AI Create mutation
  const aiCreateMutation = useAIOperation({
    type: "create-task",
    message: "Creating task...",
    mutationFn: (text: string) => aiService.createTaskFromText(text),
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      handleClose();
      onTaskCreated?.(task);
    },
  });

  // Manual create mutation
  const manualCreateMutation = useAIOperation({
    type: "create-task",
    message: "Creating task...",
    mutationFn: (data: TaskFormData) => taskService.create({
      title: data.title,
      description: data.description || undefined,
      priority: data.priority,
      due_date: data.due_date || undefined,
      status: "todo",
    }),
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      handleClose();
      onTaskCreated?.(task);
    },
  });

  const handleClose = useCallback(() => {
    setOpen(false);
    setAiInput("");
    setParsedPreview(null);
    setShowPreview(false);
    form.reset();
  }, [form]);

  const handleParse = useCallback(() => {
    if (aiInput.trim()) {
      parseMutation.mutate(aiInput.trim());
    }
  }, [aiInput, parseMutation]);

  const handleAICreate = useCallback(() => {
    if (aiInput.trim()) {
      aiCreateMutation.mutate(aiInput.trim());
    }
  }, [aiInput, aiCreateMutation]);

  const handleManualCreate = useCallback((data: TaskFormData) => {
    manualCreateMutation.mutate(data);
  }, [manualCreateMutation]);

  const handleCancelPreview = useCallback(() => {
    setParsedPreview(null);
    setShowPreview(false);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (showPreview && parsedPreview) {
        handleAICreate();
      } else {
        handleParse();
      }
    }
  };

  const isLoading = parseMutation.isPending || aiCreateMutation.isPending || manualCreateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add Task
          </DialogTitle>
          <DialogDescription>
            Create a task using AI or enter details manually.
          </DialogDescription>
        </DialogHeader>

        {/* Mode Toggle */}
        <div className="flex gap-2 p-1 bg-secondary rounded-lg">
          <button
            type="button"
            onClick={() => setMode("ai")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
              mode === "ai"
                ? "bg-background shadow text-accent"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Wand2 className="h-4 w-4" />
            AI Parse
          </button>
          <button
            type="button"
            onClick={() => setMode("manual")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
              mode === "manual"
                ? "bg-background shadow"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Plus className="h-4 w-4" />
            Manual
          </button>
        </div>

        {mode === "ai" ? (
          /* AI Mode */
          <div className="space-y-4">
            <div className="relative">
              <Textarea
                placeholder='Try: "Call mom tomorrow at 3pm, high priority" or "Finish report by Friday"'
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="min-h-[100px] pr-10"
                disabled={isLoading}
              />
              {isLoading && (
                <div className="absolute right-3 top-3">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>

            {/* Parsed Preview */}
            {showPreview && parsedPreview && (
              <div className="rounded-lg border border-accent/20 bg-accent/5 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-accent">AI Preview</span>
                  <Badge variant="outline" className="text-xs">
                    {Math.round(parsedPreview.confidence * 100)}% confident
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div>
                    <span className="text-sm font-medium">Title: </span>
                    <span className="text-sm">{parsedPreview.title}</span>
                  </div>

                  {parsedPreview.description && (
                    <div>
                      <span className="text-sm font-medium">Details: </span>
                      <span className="text-sm text-muted-foreground">
                        {parsedPreview.description}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-4 pt-1">
                    <div className="flex items-center gap-2">
                      <Flag className="h-4 w-4 text-muted-foreground" />
                      <div
                        className={cn(
                          "h-2.5 w-2.5 rounded-full",
                          PRIORITY_CONFIG[parsedPreview.priority]?.color || "bg-gray-500"
                        )}
                      />
                      <span className="text-sm">
                        {PRIORITY_CONFIG[parsedPreview.priority]?.label}
                      </span>
                    </div>

                    {parsedPreview.due_date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{formatDate(parsedPreview.due_date)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Error display */}
            {(parseMutation.isError || aiCreateMutation.isError) && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3">
                <p className="text-sm text-destructive">
                  {parseMutation.error?.message ||
                    aiCreateMutation.error?.message ||
                    "Failed to process. Please try again."}
                </p>
              </div>
            )}

            {/* AI Actions */}
            <div className="flex justify-end gap-2">
              {showPreview && parsedPreview ? (
                <>
                  <Button variant="outline" size="sm" onClick={handleCancelPreview} disabled={isLoading}>
                    <X className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" onClick={handleAICreate} disabled={isLoading}>
                    {aiCreateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4 mr-1" />
                    )}
                    Create Task
                  </Button>
                </>
              ) : (
                <Button size="sm" onClick={handleParse} disabled={!aiInput.trim() || isLoading}>
                  {parseMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-1" />
                  )}
                  Parse with AI
                </Button>
              )}
            </div>
          </div>
        ) : (
          /* Manual Mode */
          <form onSubmit={form.handleSubmit(handleManualCreate)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="What needs to be done?"
                {...form.register("title")}
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={form.watch("priority")}
                  onValueChange={(value) => form.setValue("priority", value as TaskFormData["priority"])}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-priority-low" />
                        Low
                      </div>
                    </SelectItem>
                    <SelectItem value="medium">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-priority-medium" />
                        Medium
                      </div>
                    </SelectItem>
                    <SelectItem value="high">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-priority-high" />
                        High
                      </div>
                    </SelectItem>
                    <SelectItem value="urgent">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-priority-urgent" />
                        Urgent
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="due_date">Due Date</Label>
                <Input
                  id="due_date"
                  type="date"
                  {...form.register("due_date")}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Add more details (optional)"
                rows={3}
                {...form.register("description")}
              />
            </div>

            {manualCreateMutation.isError && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3">
                <p className="text-sm text-destructive">
                  {manualCreateMutation.error?.message || "Failed to create task."}
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {manualCreateMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4 mr-1" />
                )}
                Create Task
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default UnifiedTaskModal;
