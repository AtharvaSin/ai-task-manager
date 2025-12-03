/**
 * CustomPlanDrawer - Main drawer container for the Custom Plan Builder wizard
 *
 * A side panel that slides in from the right containing the 5-step wizard
 * for building a custom daily plan with AI assistance.
 */

import { useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { WizardStepIndicator } from "./WizardStepIndicator";
import { ContextAnalysisStep } from "./steps/ContextAnalysisStep";
import { TaskSelectionStep } from "./steps/TaskSelectionStep";
import { MeetingTimeBlockStep } from "./steps/MeetingTimeBlockStep";
import { PlanOptimizationStep } from "./steps/PlanOptimizationStep";
import { PlanReviewStep } from "./steps/PlanReviewStep";
import { useCustomPlanBuilder } from "@/hooks/useCustomPlanBuilder";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface CustomPlanDrawerProps {
  planDate?: string;
}

export function CustomPlanDrawer({ planDate }: CustomPlanDrawerProps) {
  const {
    isOpen,
    currentStep,
    isInitializing,
    isOptimizing,
    isFinalizing,
    context,
    openWizard,
    closeWizard,
    nextStep,
    prevStep,
    initializeContext,
    optimizePlan,
    finalizePlan,
    selectedTaskIds,
  } = useCustomPlanBuilder();

  // Initialize context when wizard opens and we're on step 1
  useEffect(() => {
    if (isOpen && currentStep === 1 && !context && !isInitializing) {
      initializeContext();
    }
  }, [isOpen, currentStep, context, isInitializing, initializeContext]);

  // Handle step-specific actions
  const handleNext = () => {
    if (currentStep === 3) {
      // Moving from schedule to optimization - trigger optimization
      optimizePlan();
      nextStep();
    } else if (currentStep === 5) {
      // Final step - save the plan
      finalizePlan();
    } else {
      nextStep();
    }
  };

  const handlePrev = () => {
    prevStep();
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      closeWizard();
    }
  };

  // Determine if next button should be disabled
  const isNextDisabled = () => {
    if (currentStep === 1) return isInitializing || !context;
    if (currentStep === 2) return selectedTaskIds.size === 0;
    if (currentStep === 4) return isOptimizing;
    if (currentStep === 5) return isFinalizing;
    return false;
  };

  // Determine if we're loading
  const isStepLoading = () => {
    if (currentStep === 1) return isInitializing;
    if (currentStep === 4) return isOptimizing;
    if (currentStep === 5) return isFinalizing;
    return false;
  };

  // Get next button text
  const getNextButtonText = () => {
    if (currentStep === 5) return isFinalizing ? "Saving..." : "Save Plan";
    if (currentStep === 4) return isOptimizing ? "Optimizing..." : "Continue";
    if (currentStep === 3) return "Optimize";
    return "Continue";
  };

  // Render the current step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <ContextAnalysisStep />;
      case 2:
        return <TaskSelectionStep />;
      case 3:
        return <MeetingTimeBlockStep />;
      case 4:
        return <PlanOptimizationStep />;
      case 5:
        return <PlanReviewStep />;
      default:
        return null;
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[500px] flex flex-col p-0 gap-0"
      >
        {/* Header */}
        <SheetHeader className="px-6 pt-6 pb-4 border-b bg-gradient-to-r from-background to-muted/30">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-ai/10">
              <Sparkles className="h-4 w-4 text-ai" />
            </div>
            <div>
              <SheetTitle className="text-lg">Build Your Day</SheetTitle>
              <SheetDescription className="text-xs">
                Step {currentStep} of 5
              </SheetDescription>
            </div>
          </div>

          {/* Step indicator */}
          <WizardStepIndicator
            currentStep={currentStep}
            isLoading={isStepLoading()}
            className="mt-4"
          />
        </SheetHeader>

        {/* Step content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {renderStepContent()}
        </div>

        {/* Footer with navigation buttons */}
        <div className="border-t px-6 py-4 bg-background">
          <div className="flex items-center justify-between gap-4">
            <Button
              variant="ghost"
              onClick={handlePrev}
              disabled={currentStep === 1}
              className={cn(currentStep === 1 && "invisible")}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back
            </Button>

            <Button
              onClick={handleNext}
              disabled={isNextDisabled()}
              className="bg-ai hover:bg-ai/90 text-white"
            >
              {getNextButtonText()}
              {currentStep < 5 && <ChevronRight className="h-4 w-4 ml-1" />}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default CustomPlanDrawer;
