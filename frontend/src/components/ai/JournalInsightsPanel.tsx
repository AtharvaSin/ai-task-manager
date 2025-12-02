import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Sparkles,
  Loader2,
  Brain,
  TrendingUp,
  Target,
  Lightbulb,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { aiService, type JournalInsight } from "@/services/aiService";
import type { Journal } from "@/services/journalService";
import { cn } from "@/lib/utils";

interface JournalInsightsPanelProps {
  journal: Journal;
  className?: string;
}

const moodLabels: Record<number, { label: string; color: string }> = {
  1: { label: "Very Low", color: "bg-red-500" },
  2: { label: "Low", color: "bg-orange-500" },
  3: { label: "Below Average", color: "bg-yellow-500" },
  4: { label: "Slightly Low", color: "bg-yellow-400" },
  5: { label: "Neutral", color: "bg-gray-400" },
  6: { label: "Slightly Positive", color: "bg-lime-400" },
  7: { label: "Above Average", color: "bg-green-400" },
  8: { label: "Good", color: "bg-green-500" },
  9: { label: "Great", color: "bg-emerald-500" },
  10: { label: "Excellent", color: "bg-emerald-600" },
};

function getMoodInfo(score: number | null) {
  if (!score) return { label: "Unknown", color: "bg-gray-300" };
  const roundedScore = Math.min(10, Math.max(1, Math.round(score)));
  return moodLabels[roundedScore] || { label: "Neutral", color: "bg-gray-400" };
}

export function JournalInsightsPanel({ journal, className }: JournalInsightsPanelProps) {
  const queryClient = useQueryClient();
  const [isExpanded, setIsExpanded] = useState(false);

  // Fetch existing insights
  const {
    data: insights,
    isLoading: insightsLoading,
    error: insightsError,
  } = useQuery({
    queryKey: ["journalInsights", journal.id],
    queryFn: () => aiService.getJournalInsights(journal.id),
    retry: false,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Analyze journal mutation
  const analyzeMutation = useMutation({
    mutationFn: () =>
      aiService.analyzeJournal(journal.id, {
        include_context: true,
        context_days: 7,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["journalInsights", journal.id] });
    },
  });

  // Summarize journal mutation
  const summarizeMutation = useMutation({
    mutationFn: () => aiService.summarizeJournal(journal.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["journals"] });
    },
  });

  const hasInsights = insights && !insightsError;
  const isAnalyzing = analyzeMutation.isPending;
  const isSummarizing = summarizeMutation.isPending;

  // Determine which mood to display - prioritize manual mood
  const displayedMoodScore = journal.manual_mood_score ?? insights?.mood_score ?? null;
  const isManualMood = journal.manual_mood_score !== null && journal.manual_mood_score !== undefined;
  const moodInfo = getMoodInfo(displayedMoodScore);

  return (
    <Card className={cn("border-accent/20", className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-accent" />
            <CardTitle className="text-base">AI Insights</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {!journal.summary && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => summarizeMutation.mutate()}
                disabled={isSummarizing}
              >
                {isSummarizing ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 mr-1" />
                )}
                Generate Summary
              </Button>
            )}
            <Button
              variant={hasInsights ? "outline" : "default"}
              size="sm"
              onClick={() => analyzeMutation.mutate()}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <Brain className="h-4 w-4 mr-1" />
              )}
              {hasInsights ? "Re-analyze" : "Analyze"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {insightsLoading && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        )}

        {!insightsLoading && !hasInsights && !isAnalyzing && (
          <div className="text-center py-4 text-sm text-muted-foreground">
            <p>No insights generated yet.</p>
            <p className="text-xs mt-1">Click "Analyze" to get AI-powered insights.</p>
          </div>
        )}

        {isAnalyzing && (
          <div className="flex items-center justify-center py-4 gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Analyzing your journal entry...</span>
          </div>
        )}

        {hasInsights && !isAnalyzing && (
          <div className="space-y-4">
            {/* Mood Score */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Mood Score</span>
                {isManualMood && (
                  <Badge variant="outline" className="text-xs">Manual</Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                {journal.manual_mood_emoji && (
                  <span className="text-xl">{journal.manual_mood_emoji}</span>
                )}
                <div className={cn("h-3 w-3 rounded-full", moodInfo.color)} />
                <span className="text-sm">
                  {displayedMoodScore?.toFixed(1)} / 10 - {moodInfo.label}
                </span>
              </div>
            </div>

            {/* Themes */}
            {insights.themes && insights.themes.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Themes</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {insights.themes.map((theme, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {theme}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Collapsible detailed insights */}
            <div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full justify-between px-0 hover:bg-transparent"
              >
                <span className="text-sm font-medium">Detailed Insights</span>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>

              {isExpanded && (
                <div className="mt-2 space-y-3 pt-2 border-t">
                  {/* Energy Indicators */}
                  {insights.energy_indicators && insights.energy_indicators.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs font-medium text-muted-foreground">
                          Energy Indicators
                        </span>
                      </div>
                      <ul className="text-sm space-y-1 ml-6">
                        {insights.energy_indicators.map((indicator, i) => (
                          <li key={i} className="text-muted-foreground">
                            {indicator}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Action Suggestions */}
                  {insights.action_suggestions && insights.action_suggestions.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Lightbulb className="h-4 w-4 text-yellow-500" />
                        <span className="text-xs font-medium text-muted-foreground">
                          Suggestions
                        </span>
                      </div>
                      <ul className="text-sm space-y-1 ml-6">
                        {insights.action_suggestions.map((suggestion, i) => (
                          <li key={i} className="text-muted-foreground">
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Patterns Detected */}
                  {insights.patterns_detected && insights.patterns_detected.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <AlertCircle className="h-4 w-4 text-blue-500" />
                        <span className="text-xs font-medium text-muted-foreground">
                          Patterns Detected
                        </span>
                      </div>
                      <ul className="text-sm space-y-1 ml-6">
                        {insights.patterns_detected.map((pattern, i) => (
                          <li key={i} className="text-muted-foreground">
                            {pattern}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Error display */}
        {analyzeMutation.isError && (
          <div className="mt-2 p-2 rounded bg-destructive/10 border border-destructive/20">
            <p className="text-xs text-destructive">
              Failed to analyze. Please try again.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default JournalInsightsPanel;
