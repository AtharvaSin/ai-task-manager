import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TaskCreate, TaskPriority } from "../services/taskService";
import type { MeetingCreate } from "../services/meetingService";

/**
 * Modal store for managing modal state and draft preservation
 * Drafts are persisted to localStorage so users don't lose work
 */

// Draft types with timestamps for expiration
interface TaskDraft {
  data: Partial<TaskCreate>;
  updatedAt: number;
}

interface MeetingDraft {
  data: Partial<MeetingCreate>;
  updatedAt: number;
}

interface JournalDraft {
  content: string;
  updatedAt: number;
}

// Modal open states
interface ModalStates {
  isTaskModalOpen: boolean;
  isMeetingModalOpen: boolean;
  isJournalModalOpen: boolean;
  isCommandPaletteOpen: boolean;
}

// Editing states (null = creating new, id = editing existing)
interface EditingStates {
  editingTaskId: number | null;
  editingMeetingId: number | null;
  editingJournalId: number | null;
}

interface ModalStore extends ModalStates, EditingStates {
  // Drafts
  taskDraft: TaskDraft | null;
  meetingDraft: MeetingDraft | null;
  journalDraft: JournalDraft | null;

  // Modal actions
  openTaskModal: (editId?: number) => void;
  closeTaskModal: () => void;
  openMeetingModal: (editId?: number) => void;
  closeMeetingModal: () => void;
  openJournalModal: (editId?: number) => void;
  closeJournalModal: () => void;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;

  // Draft actions
  setTaskDraft: (data: Partial<TaskCreate>) => void;
  clearTaskDraft: () => void;
  setMeetingDraft: (data: Partial<MeetingCreate>) => void;
  clearMeetingDraft: () => void;
  setJournalDraft: (content: string) => void;
  clearJournalDraft: () => void;

  // Check if draft exists and is recent (within 24 hours)
  hasValidTaskDraft: () => boolean;
  hasValidMeetingDraft: () => boolean;
  hasValidJournalDraft: () => boolean;

  // Clear all drafts
  clearAllDrafts: () => void;
}

const DRAFT_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

export const useModalStore = create<ModalStore>()(
  persist(
    (set, get) => ({
      // Initial modal states
      isTaskModalOpen: false,
      isMeetingModalOpen: false,
      isJournalModalOpen: false,
      isCommandPaletteOpen: false,

      // Initial editing states
      editingTaskId: null,
      editingMeetingId: null,
      editingJournalId: null,

      // Initial drafts
      taskDraft: null,
      meetingDraft: null,
      journalDraft: null,

      // Task modal actions
      openTaskModal: (editId) =>
        set({
          isTaskModalOpen: true,
          editingTaskId: editId ?? null,
        }),
      closeTaskModal: () =>
        set({
          isTaskModalOpen: false,
          editingTaskId: null,
        }),

      // Meeting modal actions
      openMeetingModal: (editId) =>
        set({
          isMeetingModalOpen: true,
          editingMeetingId: editId ?? null,
        }),
      closeMeetingModal: () =>
        set({
          isMeetingModalOpen: false,
          editingMeetingId: null,
        }),

      // Journal modal actions
      openJournalModal: (editId) =>
        set({
          isJournalModalOpen: true,
          editingJournalId: editId ?? null,
        }),
      closeJournalModal: () =>
        set({
          isJournalModalOpen: false,
          editingJournalId: null,
        }),

      // Command palette actions
      openCommandPalette: () => set({ isCommandPaletteOpen: true }),
      closeCommandPalette: () => set({ isCommandPaletteOpen: false }),

      // Task draft actions
      setTaskDraft: (data) =>
        set({
          taskDraft: {
            data,
            updatedAt: Date.now(),
          },
        }),
      clearTaskDraft: () => set({ taskDraft: null }),

      // Meeting draft actions
      setMeetingDraft: (data) =>
        set({
          meetingDraft: {
            data,
            updatedAt: Date.now(),
          },
        }),
      clearMeetingDraft: () => set({ meetingDraft: null }),

      // Journal draft actions
      setJournalDraft: (content) =>
        set({
          journalDraft: {
            content,
            updatedAt: Date.now(),
          },
        }),
      clearJournalDraft: () => set({ journalDraft: null }),

      // Draft validation helpers
      hasValidTaskDraft: () => {
        const { taskDraft } = get();
        if (!taskDraft) return false;
        const isRecent = Date.now() - taskDraft.updatedAt < DRAFT_EXPIRY_MS;
        const hasContent = Boolean(taskDraft.data.title || taskDraft.data.description);
        return isRecent && hasContent;
      },

      hasValidMeetingDraft: () => {
        const { meetingDraft } = get();
        if (!meetingDraft) return false;
        const isRecent = Date.now() - meetingDraft.updatedAt < DRAFT_EXPIRY_MS;
        const hasContent = Boolean(meetingDraft.data.title);
        return isRecent && hasContent;
      },

      hasValidJournalDraft: () => {
        const { journalDraft } = get();
        if (!journalDraft) return false;
        const isRecent = Date.now() - journalDraft.updatedAt < DRAFT_EXPIRY_MS;
        const hasContent = Boolean(journalDraft.content.trim());
        return isRecent && hasContent;
      },

      // Clear all drafts
      clearAllDrafts: () =>
        set({
          taskDraft: null,
          meetingDraft: null,
          journalDraft: null,
        }),
    }),
    {
      name: "modal-store",
      // Only persist drafts, not open states
      partialize: (state) => ({
        taskDraft: state.taskDraft,
        meetingDraft: state.meetingDraft,
        journalDraft: state.journalDraft,
      }),
    }
  )
);

