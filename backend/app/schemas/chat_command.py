"""Pydantic schemas for Chat Command feature."""

from datetime import datetime
from typing import Any, Dict, List, Optional, Union

from pydantic import BaseModel, ConfigDict, Field

from app.models.pending_command import CommandType, CommandStatus
from app.models.task import TaskPriority


# ============================================================================
# Command Detection Schemas
# ============================================================================

class ExtractedTaskParams(BaseModel):
    """Parameters extracted for ADD_TASK command."""

    title: str
    description: Optional[str] = None
    due_date: Optional[str] = None  # ISO format or natural language
    priority: Optional[TaskPriority] = TaskPriority.MEDIUM


class ExtractedMeetingParams(BaseModel):
    """Parameters extracted for ADD_MEETING command."""

    title: str
    datetime_start: str  # ISO format or natural language
    datetime_end: Optional[str] = None
    duration_minutes: Optional[int] = None  # Alternative to datetime_end
    location: Optional[str] = None
    notes: Optional[str] = None
    link_to_project: Optional[bool] = None  # User preference


class ExtractedJournalParams(BaseModel):
    """Parameters extracted for ADD_JOURNAL command."""

    content: str
    detected_mood_score: Optional[float] = None  # AI-detected mood (1-10)
    manual_mood_emoji: Optional[str] = None


class ExtractedPhaseParams(BaseModel):
    """Parameters extracted for phase operations."""

    phase_name: str
    description: Optional[str] = None
    position: Optional[str] = None  # "after X", "before Y", or index
    order: Optional[int] = None


class ExtractedMilestoneParams(BaseModel):
    """Parameters extracted for milestone operations."""

    phase_name: str
    milestone_name: str
    description: Optional[str] = None
    estimated_effort: Optional[str] = None


class ExtractedRoadmapEditParams(BaseModel):
    """Parameters extracted for general roadmap edits."""

    action: str  # "rename", "update_description", etc.
    target_type: str  # "phase" or "milestone"
    target_name: str
    new_value: Optional[str] = None
    phase_name: Optional[str] = None  # For milestone operations


class ExtractedReorderParams(BaseModel):
    """Parameters extracted for reorder operations."""

    phase_name: str
    new_position: str  # "before X" or "after Y"


class ExtractedResearchParams(BaseModel):
    """Parameters extracted for research generation."""

    research_type: str  # "general", "competitor", "market", "technical"
    focus_area: Optional[str] = None


class CommandDetectionResult(BaseModel):
    """Result of AI command detection."""

    is_command: bool
    command_type: CommandType
    confidence: float = Field(ge=0.0, le=1.0)
    extracted_params: Dict[str, Any] = Field(default_factory=dict)
    clarification_needed: List[str] = Field(default_factory=list)
    reason: Optional[str] = None  # Why this was classified as a command


# ============================================================================
# Command Preview Schemas
# ============================================================================

class TaskPreview(BaseModel):
    """Preview data for task creation."""

    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    due_date_display: Optional[str] = None  # Human-readable
    priority: TaskPriority = TaskPriority.MEDIUM
    project_name: str


class MeetingPreview(BaseModel):
    """Preview data for meeting creation."""

    title: str
    datetime_start: datetime
    datetime_end: Optional[datetime] = None
    datetime_display: str  # Human-readable, e.g., "December 4th, 10:00 AM - 10:30 AM"
    location: Optional[str] = None
    show_project_link_option: bool = True


class JournalPreview(BaseModel):
    """Preview data for journal creation."""

    content: str
    detected_mood_score: Optional[float] = None
    detected_mood_label: Optional[str] = None  # "Positive", "Neutral", etc.


class PhasePreview(BaseModel):
    """Preview data for phase operations."""

    action: str  # "add", "update", "delete"
    phase_name: str
    description: Optional[str] = None
    position_description: Optional[str] = None  # "After 'Development' (Phase 3)"
    current_phases: List[str] = Field(default_factory=list)
    new_phases_order: Optional[List[str]] = None


