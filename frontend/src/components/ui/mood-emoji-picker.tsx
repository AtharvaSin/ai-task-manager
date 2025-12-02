import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

export interface MoodOption {
  emoji: string;
  label: string;
  score: number;
}

export const MOOD_OPTIONS: MoodOption[] = [
  { emoji: "\u{1F622}", label: "Very Sad", score: 2.0 }, // 😢
  { emoji: "\u{1F61E}", label: "Sad", score: 4.0 }, // 😞
  { emoji: "\u{1F610}", label: "Neutral", score: 5.0 }, // 😐
  { emoji: "\u{1F642}", label: "Good", score: 7.0 }, // 🙂
  { emoji: "\u{1F604}", label: "Great", score: 9.0 }, // 😄
];

interface MoodEmojiPickerProps {
  value?: string | null;
  onChange: (emoji: string, score: number) => void;
  error?: string;
  required?: boolean;
  className?: string;
}

export function MoodEmojiPicker({
  value,
  onChange,
  error,
  required,
  className,
}: MoodEmojiPickerProps) {
  const selectedOption = MOOD_OPTIONS.find((m) => m.emoji === value);

  return (
    <TooltipProvider>
      <div className={cn("space-y-2", className)}>
        <div className="flex items-center gap-1 justify-between p-2 rounded-lg border bg-background">
          {MOOD_OPTIONS.map((option) => (
            <Tooltip key={option.emoji}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => onChange(option.emoji, option.score)}
                  className={cn(
                    "text-2xl p-2 rounded-lg transition-all",
                    "hover:scale-110 hover:bg-muted",
                    "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                    value === option.emoji &&
                      "bg-primary/20 scale-110 ring-2 ring-primary"
                  )}
                  aria-label={option.label}
                  aria-pressed={value === option.emoji}
                >
                  {option.emoji}
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{option.label}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        {selectedOption && (
          <p className="text-sm text-muted-foreground text-center">
            Feeling: <span className="font-medium">{selectedOption.label}</span>
          </p>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    </TooltipProvider>
  );
}

// Helper functions
export function getMoodScoreFromEmoji(emoji: string): number | null {
  const option = MOOD_OPTIONS.find((m) => m.emoji === emoji);
  return option?.score ?? null;
}

export function getClosestMoodEmoji(score: number): MoodOption {
  return MOOD_OPTIONS.reduce((prev, curr) =>
    Math.abs(curr.score - score) < Math.abs(prev.score - score) ? curr : prev
  );
}

export function getMoodLabel(score: number): string {
  const option = getClosestMoodEmoji(score);
  return option.label;
}
