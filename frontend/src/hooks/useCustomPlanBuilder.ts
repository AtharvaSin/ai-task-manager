/**
 * Custom hook for Custom Plan Builder operations.
 *
 * Wraps all AI operations with useAIOperation for global loading indicators
 * and manages wizard state transitions.
 */

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAIOperation } from "./useAIOperation";
import { useCustomPlanStore } from "@/store/customPlanStore";
import aiService from "@/services/aiService";
import type {
  CustomPlanContext,
  TaskSuggestionsResponse,
  OptimizedPlanResponse,
  FinalizePlanResponse,
  PlanOptimizeRequest,
  FinalizePlanRequest,
  MeetingSelection,
  DayType,
} from "@/services/aiService";

export interface UseCustomPlanBuilderResult {
  // State from store
  isOpen: boolean;
  currentStep: number;
  planDate: string;
  sessionId: string | null;
  considerEnergy: boolean;
  context: ReturnType<typeof useCustomPlanStore>["context"];
  selectedTaskIds: Set<number>;
  meetingSelections: Map<number, MeetingSelection>;
  optimizedPlan: ReturnType<typeof useCustomPlanStore>["optimizedPlan"];
  saveAsTemplate: boolean;
  templateName: string;
  templateDayType: DayType;

  // Loading states
  isInitializing: boolean;
  isSuggestingTasks: boolean;
  isOptimizing: boolean;
  isFinalizing: boolean;

  // Error states
  contextError: string | null;
  optimizeError: string | null;

  // Actions
  openWizard: (planDate?: string) => void;
  closeWizard: () => void;
  resetWizard: () => void;
  nextStep: () => void;
  prevStep: () => void;
  setConsiderEnergy: (value: boolean) => void;

  // Task actions
  toggleTask: (taskId: number) => void;
  selectAllSuggested: () => void;
  clearTaskSelection: () => void;

  // Meeting actions
  toggleMeetingPrep: (meetingId: number) => void;
  setMeetingPrepTime: (meetingId: number, minutes: number) => void;

  // Template actions
  setSaveAsTemplate: (value: boolean) => void;
  setTemplateName: (name: string) => void;
  setTemplateDayType: (type: DayType) => void;

  // API mutations
  initializeContext: () => void;
  getSuggestions: () => void;
  optimizePlan: () => void;
  finalizePlan: () => void;
}

