/**
 * PlanOptimizationStep - Step 4 of the Custom Plan Builder
 *
 * Shows the AI optimization progress and displays the optimized
 * plan once complete with time blocks and priorities.
 */

import { useCustomPlanBuilder } from "@/hooks/useCustomPlanBuilder";
import { cn } from "@/lib/utils";
import {
  Loader2,
  Sparkles,
  Clock,
  CheckCircle2,
  Coffee,
  Calendar,
  AlertCircle,
  Zap,
  Target,
  Brain,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface TimeBlockCardProps {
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

function TimeBlockCard({ block }: TimeBlockCardProps) {
  // Determine the icon and style based on block type
  const getBlockIcon = () => {
    if (block.is_break) return <Coffee className="h-4 w-4" />;
    if (block.is_meeting) return <Calendar className="h-4 w-4" />;
    return <Target className="h-4 w-4" />;
  };

  const getBlockStyle = () => {
    if (block.is_break)
      return "border-green-500/30 bg-green-500/5 text-green-600 dark:text-green-400";
    if (block.is_meeting)
      return "border-blue-500/30 bg-blue-500/5 text-blue-600 dark:text-blue-400";
    return "border-ai/30 bg-ai/5 text-ai";
  };

  const getEnergyBadge = () => {
    const colors: Record<string, string> = {
      high: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
      medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
      low: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    };
    return colors[block.energy_level] || colors.medium;
  };

  return (
    <div
      className={cn(
        "flex items-stretch gap-3 p-3 rounded-lg border",
        getBlockStyle()
      )}
    >
      {/* Time column */}
      <div className="flex-shrink-0 w-20 text-right">
        <p className="text-xs font-medium">{block.start}</p>
        <p className="text-xs opacity-70">{block.end}</p>
      </div>

      {/* Vertical line */}
      <div className="w-px bg-current opacity-20" />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {getBlockIcon()}
          <span className="text-sm font-medium line-clamp-1">
            {block.activity}
          </span>
        </div>

        {!block.is_break && !block.is_meeting && (
          <div className="flex items-center gap-2 mt-1.5">
            <Badge variant="secondary" className={cn("text-xs", getEnergyBadge())}>
              <Zap className="h-2.5 w-2.5 mr-1" />
              {block.energy_level} energy
            </Badge>
            {block.task_ids.length > 0 && (
              <span className="text-xs opacity-70">
                {block.task_ids.length} task{block.task_ids.length !== 1 && "s"}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function OptimizationProgress() {
  const steps = [
    { label: "Analyzing task priorities", delay: 0 },
    { label: "Matching energy levels", delay: 500 },
    { label: "Scheduling time blocks", delay: 1000 },
    { label: "Adding breaks", delay: 1500 },
    { label: "Finalizing plan", delay: 2000 },
  ];

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="relative mb-6">
        <div className="absolute inset-0 blur-xl bg-ai/20 rounded-full" />
        <div className="relative flex items-center justify-center h-16 w-16 rounded-full bg-ai/10 border border-ai/20">
          <Sparkles className="h-8 w-8 text-ai animate-pulse" />
        </div>
      </div>

      <h3 className="text-lg font-medium text-foreground mb-2">
        Optimizing your plan
      </h3>
      <p className="text-sm text-muted-foreground text-center mb-6">
        AI is creating the best schedule for your day
      </p>

      <div className="w-full max-w-xs space-y-2">
        {steps.map((step, index) => (
          <div
            key={index}
            className="flex items-center gap-3 text-sm text-muted-foreground animate-fade-in"
            style={{ animationDelay: `${step.delay}ms` }}
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{step.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PlanOptimizationStep() {
  const { isOptimizing, optimizedPlan, optimizeError, context } =
    useCustomPlanBuilder();

  // Show loading state
  if (isOptimizing) {
    return <OptimizationProgress />;
  }

  // Show error state
  if (optimizeError) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <div className="flex items-center justify-center h-12 w-12 rounded-full bg-destructive/10 mb-4">
          <AlertCircle className="h-6 w-6 text-destructive" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">
          Optimization failed
        </h3>
        <p className="text-sm text-muted-foreground max-w-sm">{optimizeError}</p>
      </div>
    );
  }

  // Show optimized plan
  if (!optimizedPlan) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">
          Click "Optimize" to generate your plan
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success header */}
      <div className="flex items-center gap-3 p-4 rounded-lg bg-ai/5 border border-ai/20">
        <div className="flex items-center justify-center h-10 w-10 rounded-full bg-ai/10">
          <CheckCircle2 className="h-5 w-5 text-ai" />
        </div>
        <div>
          <h3 className="text-sm font-medium text-foreground">
            Plan optimized!
          </h3>
          <p className="text-xs text-muted-foreground">
            Your schedule has been organized for maximum productivity
          </p>
        </div>
      </div>

      {/* Energy recommendation */}
      {optimizedPlan.energy_recommendations && (
        <div className="p-3 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2 mb-1">
            <Brain className="h-4 w-4 text-ai" />
            <span className="text-xs font-medium text-foreground">
              Energy Insight
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {optimizedPlan.energy_recommendations}
          </p>
        </div>
      )}

      {/* Focus areas */}
      {optimizedPlan.focus_areas.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {optimizedPlan.focus_areas.map((area, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="text-xs bg-ai/10 text-ai"
            >
              {area}
            </Badge>
          ))}
        </div>
      )}

      {/* Time blocks */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Your Schedule
        </h4>

        <div className="space-y-2">
          {optimizedPlan.time_blocks.map((block, index) => (
            <TimeBlockCard key={index} block={block} />
          ))}
        </div>
      </div>

      {/* Optimization notes */}
      {optimizedPlan.optimization_notes.length > 0 && (
        <div className="p-3 rounded-lg border border-muted bg-muted/30">
          <h4 className="text-xs font-medium text-foreground mb-2">
            Optimization Notes
          </h4>
          <ul className="space-y-1">
            {optimizedPlan.optimization_notes.map((note, index) => (
              <li
                key={index}
                className="text-xs text-muted-foreground flex items-start gap-2"
              >
                <span className="text-ai mt-1">•</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default PlanOptimizationStep;
