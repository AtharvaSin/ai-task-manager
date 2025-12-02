import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  ArrowLeft,
  MessageSquare,
  FileText,
  Map,
  CheckSquare,
  Send,
  Sparkles,
  RefreshCw,
  Loader2,
  BookOpen,
  AlertTriangle,
  Target,
  ChevronDown,
  ChevronRight,
  Plus,
  Check,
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

import {
  projectService,
  type Project,
  type ChatMessage,
  type ResearchReport,
  type Roadmap,
  type Phase,
  type TaskSuggestion,
} from "@/services";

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
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("chat");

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
                <Badge
                  variant="outline"
                  className={statusColors[project.status]}
                >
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

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-flex">
          <TabsTrigger value="chat" className="gap-2">
            <MessageSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Chat</span>
          </TabsTrigger>
          <TabsTrigger value="research" className="gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Research</span>
          </TabsTrigger>
          <TabsTrigger value="roadmap" className="gap-2">
            <Map className="h-4 w-4" />
            <span className="hidden sm:inline">Roadmap</span>
          </TabsTrigger>
          <TabsTrigger value="tasks" className="gap-2">
            <CheckSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Tasks</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="mt-6">
          <ChatTab projectId={id} project={project} />
        </TabsContent>

        <TabsContent value="research" className="mt-6">
          <ResearchTab projectId={id} project={project} />
        </TabsContent>

        <TabsContent value="roadmap" className="mt-6">
          <RoadmapTab projectId={id} project={project} />
        </TabsContent>

        <TabsContent value="tasks" className="mt-6">
          <TasksTab projectId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// =============================================================================
// Chat Tab
// =============================================================================

function ChatTab({ projectId, project }: { projectId: number; project: Project }) {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");

  // Fetch chat history
  const { data: chatHistory, isLoading } = useQuery({
    queryKey: ["project-chat", projectId],
    queryFn: () => projectService.getChatHistory(projectId),
  });

  // Send message mutation
  const sendMutation = useMutation({
    mutationFn: (content: string) => projectService.sendMessage(projectId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-chat", projectId] });
      setMessage("");
    },
    onError: (error: AxiosError) => {
      // Handle timeout errors
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        toast.error("Request timed out. Please try again with a shorter message.");
        return;
      }
      toast.error(`Failed to send message: ${error.message}`);
    },
  });

  const handleSend = () => {
    if (!message.trim()) return;
    sendMutation.mutate(message);
  };

  const messages = chatHistory?.messages || [];

  return (
    <div className="space-y-4">
      <AICard showBadge>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            AI Chat
          </CardTitle>
          <CardDescription>
            Discuss your project with Zephyr AI to build context and understanding
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Messages */}
          <ScrollArea className="h-[400px] pr-4 mb-4">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Sparkles className="h-8 w-8 mx-auto mb-2 text-accent" />
                <p>Start a conversation about your project!</p>
                <p className="text-sm mt-1">
                  Ask questions, share ideas, or get suggestions.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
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

          {/* Input */}
          <div className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about your project..."
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={sendMutation.isPending}
            />
            <Button
              onClick={handleSend}
              disabled={!message.trim() || sendMutation.isPending}
              variant="ai"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </AICard>
    </div>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <div className="bg-muted text-muted-foreground text-sm px-4 py-2 rounded-lg max-w-[80%]">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-lg px-4 py-2 ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground"
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
        <p className="text-xs opacity-70 mt-1">
          {new Date(message.created_at).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}

// =============================================================================
// Research Tab
// =============================================================================