// Helper hooks for specific modals
export const useTaskModal = () => {
  const store = useModalStore();
  return {
    isOpen: store.isTaskModalOpen,
    editingId: store.editingTaskId,
    open: store.openTaskModal,
    close: store.closeTaskModal,
    draft: store.taskDraft?.data,
    setDraft: store.setTaskDraft,
    clearDraft: store.clearTaskDraft,
    hasDraft: store.hasValidTaskDraft(),
  };
};

export const useMeetingModal = () => {
  const store = useModalStore();
  return {
    isOpen: store.isMeetingModalOpen,
    editingId: store.editingMeetingId,
    open: store.openMeetingModal,
    close: store.closeMeetingModal,
    draft: store.meetingDraft?.data,
    setDraft: store.setMeetingDraft,
    clearDraft: store.clearMeetingDraft,
    hasDraft: store.hasValidMeetingDraft(),
  };
};

export const useJournalModal = () => {
  const store = useModalStore();
  return {
    isOpen: store.isJournalModalOpen,
    editingId: store.editingJournalId,
    open: store.openJournalModal,
    close: store.closeJournalModal,
    draft: store.journalDraft?.content,
    setDraft: store.setJournalDraft,
    clearDraft: store.clearJournalDraft,
    hasDraft: store.hasValidJournalDraft(),
  };
};

export const useCommandPalette = () => {
  const store = useModalStore();
  return {
    isOpen: store.isCommandPaletteOpen,
    open: store.openCommandPalette,
    close: store.closeCommandPalette,
  };
};

// Smart defaults helper
export const getSmartTaskDefaults = (): Partial<TaskCreate> => {
  const now = new Date();
  // Default due date to end of today
  now.setHours(23, 59, 0, 0);

  return {
    priority: "medium" as TaskPriority,
    due_date: now.toISOString(),
  };
};

export const getSmartMeetingDefaults = (): Partial<MeetingCreate> => {
  const now = new Date();
  // Round up to next hour
  now.setMinutes(0, 0, 0);
  now.setHours(now.getHours() + 1);

  const end = new Date(now);
  end.setMinutes(30); // 30 min default duration

  return {
    datetime_start: now.toISOString(),
    datetime_end: end.toISOString(),
  };
};
