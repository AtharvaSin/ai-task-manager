import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Edit2, Sparkles, Brain, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { MoodEmojiPicker } from "@/components/ui/mood-emoji-picker";
import { journalService, type Journal, type Sentiment } from "@/services";
import { JournalInsightsPanel } from "@/components/ai";
import { journalCreateSchema, journalUpdateSchema, type JournalCreateFormData, type JournalUpdateFormData, getRandomPrompt } from "@/schemas";
import { useKeyboardShortcut, getShortcutDisplay } from "@/hooks/useKeyboardShortcuts";
import { useJournalModal } from "@/store/modalStore";

const sentimentColors: Record<Sentiment, string> = {
  positive: "bg-priority-low/15 text-priority-low",
  neutral: "bg-muted text-muted-foreground",
  negative: "bg-priority-urgent/15 text-priority-urgent",
  mixed: "bg-priority-medium/15 text-priority-medium",
};

const sentimentLabels: Record<Sentiment, string> = {
  positive: "Positive",
  neutral: "Neutral",
  negative: "Negative",
  mixed: "Mixed",
};

export function JournalPage() {
  const queryClient = useQueryClient();
  const [editingJournal, setEditingJournal] = useState<Journal | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showInsightsId, setShowInsightsId] = useState<number | null>(null);
  const [writingPrompt, setWritingPrompt] = useState(getRandomPrompt);

  // Modal store for draft preservation
  const journalModal = useJournalModal();

  // Create form with Zod validation
  const createForm = useForm<JournalCreateFormData>({
    resolver: zodResolver(journalCreateSchema),
    defaultValues: {
      content: "",
      manual_mood_emoji: "",
      manual_mood_score: 0,
    },
  });

  // Edit form with Zod validation
  const editForm = useForm<JournalUpdateFormData>({
    resolver: zodResolver(journalUpdateSchema),
  });

  // Apply draft when modal opens
  useEffect(() => {
    if (journalModal.isOpen && !journalModal.editingId) {
      if (journalModal.hasDraft && journalModal.draft) {
        createForm.reset({ content: journalModal.draft, manual_mood_emoji: "", manual_mood_score: 0 });
      } else {
        createForm.reset({ content: "", manual_mood_emoji: "", manual_mood_score: 0 });
        // Get a new prompt when opening fresh
        setWritingPrompt(getRandomPrompt());
      }
    }
  }, [journalModal.isOpen, journalModal.editingId, journalModal.hasDraft, journalModal.draft, createForm]);

  // Save draft on form change
  useEffect(() => {
    const subscription = createForm.watch((data) => {
      if (journalModal.isOpen && data.content) {
        journalModal.setDraft(data.content);
      }
    });
    return () => subscription.unsubscribe();
  }, [createForm, journalModal]);

  // Populate edit form when editing journal changes
  useEffect(() => {
    if (editingJournal) {
      editForm.reset({
        content: editingJournal.content,
        manual_mood_emoji: editingJournal.manual_mood_emoji || undefined,
        manual_mood_score: editingJournal.manual_mood_score || undefined,
      });
    }
  }, [editingJournal, editForm]);

  // Keyboard shortcut: Ctrl+J to create new journal entry
  useKeyboardShortcut("j", () => journalModal.open(), { ctrl: true });

  const { data: journals = [], isLoading } = useQuery({
    queryKey: ["journals"],
    queryFn: () => journalService.list(),
  });

  const createMutation = useMutation({
    mutationFn: journalService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["journals"] });
      journalModal.close();
      journalModal.clearDraft();
      createForm.reset();
      toast.success("Journal entry saved", {
        description: "Your thoughts have been recorded",
      });
    },
    onError: () => {
      toast.error("Failed to save journal entry");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Journal> }) =>
      journalService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["journals"] });
      setEditingJournal(null);
      toast.success("Journal entry updated");
    },
    onError: () => {
      toast.error("Failed to update journal entry");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: journalService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["journals"] });
      toast.success("Journal entry deleted");
    },
    onError: () => {
      toast.error("Failed to delete journal entry");
    },
  });

  const handleCreate = (data: JournalCreateFormData) => {
    createMutation.mutate({
      content: data.content,
      manual_mood_emoji: data.manual_mood_emoji,
      manual_mood_score: data.manual_mood_score,
    });
  };

  const handleUpdate = (data: JournalUpdateFormData) => {
    if (!editingJournal) return;
    updateMutation.mutate({
      id: editingJournal.id,
      data: {
        content: data.content,
        manual_mood_emoji: data.manual_mood_emoji,
        manual_mood_score: data.manual_mood_score,
      },
    });
  };

  const handleModalClose = (open: boolean) => {
    if (!open) {
      journalModal.close();
    } else {
      journalModal.open();
    }
  };

  const handleNewPrompt = () => {
    setWritingPrompt(getRandomPrompt());
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Journal</h1>
          <p className="text-muted-foreground">Record your thoughts and get AI-powered insights</p>
        </div>

        <Dialog open={journalModal.isOpen} onOpenChange={handleModalClose}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Entry
              <kbd className="ml-2 text-xs opacity-70">
                {getShortcutDisplay("J", { ctrl: true })}
              </kbd>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <form onSubmit={createForm.handleSubmit(handleCreate)}>
              <DialogHeader>
                <DialogTitle>New Journal Entry</DialogTitle>
                <DialogDescription>
                  Write about your day, thoughts, or reflections
                  {journalModal.hasDraft && (
                    <span className="ml-2 text-xs text-amber-500">(Draft restored)</span>
                  )}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                {/* Mood Selection - Required */}
                <div className="grid gap-2">
                  <Label>
                    How are you feeling? <span className="text-destructive">*</span>
                  </Label>
                  <Controller
                    name="manual_mood_emoji"
                    control={createForm.control}
                    render={({ field, fieldState }) => (
                      <MoodEmojiPicker
                        value={field.value}
                        onChange={(emoji, score) => {
                          field.onChange(emoji);
                          createForm.setValue("manual_mood_score", score);
                        }}
                        error={fieldState.error?.message}
                        required
                      />
                    )}
                  />
                </div>

                {/* Writing Prompt */}
                <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
                  <Lightbulb className="h-4 w-4 text-primary shrink-0" />
                  <p className="text-sm text-muted-foreground flex-1">{writingPrompt}</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleNewPrompt}
                    className="shrink-0"
                  >
                    New prompt
                  </Button>
                </div>

                {/* Content */}
                <div className="grid gap-2">
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    placeholder="Start writing..."
                    className="min-h-[200px]"
                    autoFocus
                    {...createForm.register("content")}
                  />
                  {createForm.formState.errors.content && (
                    <p className="text-sm text-destructive">
                      {createForm.formState.errors.content.message}
                    </p>
                  )}
                </div>

                {/* Tip */}
                <p className="text-xs text-muted-foreground">
                  Tip: Press {getShortcutDisplay("Enter", { ctrl: true })} to save
                </p>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleModalClose(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Saving..." : "Save Entry"}
                  <kbd className="ml-2 text-xs opacity-70">
                    {getShortcutDisplay("Enter", { ctrl: true })}
                  </kbd>
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading journal entries...</p>
      ) : journals.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">
              No journal entries yet. Start writing your first entry!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {journals.map((journal) => (
            <Card key={journal.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{formatDate(journal.created_at)}</CardTitle>
                    <CardDescription>{formatTime(journal.created_at)}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {journal.manual_mood_emoji && (
                      <span
                        className="text-2xl"
                        title={`Mood: ${journal.manual_mood_score?.toFixed(1)}/10`}
                      >
                        {journal.manual_mood_emoji}
                      </span>
                    )}
                    {journal.sentiment && (
                      <Badge className={sentimentColors[journal.sentiment]}>
                        {sentimentLabels[journal.sentiment]}
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowInsightsId(showInsightsId === journal.id ? null : journal.id)}
                      title="AI Insights"
                    >
                      <Brain className="h-4 w-4 text-accent" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setEditingJournal(journal)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(journal.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div
                  className={`text-sm whitespace-pre-wrap ${
                    expandedId === journal.id ? "" : "line-clamp-3"
                  }`}
                >
                  {journal.content}
                </div>
                {journal.content.length > 200 && (
                  <Button
                    variant="link"
                    size="sm"
                    className="p-0 h-auto mt-2"
                    onClick={() =>
                      setExpandedId(expandedId === journal.id ? null : journal.id)
                    }
                  >
                    {expandedId === journal.id ? "Show less" : "Read more"}
                  </Button>
                )}

                {/* AI Summary */}
                {journal.summary && (
                  <div className="mt-4 p-3 rounded-lg bg-accent/5 border border-accent/20">
                    <div className="flex items-center gap-2 text-sm font-medium text-accent mb-2">
                      <Sparkles className="h-4 w-4" />
                      AI Summary
                    </div>
                    <p className="text-sm text-muted-foreground">{journal.summary}</p>
                  </div>
                )}

                {/* AI Insights Panel */}
                {showInsightsId === journal.id && (
                  <JournalInsightsPanel journal={journal} className="mt-4" />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Journal Dialog */}
      <Dialog open={!!editingJournal} onOpenChange={() => setEditingJournal(null)}>
        <DialogContent className="max-w-2xl">
          <form onSubmit={editForm.handleSubmit(handleUpdate)}>
            <DialogHeader>
              <DialogTitle>Edit Journal Entry</DialogTitle>
              <DialogDescription>Update your journal entry</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {/* Mood Selection */}
              <div className="grid gap-2">
                <Label>Mood</Label>
                <Controller
                  name="manual_mood_emoji"
                  control={editForm.control}
                  render={({ field }) => (
                    <MoodEmojiPicker
                      value={field.value}
                      onChange={(emoji, score) => {
                        field.onChange(emoji);
                        editForm.setValue("manual_mood_score", score);
                      }}
                    />
                  )}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="edit-content">Content</Label>
                <Textarea
                  id="edit-content"
                  className="min-h-[200px]"
                  autoFocus
                  {...editForm.register("content")}
                />
                {editForm.formState.errors.content && (
                  <p className="text-sm text-destructive">
                    {editForm.formState.errors.content.message}
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingJournal(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
