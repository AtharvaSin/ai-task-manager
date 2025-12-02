import {
  TrendingUp,
  TrendingDown,
  CheckCircle,
  PlusCircle,
  Users,
  Award,
  Target,
  Lightbulb,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { WeeklySummary } from "@/services/aiService";
import { cn } from "@/lib/utils";

interface WeeklySummaryCardProps {
  summary: WeeklySummary;
  className?: string;
}

function getProductivityColor(score: number | null) {
  if (!score) return "text-gray-500";
  if (score >= 8) return "text-emerald-500";
  if (score >= 6) return "text-green-500";
  if (score >= 4) return "text-yellow-500";
  return "text-red-500";
}

function formatDateRange(start: string, end: string) {
  const startDate = new Date(start);
  const endDate = new Date(end);

  const startStr = startDate.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  const endStr = endDate.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return `${startStr} - ${endStr}`;
}

export function WeeklySummaryCard({ summary, className }: WeeklySummaryCardProps) {
  // Normalize productivity score to 0-10 scale (backend may return 0-100)
  const rawScore = summary.productivity_score || 0;
  const productivityScore = rawScore > 10 ? rawScore / 10 : rawScore;
  const productivityColor = getProductivityColor(productivityScore);

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">Weekly Summary</CardTitle>
            <CardDescription>
              {formatDateRange(summary.week_start, summary.week_end)}
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Productivity</div>
            <div className={cn("text-2xl font-bold", productivityColor)}>
              {productivityScore.toFixed(1)}/10
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4">
          <div className="flex flex-col items-center p-3 rounded-lg bg-priority-low/10">
            <CheckCircle className="h-5 w-5 text-priority-low mb-1" />
            <span className="text-2xl font-bold text-priority-low">
              {summary.tasks_completed}
            </span>
            <span className="text-xs text-priority-low">Completed</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-primary/10">
            <PlusCircle className="h-5 w-5 text-primary mb-1" />
            <span className="text-2xl font-bold text-primary">
              {summary.tasks_created}
            </span>
            <span className="text-xs text-primary">Created</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-accent/10">
            <Users className="h-5 w-5 text-accent mb-1" />
            <span className="text-2xl font-bold text-accent">
              {summary.meetings_count}
            </span>
            <span className="text-xs text-accent">Meetings</span>
          </div>
        </div>

        {/* Analysis Sections */}
        {summary.tasks_analysis && (
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Target className="h-4 w-4 text-muted-foreground" />
              Tasks Analysis
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              {typeof summary.tasks_analysis === "string"
                ? summary.tasks_analysis
                : summary.tasks_analysis.summary || "No analysis available"}
            </p>
          </div>
        )}

        {summary.time_analysis && (
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              Time Analysis
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              {typeof summary.time_analysis === "string"
                ? summary.time_analysis
                : summary.time_analysis.summary || "No analysis available"}
            </p>
          </div>
        )}

        {summary.mood_analysis && (
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              {productivityScore >= 5 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              Mood Analysis
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              {typeof summary.mood_analysis === "string"
                ? summary.mood_analysis
                : summary.mood_analysis.summary || "No analysis available"}
            </p>
          </div>
        )}

        {/* Achievements */}
        {summary.achievements && summary.achievements.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Award className="h-4 w-4 text-yellow-500" />
              Achievements
            </div>
            <div className="flex flex-wrap gap-1 pl-6">
              {summary.achievements.map((achievement, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {achievement}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Areas for Improvement */}
        {summary.improvements && summary.improvements.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Target className="h-4 w-4 text-orange-500" />
              Areas to Improve
            </div>
            <ul className="text-sm text-muted-foreground pl-6 space-y-1">
              {summary.improvements.map((item, i) => (
                <li key={i} className="list-disc list-inside">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recommendations */}
        {summary.recommendations && summary.recommendations.length > 0 && (
          <div className="space-y-2 pt-2 border-t">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Lightbulb className="h-4 w-4 text-yellow-500" />
              Recommendations for Next Week
            </div>
            <ul className="text-sm text-muted-foreground pl-6 space-y-1">
              {summary.recommendations.map((rec, i) => (
                <li key={i} className="list-disc list-inside">
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default WeeklySummaryCard;
