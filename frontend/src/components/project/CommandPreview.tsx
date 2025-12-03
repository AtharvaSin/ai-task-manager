import { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Edit3,
  CalendarDays,
  ListTodo,
  BookOpen,
  Map,
  Milestone,
  Search,
  Link2,
  Clock,
  AlertTriangle,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  type CommandType,
  type ChatCommandResult,
  type TaskPreview,
  type MeetingPreview,
  type JournalPreview,
  type PhasePreview,
  type MilestonePreview,
  type ResearchPreview,
} from "@/services/projectService";

interface CommandPreviewProps {
  commandResult: ChatCommandResult;
  onConfirm: (linkToProject?: boolean) => void;
  onEdit: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  projectColor?: string;
}

const commandTypeIcons: Record<CommandType, React.ElementType> = {
  add_task: ListTodo,
  add_meeting: CalendarDays,
  add_journal: BookOpen,
  add_phase: Map,
  update_phase: Map,
  delete_phase: Map,
  add_milestone: Milestone,
  update_milestone: Milestone,
  delete_milestone: Milestone,
  reorder_phases: Map,
  generate_research: Search,
  query: Search,
};

const commandTypeLabels: Record<CommandType, string> = {
  add_task: "Create Task",
  add_meeting: "Schedule Meeting",
  add_journal: "Journal Entry",
  add_phase: "Add Phase",
  update_phase: "Update Phase",
  delete_phase: "Delete Phase",
  add_milestone: "Add Milestone",
  update_milestone: "Update Milestone",
  delete_milestone: "Delete Milestone",
  reorder_phases: "Reorder Phases",
  generate_research: "Generate Research",
  query: "Query",
};

function TaskPreviewCard({ data }: { data: TaskPreview }) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <ListTodo className="h-5 w-5 text-primary mt-0.5" />
        <div className="flex-1 space-y-2">
          <p className="font-semibold text-foreground">{data.title}</p>
          {data.description && (
            <p className="text-sm text-muted-foreground">{data.description}</p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        {data.due_date_display && (
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" />
            {data.due_date_display}
          </Badge>
        )}
        <Badge
          variant={
            data.priority === "urgent"
              ? "destructive"
              : data.priority === "high"
              ? "default"
              : "secondary"
          }
        >
          {data.priority.charAt(0).toUpperCase() + data.priority.slice(1)} Priority
        </Badge>
        <Badge variant="outline" className="gap-1">
          <Link2 className="h-3 w-3" />
          {data.project_name}
        </Badge>
      </div>
    </div>
  );
}

