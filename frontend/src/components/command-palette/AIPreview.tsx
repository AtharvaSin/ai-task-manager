/**
 * AI Preview component for command palette.
 * Shows parsed task/meeting details before creation.
 */

import { Clock, Calendar, X, Sparkles, CheckCircle2, Loader2 } from "lucide-react";
import { getShortcutDisplay } from "@/hooks/useKeyboardShortcuts";
import { cn } from "@/lib/utils";
import type { ParsedTask } from "@/services/aiService";
import type { ParsedMeeting } from "./types";

interface AIPreviewProps {
  parsedTask: ParsedTask | null;
  parsedMeeting: ParsedMeeting | null;
  isLoading: boolean;
  onEdit: () => void;
  onCreate: () => void;
}

export function AIPreview({
  parsedTask,
  parsedMeeting,
  isLoading,
  onEdit,
  onCreate,
}: AIPreviewProps) {
  if (!parsedTask && !parsedMeeting) return null;

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h3 className="font-medium">
            {parsedTask ? parsedTask.title : parsedMeeting?.title}
          </h3>
          {parsedTask?.description && (
            <p className="text-sm text-muted-foreground">{parsedTask.description}</p>
          )}
        </div>
        <button
          onClick={onEdit}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Parsed details */}
      <div className="flex flex-wrap gap-2 text-sm">
        {parsedTask && (
          <>
            {parsedTask.due_date && (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1">
                <Clock className="h-3 w-3" />
                {new Date(parsedTask.due_date).toLocaleDateString()}
              </span>
            )}
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-1",
                parsedTask.priority === "urgent" && "bg-priority-urgent/15 text-priority-urgent",
                parsedTask.priority === "high" && "bg-priority-high/15 text-priority-high",
                parsedTask.priority === "medium" && "bg-priority-medium/15 text-priority-medium",
                parsedTask.priority === "low" && "bg-priority-low/15 text-priority-low"
              )}
            >
              {parsedTask.priority}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-1 text-accent">
              <Sparkles className="h-3 w-3" />
              {Math.round(parsedTask.confidence * 100)}% confident
            </span>
          </>
        )}
        {parsedMeeting && (
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1">
            <Calendar className="h-3 w-3" />
            {new Date(parsedMeeting.datetime_start).toLocaleString()}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2 pt-2 border-t">
        <button
          onClick={onEdit}
          className="px-3 py-1.5 text-sm rounded-md hover:bg-muted"
        >
          Edit
        </button>
        <button
          onClick={onCreate}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          Create {parsedTask ? "Task" : "Meeting"}
          <kbd className="ml-2 text-xs opacity-70">
            {getShortcutDisplay("Enter", { ctrl: true })}
          </kbd>
        </button>
      </div>
    </div>
  );
}
