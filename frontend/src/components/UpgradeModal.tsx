import * as React from "react";
import {
  Crown,
  Check,
  Zap,
  Calendar,
  BarChart3,
  BookOpen,
  Sparkles,
  X,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FREE_TIER_LIMITS } from "@/components/FeatureGate";

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  onUpgrade?: () => void;
  highlightFeature?: string;
}

const PRO_PRICE = 12; // $12/month

const proFeatures = [
  {
    icon: Zap,
    title: "Unlimited AI Task Parsing",
    description: "Parse natural language into tasks without limits",
    freeLimit: `${FREE_TIER_LIMITS.ai_parsing}/day`,
  },
  {
    icon: Calendar,
    title: "Unlimited Daily Plans",
    description: "Generate AI-powered daily schedules anytime",
    freeLimit: `${FREE_TIER_LIMITS.daily_plans}/day`,
  },
  {
    icon: BarChart3,
    title: "Unlimited Weekly Summaries",
    description: "Get comprehensive productivity insights",
    freeLimit: `${FREE_TIER_LIMITS.weekly_summaries}/week`,
  },
  {
    icon: BookOpen,
    title: "Unlimited Journal Analysis",
    description: "AI mood and pattern analysis for all entries",
    freeLimit: `${FREE_TIER_LIMITS.journal_analysis}/week`,
  },
  {
    icon: Sparkles,
    title: "Full Google Sync",
    description: "Bidirectional sync with Calendar and Tasks",
    freeLimit: "View only",
  },
];

const additionalBenefits = [
  "Priority support",
  "Custom themes",
  "API access",
  "Early access to new features",
];

export function UpgradeModal({
  open,
  onClose,
  onUpgrade,
  highlightFeature,
}: UpgradeModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-background rounded-2xl shadow-2xl overflow-hidden animate-bounce-in">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted transition-colors z-10"
        >
          <X className="h-5 w-5 text-muted-foreground" />
        </button>

        {/* Header with gradient */}
        <div className="relative px-8 pt-8 pb-6 bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-transparent">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500">
              <Crown className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tighter">
                Upgrade to Zephyr Pro
              </h2>
              <p className="text-muted-foreground">
                Unlock unlimited AI productivity features
              </p>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">${PRO_PRICE}</span>
            <span className="text-muted-foreground">/month</span>
            <span className="ml-2 px-2 py-0.5 text-xs font-medium rounded-full bg-primary/10 text-primary">
              Save 20% annually
            </span>
          </div>
        </div>

        {/* Features list */}
        <div className="px-8 py-6 space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Pro Features
          </h3>

          <div className="grid gap-3">
            {proFeatures.map((feature, index) => {
              const Icon = feature.icon;
              const isHighlighted =
                highlightFeature &&
                feature.title.toLowerCase().includes(highlightFeature.toLowerCase());

              return (
                <div
                  key={index}
                  className={cn(
                    "flex items-start gap-4 p-3 rounded-lg transition-colors",
                    isHighlighted
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-muted/50"
                  )}
                >
                  <div
                    className={cn(
                      "p-2 rounded-lg",
                      isHighlighted
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">{feature.title}</h4>
                      <span className="text-xs text-muted-foreground">
                        Free: {feature.freeLimit}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                </div>
              );
            })}
          </div>

          {/* Additional benefits */}
          <div className="pt-4 border-t">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Also Includes
            </h3>
            <div className="flex flex-wrap gap-2">
              {additionalBenefits.map((benefit, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted text-sm"
                >
                  <Check className="h-3.5 w-3.5 text-primary" />
                  {benefit}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer with CTA */}
        <div className="px-8 py-6 bg-muted/30 border-t">
          <div className="flex items-center gap-4">
            <Button
              variant="premium"
              size="xl"
              className="flex-1"
              onClick={onUpgrade}
            >
              <Crown className="h-5 w-5" />
              Upgrade to Pro
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-4">
            Cancel anytime. 7-day money-back guarantee.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Hook to manage upgrade modal state
 */
export function useUpgradeModal() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [highlightFeature, setHighlightFeature] = React.useState<string | undefined>();

  const openModal = React.useCallback((feature?: string) => {
    setHighlightFeature(feature);
    setIsOpen(true);
  }, []);

  const closeModal = React.useCallback(() => {
    setIsOpen(false);
    setHighlightFeature(undefined);
  }, []);

  return {
    isOpen,
    highlightFeature,
    openModal,
    closeModal,
  };
}

export default UpgradeModal;
