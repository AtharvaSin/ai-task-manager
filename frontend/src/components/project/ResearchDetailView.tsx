import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  FileText,
  AlertTriangle,
  Check,
  Users,
  TrendingUp,
  Code,
  ExternalLink,
  Link2,
  Download,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AICard } from "@/components/ui/ai-card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

import {
  projectService,
  type ResearchArtifact,
  type ResearchType,
  type Roadmap,
} from "@/services";

interface ResearchDetailViewProps {
  projectId: number;
  artifact: ResearchArtifact;
  roadmap?: Roadmap;
  onBack: () => void;
}

const typeIcons: Record<ResearchType, React.ReactNode> = {
  general: <FileText className="h-5 w-5" />,
  competitor: <Users className="h-5 w-5" />,
  market: <TrendingUp className="h-5 w-5" />,
  technical: <Code className="h-5 w-5" />,
};

const typeLabels: Record<ResearchType, string> = {
  general: "General Research",
  competitor: "Competitor Analysis",
  market: "Market Research",
  technical: "Technical Analysis",
};

const typeColors: Record<ResearchType, string> = {
  general: "bg-blue-500/10 text-blue-600",
  competitor: "bg-purple-500/10 text-purple-600",
  market: "bg-green-500/10 text-green-600",
  technical: "bg-orange-500/10 text-orange-600",
};

