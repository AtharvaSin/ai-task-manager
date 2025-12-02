/**
 * Command group components for the command palette.
 */

import { Command } from "cmdk";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Calendar,
  BookOpen,
  ListTodo,
  Sparkles,
} from "lucide-react";
import { getShortcutDisplay } from "@/hooks/useKeyboardShortcuts";
import { cn } from "@/lib/utils";
import type { Task } from "@/services/taskService";
import type { CommandMode } from "./types";

interface QuickActionsGroupProps {
  inputValue: string;
  onModeChange: (mode: CommandMode) => void;
  onAIParse: () => void;
}

export function QuickActionsGroup({
  inputValue,
  onModeChange,
  onAIParse,
}: QuickActionsGroupProps) {
  return (
    <Command.Group heading="Quick Actions">
      <Command.Item
        value="new-task"
        onSelect={() => onModeChange("task")}
        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
      >
        <ListTodo className="h-4 w-4 text-muted-foreground" />
        <span>New Task</span>
        <kbd className="ml-auto text-xs text-muted-foreground">T</kbd>
      </Command.Item>
      <Command.Item
        value="new-meeting"
        onSelect={() => onModeChange("meeting")}
        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
      >
        <Calendar className="h-4 w-4 text-muted-foreground" />
        <span>New Meeting</span>
        <kbd className="ml-auto text-xs text-muted-foreground">M</kbd>
      </Command.Item>
      <Command.Item
        value="new-journal"
        onSelect={() => onModeChange("journal")}
        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
      >
        <BookOpen className="h-4 w-4 text-muted-foreground" />
        <span>New Journal Entry</span>
        <kbd className="ml-auto text-xs text-muted-foreground">J</kbd>
      </Command.Item>
      {inputValue && (
        <Command.Item
          value="ai-create"
          onSelect={onAIParse}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
        >
          <Sparkles className="h-4 w-4 text-accent" />
          <span>Create with AI: "{inputValue}"</span>
          <kbd className="ml-auto text-xs text-muted-foreground">↵</kbd>
        </Command.Item>
      )}
    </Command.Group>
  );
}

interface NavigationGroupProps {
  onClose: () => void;
}

export function NavigationGroup({ onClose }: NavigationGroupProps) {
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <Command.Group heading="Navigate">
      <Command.Item
        value="go-tasks"
        onSelect={() => handleNavigate("/tasks")}
        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
      >
        <ListTodo className="h-4 w-4 text-muted-foreground" />
        <span>Go to Tasks</span>
      </Command.Item>
      <Command.Item
        value="go-calendar"
        onSelect={() => handleNavigate("/calendar")}
        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
      >
        <Calendar className="h-4 w-4 text-muted-foreground" />
        <span>Go to Calendar</span>
      </Command.Item>
      <Command.Item
        value="go-journal"
        onSelect={() => handleNavigate("/journal")}
        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
      >
        <BookOpen className="h-4 w-4 text-muted-foreground" />
        <span>Go to Journal</span>
      </Command.Item>
    </Command.Group>
  );
}

interface RecentTasksGroupProps {
  tasks: Task[];
  onClose: () => void;
}

export function RecentTasksGroup({ tasks, onClose }: RecentTasksGroupProps) {
  const navigate = useNavigate();

  if (!tasks || tasks.length === 0) return null;

  return (
    <Command.Group heading="Recent Tasks">
      {tasks.map((task) => (
        <Command.Item
          key={task.id}
          value={`task-${task.id}-${task.title}`}
          onSelect={() => {
            navigate(`/tasks?highlight=${task.id}`);
            onClose();
          }}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
        >
          <ListTodo className="h-4 w-4 text-muted-foreground" />
          <span className="truncate">{task.title}</span>
          <span
            className={cn(
              "ml-auto text-xs px-1.5 py-0.5 rounded",
              task.status === "completed" && "bg-priority-low/15 text-priority-low",
              task.status === "in_progress" && "bg-primary/15 text-primary",
              task.status === "todo" && "bg-muted text-muted-foreground"
            )}
          >
            {task.status}
          </span>
        </Command.Item>
      ))}
    </Command.Group>
  );
}

interface CreateModeGroupProps {
  mode: CommandMode;
  inputValue: string;
  onQuickCreate: () => void;
  onAIParse: () => void;
}

export function CreateModeGroup({
  mode,
  inputValue,
  onQuickCreate,
  onAIParse,
}: CreateModeGroupProps) {
  if (!inputValue) return null;

  if (mode === "task") {
    return (
      <Command.Group>
        <Command.Item
          value="create-task"
          onSelect={onQuickCreate}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
        >
          <Plus className="h-4 w-4" />
          <span>Create task: "{inputValue}"</span>
          <kbd className="ml-auto text-xs text-muted-foreground">
            {getShortcutDisplay("Enter", { ctrl: true })}
          </kbd>
        </Command.Item>
        <Command.Item
          value="create-task-ai"
          onSelect={onAIParse}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
        >
          <Sparkles className="h-4 w-4 text-accent" />
          <span>Parse with AI</span>
          <kbd className="ml-auto text-xs text-muted-foreground">↵</kbd>
        </Command.Item>
      </Command.Group>
    );
  }

  if (mode === "journal") {
    return (
      <Command.Group>
        <Command.Item
          value="create-journal"
          onSelect={onQuickCreate}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
        >
          <Plus className="h-4 w-4" />
          <span>Save journal entry</span>
          <kbd className="ml-auto text-xs text-muted-foreground">
            {getShortcutDisplay("Enter", { ctrl: true })}
          </kbd>
        </Command.Item>
      </Command.Group>
    );
  }

  if (mode === "meeting") {
    return (
      <Command.Group>
        <Command.Item
          value="create-meeting-ai"
          onSelect={onAIParse}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer aria-selected:bg-accent"
        >
          <Sparkles className="h-4 w-4 text-accent" />
          <span>Parse meeting: "{inputValue}"</span>
          <kbd className="ml-auto text-xs text-muted-foreground">↵</kbd>
        </Command.Item>
      </Command.Group>
    );
  }

  return null;
}
