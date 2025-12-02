import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Sparkles, Loader2, Check, X, Calendar, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AICard, AICardContent, AICardDescription, AICardHeader, AICardTitle } from "@/components/ui/ai-card";
import { Badge } from "@/components/ui/badge";
import { aiService, type ParsedTask } from "@/services/aiService";
import type { Task } from "@/services/taskService";
import { cn } from "@/lib/utils";

interface SmartTaskInputProps {
  onTaskCreated?: (task: Task) => void;
  onClose?: () => void;
  className?: string;
}

const priorityConfig = {
  low: { color: "bg-priority-low", label: "Low" },
  medium: { color: "bg-priority-medium", label: "Medium" },
  high: { color: "bg-priority-high", label: "High" },
  urgent: { color: "bg-priority-urgent", label: "Urgent" },
};

export function SmartTaskInput({ onTaskCreated, onClose, className }: SmartTaskInputProps) {
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [parsedPreview, setParsedPreview] = useState<ParsedTask | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Parse task mutation (for preview)
  const parseMutation = useMutation({
    mutationFn: (text: string) => aiService.parseTask(text),
    onSuccess: (data) => {
      setParsedPreview(data);
      setShowPreview(true);
    },
    onError: (error) => {
      console.error("Failed to parse task:", error);
      setParsedPreview(null);
    },
  });

  // Create task mutation (actually creates the task)
  const createMutation = useMutation({
    mutationFn: (text: string) => aiService.createTaskFromText(text),
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setInput("");
      setParsedPreview(null);
      setShowPreview(false);
      onTaskCreated?.(task);
    },
    onError: (error) => {
      console.error("Failed to create task:", error);
    },
  });

  const handleParse = useCallback(() => {
    if (input.trim()) {
      parseMutation.mutate(input.trim());
    }
  }, [input, parseMutation]);

  const handleCreate = useCallback(() => {
    if (input.trim()) {
      createMutation.mutate(input.trim());
    }
  }, [input, createMutation]);

  const handleCancel = useCallback(() => {
    setParsedPreview(null);
    setShowPreview(false);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (showPreview && parsedPreview) {
        handleCreate();
      } else {
        handleParse();
      }
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  const isLoading = parseMutation.isPending || createMutation.isPending;

  return (
    <AICard className={cn("w-full", className)} showBadge={true} isLoading={isLoading}>
      <AICardHeader className="pb-3">
        <AICardTitle>
          <Sparkles className="h-5 w-5 text-accent" />
          Smart Task Input
        </AICardTitle>
        <AICardDescription>
          Describe your task in natural language. AI will extract the details.
        </AICardDescription>
      </AICardHeader>
      <AICardContent className="space-y-4">
        <div className="relative">
          <Textarea
            placeholder='Try: "Call mom tomorrow at 3pm, high priority" or "Finish report by Friday"'
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="min-h-[80px] pr-10"
            disabled={isLoading}
          />
          {isLoading && (
            <div className="absolute right-3 top-3">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          )}
        </div>

        {/* Parsed Preview */}
        {showPreview && parsedPreview && (
          <div className="rounded-lg border border-accent/20 bg-accent/5 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-accent">
                AI Preview
              </span>
              <Badge variant="ai" className="text-xs">
                {Math.round(parsedPreview.confidence * 100)}% confident
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <span className="text-sm font-medium min-w-[70px]">Title:</span>
                <span className="text-sm">{parsedPreview.title}</span>
              </div>

              {parsedPreview.description && (
                <div className="flex items-start gap-2">
                  <span className="text-sm font-medium min-w-[70px]">Details:</span>
                  <span className="text-sm text-muted-foreground">
                    {parsedPreview.description}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-4 pt-1">
                <div className="flex items-center gap-2">
                  <Flag className="h-4 w-4 text-muted-foreground" />
                  <div
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      priorityConfig[parsedPreview.priority]?.color || "bg-gray-500"
                    )}
                  />
                  <span className="text-sm">
                    {priorityConfig[parsedPreview.priority]?.label || parsedPreview.priority}
                  </span>
                </div>

                {parsedPreview.due_date && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {formatDate(parsedPreview.due_date)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Error display */}
        {(parseMutation.isError || createMutation.isError) && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3">
            <p className="text-sm text-destructive">
              {parseMutation.error?.message ||
                createMutation.error?.message ||
                "Failed to process task. Please try again."}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs text-muted-foreground">
            {showPreview
              ? "Press Enter to create or Escape to edit"
              : "Press Enter to preview"}
          </div>
          <div className="flex gap-2">
            {onClose && (
              <Button variant="ghost" size="sm" onClick={onClose}>
                Close
              </Button>
            )}
            {showPreview && parsedPreview ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  disabled={isLoading}
                >
                  <X className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  onClick={handleCreate}
                  disabled={isLoading || createMutation.isPending}
                >
                  {createMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4 mr-1" />
                  )}
                  Create Task
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                onClick={handleParse}
                disabled={!input.trim() || isLoading}
              >
                {parseMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 mr-1" />
                )}
                Parse with AI
              </Button>
            )}
          </div>
        </div>
      </AICardContent>
    </AICard>
  );
}

export default SmartTaskInput;
