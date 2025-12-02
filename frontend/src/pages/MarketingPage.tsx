import { useNavigate } from "react-router-dom";
import {
  Wind,
  Zap,
  Calendar,
  BookOpen,
  BarChart3,
  Check,
  ChevronRight,
  Crown,
  Sparkles,
  Command,
  ArrowRight,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FREE_TIER_LIMITS } from "@/components/FeatureGate";

export function MarketingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Wind className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tighter">Zephyr</span>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate("/login")}>
                Sign In
              </Button>
              <Button onClick={() => navigate("/register")}>
                Get Started Free
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-5xl text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4" />
            AI-Powered Productivity
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6">
            Move with the{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              wind
            </span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Zephyr understands your natural language, generates smart daily plans,
            and helps you achieve more with effortless AI-powered productivity.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="xl" onClick={() => navigate("/register")}>
              Start Free
              <ArrowRight className="h-5 w-5" />
            </Button>
            <Button size="xl" variant="outline" onClick={() => navigate("/login")}>
              <Command className="h-5 w-5" />
              See Demo
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mt-4">
            No credit card required · {FREE_TIER_LIMITS.ai_parsing} AI queries/day free
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter mb-4">
              Everything you need to be productive
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Powerful AI features that work seamlessly together
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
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
                description: "Command palette (⌘K) for lightning-fast navigation and creation.",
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
            ].map((feature, i) => (
              <div
                key={i}
                className="p-6 rounded-xl border bg-card hover:shadow-lg transition-all duration-200 hover:border-primary/30"
              >
                <div className={cn("inline-flex p-3 rounded-lg mb-4", feature.bg)}>
                  <feature.icon className={cn("h-6 w-6", feature.color)} />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter mb-4">
              How it works
            </h2>
            <p className="text-muted-foreground">
              Three simple steps to transform your productivity
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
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
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground text-xl font-bold mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter mb-4">
              Simple pricing
            </h2>
            <p className="text-muted-foreground">
              Start free, upgrade when you need more
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free */}
            <div className="p-8 rounded-2xl border bg-card">
              <h3 className="text-xl font-bold mb-2">Free</h3>
              <p className="text-4xl font-bold mb-6">$0</p>

              <ul className="space-y-3 mb-8">
                {[
                  `${FREE_TIER_LIMITS.ai_parsing} AI task parses/day`,
                  `${FREE_TIER_LIMITS.daily_plans} daily plans/day`,
                  `${FREE_TIER_LIMITS.weekly_summaries} weekly summary/week`,
                  "Unlimited tasks & journals",
                  "Command palette (⌘K)",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              <Button variant="outline" className="w-full" onClick={() => navigate("/register")}>
                Get Started
              </Button>
            </div>

            {/* Pro */}
            <div className="p-8 rounded-2xl border-2 border-primary bg-gradient-to-br from-primary/5 to-accent/5 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="px-4 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-semibold">
                  MOST POPULAR
                </span>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <Crown className="h-5 w-5 text-amber-500" />
                <h3 className="text-xl font-bold">Pro</h3>
              </div>
              <p className="text-4xl font-bold mb-1">
                $12
                <span className="text-lg font-normal text-muted-foreground">/mo</span>
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                or $99/year (save 20%)
              </p>

              <ul className="space-y-3 mb-8">
                {[
                  "Unlimited AI task parsing",
                  "Unlimited daily plans",
                  "Unlimited weekly summaries",
                  "Full Google Calendar sync",
                  "Priority support",
                  "API access",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <strong>{item.includes("Unlimited") ? item : item}</strong>
                  </li>
                ))}
              </ul>

              <Button variant="premium" className="w-full">
                Upgrade to Pro
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter mb-4">
              Loved by productive people
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "Zephyr's natural language parsing is magic. I just type what I need to do and it figures out the rest.",
                name: "Sarah K.",
                role: "Product Manager",
              },
              {
                quote: "The AI daily plans have completely changed how I structure my workday. So much more focused now.",
                name: "James L.",
                role: "Software Developer",
              },
              {
                quote: "Finally a task manager that syncs perfectly with Google Calendar. The keyboard shortcuts are a game-changer.",
                name: "Maria G.",
                role: "Freelance Designer",
              },
            ].map((testimonial, i) => (
              <div key={i} className="p-6 rounded-xl border bg-card">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm mb-4">"{testimonial.quote}"</p>
                <div>
                  <p className="font-semibold text-sm">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tighter mb-4">
            Ready to move with the wind?
          </h2>
          <p className="text-muted-foreground mb-8">
            Join thousands of productive people using Zephyr to get more done.
          </p>

          <Button size="xl" onClick={() => navigate("/register")}>
            Get Started Free
            <ArrowRight className="h-5 w-5" />
          </Button>

          <p className="text-sm text-muted-foreground mt-4">
            No credit card required
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Wind className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold">Zephyr</span>
              <span className="text-muted-foreground text-sm">
                · Move with the wind
              </span>
            </div>

            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Zephyr. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default MarketingPage;