class MilestonePreview(BaseModel):
    """Preview data for milestone operations."""

    action: str  # "add", "update", "delete"
    phase_name: str
    milestone_name: str
    description: Optional[str] = None
    current_milestones: List[str] = Field(default_factory=list)


class RoadmapEditPreview(BaseModel):
    """Preview data for general roadmap edits."""

    action: str
    target_type: str
    target_name: str
    current_value: Optional[str] = None
    new_value: Optional[str] = None
    warning_message: Optional[str] = None  # For destructive actions


class ResearchPreview(BaseModel):
    """Preview data for research generation."""

    research_type: str
    research_type_display: str  # "Competitor Analysis", etc.
    focus_area: Optional[str] = None


class CommandPreview(BaseModel):
    """Union preview for any command type."""

    command_type: CommandType
    preview_data: Union[
        TaskPreview,
        MeetingPreview,
        JournalPreview,
        PhasePreview,
        MilestonePreview,
        RoadmapEditPreview,
        ResearchPreview,
        Dict[str, Any]  # Fallback for other types
    ]
    preview_text: str  # Formatted markdown text for display


# ============================================================================
# Command Request/Response Schemas
# ============================================================================

class PendingCommandRead(BaseModel):
    """Schema for reading a pending command."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    command_id: str
    command_type: CommandType
    status: CommandStatus
    confidence: float
    original_message: str
    preview_text: Optional[str] = None
    extracted_params: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime
    expires_at: datetime


class CommandConfirmRequest(BaseModel):
    """Request to confirm, edit, or cancel a pending command."""

    command_id: str
    action: str = Field(..., pattern="^(confirm|edit|cancel)$")
    modifications: Optional[Dict[str, Any]] = None  # For edit action
    link_to_project: Optional[bool] = None  # For meeting confirmation


class CommandExecutionResult(BaseModel):
    """Result of command execution."""

    success: bool
    command_type: CommandType
    created_entity_id: Optional[int] = None
    created_entity_type: Optional[str] = None  # "task", "meeting", "journal", etc.
    message: str
    error: Optional[str] = None


class EnhancedChatResponse(BaseModel):
    """Enhanced chat response that may include command result."""

    user_message: Dict[str, Any]  # ChatMessageRead dict
    assistant_message: Dict[str, Any]  # ChatMessageRead dict
    command_result: Optional[Dict[str, Any]] = None  # Present if command detected


class ChatCommandResult(BaseModel):
    """Command result included in chat response."""

    status: str  # "pending", "executed", "no_command"
    command_id: Optional[str] = None
    command_type: Optional[CommandType] = None
    confidence: Optional[float] = None
    preview: Optional[CommandPreview] = None
    execution_result: Optional[CommandExecutionResult] = None


# ============================================================================
# Roadmap Edit Schemas
# ============================================================================

class AddPhaseRequest(BaseModel):
    """Request to add a new phase to roadmap."""

    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    position: Optional[int] = None  # Index to insert at, None = append


class UpdatePhaseRequest(BaseModel):
    """Request to update an existing phase."""

    current_name: str
    new_name: Optional[str] = None
    description: Optional[str] = None


class DeletePhaseRequest(BaseModel):
    """Request to delete a phase from roadmap."""

    phase_name: str
    confirm: bool = False  # Must be True to proceed


class AddMilestoneRequest(BaseModel):
    """Request to add a milestone to a phase."""

    phase_name: str
    milestone_name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    estimated_effort: Optional[str] = None


class UpdateMilestoneRequest(BaseModel):
    """Request to update a milestone."""

    phase_name: str
    current_name: str
    new_name: Optional[str] = None
    description: Optional[str] = None


class DeleteMilestoneRequest(BaseModel):
    """Request to delete a milestone."""

    phase_name: str
    milestone_name: str
    confirm: bool = False


class ReorderPhasesRequest(BaseModel):
    """Request to reorder phases."""

    new_order: List[str]  # List of phase names in new order
