/**
 * Sync status badge component showing last sync time and sync button
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSyncStatus, syncAll, type SyncStatus } from "@/services/syncService";
import { formatDistanceToNow } from "date-fns";

// Refresh icon
const RefreshIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 16h5v5" />
  </svg>
);

// Check icon
const CheckIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

interface SyncStatusBadgeProps {
  compact?: boolean;
}

export function SyncStatusBadge({ compact = false }: SyncStatusBadgeProps) {
  const queryClient = useQueryClient();
  const [showSuccess, setShowSuccess] = useState(false);

  const { data: status, isLoading } = useQuery({
    queryKey: ["syncStatus"],
    queryFn: getSyncStatus,
    refetchInterval: 60000, // Refresh every minute
  });

  const syncMutation = useMutation({
    mutationFn: syncAll,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["syncStatus"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    },
  });

  if (isLoading) {
    return (
      <Badge variant="secondary" className="animate-pulse">
        Loading...
      </Badge>
    );
  }

  if (!status?.connected) {
    return null;
  }

  const getLastSyncTime = (status: SyncStatus): string | null => {
    const times = [status.last_calendar_sync, status.last_tasks_sync].filter(Boolean);
    if (times.length === 0) return null;

    // Return the most recent sync time
    const sorted = times.sort((a, b) => new Date(b!).getTime() - new Date(a!).getTime());
    return sorted[0]!;
  };

  const lastSync = getLastSyncTime(status);
  const lastSyncFormatted = lastSync
    ? formatDistanceToNow(new Date(lastSync), { addSuffix: true })
    : "Never";

  if (compact) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              className="h-8 px-2"
            >
              {syncMutation.isPending ? (
                <RefreshIcon className="h-4 w-4 animate-spin" />
              ) : showSuccess ? (
                <CheckIcon />
              ) : (
                <RefreshIcon className="h-4 w-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Last synced: {lastSyncFormatted}</p>
            <p className="text-xs text-muted-foreground">Click to sync now</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Badge variant={status.pending_changes > 0 ? "default" : "secondary"}>
        {status.pending_changes > 0
          ? `${status.pending_changes} pending`
          : `Synced ${lastSyncFormatted}`}
      </Badge>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
            >
              {syncMutation.isPending ? (
                <RefreshIcon className="h-4 w-4 animate-spin" />
              ) : showSuccess ? (
                <>
                  <CheckIcon />
                  <span className="ml-1 text-green-600">Synced!</span>
                </>
              ) : (
                <>
                  <RefreshIcon className="h-4 w-4 mr-1" />
                  Sync Now
                </>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Sync calendar and tasks with Google</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}

export default SyncStatusBadge;
