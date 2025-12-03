import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAIOperation } from "@/hooks/useAIOperation";
import {
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WeeklySummaryCard } from "@/components/ai/WeeklySummaryCard";
import { MoodTrendChart } from "@/components/ai/MoodTrendChart";
import { aiService } from "@/services/aiService";

function getWeekStart(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatWeekRange(start: Date) {
  const end = new Date(start);
  end.setDate(end.getDate() + 6);

  const startStr = start.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  const endStr = end.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return `${startStr} - ${endStr}`;
}

function formatDateISO(date: Date) {
  return date.toISOString().split("T")[0];
}

export function InsightsPage() {
  const queryClient = useQueryClient();
  const [selectedWeek, setSelectedWeek] = useState(() => getWeekStart(new Date()));
  const [moodDays, setMoodDays] = useState(30);

  const weekStartStr = formatDateISO(selectedWeek);

  // Fetch existing weekly summary
  const {
    data: weeklySummary,
    isLoading: summaryLoading,
    error: summaryError,
  } = useQuery({
    queryKey: ["weeklySummary", weekStartStr],
    queryFn: () => aiService.getWeeklySummary(weekStartStr),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch mood trends
  const {
    data: moodTrends,
    isLoading: moodLoading,
    error: moodError,
  } = useQuery({
    queryKey: ["moodTrends", moodDays],
    queryFn: () => aiService.getMoodTrends(moodDays),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // Generate weekly summary mutation - uses global AI loading indicator
  const generateSummaryMutation = useAIOperation({
    type: "generate-summary",
    message: "Generating weekly summary...",
    mutationFn: () => aiService.generateWeeklySummary(weekStartStr),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["weeklySummary", weekStartStr] });
    },
  });

  const goToPreviousWeek = () => {
    const prev = new Date(selectedWeek);
    prev.setDate(prev.getDate() - 7);
    setSelectedWeek(prev);
  };

  const goToNextWeek = () => {
    const next = new Date(selectedWeek);
    next.setDate(next.getDate() + 7);
    setSelectedWeek(next);
  };

  const goToCurrentWeek = () => {
    setSelectedWeek(getWeekStart(new Date()));
  };

  const isCurrentWeek =
    formatDateISO(selectedWeek) === formatDateISO(getWeekStart(new Date()));
  const hasSummary = weeklySummary && !summaryError;
  const hasMoodTrends = moodTrends && !moodError;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Insights</h1>
        <p className="text-muted-foreground">
          AI-powered analysis of your productivity and wellbeing
        </p>
      </div>

      <Tabs defaultValue="weekly" className="w-full">
        <TabsList>
          <TabsTrigger value="weekly">Weekly Summary</TabsTrigger>
          <TabsTrigger value="mood">Mood Trends</TabsTrigger>
        </TabsList>

        {/* Weekly Summary Tab */}
        <TabsContent value="weekly" className="space-y-4 mt-4">
          {/* Week Navigation */}
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <Button variant="ghost" size="icon" onClick={goToPreviousWeek}>
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <span className="text-lg font-medium">
                      {formatWeekRange(selectedWeek)}
                    </span>
                  </div>
                  {!isCurrentWeek && (
                    <Button variant="outline" size="sm" onClick={goToCurrentWeek}>
                      This Week
                    </Button>
                  )}
                </div>
                <Button variant="ghost" size="icon" onClick={goToNextWeek}>
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Summary Content */}
          {summaryLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {!summaryLoading && !hasSummary && (
            <Card>
              <CardHeader className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                <CardTitle>No Summary for This Week</CardTitle>
                <CardDescription>
                  Generate an AI-powered summary of your week's productivity
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center pb-6">
                <Button
                  onClick={() => generateSummaryMutation.mutate()}
                  disabled={generateSummaryMutation.isPending}
                >
                  {generateSummaryMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  Generate Weekly Summary
                </Button>
              </CardContent>
            </Card>
          )}

          {!summaryLoading && hasSummary && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => generateSummaryMutation.mutate()}
                  disabled={generateSummaryMutation.isPending}
                >
                  {generateSummaryMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  Regenerate Summary
                </Button>
              </div>
              <WeeklySummaryCard summary={weeklySummary} />
            </div>
          )}

          {generateSummaryMutation.isError && (
            <Card className="border-destructive">
              <CardContent className="py-4">
                <p className="text-sm text-destructive">
                  Failed to generate summary. Please ensure you have data for this
                  week and an AI provider configured.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Mood Trends Tab */}
        <TabsContent value="mood" className="space-y-4 mt-4">
          {/* Period Selection */}
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center justify-center gap-4">
                <span className="text-sm text-muted-foreground">
                  Showing trends for:
                </span>
                <div className="flex gap-2">
                  {[7, 14, 30, 60, 90].map((days) => (
                    <Button
                      key={days}
                      variant={moodDays === days ? "default" : "outline"}
                      size="sm"
                      onClick={() => setMoodDays(days)}
                    >
                      {days} days
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mood Trends Content */}
          {moodLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {!moodLoading && !hasMoodTrends && (
            <Card>
              <CardHeader className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                <CardTitle>No Mood Data Available</CardTitle>
                <CardDescription>
                  Analyze your journal entries to see mood trends. Go to the Journal
                  page and analyze some entries first.
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          {!moodLoading && hasMoodTrends && (
            <MoodTrendChart trends={moodTrends} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
