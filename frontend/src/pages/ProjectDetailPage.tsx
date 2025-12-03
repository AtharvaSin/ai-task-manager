import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useAIOperation } from "@/hooks/useAIOperation";
import {
  ArrowLeft,
  MessageSquare,
  Send,
  Sparkles,
  Loader2,
  AlertTriangle,
  Target,
  ChevronDown,
  ChevronRight,
  Plus,
  Hammer,
  Library,
  Map,
  FileText,
  CheckSquare,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { AICard } from "@/components/ui/ai-card";
import { ResearchLibrary, ResearchDetailView } from "@/components/project";

import {
  projectService,
  type Project,
  type ChatMessage,
  type ResearchArtifact,
  type Phase,
  type TaskSuggestion,
  type EnhancedChatResponse,
  type ChatCommandResult,
} from "@/services";
import { CommandPreview } from "@/components/project/CommandPreview";

// Status badge colors
const statusColors: Record<string, string> = {
  ideation: "bg-violet-500/10 text-violet-600 border-violet-200",
  planning: "bg-blue-500/10 text-blue-600 border-blue-200",
  in_progress: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
  on_hold: "bg-gray-500/10 text-gray-600 border-gray-200",
  completed: "bg-green-500/10 text-green-600 border-green-200",
  archived: "bg-gray-400/10 text-gray-500 border-gray-200",
};

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("build");

  const id = parseInt(projectId || "0", 10);

  // Fetch project
  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ["project", id],
    queryFn: () => projectService.get(id),
    enabled: !!id,
  });

  if (projectLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Project not found</h2>
        <Button variant="link" onClick={() => navigate("/app/projects")}>
          Back to Projects
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/app/projects")}
          className="mt-1"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div
              className="h-12 w-12 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: project.color + "20" }}
            >
              <Target className="h-6 w-6" style={{ color: project.color }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{project.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={statusColors[project.status]}>
                  {project.status.replace("_", " ")}
                </Badge>
                {project.description && (
                  <span className="text-sm text-muted-foreground">
                    {project.description}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simplified 2-Tab Interface */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-flex">
          <TabsTrigger value="build" className="gap-2">
            <Hammer className="h-4 w-4" />
            Build
          </TabsTrigger>
          <TabsTrigger value="library" className="gap-2">
            <Library className="h-4 w-4" />
            Library
          </TabsTrigger>
        </TabsList>

        <TabsContent value="build" className="mt-6">
          <BuildTab projectId={id} project={project} />
        </TabsContent>

        <TabsContent value="library" className="mt-6">
          <LibraryTab projectId={id} project={project} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// =============================================================================
// Build Tab - Chat + Roadmap Combined
// =============================================================================

function BuildTab({ projectId, project }: { projectId: number; project: Project }) {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [expandedPhases, setExpandedPhases] = useState<Set<number>>(new Set([0]));
  const [pendingCommand, setPendingCommand] = useState<ChatCommandResult | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  // Fetch chat history
  const { data: chatHistory, isLoading: chatLoading } = useQuery({
    queryKey: ["project-chat", projectId],
    queryFn: () => projectService.getChatHistory(projectId),
  });

  // Fetch roadmap
  const { data: roadmap, isLoading: roadmapLoading } = useQuery({
    queryKey: ["project-roadmap", projectId],
    queryFn: () => projectService.getRoadmap(projectId),
    retry: false,
  });

  // Send smart message mutation (with command detection)
  const sendMutation = useAIOperation({
    type: "project-chat",
    message: "Thinking...",
    mutationFn: (content: string) => projectService.sendSmartMessage(projectId, content),
    onSuccess: (data: EnhancedChatResponse) => {
      queryClient.invalidateQueries({ queryKey: ["project-chat", projectId] });
      setMessage("");
      // Check if a command was detected
      if (data.command_result && data.command_result.status === "pending") {
        setPendingCommand(data.command_result);
      }
    },
    onError: (error: AxiosError) => {
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        toast.error("Request timed out. Please try again.");
        return;
      }
      toast.error(`Failed to send message: ${error.message}`);
    },
  });

  // Command confirmation handler
  const handleConfirmCommand = async (linkToProject?: boolean) => {
    if (!pendingCommand?.command_id) return;

    setIsConfirming(true);
    try {
      const result = await projectService.confirmCommand(projectId, {
        command_id: pendingCommand.command_id,
        action: "confirm",
        link_to_project: linkToProject,
      });

      if (result.success) {
        toast.success(result.message);
        // Invalidate relevant queries based on what was created
        queryClient.invalidateQueries({ queryKey: ["project-chat", projectId] });
        if (result.created_entity_type === "task") {
          queryClient.invalidateQueries({ queryKey: ["tasks"] });
          queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
        } else if (result.created_entity_type === "meeting") {
          queryClient.invalidateQueries({ queryKey: ["meetings"] });
        } else if (result.created_entity_type === "journal") {
          queryClient.invalidateQueries({ queryKey: ["journals"] });
        } else if (result.created_entity_type === "roadmap") {
          queryClient.invalidateQueries({ queryKey: ["project-roadmap", projectId] });
        } else if (result.created_entity_type === "research") {
          queryClient.invalidateQueries({ queryKey: ["project-research-artifacts", projectId] });
        }
      } else {
        toast.error(result.error || "Failed to execute command");
      }
    } catch (error) {
      toast.error("Failed to confirm command");
    } finally {
      setIsConfirming(false);
      setPendingCommand(null);
    }
  };

  const handleCancelCommand = async () => {
    if (!pendingCommand?.command_id) return;

    try {
      await projectService.confirmCommand(projectId, {
        command_id: pendingCommand.command_id,
        action: "cancel",
      });
      toast.info("Command cancelled");
    } catch (error) {
      // Silently handle cancel errors
    }
    setPendingCommand(null);
  };

  const handleEditCommand = () => {
    // For now, just cancel and let user retype
    // In future, could open an edit modal
    handleCancelCommand();
    toast.info("Edit your message and try again");
  };

  // Generate roadmap mutation
  const generateMutation = useAIOperation({
    type: "generate-roadmap",
    message: "Building roadmap...",
    mutationFn: (regenerate: boolean) => projectService.generateRoadmap(projectId, regenerate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-roadmap", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      toast.success("Roadmap generated!");
    },
    onError: (error: AxiosError) => {
      if (error.response?.status === 409) {
        queryClient.invalidateQueries({ queryKey: ["project-roadmap", projectId] });
        toast.info("Roadmap already exists. Refreshing...");
        return;
      }
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        toast.error("Request timed out. Please wait and refresh.");
        return;
      }
      toast.error(`Failed to generate roadmap: ${error.message}`);
    },
  });

  const handleSend = () => {
    if (!message.trim()) return;
    sendMutation.mutate(message);
  };

  const togglePhase = (index: number) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedPhases(newExpanded);
  };

  const messages = chatHistory?.messages || [];
  const hasRoadmap = roadmap && roadmap.phases.length > 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Chat Section */}
      <AICard showBadge className="h-fit">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Project Chat
          </CardTitle>
          <CardDescription>
            Discuss ideas with AI to build context
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px] pr-4 mb-4">
            {chatLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Sparkles className="h-8 w-8 mx-auto mb-2 text-accent" />
                <p>Start a conversation!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <ChatBubble key={msg.id} message={msg} />
                ))}
                {sendMutation.isPending && (
                  <div className="flex justify-start">
                    <div className="bg-secondary rounded-lg px-4 py-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          {/* Command Preview - Shows when a command is detected */}
          {pendingCommand && pendingCommand.status === "pending" && (
            <div className="mb-4">
              <CommandPreview
                commandResult={pendingCommand}
                onConfirm={handleConfirmCommand}
                onEdit={handleEditCommand}
                onCancel={handleCancelCommand}
                isLoading={isConfirming}
                projectColor={project.color}
              />
            </div>
          )}

          <div className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={pendingCommand ? "Confirm or cancel the command above..." : "Ask about your project or give a command..."}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={sendMutation.isPending || !!pendingCommand}
            />
            <Button
              onClick={handleSend}
              disabled={!message.trim() || sendMutation.isPending || !!pendingCommand}
              variant="ai"
              size="icon"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </AICard>

      {/* Roadmap Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Map className="h-5 w-5 text-accent" />
              Roadmap
            </h3>
            <p className="text-sm text-muted-foreground">
              AI-generated execution plan
            </p>
          </div>
          <Button
            variant="ai"
            size="sm"
            onClick={() => generateMutation.mutate(hasRoadmap)}
            disabled={generateMutation.isPending}
          >
            {generateMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            {hasRoadmap ? "Regenerate" : "Generate"}
          </Button>
        </div>

        {roadmapLoading ? (
          <Card>
            <CardContent className="py-8 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin" />
            </CardContent>
          </Card>
        ) : !hasRoadmap ? (
          <Card>
            <CardContent className="py-8 text-center">
              <Map className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">
                Generate a roadmap from your chat context
              </p>
            </CardContent>
          </Card>
        ) : (
          <ScrollArea className="h-[400px]">
            <div className="space-y-3 pr-4">
              {roadmap.phases.map((phase, index) => (
                <CompactPhaseCard
                  key={index}
                  phase={phase}
                  index={index}
                  isExpanded={expandedPhases.has(index)}
                  onToggle={() => togglePhase(index)}
                  projectId={projectId}
                />
              ))}

              {roadmap.risks.length > 0 && (
                <Card className="border-yellow-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      Risks
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      {roadmap.risks.slice(0, 3).map((risk, i) => (
                        <div key={i} className="text-sm">
                          <Badge
                            variant={risk.impact === "high" ? "destructive" : "secondary"}
                            className="text-xs mr-2"
                          >
                            {risk.impact}
                          </Badge>
                          {risk.risk}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <div className="bg-muted text-muted-foreground text-xs px-3 py-1 rounded-lg">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground"
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}

function CompactPhaseCard({
  phase,
  index,
  isExpanded,
  onToggle,
  projectId,
}: {
  phase: Phase;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  projectId: number;
}) {
  return (
    <Card>
      <CardHeader className="py-3 cursor-pointer" onClick={onToggle}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
              {index + 1}
            </div>
            <CardTitle className="text-sm">{phase.name}</CardTitle>
          </div>
          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-0">
          {phase.description && (
            <p className="text-sm text-muted-foreground mb-3">{phase.description}</p>
          )}
          <div className="space-y-2">
            {phase.milestones.map((milestone, mIndex) => (
              <CompactMilestone
                key={mIndex}
                milestone={milestone}
                phaseName={phase.name}
                projectId={projectId}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function CompactMilestone({
  milestone,
  phaseName,
  projectId,
}: {
  milestone: Phase["milestones"][0];
  phaseName: string;
  projectId: number;
}) {
  const queryClient = useQueryClient();
  const [selectedTasks, setSelectedTasks] = useState<Set<number>>(new Set());

  const createMutation = useAIOperation({
    type: "create-project-tasks",
    message: "Creating tasks...",
    mutationFn: (tasks: TaskSuggestion[]) =>
      projectService.createTasksFromSuggestions(projectId, tasks),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
      toast.success(`Created ${data.created_count} tasks!`);
      setSelectedTasks(new Set());
    },
  });

  const toggleTask = (index: number) => {
    const newSelected = new Set(selectedTasks);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedTasks(newSelected);
  };

  const createSelectedTasks = () => {
    const tasks = milestone.suggested_tasks
      .filter((_, i) => selectedTasks.has(i))
      .map((t) => ({ ...t, phase_name: phaseName, milestone_name: milestone.name }));
    createMutation.mutate(tasks);
  };

  return (
    <div className="border rounded-lg p-3 bg-secondary/30">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium">{milestone.name}</span>
        <Badge variant="outline" className="text-xs">{milestone.estimated_effort}</Badge>
      </div>

      {milestone.suggested_tasks.length > 0 && (
        <div className="space-y-1">
          {milestone.suggested_tasks.map((task, tIndex) => (
            <div key={tIndex} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={selectedTasks.has(tIndex)}
                onCheckedChange={() => toggleTask(tIndex)}
              />
              <span className="flex-1 truncate">{task.title}</span>
              <Badge variant="secondary" className="text-xs">{task.priority}</Badge>
            </div>
          ))}

          {selectedTasks.size > 0 && (
            <Button
              size="sm"
              variant="ai"
              onClick={createSelectedTasks}
              disabled={createMutation.isPending}
              className="mt-2 w-full"
            >
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Plus className="h-4 w-4 mr-2" />
              )}
              Create {selectedTasks.size} Task{selectedTasks.size > 1 ? "s" : ""}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// Library Tab - Research + Tasks Combined
// =============================================================================

function LibraryTab({ projectId, project }: { projectId: number; project: Project }) {
  const [selectedArtifact, setSelectedArtifact] = useState<ResearchArtifact | null>(null);
  const [activeSection, setActiveSection] = useState<"research" | "tasks">("research");

  // Fetch roadmap for linking
  const { data: roadmap } = useQuery({
    queryKey: ["project-roadmap", projectId],
    queryFn: () => projectService.getRoadmap(projectId),
    retry: false,
  });

  // Fetch project tasks
  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ["project-tasks", projectId],
    queryFn: () => projectService.getProjectTasks(projectId),
  });

  if (selectedArtifact) {
    return (
      <ResearchDetailView
        projectId={projectId}
        artifact={selectedArtifact}
        roadmap={roadmap}
        onBack={() => setSelectedArtifact(null)}
      />
    );
  }

  const priorityColors: Record<string, string> = {
    low: "bg-green-500/10 text-green-600",
    medium: "bg-yellow-500/10 text-yellow-600",
    high: "bg-orange-500/10 text-orange-600",
    urgent: "bg-red-500/10 text-red-600",
  };

  return (
    <div className="space-y-4">
      {/* Section Toggle */}
      <div className="flex gap-2 p-1 bg-secondary rounded-lg w-fit">
        <button
          onClick={() => setActiveSection("research")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeSection === "research"
              ? "bg-background shadow text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <FileText className="h-4 w-4" />
          Research
        </button>
        <button
          onClick={() => setActiveSection("tasks")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeSection === "tasks"
              ? "bg-background shadow text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <CheckSquare className="h-4 w-4" />
          Tasks ({tasks.length})
        </button>
      </div>

      {activeSection === "research" ? (
        <ResearchLibrary
          projectId={projectId}
          onSelectArtifact={setSelectedArtifact}
        />
      ) : (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-accent" />
              Project Tasks
            </h2>
            <p className="text-sm text-muted-foreground">
              Tasks created from roadmap suggestions
            </p>
          </div>

          {tasksLoading ? (
            <Card>
              <CardContent className="py-8 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin" />
              </CardContent>
            </Card>
          ) : tasks.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <CheckSquare className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground text-sm">
                  No tasks yet. Create from roadmap suggestions.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => (
                <Card key={task.id} className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Checkbox checked={task.status === "completed"} disabled />
                      <span
                        className={`text-sm ${
                          task.status === "completed" ? "line-through text-muted-foreground" : ""
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                    <Badge className={priorityColors[task.priority]}>{task.priority}</Badge>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
