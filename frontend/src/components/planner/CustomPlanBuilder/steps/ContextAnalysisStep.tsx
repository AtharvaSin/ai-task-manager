/**
 * ContextAnalysisStep - Step 1 of the Custom Plan Builder
 *
 * Displays context gathering progress and allows user to toggle
 * whether to consider their energy levels from journal insights.
 */

import { useCustomPlanBuilder } from "@/hooks/useCustomPlanBuilder";
import { cn } from "@/lib/utils";
import {
  Check,
  Loader2,
  ListTodo,
  Calendar,
  BookOpen,
  Brain,
  Zap,
  AlertCircle,
} from "lucide-react";
import { Label } from "@/components/ui/label";

interface ContextItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | number | null;
  isLoaded: boolean;
  isLoading: boolean;
}

function ContextItem({
  icon,
  label,
  value,
  isLoaded,
  isLoading,
}: ContextItemProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg border transition-all duration-300",
        isLoaded ? "border-ai/30 bg-ai/5" : "border-muted bg-muted/30"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center h-8 w-8 rounded-full transition-colors",
          isLoaded ? "bg-ai/10 text-ai" : "bg-muted text-muted-foreground"
        )}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm font-medium",
            isLoaded ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {label}
        </p>
        {isLoading ? (
          <p className="text-xs text-muted-foreground">Loading...</p>
        ) : value !== null ? (
          <p className="text-xs text-muted-foreground">{value}</p>
        ) : null}
      </div>
      <div className="flex-shrink-0">
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        ) : isLoaded ? (
          <Check className="h-4 w-4 text-ai" />
        ) : null}
      </div>
    </div>
  );
}

export function ContextAnalysisStep() {
  const {
    isInitializing,
    context,
    contextError,
    considerEnergy,
    setConsiderEnergy,
    planDate,
  } = useCustomPlanBuilder();

  // Determine what's loaded
  const tasksLoaded = context && context.available_tasks.length >= 0;
  const meetingsLoaded = context && context.meetings.length >= 0;
  const journalLoaded = context !== null;
  const patternsLoaded = context !== null;

  // Format the plan date for display
  const formattedDate = new Date(planDate).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (contextError) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
        <div className="flex items-center justify-center h-12 w-12 rounded-full bg-destructive/10 mb-4">
          <AlertCircle className="h-6 w-6 text-destructive" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">
          Something went wrong
        </h3>
        <p className="text-sm text-muted-foreground max-w-sm">{contextError}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Date display */}
      <div className="text-center py-2">
        <p className="text-sm text-muted-foreground">Planning for</p>
        <p className="text-lg font-semibold text-foreground">{formattedDate}</p>
      </div>

      {/* Energy toggle */}
      <div className="p-4 rounded-lg border border-ai/20 bg-ai/5">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <Zap className="h-5 w-5 text-ai mt-0.5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="energy-toggle"
                className="text-sm font-medium text-foreground cursor-pointer"
              >
                Consider my energy levels
              </Label>
              <button
                id="energy-toggle"
                type="button"
                role="switch"
                aria-checked={considerEnergy}
                onClick={() => setConsiderEnergy(!considerEnergy)}
                className={cn(
                  "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-ai focus:ring-offset-2",
                  considerEnergy ? "bg-ai" : "bg-muted"
                )}
              >
                <span
                  className={cn(
                    "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                    considerEnergy ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Use journal insights to adjust task recommendations based on your
              recent mood and energy patterns
            </p>
          </div>
        </div>
      </div>

      {/* Context gathering progress */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-foreground">
          {isInitializing ? "Gathering your context..." : "Context loaded"}
        </h4>

        <div className="space-y-2">
          <ContextItem
            icon={<ListTodo className="h-4 w-4" />}
            label="Pending tasks"
            value={
              tasksLoaded
                ? `${context.available_tasks.length} tasks found`
                : null
            }
            isLoaded={tasksLoaded}
            isLoading={isInitializing && !tasksLoaded}
          />

          <ContextItem
            icon={<Calendar className="h-4 w-4" />}
            label="Today's meetings"
            value={
              meetingsLoaded
                ? context.meetings.length > 0
                  ? `${context.meetings.length} meetings scheduled`
                  : "No meetings scheduled"
                : null
            }
            isLoaded={meetingsLoaded}
            isLoading={isInitializing && !meetingsLoaded}
          />

          <ContextItem
            icon={<BookOpen className="h-4 w-4" />}
            label="Journal insights"
            value={
              journalLoaded && context.journal_context
                ? `Energy: ${context.journal_context.energy_trend}`
                : journalLoaded
                ? "No recent journal data"
                : null
            }
            isLoaded={journalLoaded}
            isLoading={isInitializing && !journalLoaded}
          />

          <ContextItem
            icon={<Brain className="h-4 w-4" />}
            label="Productivity patterns"
            value={
              patternsLoaded && context.patterns
                ? `${Math.round(context.patterns.completion_rate * 100)}% completion rate`
                : patternsLoaded
                ? "Building patterns..."
                : null
            }
            isLoaded={patternsLoaded}
            isLoading={isInitializing && !patternsLoaded}
          />
        </div>
      </div>

      {/* AI Recommendations preview */}
      {context?.recommendations && (
        <div className="p-4 rounded-lg border bg-muted/30 space-y-3">
          <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
            <Brain className="h-4 w-4 text-ai" />
            AI Recommendations
          </h4>

          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-2 rounded-md bg-background">
              <p className="text-lg font-semibold text-foreground">
                {context.recommendations.recommended_task_count}
              </p>
              <p className="text-xs text-muted-foreground">Suggested tasks</p>
            </div>
            <div className="text-center p-2 rounded-md bg-background">
              <p className="text-lg font-semibold text-foreground capitalize">
                {context.recommendations.energy_level_today}
              </p>
              <p className="text-xs text-muted-foreground">Energy level</p>
            </div>
          </div>

          {context.recommendations.warnings.length > 0 && (
            <div className="p-2 rounded-md bg-amber-500/10 border border-amber-500/20">
              <p className="text-xs text-amber-600 dark:text-amber-400">
                {context.recommendations.warnings[0]}
              </p>
            </div>
          )}

          {context.recommendations.focus_areas.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {context.recommendations.focus_areas.map((area, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-ai/10 text-ai"
                >
                  {area}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ContextAnalysisStep;
