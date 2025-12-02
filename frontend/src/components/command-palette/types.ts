/**
 * Shared types for command palette components.
 */

import type { Task } from "@/services/taskService";
import type { Meeting } from "@/services/meetingService";
import type { ParsedTask } from "@/services/aiService";

export type CommandMode = "search" | "task" | "meeting" | "journal" | "ai-preview";

export interface ParsedMeeting {
  title: string;
  datetime_start: string;
  datetime_end?: string;
  location?: string;
  notes?: string;
}

export interface CommandPaletteState {
  mode: CommandMode;
  inputValue: string;
  parsedTask: ParsedTask | null;
  parsedMeeting: ParsedMeeting | null;
  isLoading: boolean;
}

export interface CommandPaletteActions {
  setMode: (mode: CommandMode) => void;
  setInputValue: (value: string) => void;
  setParsedTask: (task: ParsedTask | null) => void;
  setParsedMeeting: (meeting: ParsedMeeting | null) => void;
  reset: () => void;
  handleAIParse: () => void;
  handleCreateFromPreview: () => void;
  handleQuickTask: () => void;
  handleQuickJournal: () => void;
}

export interface CommandPaletteCallbacks {
  onTaskCreated?: (task: Task) => void;
  onMeetingCreated?: (meeting: Meeting) => void;
  onJournalCreated?: () => void;
  onClose: () => void;
}