export function ResearchDetailView({
  projectId,
  artifact,
  roadmap,
  onBack,
}: ResearchDetailViewProps) {
  const queryClient = useQueryClient();
  const content = artifact.content as Record<string, any>;
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [selectedPhase, setSelectedPhase] = useState<string>("");
  const [selectedMilestone, setSelectedMilestone] = useState<string>("");

  // Link to roadmap mutation
  const linkMutation = useMutation({
    mutationFn: () =>
      projectService.linkResearchToRoadmap(projectId, artifact.id, {
        phase_name: selectedPhase,
        milestone_name: selectedMilestone || undefined,
        link_type: "informed_by",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["research-artifacts", projectId] });
      toast.success("Research linked to roadmap!");
      setLinkDialogOpen(false);
    },
    onError: (error: Error) => {
      toast.error(`Failed to link: ${error.message}`);
    },
  });

  // Export to markdown
  const handleExportMarkdown = () => {
    const markdown = generateMarkdown(artifact);
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${artifact.title.replace(/\s+/g, "-").toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Exported to Markdown!");
  };

  const phases = roadmap?.phases || [];
  const selectedPhaseData = phases.find((p) => p.name === selectedPhase);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-lg ${typeColors[artifact.type]}`}>
              {typeIcons[artifact.type]}
            </div>
            <div>
              <h2 className="text-xl font-semibold">{artifact.title}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline">{typeLabels[artifact.type]}</Badge>
                <span className="text-sm text-muted-foreground">
                  v{artifact.version} • {new Date(artifact.updated_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {roadmap && (
            <Button variant="outline" onClick={() => setLinkDialogOpen(true)}>
              <Link2 className="h-4 w-4 mr-2" />
              Link to Roadmap
            </Button>
          )}
          <Button variant="outline" onClick={handleExportMarkdown}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Existing Links */}
      {artifact.roadmap_references.length > 0 && (
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ExternalLink className="h-4 w-4" />
              Roadmap Links
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2">
            <div className="flex flex-wrap gap-2">
              {artifact.roadmap_references.map((ref, i) => (
                <Badge key={i} variant="secondary">
                  {ref.phase_name}
                  {ref.milestone_name && ` → ${ref.milestone_name}`}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Content */}
      <ScrollArea className="h-[calc(100vh-280px)]">
        <div className="grid gap-4 pr-4">
          {/* Executive Summary */}
          <AICard>
            <CardHeader>
              <CardTitle className="text-lg">Executive Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{content.executive_summary}</p>
            </CardContent>
          </AICard>

          {/* Type-specific content */}
          {artifact.type === "competitor" && content.competitors && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5 text-purple-500" />
                  Competitors
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {content.competitors.map((comp: any, i: number) => (
                    <div key={i} className="p-4 bg-secondary/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{comp.name}</h4>
                        <Badge variant="outline">{comp.market_position}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {comp.description}
                      </p>
                      <div className="grid md:grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="font-medium text-green-600">Strengths:</span>
                          <ul className="list-disc list-inside">
                            {comp.strengths?.map((s: string, j: number) => (
                              <li key={j}>{s}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <span className="font-medium text-red-600">Weaknesses:</span>
                          <ul className="list-disc list-inside">
                            {comp.weaknesses?.map((w: string, j: number) => (
                              <li key={j}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {artifact.type === "market" && content.target_segments && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Target Segments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {content.target_segments.map((seg: any, i: number) => (
                    <div key={i} className="p-3 bg-secondary/50 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold">{seg.name}</h4>
                        <Badge variant="outline">{seg.size}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {seg.description}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {seg.needs?.map((need: string, j: number) => (
                          <Badge key={j} variant="secondary" className="text-xs">
                            {need}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {artifact.type === "technical" && content.technology_stack && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Code className="h-5 w-5 text-orange-500" />
                  Technology Stack
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {content.technology_stack.map((tech: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg"
                    >
                      <Badge variant="outline">{tech.category}</Badge>
                      <div>
                        <span className="font-medium">{tech.technology}</span>
                        <p className="text-sm text-muted-foreground">{tech.rationale}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Key Concepts */}
          {content.key_concepts?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Key Concepts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {content.key_concepts.map((concept: any, i: number) => (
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

          {/* Challenges */}
          {content.challenges?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Challenges
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {content.challenges.map((c: any, i: number) => (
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
          {content.success_metrics?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Success Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {content.success_metrics.map((metric: string, i: number) => (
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
      </ScrollArea>

      {/* Link to Roadmap Dialog */}
      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Link Research to Roadmap</DialogTitle>
            <DialogDescription>
              Connect this research to a roadmap phase or milestone for traceability.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Phase</Label>
              <Select value={selectedPhase} onValueChange={setSelectedPhase}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a phase" />
                </SelectTrigger>
                <SelectContent>
                  {phases.map((phase) => (
                    <SelectItem key={phase.name} value={phase.name}>
                      {phase.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedPhaseData && selectedPhaseData.milestones.length > 0 && (
              <div className="space-y-2">
                <Label>Milestone (Optional)</Label>
                <Select value={selectedMilestone} onValueChange={setSelectedMilestone}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a milestone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No specific milestone</SelectItem>
                    {selectedPhaseData.milestones.map((m) => (
                      <SelectItem key={m.name} value={m.name}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setLinkDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => linkMutation.mutate()}
              disabled={!selectedPhase || linkMutation.isPending}
            >
              {linkMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Link2 className="h-4 w-4 mr-2" />
              )}
              Link Research
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Helper function to generate markdown export
function generateMarkdown(artifact: ResearchArtifact): string {
  const content = artifact.content as Record<string, any>;
  let md = `# ${artifact.title}\n\n`;
  md += `**Type:** ${artifact.type}\n`;
  md += `**Generated:** ${new Date(artifact.created_at).toLocaleDateString()}\n`;
  md += `**Version:** ${artifact.version}\n\n`;

  if (content.executive_summary) {
    md += `## Executive Summary\n\n${content.executive_summary}\n\n`;
  }

  if (content.key_concepts?.length > 0) {
    md += `## Key Concepts\n\n`;
    content.key_concepts.forEach((c: any) => {
      md += `### ${c.term}\n${c.explanation}\n\n`;
    });
  }

  if (content.challenges?.length > 0) {
    md += `## Challenges\n\n`;
    content.challenges.forEach((c: any) => {
      md += `**${c.challenge}**\n- Mitigation: ${c.mitigation}\n\n`;
    });
  }

  if (content.success_metrics?.length > 0) {
    md += `## Success Metrics\n\n`;
    content.success_metrics.forEach((m: string) => {
      md += `- ${m}\n`;
    });
  }

  return md;
}
