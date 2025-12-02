"""Pydantic schemas for Project Intelligence feature."""

from datetime import datetime
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.project import ProjectStatus
from app.models.project_chat import MessageRole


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
    research_report: Optional[dict[str, Any]] = None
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
