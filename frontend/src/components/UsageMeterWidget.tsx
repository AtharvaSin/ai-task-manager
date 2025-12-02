import * as React from "react";
import { Zap, Crown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useSubscriptionStore } from "@/stores/subscriptionStore";
import { FREE_TIER_LIMITS, type FeatureKey } from "@/components/FeatureGate";

interface UsageMeterWidgetProps {
  onUpgrade?: () => void;
  className?: string;
}

/**
 * Compact usage meter widget for sidebar/navbar
 * Shows aggregate AI usage across all features
 */
export function UsageMeterWidget({ onUpgrade, className }: UsageMeterWidgetProps) {
  const { isPro, getUsage } = useSubscriptionStore();

  // Calculate total daily AI usage
  const aiParsingUsage = getUsage("ai_parsing");
  const dailyPlansUsage = getUsage("daily_plans");

  // Weighted usage (parsing is main feature)
  const totalUsed = aiParsingUsage + (dailyPlansUsage * 3); // Daily plans count as 3 uses
  const totalLimit = FREE_TIER_LIMITS.ai_parsing + (FREE_TIER_LIMITS.daily_plans * 3);
  const percentage = Math.min((totalUsed / totalLimit) * 100, 100);
  const remaining = FREE_TIER_LIMITS.ai_parsing - aiParsingUsage;

  // Pro users see different widget
  if (isPro) {
    return (
      <div className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg",
        "bg-gradient-to-r from-amber-500/10 to-orange-500/10",
        "border border-amber-500/20",
        className
      )}>
        <Crown className="h-4 w-4 text-amber-500" />
        <span className="text-sm font-medium">Pro</span>
        <span className="text-xs text-muted-foreground">Unlimited AI</span>
      </div>
    );
  }

  const isNearLimit = percentage >= 80;
  const isAtLimit = remaining <= 0;

  return (
    <div className={cn(
      "rounded-lg border p-3 transition-all duration-150",
      isAtLimit
        ? "border-destructive/50 bg-destructive/5"
        : isNearLimit
          ? "border-amber-500/50 bg-amber-500/5"
          : "border-border bg-muted/30",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Zap className={cn(
            "h-4 w-4",
            isAtLimit
              ? "text-destructive"
              : isNearLimit
                ? "text-amber-500"
                : "text-accent"
          )} />
          <span className="text-sm font-medium">AI Credits</span>
        </div>
        <span className={cn(
          "text-sm font-bold",
          isAtLimit
            ? "text-destructive"
            : isNearLimit
              ? "text-amber-500"
              : "text-foreground"
        )}>
          {remaining}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-2">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            isAtLimit
              ? "bg-destructive"
              : isNearLimit
                ? "bg-gradient-to-r from-amber-500 to-orange-500"
                : "bg-gradient-to-r from-accent to-primary"
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Footer */}
      {isAtLimit ? (
        <Button
          variant="premium"
          size="sm"
          className="w-full"
          onClick={onUpgrade}
        >
          <Crown className="h-3.5 w-3.5" />
          Upgrade for Unlimited
        </Button>
      ) : isNearLimit ? (
        <button
          onClick={onUpgrade}
          className="flex items-center justify-center gap-1.5 w-full text-xs text-amber-600 hover:text-amber-700 transition-colors"
        >
          <TrendingUp className="h-3 w-3" />
          Running low - Upgrade
        </button>
      ) : (
        <p className="text-xs text-muted-foreground text-center">
          {remaining} AI queries remaining today
        </p>
      )}
    </div>
  );
}

/**
 * Mini usage indicator for compact spaces
 */
export function UsageMeterMini({ className }: { className?: string }) {
  const { isPro, getUsage, getRemaining } = useSubscriptionStore();

  if (isPro) {
    return (
      <div className={cn("flex items-center gap-1 text-amber-500", className)}>
        <Crown className="h-3.5 w-3.5" />
        <span className="text-xs font-medium">Pro</span>
      </div>
    );
  }

  const remaining = getRemaining("ai_parsing");
  const isLow = remaining <= 5;

  return (
    <div className={cn(
      "flex items-center gap-1",
      isLow ? "text-amber-500" : "text-muted-foreground",
      className
    )}>
      <Zap className="h-3.5 w-3.5" />
      <span className="text-xs font-medium">{remaining}</span>
    </div>
  );
}

export default UsageMeterWidget;
