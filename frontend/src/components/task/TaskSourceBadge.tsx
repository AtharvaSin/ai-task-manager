import { Sparkles, FolderKanban, Map, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TaskSource } from "@/services/taskService";

interface TaskSourceBadgeProps {
  source: TaskSource;
  projectName?: string | null;
  projectColor?: string | null;
  phaseName?: string | null;
  className?: string;
  showIcon?: boolean;
}

const sourceConfig: Record<
  TaskSource,
  {
    label: string;
    icon: React.ElementType;
    variant: "outline" | "secondary" | "default";
  }
> = {
  manual: {
    label: "Manual",
    icon: FolderKanban,
    variant: "outline",
  },
  ai_parsed: {
    label: "AI",
    icon: Sparkles,
    variant: "secondary",
  },
  chat_command: {
    label: "From",
    icon: FolderKanban,
    variant: "outline",
  },
  roadmap: {
    label: "From",
    icon: Map,
    variant: "outline",
  },
  google_sync: {
    label: "Google",
    icon: RefreshCw,
    variant: "outline",
  },
};

export function TaskSourceBadge({
  source,
  projectName,
  projectColor,
  phaseName,
  className,
  showIcon = true,
}: TaskSourceBadgeProps) {
  // Don't show badge for manual tasks (default behavior)
  if (source === "manual") {
    return null;
  }

  const config = sourceConfig[source];
  const Icon = config.icon;

  // For AI parsed tasks, show a minimal "AI" chip
  if (source === "ai_parsed") {
    return (
      <Badge
        variant="secondary"
        className={cn("gap-1 text-xs px-1.5 py-0 h-5", className)}
      >
        {showIcon && <Sparkles className="h-3 w-3" />}
        AI
      </Badge>
    );
  }

  // For Google synced tasks, show Google icon
  if (source === "google_sync") {
    return (
      <Badge
        variant="outline"
        className={cn("gap-1 text-xs px-1.5 py-0 h-5", className)}
      >
        {showIcon && <RefreshCw className="h-3 w-3" />}
        Google
      </Badge>
    );
  }

  // For chat_command and roadmap sources, show "From: ProjectName" badge
  if ((source === "chat_command" || source === "roadmap") && projectName) {
    const displayColor = projectColor || "#7C3AED";

    return (
      <Badge
        variant="outline"
        className={cn("gap-1 text-xs px-1.5 py-0 h-5", className)}
        style={{
          borderColor: `${displayColor}60`,
          backgroundColor: `${displayColor}10`,
        }}
      >
        {showIcon && (
          <Icon className="h-3 w-3" style={{ color: displayColor }} />
        )}
        <span className="text-muted-foreground">From:</span>
        <span style={{ color: displayColor }} className="font-medium">
          {projectName}
        </span>
        {source === "roadmap" && phaseName && (
          <span className="text-muted-foreground text-[10px]">
            ({phaseName})
          </span>
        )}
      </Badge>
    );
  }

  // Fallback for chat_command/roadmap without project name
  if (source === "chat_command" || source === "roadmap") {
    return (
      <Badge
        variant="outline"
        className={cn("gap-1 text-xs px-1.5 py-0 h-5", className)}
      >
        {showIcon && <Icon className="h-3 w-3" />}
        {source === "chat_command" ? "Chat" : "Roadmap"}
      </Badge>
    );
  }

  return null;
}

export default TaskSourceBadge;
