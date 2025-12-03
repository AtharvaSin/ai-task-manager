/**
 * PlanReviewStep - Step 5 of the Custom Plan Builder
 *
 * Final review of the optimized plan with the option to save
 * as a reusable template.
 */

import { useCustomPlanBuilder } from "@/hooks/useCustomPlanBuilder";
import { cn } from "@/lib/utils";
import {
  Clock,
  Coffee,
  Calendar,
  Target,
  Zap,
  Save,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DayType } from "@/services/aiService";

const DAY_TYPE_OPTIONS: { value: DayType; label: string; description: string }[] = [
  {
    value: "focus_day",
    label: "Focus Day",
    description: "Minimal meetings, deep work blocks",
  },
  {
    value: "heavy_meeting_day",
    label: "Heavy Meeting Day",
    description: "Many meetings, light tasks",
  },
  {
    value: "light_day",
    label: "Light Day",
    description: "Flexible, fewer commitments",
  },
  {
    value: "deadline_day",
    label: "Deadline Day",
    description: "Urgent tasks prioritized",
  },
  {
    value: "custom",
    label: "Custom",
    description: "User-defined template",
  },
];

interface TimeBlockRowProps {
  block: {
    start: string;
    end: string;
    activity: string;
    task_ids: number[];
    energy_level: string;
    is_break: boolean;
    is_meeting: boolean;
  };
}

function TimeBlockRow({ block }: TimeBlockRowProps) {
  const getIcon = () => {
    if (block.is_break) return <Coffee className="h-3 w-3" />;
    if (block.is_meeting) return <Calendar className="h-3 w-3" />;
    return <Target className="h-3 w-3" />;
  };

  const getColor = () => {
    if (block.is_break) return "text-green-600 dark:text-green-400";
    if (block.is_meeting) return "text-blue-600 dark:text-blue-400";
    return "text-ai";
  };

  return (
    <div className="flex items-center gap-3 py-2 border-b border-muted last:border-0">
      <div className="w-24 text-xs text-muted-foreground">
        {block.start} - {block.end}
      </div>
      <div className={cn("flex-shrink-0", getColor())}>{getIcon()}</div>
      <div className="flex-1 min-w-0">
        <span className="text-sm line-clamp-1">{block.activity}</span>
      </div>
      {!block.is_break && !block.is_meeting && (
        <div className="flex-shrink-0">
          <Zap
            className={cn(
              "h-3 w-3",
              block.energy_level === "high"
                ? "text-orange-500"
                : block.energy_level === "medium"
                ? "text-yellow-500"
                : "text-blue-500"
            )}
          />
        </div>
      )}
    </div>
  );
}

