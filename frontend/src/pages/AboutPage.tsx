import { useState } from "react";
import {
  Wind,
  Zap,
  Calendar,
  BookOpen,
  BarChart3,
  Check,
  ChevronRight,
  ChevronLeft,
  Crown,
  Sparkles,
  Command,
  ArrowRight,
  Star,
  Play,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FREE_TIER_LIMITS } from "@/components/FeatureGate";

/**
 * About Page - Introduction and feature tour for logged-in users
 * Combines marketing content with interactive onboarding elements
 */

type TourStep = "overview" | "features" | "demo" | "tips";

export function AboutPage() {
  const [activeTab, setActiveTab] = useState<"about" | "tour">("about");
  const [tourStep, setTourStep] = useState<TourStep>("overview");
  const [demoInput, setDemoInput] = useState("");
  const [demoResult, setDemoResult] = useState<{
    title: string;
    dueDate: string;
    priority: string;
    confidence: number;
  } | null>(null);
  const [isParsingDemo, setIsParsingDemo] = useState(false);

  const tourSteps: TourStep[] = ["overview", "features", "demo", "tips"];
  const currentTourIndex = tourSteps.indexOf(tourStep);

  const goNextTour = () => {
    const nextIndex = currentTourIndex + 1;
    if (nextIndex < tourSteps.length) {
      setTourStep(tourSteps[nextIndex]);
    }
  };

  const goBackTour = () => {
    const prevIndex = currentTourIndex - 1;
    if (prevIndex >= 0) {
      setTourStep(tourSteps[prevIndex]);
    }
  };

  // Simulate AI parsing demo (reused from OnboardingPage)
  const runDemoParser = async () => {
    if (!demoInput.trim()) return;

    setIsParsingDemo(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const input = demoInput.toLowerCase();
    let priority = "medium";
    let dueDate = "Tomorrow";

    if (input.includes("urgent") || input.includes("asap")) {
      priority = "urgent";
    } else if (input.includes("important") || input.includes("high")) {
      priority = "high";
    } else if (input.includes("low") || input.includes("sometime")) {
      priority = "low";
    }

    if (input.includes("today")) {
      dueDate = "Today";
    } else if (input.includes("next week")) {
      dueDate = "Next Monday";
    } else if (input.includes("friday")) {
      dueDate = "This Friday";
    }

    setDemoResult({
      title: demoInput.replace(/\b(urgent|high|low|today|tomorrow|friday|next week|by|before)\b/gi, "").trim() || demoInput,
      dueDate,
      priority,
      confidence: 0.92,
    });

    setIsParsingDemo(false);
  };

  // Features data (reused from MarketingPage)
  const features = [
    {
      icon: Zap,
      title: "Natural Language Tasks",
      description: "Just type naturally. Zephyr extracts titles, dates, and priorities automatically.",
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      icon: Calendar,
      title: "AI Daily Plans",
      description: "Get personalized, time-blocked schedules based on your tasks and energy patterns.",
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      icon: BookOpen,
      title: "Journal Insights",
      description: "Track moods and get AI analysis of emotional patterns over time.",
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      icon: BarChart3,
      title: "Weekly Summaries",
      description: "Comprehensive productivity reports with actionable insights.",
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
    {
      icon: Command,
      title: "Keyboard-First",
      description: "Command palette (Ctrl+K) for lightning-fast navigation and creation.",
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      icon: Calendar,
      title: "Google Sync",
      description: "Bidirectional sync with Google Calendar and Tasks.",
      color: "text-red-500",
      bg: "bg-red-500/10",
    },
  ];

  // Tips data
  const tips = [
    {
      title: "Use Natural Language",
      description: "Type tasks like 'Call mom tomorrow' or 'Finish report by Friday urgent' - Zephyr understands!",
    },
    {
      title: "Keyboard Shortcuts",
      description: "Press Ctrl+K to open the command palette for quick navigation and task creation.",
    },
    {
      title: "Daily Planning",
      description: "Visit the Planner page each morning to get an AI-generated schedule based on your tasks.",
    },
    {
      title: "Track Your Mood",
      description: "Use the Journal to log daily entries. The AI will analyze your mood patterns over time.",
    },
    {
      title: "Weekly Review",
      description: "Check Insights every week to see your productivity trends and get personalized recommendations.",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Info className="h-8 w-8 text-primary" />
            About Zephyr
          </h1>
          <p className="text-muted-foreground mt-1">
            Learn about Zephyr's features and how to get the most out of your productivity
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b">
        <button
          onClick={() => setActiveTab("about")}
          className={cn(
            "px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px",
            activeTab === "about"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <Info className="h-4 w-4 inline mr-2" />
          About
        </button>
        <button
          onClick={() => setActiveTab("tour")}
          className={cn(
            "px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px",
            activeTab === "tour"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <Play className="h-4 w-4 inline mr-2" />
          Interactive Tour
        </button>
      </div>

      {/* About Tab Content */}
      {activeTab === "about" && (
        <div className="space-y-8">
          {/* Hero Section */}
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-br from-primary/10 via-accent/5 to-background p-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent mb-4">
                <Wind className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold tracking-tighter mb-2">
                Move with the{" "}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  wind
                </span>
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Zephyr is your AI-powered productivity platform that understands natural language,
                generates smart daily plans, and helps you achieve more with effortless efficiency.
              </p>
              <div className="flex items-center justify-center gap-2 mt-4">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm">
                  <Sparkles className="h-3 w-3" />
                  AI-Powered
                </span>
                <span className="text-sm text-muted-foreground">
                  Version 0.5.0
                </span>
              </div>
            </div>
          </Card>

          {/* Features Grid */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Features</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {features.map((feature, i) => (
                <Card key={i} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className={cn("inline-flex p-2 rounded-lg mb-3", feature.bg)}>
                      <feature.icon className={cn("h-5 w-5", feature.color)} />
                    </div>
                    <h4 className="font-semibold mb-1">{feature.title}</h4>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* How It Works */}
          <Card>
            <CardHeader>
              <CardTitle>How It Works</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    step: "1",
                    title: "Type naturally",
                    description: "Enter tasks like you'd tell a friend: 'Prepare report by Friday, urgent'",
                  },
                  {
                    step: "2",
                    title: "AI parses it",
                    description: "Zephyr extracts the task, due date, and priority automatically",
                  },
                  {
                    step: "3",
                    title: "Get things done",
                    description: "AI generates daily plans and tracks your progress",
                  },
                ].map((item, i) => (
                  <div key={i} className="text-center">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground text-lg font-bold mb-3">
                      {item.step}
                    </div>
                    <h4 className="font-semibold mb-1">{item.title}</h4>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Pricing Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-2">Free Tier</h3>
                <p className="text-3xl font-bold mb-4">$0</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    {FREE_TIER_LIMITS.ai_parsing} AI task parses/day
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    {FREE_TIER_LIMITS.daily_plans} daily plans/day
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    {FREE_TIER_LIMITS.weekly_summaries} weekly summary/week
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    Unlimited tasks & journals
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-2 border-primary bg-gradient-to-br from-primary/5 to-accent/5">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Crown className="h-5 w-5 text-amber-500" />
                  <h3 className="text-lg font-bold">Pro</h3>
                </div>
                <p className="text-3xl font-bold mb-4">
                  $12<span className="text-base font-normal text-muted-foreground">/mo</span>
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <strong>Unlimited</strong> AI features
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    Full Google Calendar sync
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    Priority support
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    API access
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Tour Tab Content */}
      {activeTab === "tour" && (
        <div className="max-w-2xl mx-auto">
          {/* Tour Progress */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {tourSteps.map((s, i) => (
              <div
                key={s}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  i === currentTourIndex
                    ? "w-8 bg-primary"
                    : i < currentTourIndex
                      ? "w-2 bg-primary/50"
                      : "w-2 bg-muted"
                )}
              />
            ))}
          </div>

          <Card>
            <CardContent className="p-8">
              {/* Overview Step */}
              {tourStep === "overview" && (
                <div className="text-center space-y-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent">
                    <Wind className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold tracking-tighter mb-2">
                      Welcome to the Tour
                    </h2>
                    <p className="text-muted-foreground">
                      Let's walk through what makes Zephyr special and how you can use it to be more productive.
                    </p>
                  </div>
                  <Button size="lg" onClick={goNextTour}>
                    Start Tour
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </div>
              )}

              {/* Features Step */}
              {tourStep === "features" && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="text-2xl font-bold tracking-tighter mb-2">
                      Core Features
                    </h2>
                    <p className="text-muted-foreground">
                      Three powerful features to supercharge your productivity
                    </p>
                  </div>

                  <div className="grid gap-4">
                    {[
                      {
                        icon: Zap,
                        title: "AI Daily Plans",
                        description: "Get personalized, time-blocked schedules generated just for you",
                        color: "text-primary",
                        bg: "bg-primary/10",
                      },
                      {
                        icon: BookOpen,
                        title: "Journal Insights",
                        description: "Track your moods and get AI-powered emotional pattern analysis",
                        color: "text-accent",
                        bg: "bg-accent/10",
                      },
                      {
                        icon: Calendar,
                        title: "Google Sync",
                        description: "Seamlessly sync with Google Calendar and Tasks",
                        color: "text-green-500",
                        bg: "bg-green-500/10",
                      },
                    ].map((feature, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-4 p-4 rounded-lg border"
                      >
                        <div className={cn("p-3 rounded-lg", feature.bg)}>
                          <feature.icon className={cn("h-6 w-6", feature.color)} />
                        </div>
                        <div>
                          <h3 className="font-semibold">{feature.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button variant="outline" onClick={goBackTour}>
                      <ChevronLeft className="h-4 w-4" />
                      Back
                    </Button>
                    <Button className="flex-1" onClick={goNextTour}>
                      Continue
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Demo Step */}
              {tourStep === "demo" && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-2">
                      <Zap className="h-4 w-4" />
                      AI in Action
                    </div>
                    <h2 className="text-2xl font-bold tracking-tighter mb-2">
                      Try It Yourself
                    </h2>
                    <p className="text-muted-foreground">
                      Type a task naturally and watch Zephyr parse it
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="relative">
                      <input
                        type="text"
                        value={demoInput}
                        onChange={(e) => {
                          setDemoInput(e.target.value);
                          setDemoResult(null);
                        }}
                        placeholder="Try: 'Prepare quarterly report by Friday, high priority'"
                        className="w-full px-4 py-4 pr-24 rounded-lg border bg-background focus:ring-2 focus:ring-primary outline-none transition-all"
                        onKeyDown={(e) => e.key === "Enter" && runDemoParser()}
                      />
                      <Button
                        size="sm"
                        variant="ai"
                        className="absolute right-2 top-1/2 -translate-y-1/2"
                        onClick={runDemoParser}
                        disabled={!demoInput.trim() || isParsingDemo}
                      >
                        {isParsingDemo ? (
                          <span className="animate-pulse">Parsing...</span>
                        ) : (
                          <>
                            <Sparkles className="h-4 w-4" />
                            Parse
                          </>
                        )}
                      </Button>
                    </div>

                    {demoResult && (
                      <div className="p-4 rounded-lg border bg-muted/30 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">{demoResult.title}</h3>
                          <span className="text-sm text-accent font-medium">
                            {Math.round(demoResult.confidence * 100)}% confident
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                            <Calendar className="h-3.5 w-3.5" />
                            {demoResult.dueDate}
                          </span>
                          <span className={cn(
                            "inline-flex items-center px-3 py-1 rounded-full text-sm capitalize",
                            demoResult.priority === "urgent" && "bg-red-500/10 text-red-600",
                            demoResult.priority === "high" && "bg-orange-500/10 text-orange-600",
                            demoResult.priority === "medium" && "bg-yellow-500/10 text-yellow-600",
                            demoResult.priority === "low" && "bg-green-500/10 text-green-600",
                          )}>
                            {demoResult.priority} priority
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          <Check className="h-4 w-4 text-green-500" />
                          Task parsed successfully!
                        </p>
                      </div>
                    )}

                    {!demoResult && !isParsingDemo && (
                      <p className="text-sm text-muted-foreground text-center">
                        Try: "Call mom tomorrow" or "Finish report by next Friday urgent"
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button variant="outline" onClick={goBackTour}>
                      <ChevronLeft className="h-4 w-4" />
                      Back
                    </Button>
                    <Button className="flex-1" onClick={goNextTour}>
                      Continue
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Tips Step */}
              {tourStep === "tips" && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="text-2xl font-bold tracking-tighter mb-2">
                      Pro Tips
                    </h2>
                    <p className="text-muted-foreground">
                      Get the most out of Zephyr with these tips
                    </p>
                  </div>

                  <div className="space-y-3">
                    {tips.map((tip, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-lg border">
                        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-bold shrink-0">
                          {i + 1}
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">{tip.title}</h4>
                          <p className="text-sm text-muted-foreground">{tip.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button variant="outline" onClick={goBackTour}>
                      <ChevronLeft className="h-4 w-4" />
                      Back
                    </Button>
                    <Button className="flex-1" onClick={() => setActiveTab("about")}>
                      Finish Tour
                      <Check className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default AboutPage;
