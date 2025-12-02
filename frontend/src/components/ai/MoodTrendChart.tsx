import { TrendingUp, TrendingDown, Minus, Activity } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { MoodTrendResponse } from "@/services/aiService";
import { cn } from "@/lib/utils";

interface MoodTrendChartProps {
  trends: MoodTrendResponse;
  className?: string;
}

const trendConfig = {
  improving: {
    icon: TrendingUp,
    color: "text-green-500",
    bgColor: "bg-green-50",
    label: "Improving",
  },
  declining: {
    icon: TrendingDown,
    color: "text-red-500",
    bgColor: "bg-red-50",
    label: "Declining",
  },
  stable: {
    icon: Minus,
    color: "text-blue-500",
    bgColor: "bg-blue-50",
    label: "Stable",
  },
  fluctuating: {
    icon: Activity,
    color: "text-yellow-500",
    bgColor: "bg-yellow-50",
    label: "Fluctuating",
  },
};

function getMoodColor(score: number) {
  if (score >= 8) return "bg-emerald-500";
  if (score >= 6) return "bg-green-500";
  if (score >= 4) return "bg-yellow-500";
  if (score >= 2) return "bg-orange-500";
  return "bg-red-500";
}

export function MoodTrendChart({ trends, className }: MoodTrendChartProps) {
  const trendInfo = trendConfig[trends.overall_trend] || trendConfig.stable;
  const TrendIcon = trendInfo.icon;

  const maxMood = 10;
  const dataPoints = trends.data_points || [];

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Mood Trends
            </CardTitle>
            <CardDescription>Based on your journal entries</CardDescription>
          </div>
          <div className={cn("flex items-center gap-2 px-3 py-1 rounded-full", trendInfo.bgColor)}>
            <TrendIcon className={cn("h-4 w-4", trendInfo.color)} />
            <span className={cn("text-sm font-medium", trendInfo.color)}>
              {trendInfo.label}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Average Mood Display */}
        <div className="flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl font-bold">{trends.average_mood.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">Average Mood</div>
          </div>
        </div>

        {/* Simple Bar Chart */}
        {dataPoints.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium">Recent Entries</div>
            <div className="flex items-end justify-between gap-1 h-24">
              {dataPoints.slice(-14).map((point, i) => {
                const heightPercent = (point.mood_score / maxMood) * 100;
                return (
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center gap-1"
                    title={`${point.date}: ${point.mood_score}/10`}
                  >
                    <div
                      className={cn(
                        "w-full rounded-t transition-all",
                        getMoodColor(point.mood_score)
                      )}
                      style={{ height: `${heightPercent}%`, minHeight: "4px" }}
                    />
                    {dataPoints.length <= 7 && (
                      <span className="text-xs text-muted-foreground">
                        {new Date(point.date).toLocaleDateString(undefined, {
                          weekday: "short",
                        })}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* High/Low Days */}
        <div className="grid grid-cols-2 gap-4">
          {trends.highest_day && (
            <div className="p-3 rounded-lg bg-green-50">
              <div className="text-xs text-green-600 font-medium">Best Day</div>
              <div className="text-sm font-medium text-green-700">
                {(() => {
                  // Handle both string and object formats from API
                  const dateValue = typeof trends.highest_day === 'object'
                    ? (trends.highest_day as any).date
                    : trends.highest_day;
                  if (!dateValue) return "N/A";
                  const date = new Date(dateValue);
                  return isNaN(date.getTime())
                    ? "N/A"
                    : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
                })()}
              </div>
            </div>
          )}
          {trends.lowest_day && (
            <div className="p-3 rounded-lg bg-red-50">
              <div className="text-xs text-red-600 font-medium">Lowest Day</div>
              <div className="text-sm font-medium text-red-700">
                {(() => {
                  // Handle both string and object formats from API
                  const dateValue = typeof trends.lowest_day === 'object'
                    ? (trends.lowest_day as any).date
                    : trends.lowest_day;
                  if (!dateValue) return "N/A";
                  const date = new Date(dateValue);
                  return isNaN(date.getTime())
                    ? "N/A"
                    : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
                })()}
              </div>
            </div>
          )}
        </div>

        {/* Theme Analysis */}
        {trends.common_positive_themes && trends.common_positive_themes.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium text-green-700">
              Positive Themes
            </div>
            <div className="flex flex-wrap gap-1">
              {trends.common_positive_themes.map((theme, i) => (
                <Badge
                  key={i}
                  variant="outline"
                  className="bg-green-50 text-green-700 border-green-200"
                >
                  {theme}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {trends.common_negative_themes && trends.common_negative_themes.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium text-red-700">
              Challenging Themes
            </div>
            <div className="flex flex-wrap gap-1">
              {trends.common_negative_themes.map((theme, i) => (
                <Badge
                  key={i}
                  variant="outline"
                  className="bg-red-50 text-red-700 border-red-200"
                >
                  {theme}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Suggestions */}
        {trends.suggestions && trends.suggestions.length > 0 && (
          <div className="space-y-2 pt-2 border-t">
            <div className="text-sm font-medium">Suggestions</div>
            <ul className="text-sm text-muted-foreground space-y-1">
              {trends.suggestions.map((suggestion, i) => (
                <li key={i} className="list-disc list-inside">
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default MoodTrendChart;
