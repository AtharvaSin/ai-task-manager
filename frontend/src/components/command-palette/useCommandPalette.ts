/**
 * Custom hook for command palette logic.
 * Encapsulates state management, mutations, and handlers.
 */

import { useState, useCallback, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { taskService, type Task } from "@/services/taskService";
import { meetingService, type Meeting } from "@/services/meetingService";
import { journalService } from "@/services/journalService";
import { aiService, type ParsedTask } from "@/services/aiService";
import type { CommandMode, ParsedMeeting, CommandPaletteCallbacks } from "./types";

export function useCommandPalette(callbacks: CommandPaletteCallbacks) {
  const [mode, setMode] = useState<CommandMode>("search");
  const [inputValue, setInputValue] = useState("");
  const [parsedTask, setParsedTask] = useState<ParsedTask | null>(null);
  const [parsedMeeting, setParsedMeeting] = useState<ParsedMeeting | null>(null);

  const queryClient = useQueryClient();
  const { onTaskCreated, onMeetingCreated, onJournalCreated, onClose } = callbacks;

  // Reset state
  const reset = useCallback(() => {
    setMode("search");
    setInputValue("");
    setParsedTask(null);
    setParsedMeeting(null);
  }, []);

  // Fetch recent tasks
  const { data: recentTasks } = useQuery({
    queryKey: ["tasks", "recent"],
    queryFn: () => taskService.list(),
    select: (tasks) => tasks.slice(0, 5),
  });

  // AI parsing mutation
  const parseTaskMutation = useMutation({
    mutationFn: (text: string) => aiService.parseTask(text),
    onSuccess: (data) => {
      setParsedTask(data);
      setMode("ai-preview");
    },
    onError: () => {
      toast.error("Failed to parse task. Creating as plain task.");
    },
  });

  // Create task mutation
  const createTaskMutation = useMutation({
    mutationFn: (task: Parameters<typeof taskService.create>[0]) =>
      taskService.create(task),
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success(`Task "${task.title}" created`);
      onTaskCreated?.(task);
      onClose();
    },
    onError: () => {
      toast.error("Failed to create task");
    },
  });

  // Create meeting mutation
  const createMeetingMutation = useMutation({
    mutationFn: (meeting: Parameters<typeof meetingService.create>[0]) =>
      meetingService.create(meeting),
    onSuccess: (meeting) => {
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      toast.success(`Meeting "${meeting.title}" scheduled`);
      onMeetingCreated?.(meeting);
      onClose();
    },
    onError: () => {
      toast.error("Failed to create meeting");
    },
  });

  // Create journal mutation
  const createJournalMutation = useMutation({
    mutationFn: (content: string) => journalService.create({ content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["journals"] });
      toast.success("Journal entry saved");
      onJournalCreated?.();
      onClose();
    },
    onError: () => {
      toast.error("Failed to save journal entry");
    },
  });

  // Parse simple meeting (client-side fallback)
  const parseSimpleMeeting = useCallback((text: string): ParsedMeeting | null => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let title = text
      .replace(/\b(tomorrow|today|at \d+|meeting|schedule|appointment)\b/gi, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!title) title = text;

    const timeMatch = text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    let hour = 9;
    if (timeMatch) {
      hour = parseInt(timeMatch[1]);
      const isPM = timeMatch[3]?.toLowerCase() === "pm";
      if (isPM && hour < 12) hour += 12;
      if (!isPM && hour === 12) hour = 0;
    }

    const date = text.toLowerCase().includes("tomorrow") ? tomorrow : now;
    date.setHours(hour, 0, 0, 0);

    const endDate = new Date(date);
    endDate.setMinutes(endDate.getMinutes() + 30);

    return {
      title: title || "New Meeting",
      datetime_start: date.toISOString(),
      datetime_end: endDate.toISOString(),
    };
  }, []);

  // Handle AI parsing
  const handleAIParse = useCallback(() => {
    if (!inputValue.trim()) return;

    const lowerInput = inputValue.toLowerCase();
    const isMeeting =
      lowerInput.includes("meeting") ||
      lowerInput.includes("call with") ||
      lowerInput.includes("schedule") ||
      lowerInput.includes("appointment");

    if (isMeeting) {
      const meetingData = parseSimpleMeeting(inputValue);
      if (meetingData) {
        setParsedMeeting(meetingData);
        setMode("ai-preview");
      } else {
        setMode("meeting");
      }
    } else {
      parseTaskMutation.mutate(inputValue);
    }
  }, [inputValue, parseTaskMutation, parseSimpleMeeting]);

  // Handle create from preview
  const handleCreateFromPreview = useCallback(() => {
    if (parsedTask) {
      createTaskMutation.mutate({
        title: parsedTask.title,
        description: parsedTask.description,
        due_date: parsedTask.due_date,
        priority: parsedTask.priority,
      });
    } else if (parsedMeeting) {
      createMeetingMutation.mutate(parsedMeeting);
    }
  }, [parsedTask, parsedMeeting, createTaskMutation, createMeetingMutation]);

  // Handle quick task creation
  const handleQuickTask = useCallback(() => {
    if (!inputValue.trim()) return;
    createTaskMutation.mutate({
      title: inputValue.trim(),
      priority: "medium",
    });
  }, [inputValue, createTaskMutation]);

  // Handle quick journal creation
  const handleQuickJournal = useCallback(() => {
    if (!inputValue.trim()) return;
    createJournalMutation.mutate(inputValue.trim());
  }, [inputValue, createJournalMutation]);

  const isLoading =
    parseTaskMutation.isPending ||
    createTaskMutation.isPending ||
    createMeetingMutation.isPending ||
    createJournalMutation.isPending;

  return {
    // State
    mode,
    inputValue,
    parsedTask,
    parsedMeeting,
    isLoading,
    recentTasks: recentTasks ?? [],

    // Actions
    setMode,
    setInputValue,
    setParsedTask,
    setParsedMeeting,
    reset,
    handleAIParse,
    handleCreateFromPreview,
    handleQuickTask,
    handleQuickJournal,
  };
}
