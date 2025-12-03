/**
 * MeetingTimeBlockStep - Step 3 of the Custom Plan Builder
 *
 * Displays meetings for the day and allows users to configure
 * preparation time for each meeting.
 */

import { useCustomPlanBuilder } from "@/hooks/useCustomPlanBuilder";
import { cn } from "@/lib/utils";
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Circle,
  Minus,
  Plus,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CustomPlanMeetingWithSuggestion, MeetingSelection } from "@/services/aiService";

interface MeetingCardProps {
  meeting: CustomPlanMeetingWithSuggestion;
  selection: MeetingSelection | undefined;
  onTogglePrep: () => void;
  onSetPrepTime: (minutes: number) => void;
}

function MeetingCard({
  meeting,
  selection,
  onTogglePrep,
  onSetPrepTime,
}: MeetingCardProps) {
  const includePrep = selection?.include_prep ?? false;
  const prepMinutes = selection?.prep_minutes ?? 15;

  // Format time
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Calculate duration
  const getDuration = () => {
    if (!meeting.datetime_end) return null;
    const start = new Date(meeting.datetime_start);
    const end = new Date(meeting.datetime_end);
    const diffMs = end.getTime() - start.getTime();
    const diffMins = Math.round(diffMs / 60000);

    if (diffMins < 60) return `${diffMins}min`;
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <div className="p-4 rounded-lg border border-muted bg-background">
      <div className="flex items-start gap-3">
        {/* Calendar icon */}
        <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full bg-blue-500/10">
          <Calendar className="h-5 w-5 text-blue-500" />
        </div>

        {/* Meeting details */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-foreground line-clamp-2">
            {meeting.title}
          </h4>

          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTime(meeting.datetime_start)}
              {meeting.datetime_end && ` - ${formatTime(meeting.datetime_end)}`}
            </span>
            {getDuration() && (
              <span className="px-1.5 py-0.5 rounded bg-muted">
                {getDuration()}
              </span>
            )}
            {meeting.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {meeting.location}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Prep time toggle */}
      <div className="mt-4 pt-3 border-t border-muted">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onTogglePrep}
            className="flex items-center gap-2 text-sm"
          >
            {includePrep ? (
              <CheckCircle2 className="h-4 w-4 text-ai" />
            ) : (
              <Circle className="h-4 w-4 text-muted-foreground" />
            )}
            <span
              className={cn(
                "font-medium",
                includePrep ? "text-foreground" : "text-muted-foreground"
              )}
            >
              Include prep time
            </span>
          </button>

          {/* Prep time selector */}
          {includePrep && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => onSetPrepTime(Math.max(5, prepMinutes - 5))}
                disabled={prepMinutes <= 5}
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="w-16 text-center text-sm font-medium text-foreground">
                {prepMinutes} min
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => onSetPrepTime(Math.min(60, prepMinutes + 5))}
                disabled={prepMinutes >= 60}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>

        {/* AI suggestion for prep time */}
        {meeting.suggestion.suggested_prep_time > 0 && (
          <p className="mt-2 text-xs text-muted-foreground flex items-start gap-1">
            <Info className="h-3 w-3 mt-0.5 flex-shrink-0" />
            <span>
              AI suggests {meeting.suggestion.suggested_prep_time} min prep
              {meeting.suggestion.prep_reason &&
                `: ${meeting.suggestion.prep_reason}`}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

export function MeetingTimeBlockStep() {
  const {
    context,
    meetingSelections,
    toggleMeetingPrep,
    setMeetingPrepTime,
    selectedTaskIds,
  } = useCustomPlanBuilder();

  if (!context) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // Calculate total prep time
  const totalPrepTime = Array.from(meetingSelections.values())
    .filter((s) => s.include_prep)
    .reduce((sum, s) => sum + s.prep_minutes, 0);

  // Calculate total meeting time
  const totalMeetingTime = context.meetings.reduce((sum, meeting) => {
    if (!meeting.datetime_end) return sum + 60; // Default 1 hour
    const start = new Date(meeting.datetime_start);
    const end = new Date(meeting.datetime_end);
    return sum + Math.round((end.getTime() - start.getTime()) / 60000);
  }, 0);

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 rounded-lg bg-muted/50 text-center">
          <p className="text-lg font-semibold text-foreground">
            {selectedTaskIds.size}
          </p>
          <p className="text-xs text-muted-foreground">Tasks</p>
        </div>
        <div className="p-3 rounded-lg bg-blue-500/10 text-center">
          <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">
            {context.meetings.length}
          </p>
          <p className="text-xs text-muted-foreground">Meetings</p>
        </div>
        <div className="p-3 rounded-lg bg-muted/50 text-center">
          <p className="text-lg font-semibold text-foreground">
            {formatDuration(totalMeetingTime + totalPrepTime)}
          </p>
          <p className="text-xs text-muted-foreground">Blocked</p>
        </div>
      </div>

      {/* Meetings section */}
      {context.meetings.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
            <Calendar className="h-4 w-4 text-blue-500" />
            Today's Meetings
          </h3>

          <div className="space-y-3">
            {context.meetings.map((meeting) => (
              <MeetingCard
                key={meeting.id}
                meeting={meeting}
                selection={meetingSelections.get(meeting.id)}
                onTogglePrep={() => toggleMeetingPrep(meeting.id)}
                onSetPrepTime={(mins) => setMeetingPrepTime(meeting.id, mins)}
              />
            ))}
          </div>

          {totalPrepTime > 0 && (
            <p className="text-xs text-muted-foreground text-center pt-2">
              Total prep time: {formatDuration(totalPrepTime)}
            </p>
          )}
        </div>
      ) : (
        <div className="text-center py-8 px-4">
          <div className="flex items-center justify-center h-12 w-12 rounded-full bg-muted mx-auto mb-3">
            <Calendar className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-sm font-medium text-foreground mb-1">
            No meetings scheduled
          </h3>
          <p className="text-xs text-muted-foreground">
            Your day is free for focused work on your selected tasks.
          </p>
        </div>
      )}

      {/* Time block tips */}
      <div className="p-4 rounded-lg bg-ai/5 border border-ai/20">
        <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
          <Info className="h-4 w-4 text-ai" />
          Scheduling Tips
        </h4>
        <ul className="space-y-1.5 text-xs text-muted-foreground">
          <li>
            AI will schedule high-energy tasks during your peak productivity
            hours
          </li>
          <li>Breaks will be automatically added between long focus blocks</li>
          {context.meetings.length > 0 && (
            <li>
              Prep time helps you transition and prepare for upcoming meetings
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

export default MeetingTimeBlockStep;
