import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Custom Plan Builder Store
 * Manages state for the multi-step custom plan wizard
 */

// Types matching backend schemas
export interface TaskRead {
  id: number;
  title: string;
  description: string | null;
  due_date: string | null;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
}

export interface TaskSuggestion {
  task_id: number;
  suggested: boolean;
  reasoning: string;
  suggested_time_slot: string; // morning, midday, afternoon, evening
  energy_match: string; // high, medium, low
  priority_score: number; // 0-1
}

export interface TaskWithSuggestion {
  task: TaskRead;
  suggestion: TaskSuggestion;
}

export interface MeetingPrepSuggestion {
  suggested_prep_time: number;
  prep_reason: string | null;
}

export interface MeetingWithSuggestion {
  id: number;
  title: string;
  datetime_start: string;
  datetime_end: string | null;
  location: string | null;
  suggestion: MeetingPrepSuggestion;
}

export interface MeetingSelection {
  meeting_id: number;
  include_prep: boolean;
  prep_minutes: number;
}

export interface JournalContextSummary {
  recent_mood_average: number | null;
  energy_trend: string;
  detected_themes: string[];
  workload_recommendation: string;
}

export interface PatternSummary {
  typical_productive_hours: string[];
  average_tasks_per_day: number;
  completion_rate: number;
  success_patterns: string[];
}

export interface ContextRecommendations {
  recommended_task_count: number;
  energy_level_today: string;
  focus_areas: string[];
  warnings: string[];
}

export interface TaskPriorityWithReasoning {
  task_id: number;
  priority_order: number;
  reasoning: string;
}

export interface OptimizedTimeBlock {
  start: string;
  end: string;
  activity: string;
  task_ids: number[];
  energy_level: string;
  is_break: boolean;
  is_meeting: boolean;
}

export interface BreakSuggestion {
  time: string;
  duration_minutes: number;
  activity: string;
}

export interface OptimizedPlan {
  task_priorities: TaskPriorityWithReasoning[];
  time_blocks: OptimizedTimeBlock[];
  energy_recommendations: string;
  focus_areas: string[];
  breaks: BreakSuggestion[];
  optimization_notes: string[];
}

export interface CustomPlanContext {
  session_id: string;
  plan_date: string;
  available_tasks: TaskWithSuggestion[];
  meetings: MeetingWithSuggestion[];
  journal_context: JournalContextSummary | null;
  patterns: PatternSummary | null;
  recommendations: ContextRecommendations;
}

// Day type for templates
export type DayType =
  | "focus_day"
  | "heavy_meeting_day"
  | "light_day"
  | "deadline_day"
  | "custom";

// Store state
interface CustomPlanState {
  // Wizard state
  isOpen: boolean;
  currentStep: number;
  planDate: string;

  // Session
  sessionId: string | null;
  considerEnergy: boolean;

  // Context from Step 1
  context: CustomPlanContext | null;
  isContextLoading: boolean;
  contextError: string | null;

  // User selections
  selectedTaskIds: Set<number>;
  meetingSelections: Map<number, MeetingSelection>;

  // Generated plan from Step 4
  optimizedPlan: OptimizedPlan | null;
  isOptimizing: boolean;
  optimizeError: string | null;

  // Template options for Step 5
  saveAsTemplate: boolean;
  templateName: string;
  templateDayType: DayType;

  // Actions
  openWizard: (planDate?: string) => void;
  closeWizard: () => void;
  resetWizard: () => void;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;

  // Session actions
  setSessionId: (id: string) => void;
  setConsiderEnergy: (value: boolean) => void;

  // Context actions
  setContext: (context: CustomPlanContext) => void;
  setContextLoading: (loading: boolean) => void;
  setContextError: (error: string | null) => void;

  // Task selection actions
  toggleTask: (taskId: number) => void;
  selectTask: (taskId: number) => void;
  deselectTask: (taskId: number) => void;
  selectAllSuggested: () => void;
  clearTaskSelection: () => void;

  // Meeting selection actions
  updateMeetingSelection: (selection: MeetingSelection) => void;
  toggleMeetingPrep: (meetingId: number) => void;
  setMeetingPrepTime: (meetingId: number, minutes: number) => void;

  // Plan actions
  setOptimizedPlan: (plan: OptimizedPlan) => void;
  setOptimizing: (loading: boolean) => void;
  setOptimizeError: (error: string | null) => void;

  // Template actions
  setSaveAsTemplate: (value: boolean) => void;
  setTemplateName: (name: string) => void;
  setTemplateDayType: (type: DayType) => void;
}

// Get today's date in ISO format
const getTodayISO = () => new Date().toISOString().split("T")[0];

