/**
 * Command Palette - Quick action menu with AI-powered parsing.
 *
 * Allows users to:
 * - Search and navigate the app
 * - Create tasks/meetings/journals with natural language
 * - Access recent items quickly
 */

import { useState, useEffect, useCallback } from "react";
import { Command } from "cmdk";
import { ChevronRight, Loader2 } from "lucide-react";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcuts";
import { useCommandPalette } from "./useCommandPalette";
import { AIPreview } from "./AIPreview";
import {
  QuickActionsGroup,
  NavigationGroup,
  RecentTasksGroup,
  CreateModeGroup,
} from "./CommandGroups";
import { CommandFooter } from "./CommandFooter";
import type { Task } from "@/services/taskService";
import type { Meeting } from "@/services/meetingService";

interface CommandPaletteProps {
  onTaskCreated?: (task: Task) => void;
  onMeetingCreated?: (meeting: Meeting) => void;
  onJournalCreated?: () => void;
}

export function CommandPalette({
  onTaskCreated,
  onMeetingCreated,
  onJournalCreated,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(false);

  // Register Cmd+K to open command palette
  useKeyboardShortcut("k", () => setOpen(true), { ctrl: true });

  const {
    mode,
    inputValue,
    parsedTask,
    parsedMeeting,
    isLoading,
    recentTasks,
    setMode,
    setInputValue,
    setParsedTask,
    setParsedMeeting,
    reset,
    handleAIParse,
    handleCreateFromPreview,
    handleQuickTask,
    handleQuickJournal,
  } = useCommandPalette({
    onTaskCreated,
    onMeetingCreated,
    onJournalCreated,
    onClose: () => setOpen(false),
  });

  // Reset state when closed
  useEffect(() => {
    if (!open) {
      reset();
    }
  }, [open, reset]);

  // Handle edit from preview
  const handleEdit = useCallback(() => {
    setMode("search");
    setParsedTask(null);
    setParsedMeeting(null);
  }, [setMode, setParsedTask, setParsedMeeting]);

  // Handle keyboard shortcuts within palette
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (mode === "ai-preview") {
          handleCreateFromPreview();
        } else if (mode === "task") {
          handleQuickTask();
        } else if (mode === "journal") {
          handleQuickJournal();
        } else if (inputValue.trim()) {
          handleAIParse();
        }
      }
    },
    [mode, inputValue, handleCreateFromPreview, handleQuickTask, handleQuickJournal, handleAIParse]
  );

  // Get quick create handler based on mode
  const getQuickCreateHandler = useCallback(() => {
    if (mode === "task") return handleQuickTask;
    if (mode === "journal") return handleQuickJournal;
    return handleAIParse;
  }, [mode, handleQuickTask, handleQuickJournal, handleAIParse]);

  // Get placeholder based on mode
  const getPlaceholder = () => {
    switch (mode) {
      case "task":
        return "Enter task title...";
      case "meeting":
        return "Enter meeting title...";
      case "journal":
        return "Write your thoughts...";
      default:
        return "Type a command or search...";
    }
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command Menu"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]"
      onKeyDown={handleKeyDown}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />

      {/* Dialog Content */}
      <div className="relative w-full max-w-xl rounded-xl border bg-background shadow-2xl">
        {/* Header with mode indicator */}
        {mode !== "search" && (
          <div className="flex items-center gap-2 border-b px-4 py-2 text-sm text-muted-foreground">
            <button onClick={handleEdit} className="hover:text-foreground">
              Command
            </button>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground capitalize">{mode.replace("-", " ")}</span>
            {isLoading && <Loader2 className="ml-auto h-4 w-4 animate-spin" />}
          </div>
        )}

        {/* AI Preview Mode */}
        {mode === "ai-preview" && (
          <AIPreview
            parsedTask={parsedTask}
            parsedMeeting={parsedMeeting}
            isLoading={isLoading}
            onEdit={handleEdit}
            onCreate={handleCreateFromPreview}
          />
        )}

        {/* Search/Input Mode */}
        {mode !== "ai-preview" && (
          <>
            <Command.Input
              value={inputValue}
              onValueChange={setInputValue}
              placeholder={getPlaceholder()}
              className="w-full border-0 bg-transparent px-4 py-3 text-base outline-none placeholder:text-muted-foreground"
              autoFocus
            />

            <Command.List className="max-h-80 overflow-y-auto p-2">
              <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
                {inputValue
                  ? "Press Enter to create with AI parsing"
                  : "Type to search or create..."}
              </Command.Empty>

              {mode === "search" && (
                <>
                  <QuickActionsGroup
                    inputValue={inputValue}
                    onModeChange={setMode}
                    onAIParse={handleAIParse}
                  />
                  <NavigationGroup onClose={() => setOpen(false)} />
                  <RecentTasksGroup
                    tasks={recentTasks}
                    onClose={() => setOpen(false)}
                  />
                </>
              )}

              <CreateModeGroup
                mode={mode}
                inputValue={inputValue}
                onQuickCreate={getQuickCreateHandler()}
                onAIParse={handleAIParse}
              />
            </Command.List>

            <CommandFooter />
          </>
        )}
      </div>
    </Command.Dialog>
  );
}

export default CommandPalette;
