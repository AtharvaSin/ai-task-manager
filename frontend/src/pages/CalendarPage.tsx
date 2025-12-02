import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Edit2, MapPin, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { QuickDatePicker } from "@/components/ui/quick-date-picker";
import { meetingService, type Meeting } from "@/services";
import { meetingCreateSchema, meetingUpdateSchema, type MeetingCreateFormData, type MeetingUpdateFormData } from "@/schemas";
import { useKeyboardShortcut, getShortcutDisplay } from "@/hooks/useKeyboardShortcuts";
import { useMeetingModal, getSmartMeetingDefaults } from "@/store/modalStore";

export function CalendarPage() {
  const queryClient = useQueryClient();
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showEditAdvanced, setShowEditAdvanced] = useState(false);

  // Modal store for draft preservation
  const meetingModal = useMeetingModal();

  // Create form with Zod validation
  const createForm = useForm<MeetingCreateFormData>({
    resolver: zodResolver(meetingCreateSchema),
    defaultValues: {
      title: "",
      datetime_start: "",
      datetime_end: null,
      location: null,
      notes: null,
    },
  });

  // Edit form with Zod validation
  const editForm = useForm<MeetingUpdateFormData>({
    resolver: zodResolver(meetingUpdateSchema),
  });

  // Apply smart defaults when modal opens
  useEffect(() => {
    if (meetingModal.isOpen && !meetingModal.editingId) {
      const defaults = getSmartMeetingDefaults();
      if (meetingModal.hasDraft && meetingModal.draft) {
        createForm.reset({ ...defaults, ...meetingModal.draft });
      } else {
        createForm.reset(defaults);
      }
    }
  }, [meetingModal.isOpen, meetingModal.editingId, meetingModal.hasDraft, meetingModal.draft, createForm]);

  // Save draft on form change
  useEffect(() => {
    const subscription = createForm.watch((data) => {
      if (meetingModal.isOpen && data.title) {
        meetingModal.setDraft(data as Partial<MeetingCreateFormData>);
      }
    });
    return () => subscription.unsubscribe();
  }, [createForm, meetingModal]);

  // Populate edit form when editing meeting changes
  useEffect(() => {
    if (editingMeeting) {
      editForm.reset({
        title: editingMeeting.title,
        datetime_start: editingMeeting.datetime_start,
        datetime_end: editingMeeting.datetime_end,
        location: editingMeeting.location,
        notes: editingMeeting.notes,
      });
    }
  }, [editingMeeting, editForm]);

  // Keyboard shortcut: Ctrl+Shift+N to create new meeting
  useKeyboardShortcut("n", () => meetingModal.open(), { ctrl: true, shift: true });

  const { data: meetings = [], isLoading } = useQuery({
    queryKey: ["meetings"],
    queryFn: () => meetingService.list(),
  });

  const createMutation = useMutation({
    mutationFn: meetingService.create,
    onSuccess: (meeting) => {
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      meetingModal.close();
      meetingModal.clearDraft();
      createForm.reset();
      setShowAdvanced(false);
      toast.success(`Meeting "${meeting.title}" scheduled`, {
        description: `${formatDateTime(meeting.datetime_start)}`,
      });
    },
    onError: () => {
      toast.error("Failed to schedule meeting");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Meeting> }) =>
      meetingService.update(id, data),
    onSuccess: (meeting) => {
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      setEditingMeeting(null);
      setShowEditAdvanced(false);
      toast.success(`Meeting "${meeting.title}" updated`);
    },
    onError: () => {
      toast.error("Failed to update meeting");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: meetingService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      toast.success("Meeting deleted");
    },
    onError: () => {
      toast.error("Failed to delete meeting");
    },
  });

  const handleCreate = (data: MeetingCreateFormData) => {
    createMutation.mutate({
      title: data.title,
      datetime_start: data.datetime_start,
      datetime_end: data.datetime_end || null,
      location: data.location || null,
      notes: data.notes || null,
    });
  };

  const handleUpdate = (data: MeetingUpdateFormData) => {
    if (!editingMeeting) return;
    updateMutation.mutate({
      id: editingMeeting.id,
      data: {
        title: data.title,
        datetime_start: data.datetime_start,
        datetime_end: data.datetime_end || null,
        location: data.location || null,
        notes: data.notes || null,
      },
    });
  };

  const handleModalClose = (open: boolean) => {
    if (!open) {
      meetingModal.close();
    } else {
      meetingModal.open();
    }
  };

  const now = new Date();
  const upcomingMeetings = meetings
    .filter((m) => new Date(m.datetime_start) >= now)
    .sort((a, b) => new Date(a.datetime_start).getTime() - new Date(b.datetime_start).getTime());
  const pastMeetings = meetings
    .filter((m) => new Date(m.datetime_start) < now)
    .sort((a, b) => new Date(b.datetime_start).getTime() - new Date(a.datetime_start).getTime());

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const MeetingCard = ({ meeting, isPast = false }: { meeting: Meeting; isPast?: boolean }) => (
    <Card className={isPast ? "opacity-60" : ""}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg text-foreground">{meeting.title}</CardTitle>
            <CardDescription className="flex items-center gap-1 mt-1">
              <Clock className="h-3 w-3" />
              {formatDateTime(meeting.datetime_start)}
              {meeting.datetime_end && ` - ${formatDateTime(meeting.datetime_end)}`}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {isPast ? (
              <Badge variant="secondary">Past</Badge>
            ) : (
              <Badge variant="default">Upcoming</Badge>
            )}
            <Button variant="ghost" size="icon" onClick={() => setEditingMeeting(meeting)}>
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(meeting.id)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {meeting.location && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <MapPin className="h-4 w-4" />
            {meeting.location}
          </div>
        )}
        {meeting.notes && <p className="text-sm text-muted-foreground">{meeting.notes}</p>}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Calendar</h1>
          <p className="text-muted-foreground">Manage your meetings and events</p>
        </div>

        <Dialog open={meetingModal.isOpen} onOpenChange={handleModalClose}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Meeting
              <kbd className="ml-2 text-xs opacity-70">
                {getShortcutDisplay("N", { ctrl: true, shift: true })}
              </kbd>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={createForm.handleSubmit(handleCreate)}>
              <DialogHeader>
                <DialogTitle>Schedule New Meeting</DialogTitle>
                <DialogDescription>
                  Add a new meeting to your calendar
                  {meetingModal.hasDraft && (
                    <span className="ml-2 text-xs text-amber-500">(Draft restored)</span>
                  )}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                {/* Title - Always visible */}
                <div className="grid gap-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="Meeting title"
                    autoFocus
                    {...createForm.register("title")}
                  />
                  {createForm.formState.errors.title && (
                    <p className="text-sm text-destructive">
                      {createForm.formState.errors.title.message}
                    </p>
                  )}
                </div>

                {/* Time - Always visible with quick picker */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Start Time</Label>
                    <Controller
                      name="datetime_start"
                      control={createForm.control}
                      render={({ field }) => (
                        <QuickDatePicker
                          value={field.value}
                          onChange={field.onChange}
                          showTime
                          placeholder="Select start time"
                        />
                      )}
                    />
                    {createForm.formState.errors.datetime_start && (
                      <p className="text-sm text-destructive">
                        {createForm.formState.errors.datetime_start.message}
                      </p>
                    )}
                  </div>
                  <div className="grid gap-2">
                    <Label>End Time</Label>
                    <Controller
                      name="datetime_end"
                      control={createForm.control}
                      render={({ field }) => (
                        <QuickDatePicker
                          value={field.value}
                          onChange={field.onChange}
                          showTime
                          placeholder="Select end time"
                        />
                      )}
                    />
                  </div>
                </div>

                {/* Progressive Disclosure - Advanced Options */}
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  {showAdvanced ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                  {showAdvanced ? "Hide" : "Show"} more options
                </button>

                {showAdvanced && (
                  <>
                    <div className="grid gap-2">
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        placeholder="Meeting location or video call link"
                        {...createForm.register("location")}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="notes">Notes</Label>
                      <Textarea
                        id="notes"
                        placeholder="Meeting notes or agenda"
                        {...createForm.register("notes")}
                      />
                    </div>
                  </>
                )}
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
                  {createMutation.isPending ? "Creating..." : "Schedule Meeting"}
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
        <p className="text-muted-foreground">Loading meetings...</p>
      ) : meetings.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">No meetings scheduled. Create your first meeting!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {upcomingMeetings.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Upcoming Meetings</h2>
              <div className="grid gap-4">
                {upcomingMeetings.map((meeting) => (
                  <MeetingCard key={meeting.id} meeting={meeting} />
                ))}
              </div>
            </div>
          )}

          {pastMeetings.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Past Meetings</h2>
              <div className="grid gap-4">
                {pastMeetings.map((meeting) => (
                  <MeetingCard key={meeting.id} meeting={meeting} isPast />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Edit Meeting Dialog */}
      <Dialog open={!!editingMeeting} onOpenChange={() => setEditingMeeting(null)}>
        <DialogContent>
          <form onSubmit={editForm.handleSubmit(handleUpdate)}>
            <DialogHeader>
              <DialogTitle>Edit Meeting</DialogTitle>
              <DialogDescription>Update meeting details</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {/* Title */}
              <div className="grid gap-2">
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  autoFocus
                  {...editForm.register("title")}
                />
                {editForm.formState.errors.title && (
                  <p className="text-sm text-destructive">
                    {editForm.formState.errors.title.message}
                  </p>
                )}
              </div>

              {/* Time with quick picker */}
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Start Time</Label>
                  <Controller
                    name="datetime_start"
                    control={editForm.control}
                    render={({ field }) => (
                      <QuickDatePicker
                        value={field.value}
                        onChange={field.onChange}
                        showTime
                        placeholder="Select start time"
                      />
                    )}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>End Time</Label>
                  <Controller
                    name="datetime_end"
                    control={editForm.control}
                    render={({ field }) => (
                      <QuickDatePicker
                        value={field.value}
                        onChange={field.onChange}
                        showTime
                        placeholder="Select end time"
                      />
                    )}
                  />
                </div>
              </div>

              {/* Progressive Disclosure */}
              <button
                type="button"
                onClick={() => setShowEditAdvanced(!showEditAdvanced)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
              >
                {showEditAdvanced ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
                {showEditAdvanced ? "Hide" : "Show"} more options
              </button>

              {showEditAdvanced && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-location">Location</Label>
                    <Input
                      id="edit-location"
                      {...editForm.register("location")}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-notes">Notes</Label>
                    <Textarea
                      id="edit-notes"
                      {...editForm.register("notes")}
                    />
                  </div>
                </>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingMeeting(null)}>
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