function MeetingPreviewCard({
  data,
  onLinkChoice,
  linkToProject,
}: {
  data: MeetingPreview;
  onLinkChoice: (link: boolean) => void;
  linkToProject: boolean | null;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <CalendarDays className="h-5 w-5 text-primary mt-0.5" />
        <div className="flex-1 space-y-2">
          <p className="font-semibold text-foreground">{data.title}</p>
          <p className="text-sm text-muted-foreground">{data.datetime_display}</p>
          {data.location && (
            <p className="text-sm text-muted-foreground">Location: {data.location}</p>
          )}
        </div>
      </div>
      {data.show_project_link_option && (
        <div className="border rounded-lg p-3 bg-muted/50">
          <p className="text-sm font-medium mb-2">Link this meeting to the project?</p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={linkToProject === true ? "default" : "outline"}
              onClick={() => onLinkChoice(true)}
              className="gap-1"
            >
              <Link2 className="h-3 w-3" />
              Link to Project
            </Button>
            <Button
              size="sm"
              variant={linkToProject === false ? "default" : "outline"}
              onClick={() => onLinkChoice(false)}
            >
              Keep Standalone
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function JournalPreviewCard({ data }: { data: JournalPreview }) {
  const getMoodColor = (score: number | null | undefined) => {
    if (!score) return "text-muted-foreground";
    if (score >= 7) return "text-green-500";
    if (score >= 4) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <BookOpen className="h-5 w-5 text-primary mt-0.5" />
        <div className="flex-1">
          <p className="text-sm text-foreground whitespace-pre-wrap line-clamp-4">
            {data.content}
          </p>
        </div>
      </div>
      {data.detected_mood_label && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Detected mood:</span>
          <Badge variant="outline" className={getMoodColor(data.detected_mood_score)}>
            {data.detected_mood_label}
            {data.detected_mood_score && ` (${data.detected_mood_score}/10)`}
          </Badge>
        </div>
      )}
    </div>
  );
}

function PhasePreviewCard({ data }: { data: PhasePreview }) {
  const isDelete = data.action.toLowerCase().includes("delete");

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <Map className={`h-5 w-5 mt-0.5 ${isDelete ? "text-destructive" : "text-primary"}`} />
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant={isDelete ? "destructive" : "default"}>{data.action}</Badge>
            <span className="font-semibold">{data.phase_name}</span>
          </div>
          {data.description && (
            <p className="text-sm text-muted-foreground">{data.description}</p>
          )}
          {data.position_description && (
            <p className="text-sm text-muted-foreground">Position: {data.position_description}</p>
          )}
        </div>
      </div>
      {data.current_phases.length > 0 && (
        <div className="text-sm">
          <span className="text-muted-foreground">Current phases: </span>
          <span className="text-foreground">{data.current_phases.join(" → ")}</span>
        </div>
      )}
      {isDelete && (
        <div className="flex items-center gap-2 text-sm text-amber-500">
          <AlertTriangle className="h-4 w-4" />
          <span>This will remove all milestones and suggested tasks in this phase.</span>
        </div>
      )}
    </div>
  );
}

function MilestonePreviewCard({ data }: { data: MilestonePreview }) {
  const isDelete = data.action.toLowerCase().includes("delete");

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <Milestone className={`h-5 w-5 mt-0.5 ${isDelete ? "text-destructive" : "text-primary"}`} />
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant={isDelete ? "destructive" : "default"}>{data.action}</Badge>
            <span className="font-semibold">{data.milestone_name}</span>
          </div>
          <p className="text-sm text-muted-foreground">In phase: {data.phase_name}</p>
          {data.description && (
            <p className="text-sm text-muted-foreground">{data.description}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function ResearchPreviewCard({ data }: { data: ResearchPreview }) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <Search className="h-5 w-5 text-primary mt-0.5" />
        <div className="flex-1 space-y-2">
          <p className="font-semibold text-foreground">{data.research_type_display}</p>
          {data.focus_area && (
            <p className="text-sm text-muted-foreground">Focus: {data.focus_area}</p>
          )}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        This will generate a comprehensive research report based on your project context.
      </p>
    </div>
  );
}

function isTaskPreview(data: unknown): data is TaskPreview {
  return typeof data === "object" && data !== null && "title" in data && "project_name" in data;
}

function isMeetingPreview(data: unknown): data is MeetingPreview {
  return typeof data === "object" && data !== null && "datetime_start" in data && "show_project_link_option" in data;
}

function isJournalPreview(data: unknown): data is JournalPreview {
  return typeof data === "object" && data !== null && "content" in data && "detected_mood_label" in data;
}

function isPhasePreview(data: unknown): data is PhasePreview {
  return typeof data === "object" && data !== null && "action" in data && "current_phases" in data;
}

function isMilestonePreview(data: unknown): data is MilestonePreview {
  return typeof data === "object" && data !== null && "action" in data && "milestone_name" in data && "phase_name" in data && !("current_phases" in data);
}

function isResearchPreview(data: unknown): data is ResearchPreview {
  return typeof data === "object" && data !== null && "research_type" in data && "research_type_display" in data;
}

export function CommandPreview({
  commandResult,
  onConfirm,
  onEdit,
  onCancel,
  isLoading = false,
  projectColor = "#7C3AED",
}: CommandPreviewProps) {
  const [linkToProject, setLinkToProject] = useState<boolean | null>(null);

  if (!commandResult || commandResult.status !== "pending" || !commandResult.command_type) {
    return null;
  }

  const commandType = commandResult.command_type;
  const Icon = commandTypeIcons[commandType] || Search;
  const label = commandTypeLabels[commandType] || "Action";
  const previewData = commandResult.preview_data;
  const isDelete = commandType.includes("delete");

  const handleConfirm = () => {
    if (commandType === "add_meeting" && isMeetingPreview(previewData)) {
      onConfirm(linkToProject ?? undefined);
    } else {
      onConfirm();
    }
  };

  const renderPreviewContent = () => {
    if (!previewData) {
      return (
        <p className="text-sm text-muted-foreground">
          {commandResult.preview_text || "No preview available"}
        </p>
      );
    }

    if (isTaskPreview(previewData)) {
      return <TaskPreviewCard data={previewData} />;
    }
    if (isMeetingPreview(previewData)) {
      return (
        <MeetingPreviewCard
          data={previewData}
          onLinkChoice={setLinkToProject}
          linkToProject={linkToProject}
        />
      );
    }
    if (isJournalPreview(previewData)) {
      return <JournalPreviewCard data={previewData} />;
    }
    if (isPhasePreview(previewData)) {
      return <PhasePreviewCard data={previewData} />;
    }
    if (isMilestonePreview(previewData)) {
      return <MilestonePreviewCard data={previewData} />;
    }
    if (isResearchPreview(previewData)) {
      return <ResearchPreviewCard data={previewData} />;
    }

    // Fallback for unknown preview data
    return (
      <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-32">
        {JSON.stringify(previewData, null, 2)}
      </pre>
    );
  };

  return (
    <Card className="border-2" style={{ borderColor: `${projectColor}40` }}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <div
            className="p-1.5 rounded-md"
            style={{ backgroundColor: `${projectColor}20` }}
          >
            <Icon className="h-4 w-4" style={{ color: projectColor }} />
          </div>
          {label}
          {commandResult.confidence && (
            <Badge variant="outline" className="ml-auto text-xs">
              {Math.round(commandResult.confidence * 100)}% confident
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <Separator />
      <CardContent className="pt-4">{renderPreviewContent()}</CardContent>
      <Separator />
      <CardFooter className="pt-4 flex justify-end gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onCancel}
          disabled={isLoading}
          className="gap-1"
        >
          <XCircle className="h-4 w-4" />
          Cancel
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onEdit}
          disabled={isLoading}
          className="gap-1"
        >
          <Edit3 className="h-4 w-4" />
          Edit
        </Button>
        <Button
          size="sm"
          onClick={handleConfirm}
          disabled={isLoading || (commandType === "add_meeting" && isMeetingPreview(previewData) && previewData.show_project_link_option && linkToProject === null)}
          variant={isDelete ? "destructive" : "default"}
          className="gap-1"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          {isDelete ? "Delete" : "Confirm"}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default CommandPreview;
