import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Pencil, Trash2, Play, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { taskService, type Task, type TaskWithProject } from "@/services/taskService";
import { TaskSourceBadge } from "./TaskSourceBadge";
import { cn } from "@/lib/utils";

interface TaskRowProps {
  task: Task | TaskWithProject;
  onEdit?: (task: Task) => void;
  projectName?: string | null;
  projectColor?: string | null;
}

const priorityConfig = {
  low: { color: "bg-priority-low", label: "Low" },
  medium: { color: "bg-priority-medium", label: "Medium" },
  high: { color: "bg-priority-high", label: "High" },
  urgent: { color: "bg-priority-urgent", label: "Urgent" },
};

const statusConfig = {
  todo: { label: "To Do", variant: "outline" as const },
  in_progress: { label: "In Progress", variant: "default" as const },
  completed: { label: "Done", variant: "secondary" as const },
  cancelled: { label: "Cancelled", variant: "destructive" as const },
};

function isTaskWithProject(task: Task | TaskWithProject): task is TaskWithProject {
  return "project_name" in task;
}

export function TaskRow({ task, onEdit, projectName, projectColor }: TaskRowProps) {
  const queryClient = useQueryClient();
  const [isHovered, setIsHovered] = useState(false);

  // Get project info from task or props
  const taskProjectName = isTaskWithProject(task)
    ? task.project_name
    : projectName;
  const taskProjectColor = isTaskWithProject(task)
    ? task.project_color
    : projectColor;

  const updateMutation = useMutation({
    mutationFn: (updates: Partial<Task>) => taskService.update(task.id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => taskService.delete(task.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const handleStatusChange = (newStatus: string) => {
    updateMutation.mutate({ status: newStatus as Task["status"] });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this task?")) {
      deleteMutation.mutate();
    }
  };

  const formatDueDate = (dateStr: string | undefined | null) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    }
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== "completed";
  const isLoading = updateMutation.isPending || deleteMutation.isPending;

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-lg border transition-all duration-150",
        "hover:bg-secondary/50 hover:shadow-sm",
        task.status === "completed" && "opacity-60",
        isLoading && "opacity-50 pointer-events-none"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Priority indicator */}
      <div
        className={cn(
          "h-2.5 w-2.5 rounded-full shrink-0",
          priorityConfig[task.priority]?.color || "bg-gray-500"
        )}
        title={`Priority: ${priorityConfig[task.priority]?.label}`}
      />

      {/* Task content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={cn(
              "text-sm font-medium truncate",
              task.status === "completed" && "line-through text-muted-foreground"
            )}
          >
            {task.title}
          </span>
          {task.source && task.source !== "manual" && (
            <TaskSourceBadge
              source={task.source}
              projectName={taskProjectName}
              projectColor={taskProjectColor}
              phaseName={task.roadmap_phase}
              showIcon={true}
            />
          )}
        </div>
        {task.description && (
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {task.description}
          </p>
        )}
      </div>

      {/* Due date */}
      {task.due_date && (
        <span
          className={cn(
            "text-xs shrink-0",
            isOverdue ? "text-destructive font-medium" : "text-muted-foreground"
          )}
        >
          {formatDueDate(task.due_date)}
        </span>
      )}

      {/* Status badge */}
      <Badge variant={statusConfig[task.status]?.variant || "outline"} className="shrink-0 text-xs">
        {statusConfig[task.status]?.label || task.status}
      </Badge>

      {/* Actions - show on hover */}
      <div
        className={cn(
          "flex items-center gap-1 transition-opacity duration-150",
          isHovered ? "opacity-100" : "opacity-0"
        )}
      >
        {task.status === "todo" && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => handleStatusChange("in_progress")}
            title="Start Working"
          >
            <Play className="h-3.5 w-3.5" />
          </Button>
        )}
        {task.status === "in_progress" && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => handleStatusChange("completed")}
            title="Mark Complete"
          >
            <Check className="h-3.5 w-3.5" />
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <MoreHorizontal className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onClick={() => onEdit?.(task)}>
              <Pencil className="h-4 w-4 mr-2" />
              Edit
            </DropdownMenuItem>
            {task.status !== "todo" && (
              <DropdownMenuItem onClick={() => handleStatusChange("todo")}>
                Move to To Do
              </DropdownMenuItem>
            )}
            {task.status !== "in_progress" && (
              <DropdownMenuItem onClick={() => handleStatusChange("in_progress")}>
                Start Working
              </DropdownMenuItem>
            )}
            {task.status !== "completed" && (
              <DropdownMenuItem onClick={() => handleStatusChange("completed")}>
                <Check className="h-4 w-4 mr-2" />
                Mark Complete
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleDelete}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export default TaskRow;
