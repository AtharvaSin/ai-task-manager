import { create } from "zustand";

/**
 * AI Loading Store - Global state for tracking active AI operations
 * Used to display a floating indicator when AI tasks are running
 */

export type AIOperationType =
  | "parse-task"
  | "create-task"
  | "generate-plan"
  | "generate-summary"
  | "analyze-journal"
  | "summarize-journal"
  | "project-chat"
  | "generate-research"
  | "generate-roadmap"
  | "create-project-tasks"
  // Custom Plan Builder operations
  | "analyze-context"
  | "suggest-tasks"
  | "optimize-plan"
  | "finalize-plan";

export interface AIOperation {
  id: string;
  type: AIOperationType;
  message: string;
  startedAt: number;
  sourceComponent?: string;
}

interface AILoadingState {
  // State
  operations: Map<string, AIOperation>;

  // Actions
  startOperation: (
    operation: Omit<AIOperation, "id" | "startedAt">
  ) => string;
  endOperation: (id: string) => void;
  clearAll: () => void;
}

// Counter for unique IDs
let operationCounter = 0;

export const useAILoadingStore = create<AILoadingState>()((set) => ({
  operations: new Map(),

  startOperation: (operation) => {
    const id = `ai-op-${Date.now()}-${++operationCounter}`;
    const newOp: AIOperation = {
      ...operation,
      id,
      startedAt: Date.now(),
    };

    set((state) => {
      const newOps = new Map(state.operations);
      newOps.set(id, newOp);
      return { operations: newOps };
    });

    return id;
  },

  endOperation: (id) => {
    set((state) => {
      const newOps = new Map(state.operations);
      newOps.delete(id);
      return { operations: newOps };
    });
  },

  clearAll: () => {
    set({ operations: new Map() });
  },
}));

// Selector hooks for optimized subscriptions
export const useIsAILoading = () =>
  useAILoadingStore((state) => state.operations.size > 0);

export const useActiveAIOperation = () =>
  useAILoadingStore((state) => {
    const ops = Array.from(state.operations.values());
    return ops.length > 0 ? ops[ops.length - 1] : null;
  });

export const useAIOperationCount = () =>
  useAILoadingStore((state) => state.operations.size);

// Operation message mapping for consistent UX
export const AI_OPERATION_MESSAGES: Record<AIOperationType, string> = {
  "parse-task": "Parsing task...",
  "create-task": "Creating task...",
  "generate-plan": "Generating daily plan...",
  "generate-summary": "Generating weekly summary...",
  "analyze-journal": "Analyzing journal entry...",
  "summarize-journal": "Generating summary...",
  "project-chat": "Thinking...",
  "generate-research": "Researching project...",
  "generate-roadmap": "Building roadmap...",
  "create-project-tasks": "Creating tasks...",
  // Custom Plan Builder messages
  "analyze-context": "Analyzing your context...",
  "suggest-tasks": "Getting AI suggestions...",
  "optimize-plan": "Optimizing your plan...",
  "finalize-plan": "Saving your plan...",
};
