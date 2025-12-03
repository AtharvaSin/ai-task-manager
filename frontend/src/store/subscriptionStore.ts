import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FREE_TIER_LIMITS, type FeatureKey } from "@/components/FeatureGate";

export type SubscriptionTier = "free" | "pro";

interface UsageRecord {
  count: number;
  lastReset: string; // ISO date string
}

interface SubscriptionState {
  // Subscription status
  tier: SubscriptionTier;
  isPro: boolean;

  // Usage tracking (per feature)
  usage: Record<FeatureKey, UsageRecord>;

  // Actions
  setTier: (tier: SubscriptionTier) => void;
  incrementUsage: (feature: FeatureKey) => void;
  resetUsage: (feature: FeatureKey) => void;
  resetAllUsage: () => void;
  checkAndResetIfNeeded: (feature: FeatureKey) => void;

  // Computed helpers
  getUsage: (feature: FeatureKey) => number;
  getRemaining: (feature: FeatureKey) => number;
  isWithinLimit: (feature: FeatureKey) => boolean;
  isNearLimit: (feature: FeatureKey) => boolean;
  canUseFeature: (feature: FeatureKey) => boolean;
}

// Reset periods for different features
const RESET_PERIODS: Record<FeatureKey, "daily" | "weekly"> = {
  ai_parsing: "daily",
  daily_plans: "daily",
  weekly_summaries: "weekly",
  journal_analysis: "weekly",
};

function shouldReset(lastReset: string, period: "daily" | "weekly"): boolean {
  const last = new Date(lastReset);
  const now = new Date();

  if (period === "daily") {
    // Reset at midnight UTC
    const lastDay = last.toISOString().split("T")[0];
    const today = now.toISOString().split("T")[0];
    return lastDay !== today;
  } else {
    // Reset weekly (on Monday)
    const getWeekNumber = (date: Date) => {
      const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      const dayNum = d.getUTCDay() || 7;
      d.setUTCDate(d.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    };

    return getWeekNumber(last) !== getWeekNumber(now) ||
           last.getFullYear() !== now.getFullYear();
  }
}

function createInitialUsage(): Record<FeatureKey, UsageRecord> {
  const now = new Date().toISOString();
  return {
    ai_parsing: { count: 0, lastReset: now },
    daily_plans: { count: 0, lastReset: now },
    weekly_summaries: { count: 0, lastReset: now },
    journal_analysis: { count: 0, lastReset: now },
  };
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      // Initial state
      tier: "free",
      isPro: false,
      usage: createInitialUsage(),

      // Actions
      setTier: (tier) => set({ tier, isPro: tier === "pro" }),

      incrementUsage: (feature) => {
        const state = get();

        // Pro users don't track usage
        if (state.isPro) return;

        // Check and reset if period has passed
        state.checkAndResetIfNeeded(feature);

        set((state) => ({
          usage: {
            ...state.usage,
            [feature]: {
              ...state.usage[feature],
              count: state.usage[feature].count + 1,
            },
          },
        }));
      },

      resetUsage: (feature) => {
        set((state) => ({
          usage: {
            ...state.usage,
            [feature]: {
              count: 0,
              lastReset: new Date().toISOString(),
            },
          },
        }));
      },

      resetAllUsage: () => {
        set({ usage: createInitialUsage() });
      },

      checkAndResetIfNeeded: (feature) => {
        const state = get();
        const usageRecord = state.usage[feature];
        const period = RESET_PERIODS[feature];

        if (shouldReset(usageRecord.lastReset, period)) {
          state.resetUsage(feature);
        }
      },

      // Computed helpers
      getUsage: (feature) => {
        const state = get();
        state.checkAndResetIfNeeded(feature);
        return state.usage[feature].count;
      },

      getRemaining: (feature) => {
        const state = get();
        if (state.isPro) return Infinity;

        state.checkAndResetIfNeeded(feature);
        const limit = FREE_TIER_LIMITS[feature];
        const used = state.usage[feature].count;
        return Math.max(limit - used, 0);
      },

      isWithinLimit: (feature) => {
        const state = get();
        if (state.isPro) return true;

        state.checkAndResetIfNeeded(feature);
        const limit = FREE_TIER_LIMITS[feature];
        return state.usage[feature].count < limit;
      },

      isNearLimit: (feature) => {
        const state = get();
        if (state.isPro) return false;

        state.checkAndResetIfNeeded(feature);
        const limit = FREE_TIER_LIMITS[feature];
        const used = state.usage[feature].count;
        return (used / limit) >= 0.8;
      },

      canUseFeature: (feature) => {
        const state = get();
        return state.isPro || state.isWithinLimit(feature);
      },
    }),
    {
      name: "zephyr-subscription",
      partialize: (state) => ({
        tier: state.tier,
        usage: state.usage,
      }),
    }
  )
);

// Selector hooks for common patterns
export const useIsPro = () => useSubscriptionStore((state) => state.isPro);
export const useCanUseFeature = (feature: FeatureKey) =>
  useSubscriptionStore((state) => state.canUseFeature(feature));
export const useFeatureRemaining = (feature: FeatureKey) =>
  useSubscriptionStore((state) => state.getRemaining(feature));
