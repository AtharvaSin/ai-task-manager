import { Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { TimeBlock } from "@/services/aiService";
import { cn } from "@/lib/utils";
import { ENERGY_CONFIG } from "@/lib/constants";
import { formatTime } from "@/lib/dateUtils";

interface TimeBlockDisplayProps {
  timeBlocks: TimeBlock[];
  className?: string;
}

export function TimeBlockDisplay({ timeBlocks, className }: TimeBlockDisplayProps) {
  if (!timeBlocks || timeBlocks.length === 0) {
    return (
      <div className={cn("text-center py-4 text-sm text-muted-foreground", className)}>
        No time blocks scheduled
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      {timeBlocks.map((block, index) => {
        const energy = ENERGY_CONFIG[block.energy_level] || ENERGY_CONFIG.medium;
        const EnergyIcon = energy.icon;

        // Handle both API formats: 'start'/'end' (from API) and 'start_time'/'end_time' (type definition)
        const startTime = block.start_time || (block as any).start || "";
        const endTime = block.end_time || (block as any).end || "";

        return (
          <Card
            key={index}
            className={cn(
              "overflow-hidden transition-colors",
              energy.bgColor,
              energy.borderColor
            )}
          >
            <CardContent className="p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>
                      {formatTime(startTime)} - {formatTime(endTime)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm truncate">{block.activity}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <EnergyIcon className={cn("h-4 w-4", energy.color)} />
                  <Badge variant="outline" className="text-xs">
                    {energy.label}
                  </Badge>
                </div>
              </div>
              {block.task_id && (
                <div className="mt-2 text-xs text-muted-foreground">
                  Linked to Task #{block.task_id}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default TimeBlockDisplay;
