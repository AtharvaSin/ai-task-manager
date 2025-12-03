import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAIOperation, useCustomPlanBuilder } from "@/hooks";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Sparkles,
  Settings,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DailyPlanCard } from "@/components/ai/DailyPlanCard";
import { CustomPlanDrawer } from "@/components/planner/CustomPlanBuilder";
import { aiService, type DailyPlanPreferences } from "@/services/aiService";

function formatDateISO(date: Date) {
  return date.toISOString().split("T")[0];
}

function formatDateDisplay(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function PlannerPage() {
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isPrefsOpen, setIsPrefsOpen] = useState(false);
  const [preferences, setPreferences] = useState<DailyPlanPreferences>({
    work_start_time: "09:00",
    work_end_time: "17:00",
    peak_energy_time: "10:00",
    preferred_break_duration: 15,
  });

  // Custom Plan Builder hook
  const { openWizard } = useCustomPlanBuilder();

  const dateStr = formatDateISO(selectedDate);

  // Fetch existing plan
  const {
    data: existingPlan,
    isLoading: planLoading,
    error: planError,
  } = useQuery({
    queryKey: ["dailyPlan", dateStr],
    queryFn: () => aiService.getDailyPlan(dateStr),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // Generate plan mutation - uses global AI loading indicator
  const generateMutation = useAIOperation({
    type: "generate-plan",
    message: "Generating daily plan...",
    mutationFn: () => aiService.generateDailyPlan(dateStr, preferences),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dailyPlan", dateStr] });
    },
  });

  const goToPreviousDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    setSelectedDate(prev);
  };

  const goToNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    setSelectedDate(next);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const handleSavePreferences = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setPreferences({
      work_start_time: formData.get("work_start_time") as string,
      work_end_time: formData.get("work_end_time") as string,
      peak_energy_time: formData.get("peak_energy_time") as string,
      preferred_break_duration: parseInt(
        formData.get("preferred_break_duration") as string
      ) || 15,
    });
    setIsPrefsOpen(false);
  };

  const isToday = formatDateISO(selectedDate) === formatDateISO(new Date());
  const hasPlan = existingPlan && !planError;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Daily Planner</h1>
          <p className="text-muted-foreground">
            AI-powered daily planning based on your tasks and energy patterns
          </p>
        </div>
        <Dialog open={isPrefsOpen} onOpenChange={setIsPrefsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Preferences
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSavePreferences}>
              <DialogHeader>
                <DialogTitle>Planning Preferences</DialogTitle>
                <DialogDescription>
                  Customize how the AI generates your daily plans
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="work_start_time">Work Start Time</Label>
                    <Input
                      id="work_start_time"
                      name="work_start_time"
                      type="time"
                      defaultValue={preferences.work_start_time}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="work_end_time">Work End Time</Label>
                    <Input
                      id="work_end_time"
                      name="work_end_time"
                      type="time"
                      defaultValue={preferences.work_end_time}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="peak_energy_time">Peak Energy Time</Label>
                    <Input
                      id="peak_energy_time"
                      name="peak_energy_time"
                      type="time"
                      defaultValue={preferences.peak_energy_time}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="preferred_break_duration">
                      Break Duration (min)
                    </Label>
                    <Input
                      id="preferred_break_duration"
                      name="preferred_break_duration"
                      type="number"
                      min="5"
                      max="60"
                      defaultValue={preferences.preferred_break_duration}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsPrefsOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Preferences</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Date Navigation */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={goToPreviousDay}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <span className="text-lg font-medium">
                  {formatDateDisplay(selectedDate)}
                </span>
              </div>
              {!isToday && (
                <Button variant="outline" size="sm" onClick={goToToday}>
                  Today
                </Button>
              )}
            </div>
            <Button variant="ghost" size="icon" onClick={goToNextDay}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Plan Content */}
      {planLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {!planLoading && !hasPlan && (
        <Card>
          <CardHeader className="text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <CardTitle>No Plan for This Day</CardTitle>
            <CardDescription>
              Create a personalized daily plan with AI-powered suggestions
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row items-center justify-center gap-3 pb-6">
            <Button
              onClick={() => openWizard(dateStr)}
              className="bg-ai hover:bg-ai/90 text-white"
            >
              <Wand2 className="h-4 w-4 mr-2" />
              Build Custom Plan
            </Button>
            <span className="text-muted-foreground text-sm">or</span>
            <Button
              variant="outline"
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              Quick Generate
            </Button>
          </CardContent>
        </Card>
      )}

      {!planLoading && hasPlan && (
        <div className="space-y-4">
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => openWizard(dateStr)}
            >
              <Wand2 className="h-4 w-4 mr-2" />
              Build New Plan
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              Quick Regenerate
            </Button>
          </div>
          <DailyPlanCard plan={existingPlan} />
        </div>
      )}

      {/* Error Display */}
      {generateMutation.isError && (
        <Card className="border-destructive">
          <CardContent className="py-4">
            <p className="text-sm text-destructive">
              Failed to generate plan. Please ensure you have tasks and an AI provider
              configured, then try again.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Custom Plan Builder Drawer */}
      <CustomPlanDrawer planDate={dateStr} />
    </div>
  );
}