export function useCustomPlanBuilder(): UseCustomPlanBuilderResult {
  const queryClient = useQueryClient();
  const store = useCustomPlanStore();

  // Initialize context mutation
  const initializeMutation = useAIOperation<
    CustomPlanContext,
    Error,
    { planDate: string; considerEnergy: boolean }
  >({
    type: "analyze-context",
    message: "Analyzing your context...",
    sourceComponent: "CustomPlanBuilder",
    mutationFn: async ({ planDate, considerEnergy }) => {
      return aiService.initializeCustomPlan(planDate, considerEnergy);
    },
    onMutate: () => {
      store.setContextLoading(true);
      store.setContextError(null);
    },
    onSuccess: (data) => {
      store.setContext(data);
      store.setContextLoading(false);
    },
    onError: (error) => {
      store.setContextError(error.message);
      store.setContextLoading(false);
    },
  });

  // Get task suggestions mutation (called when user requests fresh suggestions)
  const suggestionsMutation = useAIOperation<
    TaskSuggestionsResponse,
    Error,
    void
  >({
    type: "suggest-tasks",
    message: "Getting AI suggestions...",
    sourceComponent: "CustomPlanBuilder",
    mutationFn: async () => {
      if (!store.sessionId) {
        throw new Error("No active session");
      }
      return aiService.getTaskSuggestions({
        session_id: store.sessionId,
        plan_date: store.planDate,
        consider_energy: store.considerEnergy,
      });
    },
    onSuccess: (data) => {
      // Update context with fresh suggestions
      if (store.context) {
        const allTasks = [...data.suggested_tasks, ...data.other_tasks];
        store.setContext({
          ...store.context,
          available_tasks: allTasks,
        });
      }
    },
  });

  // Optimize plan mutation
  const optimizeMutation = useAIOperation<OptimizedPlanResponse, Error, void>({
    type: "optimize-plan",
    message: "Optimizing your plan...",
    sourceComponent: "CustomPlanBuilder",
    mutationFn: async () => {
      if (!store.sessionId) {
        throw new Error("No active session");
      }

      // Build meeting selections array from Map
      const meetingSelectionsArray: MeetingSelection[] = [];
      store.meetingSelections.forEach((selection) => {
        meetingSelectionsArray.push(selection);
      });

      const request: PlanOptimizeRequest = {
        session_id: store.sessionId,
        plan_date: store.planDate,
        selected_task_ids: Array.from(store.selectedTaskIds),
        selected_meetings: meetingSelectionsArray,
      };

      return aiService.optimizePlan(request);
    },
    onMutate: () => {
      store.setOptimizing(true);
      store.setOptimizeError(null);
    },
    onSuccess: (data) => {
      store.setOptimizedPlan({
        task_priorities: data.task_priorities,
        time_blocks: data.time_blocks,
        energy_recommendations: data.energy_recommendations,
        focus_areas: data.focus_areas,
        breaks: data.breaks,
        optimization_notes: data.optimization_notes,
      });
      store.setOptimizing(false);
    },
    onError: (error) => {
      store.setOptimizeError(error.message);
      store.setOptimizing(false);
    },
  });

  // Finalize plan mutation
  const finalizeMutation = useAIOperation<FinalizePlanResponse, Error, void>({
    type: "finalize-plan",
    message: "Saving your plan...",
    sourceComponent: "CustomPlanBuilder",
    mutationFn: async () => {
      if (!store.sessionId || !store.optimizedPlan) {
        throw new Error("No active session or optimized plan");
      }

      const request: FinalizePlanRequest = {
        session_id: store.sessionId,
        plan_date: store.planDate,
        final_plan: store.optimizedPlan as unknown as Record<string, unknown>,
        save_as_template: store.saveAsTemplate,
        template_name: store.saveAsTemplate ? store.templateName : undefined,
        template_day_type: store.saveAsTemplate
          ? store.templateDayType
          : undefined,
      };

      return aiService.finalizePlan(request);
    },
    onSuccess: () => {
      // Invalidate daily plan queries to refresh the planner page
      queryClient.invalidateQueries({ queryKey: ["dailyPlan"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });

      // Close wizard and reset state
      store.resetWizard();
    },
  });

  // Action wrappers
  const initializeContext = useCallback(() => {
    initializeMutation.mutate({
      planDate: store.planDate,
      considerEnergy: store.considerEnergy,
    });
  }, [initializeMutation, store.planDate, store.considerEnergy]);

  const getSuggestions = useCallback(() => {
    suggestionsMutation.mutate();
  }, [suggestionsMutation]);

  const optimizePlan = useCallback(() => {
    optimizeMutation.mutate();
  }, [optimizeMutation]);

  const finalizePlan = useCallback(() => {
    finalizeMutation.mutate();
  }, [finalizeMutation]);

  return {
    // State
    isOpen: store.isOpen,
    currentStep: store.currentStep,
    planDate: store.planDate,
    sessionId: store.sessionId,
    considerEnergy: store.considerEnergy,
    context: store.context,
    selectedTaskIds: store.selectedTaskIds,
    meetingSelections: store.meetingSelections,
    optimizedPlan: store.optimizedPlan,
    saveAsTemplate: store.saveAsTemplate,
    templateName: store.templateName,
    templateDayType: store.templateDayType,

    // Loading states
    isInitializing: initializeMutation.isPending || store.isContextLoading,
    isSuggestingTasks: suggestionsMutation.isPending,
    isOptimizing: optimizeMutation.isPending || store.isOptimizing,
    isFinalizing: finalizeMutation.isPending,

    // Error states
    contextError: store.contextError,
    optimizeError: store.optimizeError,

    // Actions from store
    openWizard: store.openWizard,
    closeWizard: store.closeWizard,
    resetWizard: store.resetWizard,
    nextStep: store.nextStep,
    prevStep: store.prevStep,
    setConsiderEnergy: store.setConsiderEnergy,

    // Task actions
    toggleTask: store.toggleTask,
    selectAllSuggested: store.selectAllSuggested,
    clearTaskSelection: store.clearTaskSelection,

    // Meeting actions
    toggleMeetingPrep: store.toggleMeetingPrep,
    setMeetingPrepTime: store.setMeetingPrepTime,

    // Template actions
    setSaveAsTemplate: store.setSaveAsTemplate,
    setTemplateName: store.setTemplateName,
    setTemplateDayType: store.setTemplateDayType,

    // API mutations
    initializeContext,
    getSuggestions,
    optimizePlan,
    finalizePlan,
  };
}

export default useCustomPlanBuilder;
