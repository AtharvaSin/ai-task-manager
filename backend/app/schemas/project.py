"""Pydantic schemas for Project Intelligence feature."""

from datetime import datetime
from enum import Enum
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.project import ProjectStatus
from app.models.project_chat import MessageRole


# =============================================================================
# Research Artifact Enums
# =============================================================================

class ResearchType(str, Enum):
    """Type of research artifact."""
    GENERAL = "general"
    COMPETITOR = "competitor"
    MARKET = "market"
    TECHNICAL = "technical"


class ResearchStatus(str, Enum):
    """Status of a research artifact."""
    DRAFT = "draft"
    GENERATING = "generating"
    COMPLETED = "completed"
    ARCHIVED = "archived"


# =============================================================================
# Project Schemas
# =============================================================================

class ProjectBase(BaseModel):
    """Base schema for Project with common fields."""

    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    goals: Optional[str] = None
    status: ProjectStatus = ProjectStatus.IDEATION
    color: str = Field(default="#7C3AED", pattern=r"^#[0-9A-Fa-f]{6}$")
    icon: str = Field(default="folder", max_length=50)


class ProjectCreate(ProjectBase):
    """Schema for creating a new project."""

    pass


class ProjectUpdate(BaseModel):
    """Schema for updating an existing project."""

    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    goals: Optional[str] = None
    status: Optional[ProjectStatus] = None
    color: Optional[str] = Field(None, pattern=r"^#[0-9A-Fa-f]{6}$")
    icon: Optional[str] = Field(None, max_length=50)


class ProjectRead(ProjectBase):
    """Schema for reading a project."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: UUID
    ai_context_summary: Optional[str] = None
    research_report: Optional[dict[str, Any] | list[dict[str, Any]]] = None
    created_at: datetime
    updated_at: datetime


class ProjectListRead(BaseModel):
    """Simplified schema for project list view."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: Optional[str] = None
    status: ProjectStatus
    color: str
    icon: str
    created_at: datetime
    updated_at: datetime


# =============================================================================
# Project Chat Schemas
# =============================================================================

class ChatMessageBase(BaseModel):
    """Base schema for chat messages."""

    role: MessageRole
    content: str = Field(..., min_length=1)


class ChatMessageCreate(BaseModel):
    """Schema for sending a chat message (user only)."""

    content: str = Field(..., min_length=1)


