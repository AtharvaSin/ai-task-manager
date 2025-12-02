import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  CheckSquare,
  Calendar,
  BookOpen,
  ArrowRight,
  Sparkles,
  BarChart3,
  Brain,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AICard, AICardContent, AICardHeader, AICardTitle, AICardDescription } from "@/components/ui/ai-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { taskService, meetingService, journalService, aiService } from "@/services";

export function DashboardPage() {
  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks"],
    queryFn: taskService.list,
  });

  const { data: meetings = [] } = useQuery({
    queryKey: ["meetings"],
    queryFn: meetingService.list,
  });

  const { data: journals = [] } = useQuery({
    queryKey: ["journals"],
    queryFn: journalService.list,
  });

  const { data: aiStatus } = useQuery({
    queryKey: ["aiStatus"],
    queryFn: aiService.getStatus,
    retry: false,
  });

  const pendingTasks = tasks.filter((t) => t.status !== "completed");
  const upcomingMeetings = meetings.filter(
    (m) => new Date(m.datetime_start) > new Date()
  );

  const hasAIConfigured = aiStatus?.providers?.some((p) => p.configured);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here's an overview of your productivity.
        </p>
      </div>

      {/* AI Quick Actions - Using AI Card with gradient border */}
      <AICard showBadge={true}>
        <AICardHeader className="pb-2">
          <AICardTitle>
            <Sparkles className="h-5 w-5 text-accent" />
            AI Features
          </AICardTitle>
          <AICardDescription>
            {hasAIConfigured
              ? "Your AI assistant is ready to help"
              : "Configure an AI provider to unlock smart features"}
          </AICardDescription>
        </AICardHeader>
        <AICardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild className="border-accent/30 hover:bg-accent/10">
              <Link to="/app/tasks">
                <Zap className="h-4 w-4 mr-2 text-accent" />
                Smart Task Input
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild className="border-accent/30 hover:bg-accent/10">
              <Link to="/app/planner">
                <Calendar className="h-4 w-4 mr-2 text-accent" />
                Daily Planner
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild className="border-accent/30 hover:bg-accent/10">
              <Link to="/app/insights">
                <BarChart3 className="h-4 w-4 mr-2 text-accent" />
                Weekly Insights
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild className="border-accent/30 hover:bg-accent/10">
              <Link to="/app/journal">
                <Brain className="h-4 w-4 mr-2 text-accent" />
                Journal Analysis
              </Link>
            </Button>
          </div>
        </AICardContent>
      </AICard>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{pendingTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              {tasks.filter((t) => t.status === "in_progress").length} in progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Meetings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{upcomingMeetings.length}</div>
            <p className="text-xs text-muted-foreground">
              {meetings.length} total meetings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Journal Entries</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{journals.length}</div>
            <p className="text-xs text-muted-foreground">
              {journals.filter((j) => j.summary).length} with AI summaries
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">AI Status</CardTitle>
            <Sparkles className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {hasAIConfigured ? (
                <span className="text-primary">Active</span>
              ) : (
                <span className="text-priority-medium">Setup</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {aiStatus?.default_provider || "Not configured"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Tasks</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/app/tasks">
                  View all <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <CardDescription>Your latest tasks</CardDescription>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-2">
                  No tasks yet. Create your first task!
                </p>
                <Button size="sm" asChild>
                  <Link to="/app/tasks">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Try Smart Input
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-2 w-2 rounded-full ${
                          task.priority === "urgent"
                            ? "bg-priority-urgent"
                            : task.priority === "high"
                            ? "bg-priority-high"
                            : task.priority === "medium"
                            ? "bg-priority-medium"
                            : "bg-priority-low"
                        }`}
                      />
                      <span className="text-sm text-foreground">{task.title}</span>
                    </div>
                    <Badge variant={task.status === "completed" ? "secondary" : "outline"}>
                      {task.status.replace("_", " ")}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Upcoming Meetings</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/app/calendar">
                  View all <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <CardDescription>Your scheduled meetings</CardDescription>
          </CardHeader>
          <CardContent>
            {meetings.length === 0 ? (
              <p className="text-sm text-muted-foreground">No meetings scheduled.</p>
            ) : (
              <div className="space-y-3">
                {meetings.slice(0, 5).map((meeting) => (
                  <div key={meeting.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">{meeting.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(meeting.datetime_start).toLocaleString()}
                      </p>
                    </div>
                    {meeting.location && (
                      <Badge variant="outline">{meeting.location}</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Access to AI Features - with distinct AI styling */}
      <div className="grid gap-4 md:grid-cols-3">
        <AICard showBadge={false} className="cursor-pointer hover:shadow-md transition-shadow">
          <Link to="/app/planner" className="block">
            <AICardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Calendar className="h-5 w-5 text-accent" />
                </div>
                <AICardTitle className="text-base">Daily Planner</AICardTitle>
              </div>
            </AICardHeader>
            <AICardContent>
              <p className="text-sm text-muted-foreground">
                Get an AI-generated daily plan based on your tasks and energy patterns
              </p>
            </AICardContent>
          </Link>
        </AICard>

        <AICard showBadge={false} className="cursor-pointer hover:shadow-md transition-shadow">
          <Link to="/app/insights" className="block">
            <AICardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-accent/10">
                  <BarChart3 className="h-5 w-5 text-accent" />
                </div>
                <AICardTitle className="text-base">Weekly Insights</AICardTitle>
              </div>
            </AICardHeader>
            <AICardContent>
              <p className="text-sm text-muted-foreground">
                Analyze your productivity and wellbeing trends over time
              </p>
            </AICardContent>
          </Link>
        </AICard>

        <AICard showBadge={false} className="cursor-pointer hover:shadow-md transition-shadow">
          <Link to="/app/journal" className="block">
            <AICardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Brain className="h-5 w-5 text-accent" />
                </div>
                <AICardTitle className="text-base">Journal Analysis</AICardTitle>
              </div>
            </AICardHeader>
            <AICardContent>
              <p className="text-sm text-muted-foreground">
                Get AI insights from your journal entries and track mood patterns
              </p>
            </AICardContent>
          </Link>
        </AICard>
      </div>
    </div>
  );
}
