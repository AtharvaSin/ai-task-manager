/**
 * TaskSelectionStep - Step 2 of the Custom Plan Builder
 *
 * Displays AI-suggested tasks with reasoning and allows users
 * to select/deselect tasks for their daily plan.
 */

import { useCustomPlanBuilder } from "@/hooks/useCustomPlanBuilder";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  Circle,
  Sparkles,
  Clock,
  Zap,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import type { CustomPlanTaskWithSuggestion } from "@/services/aiService";

interface SuggestedTaskCardProps {
  taskWithSuggestion: CustomPlanTaskWithSuggestion;
  isSelected: boolean;
  onToggle: () => void;
}

function SuggestedTaskCard({
  taskWithSuggestion,
  isSelected,
  onToggle,
}: SuggestedTaskCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { task, suggestion } = taskWithSuggestion;

  // Priority colors
  const priorityColors: Record<string, string> = {
    low: "bg-green-500/10 text-green-600 dark:text-green-400",
    medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    high: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    urgent: "bg-red-500/10 text-red-600 dark:text-red-400",
  };

  // Energy match icons
  const energyIcons: Record<string, React.ReactNode> = {
    high: <Zap className="h-3 w-3" />,
    medium: <Clock className="h-3 w-3" />,
    low: <Circle className="h-3 w-3" />,
  };

  // Time slot display
  const timeSlotLabels: Record<string, string> = {
    morning: "Morning (9-12)",
    midday: "Midday (12-2)",
    afternoon: "Afternoon (2-5)",
    evening: "Evening (5+)",
  };

  return (
    <div
      className={cn(
        "group p-4 rounded-lg border transition-all duration-200 cursor-pointer",
        isSelected
          ? "border-ai bg-ai/5 ring-1 ring-ai/20"
          : "border-muted hover:border-muted-foreground/30 bg-background"
      )}
      onClick={onToggle}
    >
      <div className="flex items-start gap-3">
        {/* Selection indicator */}
        <div className="flex-shrink-0 mt-0.5">
          {isSelected ? (
            <CheckCircle2 className="h-5 w-5 text-ai" />
          ) : (
            <Circle className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
          )}
        </div>

        {/* Task content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-medium text-foreground line-clamp-2">
              {task.title}
            </h4>
            <Badge
              variant="secondary"
              className={cn("flex-shrink-0 text-xs", priorityColors[task.priority])}
            >
              {task.priority}
            </Badge>
          </div>

          {/* AI suggestion badges */}
          {suggestion.suggested && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-ai/10 text-ai">
                <Sparkles className="h-3 w-3" />
                AI Suggested
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-muted text-muted-foreground">
                {energyIcons[suggestion.energy_match]}
                {suggestion.energy_match} energy
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-muted text-muted-foreground">
                <Clock className="h-3 w-3" />
                {timeSlotLabels[suggestion.suggested_time_slot] ||
                  suggestion.suggested_time_slot}
              </span>
            </div>
          )}

          {/* AI reasoning (expandable) */}
          {suggestion.reasoning && (
            <div className="mt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded(!isExpanded);
                }}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {isExpanded ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
                {isExpanded ? "Hide reasoning" : "Why this task?"}
              </button>
              {isExpanded && (
                <p className="mt-1.5 text-xs text-muted-foreground bg-muted/50 p-2 rounded-md">
                  {suggestion.reasoning}
                </p>
              )}
            </div>
          )}

          {/* Due date if exists */}
          {task.due_date && (
            <p className="mt-2 text-xs text-muted-foreground">
              Due:{" "}
              {new Date(task.due_date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function TaskSelectionStep() {
  const {
    context,
    selectedTaskIds,
    toggleTask,
    selectAllSuggested,
    clearTaskSelection,
  } = useCustomPlanBuilder();

  if (!context) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-muted-foreground">Loading tasks...</p>
      </div>
    );
  }

  // Separate suggested and other tasks
  const suggestedTasks = context.available_tasks.filter(
    (t) => t.suggestion.suggested
  );
  const otherTasks = context.available_tasks.filter(
    (t) => !t.suggestion.suggested
  );

  const allSuggestedSelected = suggestedTasks.every((t) =>
    selectedTaskIds.has(t.task.id)
  );

  return (
    <div className="space-y-6">
      {/* Selection summary */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
        <div>
          <p className="text-sm font-medium text-foreground">
            {selectedTaskIds.size} task{selectedTaskIds.size !== 1 ? "s" : ""}{" "}
            selected
          </p>
          <p className="text-xs text-muted-foreground">
            {context.recommendations?.recommended_task_count || 3}-5 tasks
            recommended for today
          </p>
        </div>
        <div className="flex gap-2">
          {selectedTaskIds.size > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearTaskSelection}
              className="text-xs"
            >
              Clear
            </Button>
          )}
          {!allSuggestedSelected && suggestedTasks.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={selectAllSuggested}
              className="text-xs"
            >
              Select suggested
            </Button>
          )}
        </div>
      </div>

      {/* Workload warning */}
      {selectedTaskIds.size > 6 && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-amber-600 dark:text-amber-400">
            You've selected many tasks. Consider focusing on fewer high-impact
            tasks for better productivity.
          </p>
        </div>
      )}

      {/* Suggested tasks section */}
      {suggestedTasks.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-ai" />
            <h3 className="text-sm font-medium text-foreground">
              AI Suggested Tasks
            </h3>
            <Badge variant="secondary" className="text-xs">
              {suggestedTasks.length}
            </Badge>
          </div>

          <div className="space-y-2">
            {suggestedTasks.map((taskWithSuggestion) => (
              <SuggestedTaskCard
                key={taskWithSuggestion.task.id}
                taskWithSuggestion={taskWithSuggestion}
                isSelected={selectedTaskIds.has(taskWithSuggestion.task.id)}
                onToggle={() => toggleTask(taskWithSuggestion.task.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Other available tasks section */}
      {otherTasks.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium text-foreground">
              Other Available Tasks
            </h3>
            <Badge variant="secondary" className="text-xs">
              {otherTasks.length}
            </Badge>
          </div>

          <div className="space-y-2">
            {otherTasks.map((taskWithSuggestion) => (
              <SuggestedTaskCard
                key={taskWithSuggestion.task.id}
                taskWithSuggestion={taskWithSuggestion}
                isSelected={selectedTaskIds.has(taskWithSuggestion.task.id)}
                onToggle={() => toggleTask(taskWithSuggestion.task.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {context.available_tasks.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            No pending tasks found. Create some tasks first!
          </p>
        </div>
      )}
    </div>
  );
}

export default TaskSelectionStep;