class ChatMessageRead(ChatMessageBase):
    """Schema for reading a chat message."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    is_condensed: bool = False
    created_at: datetime


class ChatResponse(BaseModel):
    """Response schema for chat endpoint with AI response."""

    user_message: ChatMessageRead
    assistant_message: ChatMessageRead


class ChatCommandResultRead(BaseModel):
    """Command result included in enhanced chat response."""

    status: str  # "pending", "executed", "no_command"
    command_id: Optional[str] = None
    command_type: Optional[str] = None
    confidence: Optional[float] = None
    preview_text: Optional[str] = None
    preview_data: Optional[dict[str, Any]] = None


class EnhancedChatResponse(BaseModel):
    """Enhanced chat response that may include command detection result."""

    user_message: ChatMessageRead
    assistant_message: ChatMessageRead
    command_result: Optional[ChatCommandResultRead] = None


class CommandConfirmRequest(BaseModel):
    """Request to confirm, edit, or cancel a pending command."""

    command_id: str
    action: str = Field(..., pattern="^(confirm|edit|cancel)$")
    modifications: Optional[dict[str, Any]] = None
    link_to_project: Optional[bool] = None  # For meeting confirmation


class CommandConfirmResponse(BaseModel):
    """Response from command confirmation."""

    success: bool
    command_type: Optional[str] = None
    created_entity_id: Optional[int] = None
    created_entity_type: Optional[str] = None
    message: str
    error: Optional[str] = None


class ChatHistoryRead(BaseModel):
    """Schema for reading full chat history."""

    messages: list[ChatMessageRead]
    condensed_count: int = 0  # Number of messages that have been condensed


# =============================================================================
# Research Report Schemas
# =============================================================================

class KeyConcept(BaseModel):
    """A key concept with term and explanation."""

    term: str
    explanation: str


class Challenge(BaseModel):
    """A potential challenge with mitigation strategy."""

    challenge: str
    mitigation: str


class Resource(BaseModel):
    """A recommended resource type."""

    type: str
    description: str


class ResearchReport(BaseModel):
    """Schema for AI-generated research report."""

    executive_summary: str
    key_concepts: list[KeyConcept] = []
    prerequisites: list[str] = []
    related_topics: list[str] = []
    challenges: list[Challenge] = []
    resources: list[Resource] = []
    success_metrics: list[str] = []


class ResearchReportRead(BaseModel):
    """Schema for reading research report from project."""

    model_config = ConfigDict(from_attributes=True)

    project_id: int
    report: Optional[ResearchReport] = None
    generated_at: Optional[datetime] = None


# =============================================================================
# Research Artifact Schemas (Multi-Report Support)
# =============================================================================

class RoadmapReference(BaseModel):
    """Reference linking a research artifact to a roadmap element."""

    phase_name: str
    milestone_name: Optional[str] = None
    link_type: str = "informed_by"  # informed_by, supports, validates
    created_at: datetime = Field(default_factory=datetime.now)


class ResearchArtifactContent(BaseModel):
    """Content structure for a research artifact (type-agnostic base)."""

    executive_summary: str = ""
    key_concepts: list[KeyConcept] = []
    prerequisites: list[str] = []
    related_topics: list[str] = []
    challenges: list[Challenge] = []
    resources: list[Resource] = []
    success_metrics: list[str] = []
    # Type-specific fields (optional)
    competitors: Optional[list[dict[str, Any]]] = None  # For competitor analysis
    market_segments: Optional[list[dict[str, Any]]] = None  # For market research
    tech_stack: Optional[list[dict[str, Any]]] = None  # For technical analysis


class ResearchArtifactCreate(BaseModel):
    """Schema for creating a new research artifact."""

    title: Optional[str] = None  # AI generates if not provided
    type: ResearchType = ResearchType.GENERAL
    focus_areas: Optional[list[str]] = None  # Guide AI generation


class ResearchArtifactUpdate(BaseModel):
    """Schema for updating a research artifact."""

    title: Optional[str] = None
    status: Optional[ResearchStatus] = None
    content: Optional[dict[str, Any]] = None


class ResearchArtifact(BaseModel):
    """Full research artifact schema."""

    id: str  # UUID string
    title: str
    type: ResearchType
    status: ResearchStatus
    content: dict[str, Any]
    roadmap_references: list[RoadmapReference] = []
    created_at: datetime
    updated_at: datetime
    version: int = 1


class ResearchArtifactRead(ResearchArtifact):
    """Schema for reading a research artifact (same as base)."""
    pass


class ResearchArtifactListRead(BaseModel):
    """Schema for listing research artifacts."""

    artifacts: list[ResearchArtifact]
    total: int


class ResearchLinkRequest(BaseModel):
    """Request to link a research artifact to a roadmap element."""

    phase_name: str
    milestone_name: Optional[str] = None
    link_type: str = "informed_by"
    insights_used: Optional[list[str]] = None  # Specific insights being linked


# =============================================================================
# Roadmap Schemas
# =============================================================================

class SuggestedTask(BaseModel):
    """A task suggested by AI for a milestone."""

    title: str
    description: Optional[str] = None
    effort: str = Field(default="medium", pattern=r"^(small|medium|large)$")
    priority: str = Field(default="medium", pattern=r"^(low|medium|high|urgent)$")


class Milestone(BaseModel):
    """A milestone within a roadmap phase."""

    name: str
    description: Optional[str] = None
    suggested_tasks: list[SuggestedTask] = []
    estimated_effort: str = Field(default="medium", pattern=r"^(small|medium|large)$")


class Phase(BaseModel):
    """A phase in the project roadmap."""

    name: str
    description: Optional[str] = None
    order: int
    milestones: list[Milestone] = []


class Risk(BaseModel):
    """A risk identified by AI."""

    risk: str
    impact: str = Field(default="medium", pattern=r"^(high|medium|low)$")
    mitigation: str


class Dependency(BaseModel):
    """A dependency between phases."""

    from_phase: str = Field(alias="from")
    to_phase: str = Field(alias="to")
    reason: str

    model_config = ConfigDict(populate_by_name=True)


class RoadmapContent(BaseModel):
    """The content of a roadmap."""

    phases: list[Phase] = []
    risks: list[Risk] = []
    dependencies: list[Dependency] = []
    recommendations: Optional[str] = None


class RoadmapRead(BaseModel):
    """Schema for reading a project roadmap."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    phases: list[dict[str, Any]] = []  # JSON from DB
    risks: list[dict[str, Any]] = []
    dependencies: list[dict[str, Any]] = []
    recommendations: Optional[str] = None
    version: int
    created_at: datetime
    updated_at: datetime


class RoadmapUpdate(BaseModel):
    """Schema for manually updating a roadmap."""

    phases: Optional[list[dict[str, Any]]] = None
    risks: Optional[list[dict[str, Any]]] = None
    dependencies: Optional[list[dict[str, Any]]] = None
    recommendations: Optional[str] = None


class RoadmapGenerateRequest(BaseModel):
    """Request schema for generating a roadmap."""

    regenerate: bool = False  # If true, replace existing roadmap