function ResearchTab({ projectId, project }: { projectId: number; project: Project }) {
  const queryClient = useQueryClient();

  // Fetch research report
  const { data: reportData, isLoading } = useQuery({
    queryKey: ["project-research", projectId],
    queryFn: () => projectService.getResearchReport(projectId),
  });

  // Generate mutation
  const generateMutation = useMutation({
    mutationFn: () => projectService.generateResearchReport(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-research", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      toast.success("Research report generated!");
    },
    onError: (error: AxiosError) => {
      // Handle timeout errors
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        toast.error("Request timed out. The AI is still processing. Please wait and refresh.");
        return;
      }
      toast.error(`Failed to generate report: ${error.message}`);
    },
  });

  const report = reportData?.report;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-accent" />
            Research Report
          </h2>
          <p className="text-sm text-muted-foreground">
            AI-generated insights based on your project discussion
          </p>
        </div>
        <Button
          variant="ai"
          onClick={() => generateMutation.mutate()}
          disabled={generateMutation.isPending}
        >
          {generateMutation.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          {report ? "Regenerate" : "Generate Report"}
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-8">
            <div className="flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </CardContent>
        </Card>
      ) : !report ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No research report yet</h3>
            <p className="text-muted-foreground mb-4">
              Chat with AI first to build context, then generate a report
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {/* Executive Summary */}
          <AICard>
            <CardHeader>
              <CardTitle className="text-lg">Executive Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{report.executive_summary}</p>
            </CardContent>
          </AICard>

          {/* Key Concepts */}
          {report.key_concepts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Key Concepts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {report.key_concepts.map((concept, i) => (
                    <div key={i} className="border-l-2 border-accent pl-4">
                      <h4 className="font-semibold">{concept.term}</h4>
                      <p className="text-sm text-muted-foreground">
                        {concept.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Prerequisites & Related Topics */}
          <div className="grid md:grid-cols-2 gap-4">
            {report.prerequisites.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Prerequisites</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc list-inside space-y-1">
                    {report.prerequisites.map((p, i) => (
                      <li key={i} className="text-sm">{p}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {report.related_topics.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Related Topics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {report.related_topics.map((topic, i) => (
                      <Badge key={i} variant="secondary">{topic}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Challenges */}
          {report.challenges.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Potential Challenges
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {report.challenges.map((c, i) => (
                    <div key={i} className="p-3 bg-secondary rounded-lg">
                      <p className="font-medium">{c.challenge}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        <span className="font-medium">Mitigation:</span> {c.mitigation}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Success Metrics */}
          {report.success_metrics.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Success Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {report.success_metrics.map((metric, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-500 mt-0.5" />
                      <span className="text-sm">{metric}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// Roadmap Tab
// =============================================================================

function RoadmapTab({ projectId, project }: { projectId: number; project: Project }) {
  const queryClient = useQueryClient();
  const [expandedPhases, setExpandedPhases] = useState<Set<number>>(new Set([0]));

  // Fetch roadmap
  const { data: roadmap, isLoading, error } = useQuery({
    queryKey: ["project-roadmap", projectId],
    queryFn: () => projectService.getRoadmap(projectId),
    retry: false,
  });

  // Generate mutation
  const generateMutation = useMutation({
    mutationFn: (regenerate: boolean) => projectService.generateRoadmap(projectId, regenerate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-roadmap", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      toast.success("Roadmap generated!");
    },
    onError: (error: AxiosError) => {
      // Handle 409 Conflict - roadmap already exists
      if (error.response?.status === 409) {
        // Refresh the roadmap data since it exists on the server
        queryClient.invalidateQueries({ queryKey: ["project-roadmap", projectId] });
        toast.info("Roadmap already exists. Refreshing...");
        return;
      }
      // Handle timeout errors
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        toast.error("Request timed out. The AI is still processing. Please wait and refresh.");
        return;
      }
      toast.error(`Failed to generate roadmap: ${error.message}`);
    },
  });

  const togglePhase = (index: number) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedPhases(newExpanded);
  };

  const hasRoadmap = roadmap && roadmap.phases.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Map className="h-5 w-5 text-accent" />
            Execution Roadmap
          </h2>
          <p className="text-sm text-muted-foreground">
            AI-generated plan with phases, milestones, and tasks
          </p>
        </div>
        <Button
          variant="ai"
          onClick={() => generateMutation.mutate(hasRoadmap)}
          disabled={generateMutation.isPending}
        >
          {generateMutation.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 mr-2" />
          )}
          {hasRoadmap ? "Regenerate" : "Generate Roadmap"}
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-8">
            <div className="flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </CardContent>
        </Card>
      ) : !hasRoadmap ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Map className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No roadmap yet</h3>
            <p className="text-muted-foreground mb-4">
              Generate a roadmap to see phases, milestones, and suggested tasks
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Timeline */}
          <div className="relative">
            {roadmap.phases.map((phase, index) => (
              <PhaseCard
                key={index}
                phase={phase}
                index={index}
                isExpanded={expandedPhases.has(index)}
                onToggle={() => togglePhase(index)}
                isLast={index === roadmap.phases.length - 1}
                projectId={projectId}
              />
            ))}
          </div>

          {/* Risks */}
          {roadmap.risks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Identified Risks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {roadmap.risks.map((risk, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-secondary rounded-lg">
                      <Badge
                        variant={
                          risk.impact === "high"
                            ? "destructive"
                            : risk.impact === "medium"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {risk.impact}
                      </Badge>
                      <div>
                        <p className="font-medium">{risk.risk}</p>
                        <p className="text-sm text-muted-foreground">{risk.mitigation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          {roadmap.recommendations && (
            <AICard>
              <CardHeader>
                <CardTitle className="text-lg">Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{roadmap.recommendations}</p>
              </CardContent>
            </AICard>
          )}
        </div>
      )}
    </div>
  );
}

function PhaseCard({
  phase,
  index,
  isExpanded,
  onToggle,
  isLast,
  projectId,
}: {
  phase: Phase;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  isLast: boolean;
  projectId: number;
}) {
  return (
    <div className="relative pl-8">
      {/* Timeline connector */}
      {!isLast && (
        <div className="absolute left-3 top-8 bottom-0 w-0.5 bg-border" />
      )}

      {/* Phase dot */}
      <div className="absolute left-0 top-3 h-6 w-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
        {index + 1}
      </div>

      <Card className="mb-4">
        <CardHeader
          className="cursor-pointer"
          onClick={onToggle}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{phase.name}</CardTitle>
            {isExpanded ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </div>
          {phase.description && (
            <CardDescription>{phase.description}</CardDescription>
          )}
        </CardHeader>

        {isExpanded && (
          <CardContent>
            <div className="space-y-4">
              {phase.milestones.map((milestone, mIndex) => (
                <MilestoneItem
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
    </div>
  );
}

function MilestoneItem({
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

  // Create tasks mutation
  const createMutation = useMutation({
    mutationFn: (tasks: TaskSuggestion[]) =>
      projectService.createTasksFromSuggestions(projectId, tasks),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
      toast.success(`Created ${data.created_count} tasks!`);
      setSelectedTasks(new Set());
    },
    onError: (error: Error) => {
      toast.error(`Failed to create tasks: ${error.message}`);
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
      .map((t) => ({
        ...t,
        phase_name: phaseName,
        milestone_name: milestone.name,
      }));
    createMutation.mutate(tasks);
  };

  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-semibold">{milestone.name}</h4>
          {milestone.description && (
            <p className="text-sm text-muted-foreground">{milestone.description}</p>
          )}
        </div>
        <Badge variant="outline">{milestone.estimated_effort}</Badge>
      </div>

      {milestone.suggested_tasks.length > 0 && (
        <div className="mt-3 space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Suggested Tasks:</p>
          {milestone.suggested_tasks.map((task, tIndex) => (
            <div
              key={tIndex}
              className="flex items-start gap-2 p-2 bg-secondary/50 rounded"
            >
              <Checkbox
                checked={selectedTasks.has(tIndex)}
                onCheckedChange={() => toggleTask(tIndex)}
              />
              <div className="flex-1">
                <p className="text-sm font-medium">{task.title}</p>
                {task.description && (
                  <p className="text-xs text-muted-foreground">{task.description}</p>
                )}
                <div className="flex gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs">
                    {task.priority}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {task.effort}
                  </Badge>
                </div>
              </div>
            </div>
          ))}

          {selectedTasks.size > 0 && (
            <Button
              size="sm"
              variant="ai"
              onClick={createSelectedTasks}
              disabled={createMutation.isPending}
              className="mt-2"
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
// Tasks Tab
// =============================================================================

function TasksTab({ projectId }: { projectId: number }) {
  // Fetch project tasks
  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["project-tasks", projectId],
    queryFn: () => projectService.getProjectTasks(projectId),
  });

  const priorityColors: Record<string, string> = {
    low: "bg-green-500/10 text-green-600",
    medium: "bg-yellow-500/10 text-yellow-600",
    high: "bg-orange-500/10 text-orange-600",
    urgent: "bg-red-500/10 text-red-600",
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-accent" />
          Project Tasks
        </h2>
        <p className="text-sm text-muted-foreground">
          Tasks linked to this project from the roadmap
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-8">
            <div className="flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </CardContent>
        </Card>
      ) : tasks.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <CheckSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No tasks yet</h3>
            <p className="text-muted-foreground">
              Generate a roadmap and create tasks from suggestions
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <Card key={task.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={task.status === "completed"}
                    disabled
                  />
                  <div>
                    <p
                      className={`font-medium ${
                        task.status === "completed"
                          ? "line-through text-muted-foreground"
                          : ""
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>
                <Badge className={priorityColors[task.priority]}>
                  {task.priority}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
