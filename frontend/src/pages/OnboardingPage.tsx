import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wind,
  Zap,
  Calendar,
  BookOpen,
  BarChart3,
  ChevronRight,
  ChevronLeft,
  Check,
  Sparkles,
  Crown,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FREE_TIER_LIMITS } from "@/components/FeatureGate";

// Onboarding steps
type OnboardingStep = "welcome" | "profile" | "demo" | "features" | "pricing";

interface UserProfile {
  name: string;
  role: "professional" | "student" | "creative" | "other";
  goal: "organized" | "productive" | "moods";
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<OnboardingStep>("welcome");
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    role: "professional",
    goal: "productive",
  });
  const [demoInput, setDemoInput] = useState("");
  const [demoResult, setDemoResult] = useState<{
    title: string;
    dueDate: string;
    priority: string;
    confidence: number;
  } | null>(null);
  const [isParsingDemo, setIsParsingDemo] = useState(false);

  const steps: OnboardingStep[] = ["welcome", "profile", "demo", "features", "pricing"];
  const currentIndex = steps.indexOf(step);

  const goNext = () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < steps.length) {
      setStep(steps[nextIndex]);
    } else {
      // Complete onboarding
      navigate("/app");
    }
  };

  const goBack = () => {
    const prevIndex = currentIndex - 1;
    if (prevIndex >= 0) {
      setStep(steps[prevIndex]);
    }
  };

  const skipOnboarding = () => {
    navigate("/app");
  };

  // Simulate AI parsing demo
  const runDemoParser = async () => {
    if (!demoInput.trim()) return;

    setIsParsingDemo(true);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Parse the input (simplified demo logic)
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div
              key={s}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === currentIndex
                  ? "w-8 bg-primary"
                  : i < currentIndex
                    ? "w-2 bg-primary/50"
                    : "w-2 bg-muted"
              )}
            />
          ))}
        </div>

        {/* Step content */}
        <Card className="border-0 shadow-2xl bg-card/95 backdrop-blur">
          <CardContent className="p-8">
            {/* Welcome Step */}
            {step === "welcome" && (
              <div className="text-center space-y-6 animate-slide-in-up">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent mb-4">
                  <Wind className="h-10 w-10 text-white animate-wind" />
                </div>

                <div className="space-y-2">
                  <h1 className="text-4xl font-bold tracking-tighter">
                    Welcome to Zephyr
                  </h1>
                  <p className="text-xl text-muted-foreground">
                    Move with the wind
                  </p>
                </div>

                <p className="text-muted-foreground max-w-md mx-auto">
                  Your AI-powered productivity platform that understands natural language,
                  generates smart daily plans, and helps you achieve more with less effort.
                </p>

                <Button size="xl" onClick={goNext} className="mt-8">
                  Get Started
                  <ChevronRight className="h-5 w-5" />
                </Button>

                <button
                  onClick={skipOnboarding}
                  className="block mx-auto text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Skip for now
                </button>
              </div>
            )}

            {/* Profile Step */}
            {step === "profile" && (
              <div className="space-y-6 animate-slide-in-up">
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-bold tracking-tighter">
                    Tell us about yourself
                  </h2>
                  <p className="text-muted-foreground">
                    We'll personalize your experience
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      What's your name?
                    </label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      placeholder="Enter your name"
                      className="w-full px-4 py-3 rounded-lg border bg-background focus:ring-2 focus:ring-primary outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      What best describes you?
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: "professional", label: "Professional", icon: "💼" },
                        { value: "student", label: "Student", icon: "📚" },
                        { value: "creative", label: "Creative", icon: "🎨" },
                        { value: "other", label: "Other", icon: "✨" },
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setProfile({ ...profile, role: option.value as UserProfile["role"] })}
                          className={cn(
                            "p-4 rounded-lg border text-left transition-all",
                            profile.role === option.value
                              ? "border-primary bg-primary/5 ring-2 ring-primary"
                              : "hover:border-primary/50"
                          )}
                        >
                          <span className="text-2xl mb-2 block">{option.icon}</span>
                          <span className="font-medium">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      What's your primary goal?
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: "organized", label: "Stay organized" },
                        { value: "productive", label: "Be more productive" },
                        { value: "moods", label: "Track my moods" },
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setProfile({ ...profile, goal: option.value as UserProfile["goal"] })}
                          className={cn(
                            "p-3 rounded-lg border text-center transition-all text-sm",
                            profile.goal === option.value
                              ? "border-primary bg-primary/5 ring-2 ring-primary"
                              : "hover:border-primary/50"
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={goBack}>
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button className="flex-1" onClick={goNext}>
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* AI Demo Step */}
            {step === "demo" && (
              <div className="space-y-6 animate-slide-in-up">
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-2">
                    <Zap className="h-4 w-4" />
                    AI in Action
                  </div>
                  <h2 className="text-2xl font-bold tracking-tighter">
                    See the magic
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
                      className="w-full px-4 py-4 pr-24 rounded-lg border bg-background focus:ring-2 focus:ring-primary outline-none transition-all text-lg"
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

                  {/* Demo result */}
                  {demoResult && (
                    <div className="p-4 rounded-lg border bg-muted/30 space-y-3 animate-bounce-in">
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
                        Task parsed successfully! This is what Zephyr can do for you.
                      </p>
                    </div>
                  )}

                  {!demoResult && !isParsingDemo && (
                    <p className="text-sm text-muted-foreground text-center">
                      Type something like "Call mom tomorrow" or "Finish report by next Friday urgent"
                    </p>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={goBack}>
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button className="flex-1" onClick={goNext}>
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Features Step */}
            {step === "features" && (
              <div className="space-y-6 animate-slide-in-up">
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-bold tracking-tighter">
                    What you can do with Zephyr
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
                      className="flex items-start gap-4 p-4 rounded-lg border hover:border-primary/30 transition-colors"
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
                  <Button variant="outline" onClick={goBack}>
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button className="flex-1" onClick={goNext}>
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Pricing Step */}
            {step === "pricing" && (
              <div className="space-y-6 animate-slide-in-up">
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-bold tracking-tighter">
                    Choose your plan
                  </h2>
                  <p className="text-muted-foreground">
                    Start free, upgrade when you need more
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {/* Free tier */}
                  <div className="p-6 rounded-xl border bg-muted/20">
                    <h3 className="text-lg font-bold mb-1">Free</h3>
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

                    <Button variant="outline" className="w-full mt-6" onClick={goNext}>
                      Start Free
                    </Button>
                  </div>

                  {/* Pro tier */}
                  <div className="p-6 rounded-xl border-2 border-primary bg-gradient-to-br from-primary/5 to-accent/5 relative">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-semibold">
                        RECOMMENDED
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mb-1">
                      <Crown className="h-5 w-5 text-amber-500" />
                      <h3 className="text-lg font-bold">Pro</h3>
                    </div>
                    <p className="text-3xl font-bold mb-4">
                      $12<span className="text-base font-normal text-muted-foreground">/mo</span>
                    </p>

                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        <strong>Unlimited</strong> AI task parsing
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        <strong>Unlimited</strong> daily plans
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        <strong>Unlimited</strong> weekly summaries
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Full Google Calendar sync
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Priority support
                      </li>
                    </ul>

                    <Button variant="premium" className="w-full mt-6">
                      Upgrade to Pro
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={goBack}>
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button className="flex-1" onClick={() => navigate("/app")}>
                    Start Using Zephyr
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Skip link */}
        {step !== "welcome" && step !== "pricing" && (
          <button
            onClick={skipOnboarding}
            className="block mx-auto mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip onboarding
          </button>
        )}
      </div>
    </div>
  );
}

export default OnboardingPage;