# =============================================================================
# Task Suggestion Schemas
# =============================================================================

class TaskSuggestion(BaseModel):
    """A task suggestion from a roadmap milestone."""

    title: str
    description: Optional[str] = None
    effort: str
    priority: str
    phase_name: str
    milestone_name: str


class TaskSuggestionRequest(BaseModel):
    """Request to get task suggestions for a milestone."""

    phase_name: Optional[str] = None  # If None, get all suggestions
    milestone_name: Optional[str] = None


class TaskSuggestionResponse(BaseModel):
    """Response with task suggestions."""

    suggestions: list[TaskSuggestion]
    total_count: int


class CreateTasksRequest(BaseModel):
    """Request to create tasks from approved suggestions."""

    tasks: list[TaskSuggestion]


class CreateTasksResponse(BaseModel):
    """Response after creating tasks."""

    created_count: int
    task_ids: list[int]


# =============================================================================
# Web Search Schemas (Optional Feature)
# =============================================================================

class WebSearchRequest(BaseModel):
    """Request to perform web search for research."""

    query: str = Field(..., min_length=3)


class WebSearchResult(BaseModel):
    """A single web search result."""

    title: str
    url: str
    snippet: str


class WebSearchResponse(BaseModel):
    """Response from web search."""

    query: str
    results: list[WebSearchResult]
    added_to_context: bool = False


# =============================================================================
# Roadmap Chat Schemas (Conversational Refinement)
# =============================================================================

class RoadmapChangeType(str, Enum):
    """Type of roadmap change."""
    ADD_PHASE = "add_phase"
    REMOVE_PHASE = "remove_phase"
    MODIFY_PHASE = "modify_phase"
    REORDER_PHASES = "reorder_phases"
    ADD_MILESTONE = "add_milestone"
    REMOVE_MILESTONE = "remove_milestone"
    MODIFY_MILESTONE = "modify_milestone"
    ADD_TASK = "add_task"
    REMOVE_TASK = "remove_task"
    MODIFY_TASK = "modify_task"
    ADD_RISK = "add_risk"
    MODIFY_RISK = "modify_risk"


class RoadmapChangeTarget(BaseModel):
    """Target of a roadmap change."""

    phase_name: Optional[str] = None
    phase_index: Optional[int] = None
    milestone_name: Optional[str] = None
    milestone_index: Optional[int] = None
    task_index: Optional[int] = None


class RoadmapChange(BaseModel):
    """A single proposed change to the roadmap."""

    type: RoadmapChangeType
    target: RoadmapChangeTarget
    before: Optional[dict[str, Any]] = None  # null for additions
    after: Optional[dict[str, Any]] = None  # null for deletions
    rationale: str
    preview: str  # Human-readable summary of the change


class ProposedChanges(BaseModel):
    """A set of proposed roadmap changes."""

    id: str  # UUID for tracking
    user_request: str
    ai_analysis: str
    changes: list[RoadmapChange]
    concerns: list[str] = []
    follow_up_questions: list[str] = []
    status: str = "pending"  # pending, accepted, rejected, partially_accepted


class RoadmapChatRequest(BaseModel):
    """Request to send a roadmap refinement message."""

    content: str = Field(..., min_length=1)


class RoadmapChatResponse(BaseModel):
    """Response from roadmap chat with proposed changes."""

    response: str
    proposed_changes: Optional[ProposedChanges] = None
    requires_action: bool = False


class ApplyChangesRequest(BaseModel):
    """Request to apply proposed roadmap changes."""

    change_id: str
    selected_indices: Optional[list[int]] = None  # If None, apply all


class RejectChangesRequest(BaseModel):
    """Request to reject proposed roadmap changes."""

    change_id: str
    reason: Optional[str] = None


# =============================================================================
# Research-to-Roadmap Integration Schemas
# =============================================================================

class RoadmapSuggestion(BaseModel):
    """A suggestion to update the roadmap based on research."""

    type: str  # new_phase, new_milestone, new_task, new_risk, modify_phase
    target_phase: Optional[str] = None
    content: dict[str, Any]
    source_insight: str  # The research finding that informed this
    priority: str = "medium"  # high, medium, low
    rationale: str


class RoadmapSuggestionsResponse(BaseModel):
    """Response with roadmap update suggestions from research."""

    suggestions: list[RoadmapSuggestion]
    summary: str
    estimated_impact: str
    research_artifact_id: str


# =============================================================================
# Export Schemas
# =============================================================================

class ExportFormat(str, Enum):
    """Supported export formats."""
    MARKDOWN = "markdown"
    PDF = "pdf"


class ExportRequest(BaseModel):
    """Request to export a document."""

    format: ExportFormat = ExportFormat.MARKDOWN
    include_metadata: bool = True
