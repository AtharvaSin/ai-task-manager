import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Folder,
  Archive,
  Trash2,
  MoreHorizontal,
  Sparkles,
  Briefcase,
  Target,
  Clock,
  CheckCircle2,
  PauseCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { projectService, type ProjectListItem, type ProjectStatus, type ProjectCreate } from "@/services";

// Status configuration
const statusConfig: Record<
  ProjectStatus,
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  ideation: { label: "Ideation", icon: Sparkles, color: "bg-violet-500" },
  planning: { label: "Planning", icon: Target, color: "bg-blue-500" },
  in_progress: { label: "In Progress", icon: Clock, color: "bg-yellow-500" },
  on_hold: { label: "On Hold", icon: PauseCircle, color: "bg-gray-500" },
  completed: { label: "Completed", icon: CheckCircle2, color: "bg-green-500" },
  archived: { label: "Archived", icon: Archive, color: "bg-gray-400" },
};

// Color palette for projects
const projectColors = [
  "#7C3AED", // Violet (default)
  "#3B82F6", // Blue
  "#10B981", // Emerald
  "#F59E0B", // Amber
  "#EF4444", // Red
  "#EC4899", // Pink
  "#6366F1", // Indigo
  "#14B8A6", // Teal
];

// Form schema
const projectCreateSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  description: z.string().nullable().optional(),
  goals: z.string().nullable().optional(),
  color: z.string().default("#7C3AED"),
});

type ProjectCreateFormData = z.infer<typeof projectCreateSchema>;

export function ProjectsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "archived">("active");

  // Form
  const form = useForm<ProjectCreateFormData>({
    resolver: zodResolver(projectCreateSchema),
    defaultValues: {
      name: "",
      description: null,
      goals: null,
      color: "#7C3AED",
    },
  });

  // Query projects
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["projects", statusFilter],
    queryFn: () => projectService.list(undefined, statusFilter === "archived"),
  });

  // Filter projects based on tab
  const filteredProjects = projects.filter((p) => {
    if (statusFilter === "archived") return p.status === "archived";
    if (statusFilter === "active") return p.status !== "archived";
    return true;
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: ProjectCreate) => projectService.create(data),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project created!");
      setIsCreateOpen(false);
      form.reset();
      // Navigate to the new project
      navigate(`/app/projects/${project.id}`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to create project: ${error.message}`);
    },
  });

  // Archive mutation
  const archiveMutation = useMutation({
    mutationFn: (id: number) => projectService.delete(id, false),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project archived");
    },
    onError: (error: Error) => {
      toast.error(`Failed to archive project: ${error.message}`);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => projectService.delete(id, true),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project deleted");
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete project: ${error.message}`);
    },
  });

  const onSubmit = (data: ProjectCreateFormData) => {
    createMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Briefcase className="h-8 w-8 text-accent" />
            Project Hub
          </h1>
          <p className="text-muted-foreground mt-1">
            Organize your ideas, plan with AI, and track progress
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button variant="ai" className="gap-2">
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-accent" />
                  Create New Project
                </DialogTitle>
                <DialogDescription>
                  Start with a name and goals. AI will help you build context and plan.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Project Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Learn Machine Learning"
                    {...form.register("name")}
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="What is this project about?"
                    rows={2}
                    {...form.register("description")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="goals">Goals (optional)</Label>
                  <Textarea
                    id="goals"
                    placeholder="What do you want to achieve?"
                    rows={2}
                    {...form.register("goals")}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Project Color</Label>
                  <div className="flex gap-2">
                    {projectColors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => form.setValue("color", color)}
                        className={`h-8 w-8 rounded-full transition-all ${
                          form.watch("color") === color
                            ? "ring-2 ring-offset-2 ring-primary scale-110"
                            : "hover:scale-105"
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="ai"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? "Creating..." : "Create Project"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs for filtering */}
      <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
        <TabsList>
          <TabsTrigger value="active">Active Projects</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Projects Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-secondary rounded w-3/4" />
                <div className="h-4 bg-secondary rounded w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <div className="h-4 bg-secondary rounded w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Folder className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No projects yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first project to get started with AI-powered planning
            </p>
            <Button variant="ai" onClick={() => setIsCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Project
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={() => navigate(`/app/projects/${project.id}`)}
              onArchive={() => archiveMutation.mutate(project.id)}
              onDelete={() => deleteMutation.mutate(project.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Project Card Component
function ProjectCard({
  project,
  onOpen,
  onArchive,
  onDelete,
}: {
  project: ProjectListItem;
  onOpen: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  const status = statusConfig[project.status];
  const StatusIcon = status.icon;

  return (
    <Card
      className="group cursor-pointer transition-all duration-150 hover:shadow-md hover:border-primary/50"
      onClick={onOpen}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: project.color + "20" }}
            >
              <Folder className="h-5 w-5" style={{ color: project.color }} />
            </div>
            <div>
              <CardTitle className="text-lg">{project.name}</CardTitle>
              <Badge
                variant="secondary"
                className="mt-1 text-xs gap-1"
              >
                <StatusIcon className="h-3 w-3" />
                {status.label}
              </Badge>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onOpen(); }}>
                Open Project
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {project.status !== "archived" ? (
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onArchive(); }}>
                  <Archive className="h-4 w-4 mr-2" />
                  Archive
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={(e) => { e.stopPropagation(); onDelete(); }}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Permanently
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent>
        {project.description ? (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {project.description}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground italic">No description</p>
        )}

        <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          Updated {new Date(project.updated_at).toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
}
