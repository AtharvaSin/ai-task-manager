import { useState } from "react";
import {
  Calendar,
  Target,
  Coffee,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TimeBlockDisplay } from "./TimeBlockDisplay";
import type { DailyPlan } from "@/services/aiService";
import { cn } from "@/lib/utils";

interface DailyPlanCardProps {
  plan: DailyPlan;
  className?: string;
}

export function DailyPlanCard({ plan, className }: DailyPlanCardProps) {
  const [showTimeBlocks, setShowTimeBlocks] = useState(true);
  const [showBreaks, setShowBreaks] = useState(false);

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const focusAreas = plan.focus_areas
    ? plan.focus_areas.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-accent" />
            <div>
              <CardTitle className="text-lg">{formatDate(plan.plan_date)}</CardTitle>
              <CardDescription>Your AI-generated daily plan</CardDescription>
            </div>
          </div>
          <Badge variant="ai" className="flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            AI Plan
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Focus Areas */}
        {focusAreas.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Focus Areas</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {focusAreas.map((area, i) => (
                <Badge key={i} variant="outline">
                  {area}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Energy Recommendations */}
        {plan.energy_recommendations && (
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Energy Tip: </span>
              {plan.energy_recommendations}
            </p>
          </div>
        )}

        {/* Time Blocks Section */}
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-between px-0 hover:bg-transparent"
            onClick={() => setShowTimeBlocks(!showTimeBlocks)}
          >
            <span className="text-sm font-medium">
              Time Blocks ({plan.time_blocks?.length || 0})
            </span>
            {showTimeBlocks ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
          {showTimeBlocks && plan.time_blocks && (
            <TimeBlockDisplay timeBlocks={plan.time_blocks} className="mt-2" />
          )}
        </div>

        {/* Breaks Section */}
        {plan.breaks && plan.breaks.length > 0 && (
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-between px-0 hover:bg-transparent"
              onClick={() => setShowBreaks(!showBreaks)}
            >
              <div className="flex items-center gap-2">
                <Coffee className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  Scheduled Breaks ({plan.breaks.length})
                </span>
              </div>
              {showBreaks ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
            {showBreaks && (
              <div className="mt-2 space-y-2">
                {plan.breaks.map((breakItem, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 rounded bg-priority-low/10 border border-priority-low/20"
                  >
                    <div className="flex items-center gap-2">
                      <Coffee className="h-4 w-4 text-priority-low" />
                      <span className="text-sm">{breakItem.activity}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {breakItem.time} ({breakItem.duration_minutes} min)
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Task Priorities */}
        {plan.task_priorities && plan.task_priorities.length > 0 && (
          <div className="pt-2 border-t">
            <span className="text-sm font-medium">Priority Tasks</span>
            <div className="mt-2 space-y-1">
              {plan.task_priorities.slice(0, 5).map((priority, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <span className="font-mono text-xs bg-muted rounded px-1">
                    #{priority.priority_order}
                  </span>
                  <span className="truncate flex-1">{priority.reasoning}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default DailyPlanCard;