export const useCustomPlanStore = create<CustomPlanState>()(
  persist(
    (set, get) => ({
      // Initial state
      isOpen: false,
      currentStep: 1,
      planDate: getTodayISO(),

      sessionId: null,
      considerEnergy: false,

      context: null,
      isContextLoading: false,
      contextError: null,

      selectedTaskIds: new Set<number>(),
      meetingSelections: new Map<number, MeetingSelection>(),

      optimizedPlan: null,
      isOptimizing: false,
      optimizeError: null,

      saveAsTemplate: false,
      templateName: "",
      templateDayType: "custom" as DayType,

      // Actions
      openWizard: (planDate) =>
        set({
          isOpen: true,
          planDate: planDate || getTodayISO(),
          currentStep: 1,
          // Reset state when opening
          sessionId: null,
          context: null,
          contextError: null,
          selectedTaskIds: new Set(),
          meetingSelections: new Map(),
          optimizedPlan: null,
          optimizeError: null,
          saveAsTemplate: false,
          templateName: "",
        }),

      closeWizard: () =>
        set({
          isOpen: false,
        }),

      resetWizard: () =>
        set({
          isOpen: false,
          currentStep: 1,
          sessionId: null,
          context: null,
          contextError: null,
          isContextLoading: false,
          selectedTaskIds: new Set(),
          meetingSelections: new Map(),
          optimizedPlan: null,
          optimizeError: null,
          isOptimizing: false,
          saveAsTemplate: false,
          templateName: "",
          templateDayType: "custom",
        }),

      setStep: (step) => set({ currentStep: step }),

      nextStep: () =>
        set((state) => ({
          currentStep: Math.min(state.currentStep + 1, 5),
        })),

      prevStep: () =>
        set((state) => ({
          currentStep: Math.max(state.currentStep - 1, 1),
        })),

      // Session actions
      setSessionId: (id) => set({ sessionId: id }),

      setConsiderEnergy: (value) => set({ considerEnergy: value }),

      // Context actions
      setContext: (context) => {
        const newMeetingSelections = new Map<number, MeetingSelection>();
        context.meetings.forEach((meeting) => {
          newMeetingSelections.set(meeting.id, {
            meeting_id: meeting.id,
            include_prep: meeting.suggestion.suggested_prep_time > 0,
            prep_minutes: meeting.suggestion.suggested_prep_time || 15,
          });
        });

        // Pre-select suggested tasks
        const suggestedTaskIds = new Set<number>(
          context.available_tasks
            .filter((t) => t.suggestion.suggested)
            .map((t) => t.task.id)
        );

        set({
          context,
          sessionId: context.session_id,
          meetingSelections: newMeetingSelections,
          selectedTaskIds: suggestedTaskIds,
          contextError: null,
        });
      },

      setContextLoading: (loading) => set({ isContextLoading: loading }),

      setContextError: (error) => set({ contextError: error }),

      // Task selection actions
      toggleTask: (taskId) =>
        set((state) => {
          const newSelection = new Set(state.selectedTaskIds);
          if (newSelection.has(taskId)) {
            newSelection.delete(taskId);
          } else {
            newSelection.add(taskId);
          }
          return { selectedTaskIds: newSelection };
        }),

      selectTask: (taskId) =>
        set((state) => {
          const newSelection = new Set(state.selectedTaskIds);
          newSelection.add(taskId);
          return { selectedTaskIds: newSelection };
        }),

      deselectTask: (taskId) =>
        set((state) => {
          const newSelection = new Set(state.selectedTaskIds);
          newSelection.delete(taskId);
          return { selectedTaskIds: newSelection };
        }),

      selectAllSuggested: () =>
        set((state) => {
          if (!state.context) return state;
          const suggestedIds = state.context.available_tasks
            .filter((t) => t.suggestion.suggested)
            .map((t) => t.task.id);
          return { selectedTaskIds: new Set(suggestedIds) };
        }),

      clearTaskSelection: () => set({ selectedTaskIds: new Set() }),

      // Meeting selection actions
      updateMeetingSelection: (selection) =>
        set((state) => {
          const newSelections = new Map(state.meetingSelections);
          newSelections.set(selection.meeting_id, selection);
          return { meetingSelections: newSelections };
        }),

      toggleMeetingPrep: (meetingId) =>
        set((state) => {
          const newSelections = new Map(state.meetingSelections);
          const current = newSelections.get(meetingId);
          if (current) {
            newSelections.set(meetingId, {
              ...current,
              include_prep: !current.include_prep,
            });
          }
          return { meetingSelections: newSelections };
        }),

      setMeetingPrepTime: (meetingId, minutes) =>
        set((state) => {
          const newSelections = new Map(state.meetingSelections);
          const current = newSelections.get(meetingId);
          if (current) {
            newSelections.set(meetingId, {
              ...current,
              prep_minutes: minutes,
            });
          }
          return { meetingSelections: newSelections };
        }),

      // Plan actions
      setOptimizedPlan: (plan) => set({ optimizedPlan: plan, optimizeError: null }),

      setOptimizing: (loading) => set({ isOptimizing: loading }),

      setOptimizeError: (error) => set({ optimizeError: error }),

      // Template actions
      setSaveAsTemplate: (value) => set({ saveAsTemplate: value }),

      setTemplateName: (name) => set({ templateName: name }),

      setTemplateDayType: (type) => set({ templateDayType: type }),
    }),
    {
      name: "custom-plan-store",
      partialize: (state) => ({
        // Only persist these fields
        considerEnergy: state.considerEnergy,
        templateDayType: state.templateDayType,
      }),
    }
  )
);

// Selector hooks
export const useIsWizardOpen = () =>
  useCustomPlanStore((state) => state.isOpen);

export const useCurrentStep = () =>
  useCustomPlanStore((state) => state.currentStep);

export const useSelectedTaskCount = () =>
  useCustomPlanStore((state) => state.selectedTaskIds.size);

export const useSuggestedTasks = () =>
  useCustomPlanStore((state) =>
    state.context?.available_tasks.filter((t) => t.suggestion.suggested) || []
  );

export const useOtherTasks = () =>
  useCustomPlanStore((state) =>
    state.context?.available_tasks.filter((t) => !t.suggestion.suggested) || []
  );
