import * as React from "react"
import { Sparkles, Zap } from "lucide-react"

import { cn } from "@/lib/utils"

interface AICardProps extends React.HTMLAttributes<HTMLDivElement> {
  showBadge?: boolean
  showIcon?: boolean
  isLoading?: boolean
  variant?: "default" | "glow" | "premium"
}

const AICard = React.forwardRef<HTMLDivElement, AICardProps>(
  ({ className, children, showBadge = true, showIcon = false, isLoading = false, variant = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-lg bg-card text-card-foreground shadow-sm ai-gradient-border transition-all duration-150",
        variant === "glow" && "shadow-glow-accent hover:shadow-lg",
        variant === "premium" && "premium-gradient-bg",
        isLoading && "animate-pulse-subtle",
        "hover:shadow-md",
        className
      )}
      {...props}
    >
      {(showBadge || showIcon) && (
        <div className="flex items-center gap-2 px-6 pt-4">
          {showIcon && (
            <Sparkles className="h-4 w-4 text-accent animate-pulse-subtle" />
          )}
          {showBadge && (
            <span className="ai-badge">
              <Zap className="h-3 w-3" />
              Zephyr AI
            </span>
          )}
        </div>
      )}
      {children}
    </div>
  )
)
AICard.displayName = "AICard"

const AICardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
))
AICardHeader.displayName = "AICardHeader"

const AICardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex items-center gap-2 text-lg font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
))
AICardTitle.displayName = "AICardTitle"

const AICardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
AICardDescription.displayName = "AICardDescription"

const AICardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
AICardContent.displayName = "AICardContent"

const AICardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
AICardFooter.displayName = "AICardFooter"

export { AICard, AICardHeader, AICardFooter, AICardTitle, AICardDescription, AICardContent }
