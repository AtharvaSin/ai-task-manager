/**
 * AILoadingIndicator - Global floating indicator for AI operations
 *
 * Displays a floating badge in the corner of the screen when AI operations
 * are in progress, showing task-specific messages with smooth animations.
 */

import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useActiveAIOperation,
  useIsAILoading,
  useAILoadingStore,
  useAIOperationCount,
} from "@/store/aiLoadingStore";

export interface AILoadingIndicatorProps {
  /** Position of the indicator on screen */
  position?: "bottom-left" | "bottom-right" | "top-left" | "top-right";
  /** Additional CSS classes */
  className?: string;
  /** Whether to show dismiss button */
  showDismiss?: boolean;
}

const positionClasses = {
  "bottom-left": "bottom-4 left-4",
  "bottom-right": "bottom-4 right-4",
  "top-left": "top-20 left-4", // Account for header height
  "top-right": "top-20 right-4",
};

export function AILoadingIndicator({
  position = "bottom-left",
  className,
  showDismiss = false,
}: AILoadingIndicatorProps) {
  const isLoading = useIsAILoading();
  const activeOperation = useActiveAIOperation();
  const operationCount = useAIOperationCount();
  const clearAll = useAILoadingStore((state) => state.clearAll);

  // Animation states
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Handle enter/exit animations
  useEffect(() => {
    if (isLoading && !isVisible) {
      // Entering
      setIsExiting(false);
      setIsVisible(true);
    } else if (!isLoading && isVisible) {
      // Exiting
      setIsExiting(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setIsExiting(false);
      }, 150); // Match exit animation duration
      return () => clearTimeout(timer);
    }
  }, [isLoading, isVisible]);

  // Don't render if not visible
  if (!isVisible) return null;

  return (
    <div
      className={cn(
        "fixed z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg",
        "bg-card border border-accent/30",
        "min-w-[200px] max-w-[320px]",
        positionClasses[position],
        isExiting ? "animate-fade-out-down" : "animate-fade-in-up",
        className
      )}
      role="status"
      aria-live="polite"
      aria-label={activeOperation?.message || "AI processing"}
    >
      {/* Sparkles Icon with pulse animation */}
      <div className="flex-shrink-0">
        <Sparkles className="h-5 w-5 text-accent animate-pulse-subtle" />
      </div>

      {/* Message and operation count */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {activeOperation?.message || "Processing..."}
        </p>
        {operationCount > 1 && (
          <p className="text-xs text-muted-foreground">
            +{operationCount - 1} more
          </p>
        )}
      </div>

      {/* Dismiss button (optional) */}
      {showDismiss && (
        <button
          onClick={clearAll}
          className="flex-shrink-0 p-1 rounded hover:bg-secondary transition-colors"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      )}

      {/* Bottom shimmer bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 overflow-hidden rounded-b-lg">
        <div className="h-full w-full ai-loading-shimmer" />
      </div>
    </div>
  );
}

export default AILoadingIndicator;
