/**
 * Settings page with Google integration management
 */

import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { GoogleConnectButton, SyncStatusBadge } from "@/components/google";
import { getGoogleConnectionStatus } from "@/services/googleAuthService";
import {
  getSyncStatus,
  getSyncHistory,
  listGoogleCalendars,
  listGoogleTaskLists,
  updateSyncSettings,
  type SyncSettings,
} from "@/services/syncService";
import { formatDistanceToNow } from "date-fns";

export function SettingsPage() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  // Check for OAuth callback success
  useEffect(() => {
    if (searchParams.get("google") === "connected") {
      queryClient.invalidateQueries({ queryKey: ["googleConnectionStatus"] });
      queryClient.invalidateQueries({ queryKey: ["syncStatus"] });
    }
  }, [searchParams, queryClient]);

  const { data: connectionStatus } = useQuery({
    queryKey: ["googleConnectionStatus"],
    queryFn: getGoogleConnectionStatus,
  });

  const { data: syncStatus } = useQuery({
    queryKey: ["syncStatus"],
    queryFn: getSyncStatus,
    enabled: connectionStatus?.connected,
  });

  const { data: calendars } = useQuery({
    queryKey: ["googleCalendars"],
    queryFn: listGoogleCalendars,
    enabled: connectionStatus?.connected,
  });

  const { data: taskLists } = useQuery({
    queryKey: ["googleTaskLists"],
    queryFn: listGoogleTaskLists,
    enabled: connectionStatus?.connected,
  });

  const { data: syncHistory } = useQuery({
    queryKey: ["syncHistory"],
    queryFn: () => getSyncHistory(5),
    enabled: connectionStatus?.connected,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: updateSyncSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["syncStatus"] });
      queryClient.invalidateQueries({ queryKey: ["googleConnectionStatus"] });
    },
  });

  const handleCalendarChange = (calendarId: string) => {
    updateSettingsMutation.mutate({ selected_calendar_id: calendarId });
  };

  const handleTaskListChange = (taskListId: string) => {
    updateSettingsMutation.mutate({ selected_tasklist_id: taskListId });
  };

  const handleConflictStrategyChange = (strategy: SyncSettings["conflict_strategy"]) => {
    updateSettingsMutation.mutate({ conflict_strategy: strategy });
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your account and integration settings
        </p>
      </div>

      <div className="space-y-6">
        {/* Google Connection */}
        <GoogleConnectButton />

        {/* Sync Settings - Only show when connected */}
        {connectionStatus?.connected && (
          <>
            {/* Sync Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Sync Status
                  <SyncStatusBadge />
                </CardTitle>
                <CardDescription>
                  Current synchronization status with Google
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Last Calendar Sync:</span>
                    <p className="font-medium">
                      {syncStatus?.last_calendar_sync
                        ? formatDistanceToNow(new Date(syncStatus.last_calendar_sync), {
                            addSuffix: true,
                          })
                        : "Never"}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Last Tasks Sync:</span>
                    <p className="font-medium">
                      {syncStatus?.last_tasks_sync
                        ? formatDistanceToNow(new Date(syncStatus.last_tasks_sync), {
                            addSuffix: true,
                          })
                        : "Never"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sync Configuration */}
            <Card>
              <CardHeader>
                <CardTitle>Sync Configuration</CardTitle>
                <CardDescription>
                  Choose which calendar and task list to sync
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Calendar Selection */}
                <div className="space-y-2">
                  <Label htmlFor="calendar">Google Calendar</Label>
                  <Select
                    value={connectionStatus.selected_calendar_id || "primary"}
                    onValueChange={handleCalendarChange}
                  >
                    <SelectTrigger id="calendar">
                      <SelectValue placeholder="Select a calendar" />
                    </SelectTrigger>
                    <SelectContent>
                      {calendars?.calendars.map((cal) => (
                        <SelectItem key={cal.id} value={cal.id}>
                          {cal.summary}
                          {cal.primary && (
                            <Badge variant="secondary" className="ml-2">
                              Primary
                            </Badge>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Task List Selection */}
                <div className="space-y-2">
                  <Label htmlFor="tasklist">Google Tasks List</Label>
                  <Select
                    value={connectionStatus.selected_tasklist_id || "@default"}
                    onValueChange={handleTaskListChange}
                  >
                    <SelectTrigger id="tasklist">
                      <SelectValue placeholder="Select a task list" />
                    </SelectTrigger>
                    <SelectContent>
                      {taskLists?.task_lists.map((list) => (
                        <SelectItem key={list.id} value={list.id}>
                          {list.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Conflict Strategy */}
                <div className="space-y-2">
                  <Label htmlFor="conflict">Conflict Resolution</Label>
                  <Select
                    defaultValue="newest_wins"
                    onValueChange={handleConflictStrategyChange}
                  >
                    <SelectTrigger id="conflict">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest_wins">
                        Newest Wins - Keep the most recently modified version
                      </SelectItem>
                      <SelectItem value="local_wins">
                        Local Wins - Always keep local changes
                      </SelectItem>
                      <SelectItem value="google_wins">
                        Google Wins - Always keep Google changes
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    How to handle conflicts when both local and Google items are modified
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Sync History */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Sync History</CardTitle>
                <CardDescription>Last 5 synchronization operations</CardDescription>
              </CardHeader>
              <CardContent>
                {syncHistory?.entries.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No sync history yet</p>
                ) : (
                  <div className="space-y-2">
                    {syncHistory?.entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between py-2 border-b last:border-0"
                      >
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={entry.success ? "default" : "destructive"}
                          >
                            {entry.type}
                          </Badge>
                          <span className="text-sm">
                            {entry.total_changes} changes
                          </span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(entry.started_at), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* App Info */}
        <Card>
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Version:</span> 0.5.0
            </p>
            <p>
              <span className="text-muted-foreground">Build:</span> Development
            </p>
            <p className="text-xs text-muted-foreground mt-4">
              Note: User authentication will be implemented in a future release.
              Currently using a default user for all operations.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default SettingsPage;
