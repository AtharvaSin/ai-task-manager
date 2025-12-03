import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  FileText,
  Plus,
  Loader2,
  Sparkles,
  Users,
  TrendingUp,
  Code,
  Trash2,
  ExternalLink,
  Filter,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { useAIOperation } from "@/hooks/useAIOperation";
import {
  projectService,
  type ResearchArtifact,
  type ResearchType,
  type ResearchStatus,
} from "@/services";

interface ResearchLibraryProps {
  projectId: number;
  onSelectArtifact: (artifact: ResearchArtifact) => void;
}

const typeIcons: Record<ResearchType, React.ReactNode> = {
  general: <FileText className="h-4 w-4" />,
  competitor: <Users className="h-4 w-4" />,
  market: <TrendingUp className="h-4 w-4" />,
  technical: <Code className="h-4 w-4" />,
};

const typeLabels: Record<ResearchType, string> = {
  general: "General Research",
  competitor: "Competitor Analysis",
  market: "Market Research",
  technical: "Technical Analysis",
};

const typeColors: Record<ResearchType, string> = {
  general: "bg-blue-500/10 text-blue-600 border-blue-200",
  competitor: "bg-purple-500/10 text-purple-600 border-purple-200",
  market: "bg-green-500/10 text-green-600 border-green-200",
  technical: "bg-orange-500/10 text-orange-600 border-orange-200",
};

const statusColors: Record<ResearchStatus, string> = {
  draft: "bg-gray-500/10 text-gray-600",
  generating: "bg-yellow-500/10 text-yellow-600",
  completed: "bg-green-500/10 text-green-600",
  archived: "bg-gray-400/10 text-gray-400",
};

export function ResearchLibrary({ projectId, onSelectArtifact }: ResearchLibraryProps) {
  const queryClient = useQueryClient();
  const [typeFilter, setTypeFilter] = useState<ResearchType | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // Fetch artifacts
  const { data: artifactsData, isLoading } = useQuery({
    queryKey: ["research-artifacts", projectId, typeFilter],
    queryFn: () => projectService.listResearchArtifacts(projectId, typeFilter),
  });

  // Generate artifact mutation
  const generateMutation = useAIOperation({
    type: "generate-research-artifact" as any,
    message: "Generating research...",
    mutationFn: (type: ResearchType) =>
      projectService.generateResearchArtifact(projectId, { type }),
    onSuccess: (artifact) => {
      queryClient.invalidateQueries({ queryKey: ["research-artifacts", projectId] });
      toast.success(`${typeLabels[artifact.type]} generated!`);
      onSelectArtifact(artifact);
    },
    onError: (error: AxiosError) => {
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        toast.error("Request timed out. Please try again.");
        return;
      }
      toast.error(`Failed to generate research: ${error.message}`);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (artifactId: string) =>
      projectService.deleteResearchArtifact(projectId, artifactId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["research-artifacts", projectId] });
      toast.success("Research deleted");
      setDeleteTarget(null);
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete: ${error.message}`);
    },
  });

  const artifacts = artifactsData?.artifacts || [];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            Research Library
          </h2>
          <p className="text-sm text-muted-foreground">
            Build your knowledge base with multiple research reports
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                {typeFilter ? typeLabels[typeFilter] : "All Types"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by Type</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setTypeFilter(undefined)}>
                All Types
              </DropdownMenuItem>
              {(Object.keys(typeLabels) as ResearchType[]).map((type) => (
                <DropdownMenuItem key={type} onClick={() => setTypeFilter(type)}>
                  {typeIcons[type]}
                  <span className="ml-2">{typeLabels[type]}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* New research dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ai" disabled={generateMutation.isPending}>
                {generateMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4 mr-2" />
                )}
                New Research
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Select Research Type</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {(Object.keys(typeLabels) as ResearchType[]).map((type) => (
                <DropdownMenuItem
                  key={type}
                  onClick={() => generateMutation.mutate(type)}
                  disabled={generateMutation.isPending}
                >
                  {typeIcons[type]}
                  <span className="ml-2">{typeLabels[type]}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <Card>
          <CardContent className="py-8">
            <div className="flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </CardContent>
        </Card>
      ) : artifacts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No research yet</h3>
            <p className="text-muted-foreground mb-4">
              Start building your project knowledge base by creating research reports
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ai">
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Research
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {(Object.keys(typeLabels) as ResearchType[]).map((type) => (
                  <DropdownMenuItem
                    key={type}
                    onClick={() => generateMutation.mutate(type)}
                  >
                    {typeIcons[type]}
                    <span className="ml-2">{typeLabels[type]}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {artifacts.map((artifact) => (
            <Card
              key={artifact.id}
              className="cursor-pointer hover:border-accent transition-colors"
              onClick={() => onSelectArtifact(artifact)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${typeColors[artifact.type]}`}>
                      {typeIcons[artifact.type]}
                    </div>
                    <div>
                      <CardTitle className="text-base">{artifact.title}</CardTitle>
                      <CardDescription className="text-xs">
                        {new Date(artifact.created_at).toLocaleDateString()}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge variant="outline" className={statusColors[artifact.status]}>
                      {artifact.status}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(artifact.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {(artifact.content as any)?.executive_summary || "No summary available"}
                </p>
                {artifact.roadmap_references.length > 0 && (
                  <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                    <ExternalLink className="h-3 w-3" />
                    <span>
                      Linked to {artifact.roadmap_references.length} roadmap element
                      {artifact.roadmap_references.length > 1 ? "s" : ""}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Research?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the research
              artifact and remove any roadmap links.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
