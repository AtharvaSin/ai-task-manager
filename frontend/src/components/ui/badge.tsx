import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Crown, Zap } from "lucide-react"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-all duration-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground border-border",
        // Priority variants
        low: "border-transparent bg-priority-low/15 text-priority-low",
        medium: "border-transparent bg-priority-medium/15 text-priority-medium",
        high: "border-transparent bg-priority-high/15 text-priority-high",
        urgent: "border-transparent bg-priority-urgent/15 text-priority-urgent",
        // AI variant - Zephyr branded
        ai: "border-transparent bg-gradient-to-r from-accent/15 to-primary/15 text-accent",
        // Premium variant - Gold gradient
        premium: "border-transparent bg-gradient-to-r from-amber-500 to-orange-500 text-white",
        // Pro variant - Subtle premium indicator
        pro: "border-transparent bg-gradient-to-r from-amber-500/15 to-orange-500/15 text-amber-600",
        // New variant - For new features
        new: "border-transparent bg-primary text-primary-foreground animate-pulse-subtle",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

// Premium badge with crown icon
function PremiumBadge({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        "bg-gradient-to-r from-amber-500 to-orange-500 text-white",
        "shadow-sm",
        className
      )}
      {...props}
    >
      <Crown className="h-3 w-3" />
      PRO
    </div>
  )
}

// AI badge with Zap icon - Zephyr branded
function AIBadge({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        "bg-gradient-to-r from-accent/15 to-primary/15 text-accent",
        className
      )}
      {...props}
    >
      <Zap className="h-3 w-3" />
      Zephyr AI
    </div>
  )
}

export { Badge, badgeVariants, PremiumBadge, AIBadge }
