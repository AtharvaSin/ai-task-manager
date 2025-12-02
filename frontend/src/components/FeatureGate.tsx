import * as React from "react";
import { Lock, Zap, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PremiumBadge } from "@/components/ui/badge";

// Feature limits for free tier
export const FREE_TIER_LIMITS = {
  ai_parsing: 25,      // AI task parsing per day
  daily_plans: 3,      // AI daily plans per day
  weekly_summaries: 1, // AI weekly summaries per week
  journal_analysis: 5, // AI journal analysis per week
} as const;

export type FeatureKey = keyof typeof FREE_TIER_LIMITS;

interface FeatureGateProps {
  feature: FeatureKey;
  children: React.ReactNode;
  currentUsage?: number;
  onUpgrade?: () => void;
  showUsage?: boolean;
  className?: string;
}

/**
 * FeatureGate - Wraps content with freemium gating
 *
 * Shows content normally if under limit, shows upgrade prompt if over limit.
 * Uses soft paywall pattern - blurs content rather than hiding completely.
 */
export function FeatureGate({
  feature,
  children,
  currentUsage = 0,
  onUpgrade,
  showUsage = false,
  className,
}: FeatureGateProps) {
  const limit = FREE_TIER_LIMITS[feature];
  const isWithinLimit = currentUsage < limit;
  const usagePercentage = Math.min((currentUsage / limit) * 100, 100);
  const isNearLimit = usagePercentage >= 80;

  // If within limit, render children normally (with optional usage indicator)
  if (isWithinLimit) {
    return (
      <div className={cn("relative", className)}>
        {children}
        {showUsage && (
          <UsageMeter
            current={currentUsage}
            limit={limit}
            feature={feature}
            isNearLimit={isNearLimit}
          />
        )}
      </div>
    );
  }

  // If over limit, show soft paywall
  return (
    <div className={cn("relative", className)}>
      {/* Blurred content preview */}
      <div className="opacity-40 blur-sm pointer-events-none select-none">
        {children}
      </div>

      {/* Upgrade overlay */}
      <UpgradeOverlay feature={feature} onUpgrade={onUpgrade} />
    </div>
  );
}

interface UpgradeOverlayProps {
  feature: FeatureKey;
  onUpgrade?: () => void;
}

function UpgradeOverlay({ feature, onUpgrade }: UpgradeOverlayProps) {
  const featureNames: Record<FeatureKey, string> = {
    ai_parsing: "AI Task Parsing",
    daily_plans: "AI Daily Plans",
    weekly_summaries: "Weekly Summaries",
    journal_analysis: "Journal Analysis",
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-[2px] rounded-lg">
      <div className="text-center p-6 max-w-sm animate-bounce-in">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 mb-4">
          <Lock className="h-6 w-6 text-white" />
        </div>

        <h3 className="text-lg font-bold tracking-tighter mb-2">
          Daily limit reached
        </h3>

        <p className="text-sm text-muted-foreground mb-4">
          You've used all your free {featureNames[feature]} for today.
          Upgrade to Pro for unlimited access.
        </p>

        <Button
          variant="premium"
          size="lg"
          onClick={onUpgrade}
          className="w-full"
        >
          <Crown className="h-4 w-4" />
          Upgrade to Pro
        </Button>

        <p className="text-xs text-muted-foreground mt-3">
          Resets at midnight UTC
        </p>
      </div>
    </div>
  );
}

interface UsageMeterProps {
  current: number;
  limit: number;
  feature: FeatureKey;
  isNearLimit?: boolean;
  compact?: boolean;
}

export function UsageMeter({
  current,
  limit,
  feature,
  isNearLimit = false,
  compact = false,
}: UsageMeterProps) {
  const percentage = Math.min((current / limit) * 100, 100);
  const remaining = Math.max(limit - current, 0);

  if (compact) {
    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Zap className="h-3 w-3 text-accent" />
        <span>{remaining} left</span>
      </div>
    );
  }

  return (
    <div className={cn(
      "mt-3 p-3 rounded-lg border bg-muted/30",
      isNearLimit && "border-amber-500/50 bg-amber-500/5"
    )}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Zap className={cn(
            "h-4 w-4",
            isNearLimit ? "text-amber-500" : "text-accent"
          )} />
          <span className="text-sm font-medium">
            {current} / {limit} used
          </span>
        </div>
        {isNearLimit && (
          <PremiumBadge />
        )}
      </div>

      {/* Progress bar */}
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            isNearLimit
              ? "bg-gradient-to-r from-amber-500 to-orange-500"
              : "bg-gradient-to-r from-accent to-primary"
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {isNearLimit && (
        <p className="text-xs text-amber-600 mt-2">
          Running low! Upgrade for unlimited access.
        </p>
      )}
    </div>
  );
}

/**
 * Hook to track feature usage
 * In production, this would sync with backend
 */
export function useFeatureUsage(feature: FeatureKey) {
  const [usage, setUsage] = React.useState(0);
  const limit = FREE_TIER_LIMITS[feature];

  const increment = React.useCallback(() => {
    setUsage((prev) => prev + 1);
  }, []);

  const reset = React.useCallback(() => {
    setUsage(0);
  }, []);

  const isWithinLimit = usage < limit;
  const remaining = Math.max(limit - usage, 0);
  const percentage = (usage / limit) * 100;

  return {
    usage,
    limit,
    remaining,
    percentage,
    isWithinLimit,
    isNearLimit: percentage >= 80,
    increment,
    reset,
  };
}

export default FeatureGate;
