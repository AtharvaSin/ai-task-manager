/**
 * WizardStepIndicator - Progress indicator for the 5-step wizard
 */

import { cn } from "@/lib/utils";
import { Check, Loader2 } from "lucide-react";

interface Step {
  number: number;
  label: string;
  description: string;
}

const STEPS: Step[] = [
  { number: 1, label: "Context", description: "Analyze your day" },
  { number: 2, label: "Tasks", description: "Select tasks" },
  { number: 3, label: "Schedule", description: "Configure time" },
  { number: 4, label: "Optimize", description: "AI optimization" },
  { number: 5, label: "Review", description: "Finalize plan" },
];

interface WizardStepIndicatorProps {
  currentStep: number;
  isLoading?: boolean;
  className?: string;
}

export function WizardStepIndicator({
  currentStep,
  isLoading = false,
  className,
}: WizardStepIndicatorProps) {
  return (
    <nav aria-label="Progress" className={cn("py-4", className)}>
      <ol className="flex items-center justify-between">
        {STEPS.map((step, index) => {
          const isCompleted = step.number < currentStep;
          const isCurrent = step.number === currentStep;
          const isPending = step.number > currentStep;

          return (
            <li
              key={step.number}
              className={cn("relative flex-1", index !== STEPS.length - 1 && "pr-4")}
            >
              {/* Connector line */}
              {index !== STEPS.length - 1 && (
                <div
                  className={cn(
                    "absolute top-4 left-6 -right-2 h-0.5 transition-colors duration-300",
                    isCompleted ? "bg-ai" : "bg-muted"
                  )}
                  aria-hidden="true"
                />
              )}

              <div className="group relative flex flex-col items-center">
                {/* Step circle */}
                <span
                  className={cn(
                    "relative flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300",
                    isCompleted && "border-ai bg-ai text-white",
                    isCurrent && "border-ai bg-background",
                    isPending && "border-muted bg-background"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : isCurrent && isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-ai" />
                  ) : (
                    <span
                      className={cn(
                        "text-sm font-medium",
                        isCurrent && "text-ai",
                        isPending && "text-muted-foreground"
                      )}
                    >
                      {step.number}
                    </span>
                  )}
                </span>

                {/* Step label - only show on larger screens */}
                <span
                  className={cn(
                    "mt-2 hidden text-xs font-medium sm:block",
                    isCompleted && "text-ai",
                    isCurrent && "text-foreground",
                    isPending && "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default WizardStepIndicator;