export function PlanReviewStep() {
  const {
    planDate,
    optimizedPlan,
    context,
    selectedTaskIds,
    saveAsTemplate,
    templateName,
    templateDayType,
    setSaveAsTemplate,
    setTemplateName,
    setTemplateDayType,
    isFinalizing,
  } = useCustomPlanBuilder();

  if (!optimizedPlan) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">No plan to review</p>
      </div>
    );
  }

  // Format the plan date
  const formattedDate = new Date(planDate).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  // Calculate stats
  const taskBlocks = optimizedPlan.time_blocks.filter(
    (b) => !b.is_break && !b.is_meeting
  );
  const breakBlocks = optimizedPlan.time_blocks.filter((b) => b.is_break);
  const meetingBlocks = optimizedPlan.time_blocks.filter((b) => b.is_meeting);

  return (
    <div className="space-y-6">
      {/* Plan header */}
      <div className="text-center pb-4 border-b border-muted">
        <h3 className="text-lg font-semibold text-foreground">{formattedDate}</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Your customized daily plan is ready
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="flex items-center gap-2 p-3 rounded-lg bg-ai/5">
          <Target className="h-4 w-4 text-ai" />
          <div>
            <p className="text-lg font-semibold text-foreground">
              {taskBlocks.length}
            </p>
            <p className="text-xs text-muted-foreground">Work blocks</p>
          </div>
        </div>
        <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-500/5">
          <Calendar className="h-4 w-4 text-blue-500" />
          <div>
            <p className="text-lg font-semibold text-foreground">
              {meetingBlocks.length}
            </p>
            <p className="text-xs text-muted-foreground">Meetings</p>
          </div>
        </div>
        <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/5">
          <Coffee className="h-4 w-4 text-green-500" />
          <div>
            <p className="text-lg font-semibold text-foreground">
              {breakBlocks.length}
            </p>
            <p className="text-xs text-muted-foreground">Breaks</p>
          </div>
        </div>
      </div>

      {/* Schedule preview */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Schedule
          </h4>
          <span className="text-xs text-muted-foreground">
            {optimizedPlan.time_blocks.length} blocks
          </span>
        </div>

        <div className="p-3 rounded-lg border border-muted bg-background max-h-48 overflow-y-auto">
          {optimizedPlan.time_blocks.map((block, index) => (
            <TimeBlockRow key={index} block={block} />
          ))}
        </div>
      </div>

      {/* Task priorities preview */}
      {optimizedPlan.task_priorities.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-foreground">Priority Order</h4>
          <div className="space-y-1">
            {optimizedPlan.task_priorities.slice(0, 5).map((priority, index) => {
              const task = context?.available_tasks.find(
                (t) => t.task.id === priority.task_id
              );
              return (
                <div
                  key={priority.task_id}
                  className="flex items-center gap-2 text-sm"
                >
                  <span className="flex items-center justify-center h-5 w-5 rounded-full bg-ai/10 text-ai text-xs font-medium">
                    {index + 1}
                  </span>
                  <span className="flex-1 line-clamp-1 text-muted-foreground">
                    {task?.task.title || `Task #${priority.task_id}`}
                  </span>
                </div>
              );
            })}
            {optimizedPlan.task_priorities.length > 5 && (
              <p className="text-xs text-muted-foreground pl-7">
                +{optimizedPlan.task_priorities.length - 5} more tasks
              </p>
            )}
          </div>
        </div>
      )}

      {/* Template save option */}
      <div className="space-y-4 pt-4 border-t border-muted">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => setSaveAsTemplate(!saveAsTemplate)}
            className="flex-shrink-0 mt-0.5"
          >
            {saveAsTemplate ? (
              <CheckCircle2 className="h-5 w-5 text-ai" />
            ) : (
              <Save className="h-5 w-5 text-muted-foreground" />
            )}
          </button>
          <div className="flex-1">
            <button
              type="button"
              onClick={() => setSaveAsTemplate(!saveAsTemplate)}
              className="text-sm font-medium text-foreground text-left"
            >
              Save as template
            </button>
            <p className="text-xs text-muted-foreground mt-0.5">
              Reuse this plan structure for similar days
            </p>
          </div>
        </div>

        {saveAsTemplate && (
          <div className="space-y-3 pl-8 animate-fade-in">
            <div className="space-y-1.5">
              <Label htmlFor="template-name" className="text-xs">
                Template Name
              </Label>
              <Input
                id="template-name"
                placeholder="e.g., My Focus Day"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="template-type" className="text-xs">
                Day Type
              </Label>
              <Select
                value={templateDayType}
                onValueChange={(value) => setTemplateDayType(value as DayType)}
              >
                <SelectTrigger id="template-type" className="h-9 text-sm">
                  <SelectValue placeholder="Select day type" />
                </SelectTrigger>
                <SelectContent>
                  {DAY_TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex flex-col">
                        <span>{option.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {option.description}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>

      {/* Disabled overlay when saving */}
      {isFinalizing && (
        <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Saving your plan...</p>
        </div>
      )}
    </div>
  );
}

export default PlanReviewStep;
