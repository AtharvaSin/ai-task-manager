"""Pydantic schemas for Custom Plan Builder feature."""

from datetime import date, datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.plan_template import DayType
from app.schemas.task import TaskRead
from app.schemas.meeting import MeetingRead


# =============================================================================
# Task Suggestion Schemas
# =============================================================================


class TaskSuggestion(BaseModel):
    """AI suggestion for a task with reasoning."""

    task_id: int = Field(..., description="ID of the task being suggested")
    suggested: bool = Field(..., description="Whether AI recommends this task for today")
    reasoning: str = Field(..., description="AI explanation for why this task is/isn't suggested")
    suggested_time_slot: str = Field(
        "morning", description="Recommended time slot: morning, midday, afternoon, evening"
    )
    energy_match: str = Field(
        "medium", description="How well task matches expected energy: high, medium, low"
    )
    priority_score: float = Field(
        ..., ge=0.0, le=1.0, description="Normalized priority score for sorting"
    )


class TaskWithSuggestion(BaseModel):
    """Task data combined with AI suggestion."""

    model_config = ConfigDict(from_attributes=True)

    task: TaskRead
    suggestion: TaskSuggestion


# =============================================================================
# Meeting Suggestion Schemas
# =============================================================================


class MeetingPrepSuggestion(BaseModel):
    """AI suggestion for meeting preparation."""

    suggested_prep_time: int = Field(
        0, ge=0, le=60, description="Suggested preparation time in minutes"
    )
    prep_reason: Optional[str] = Field(None, description="Why prep time is recommended")


class MeetingWithSuggestion(BaseModel):
    """Meeting data combined with AI suggestion."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    datetime_start: datetime
    datetime_end: Optional[datetime] = None
    location: Optional[str] = None
    suggestion: MeetingPrepSuggestion


class MeetingSelection(BaseModel):
    """User's meeting selection with prep time configuration."""

    meeting_id: int
    include_prep: bool = Field(True, description="Whether to include prep time")
    prep_minutes: int = Field(15, ge=0, le=60, description="Prep time in minutes")


# =============================================================================
# Context Schemas
# =============================================================================


class JournalContextSummary(BaseModel):
    """Summary of journal insights for planning context."""

    recent_mood_average: Optional[float] = Field(
        None, ge=1.0, le=10.0, description="Average mood from recent entries"
    )
    energy_trend: str = Field(
        "unknown", description="Energy trend: high, stable, low, unknown"
    )
    detected_themes: List[str] = Field(default_factory=list, description="Common themes")
    workload_recommendation: str = Field(
        "standard", description="Recommended workload: light, standard, full"
    )


class PatternSummary(BaseModel):
    """Summary of historical productivity patterns."""

    typical_productive_hours: List[str] = Field(
        default_factory=list, description="Most productive hours"
    )
    average_tasks_per_day: float = Field(
        0.0, description="Average number of tasks completed per day"
    )
    completion_rate: float = Field(
        0.0, ge=0.0, le=1.0, description="Historical task completion rate"
    )
    success_patterns: List[str] = Field(
        default_factory=list, description="Patterns associated with productive days"
    )


class ContextRecommendations(BaseModel):
    """AI recommendations based on gathered context."""

    recommended_task_count: int = Field(
        5, ge=1, le=15, description="Recommended number of tasks for the day"
    )
    energy_level_today: str = Field(
        "medium", description="Expected energy level: high, medium, low"
    )
    focus_areas: List[str] = Field(
        default_factory=list, description="Suggested areas to focus on"
    )
    warnings: List[str] = Field(
        default_factory=list, description="Warnings or cautions for planning"
    )


# =============================================================================
# Initialize Endpoint Schemas
# =============================================================================


class CustomPlanInitRequest(BaseModel):
    """Request to initialize the Custom Plan Builder."""

    plan_date: date = Field(..., description="Date to plan for")
    consider_energy: bool = Field(
        False, description="Whether to consider journal energy insights"
    )


class CustomPlanContext(BaseModel):
    """Response with full context for Custom Plan Builder."""

    session_id: str = Field(..., description="Session ID for tracking wizard state")
    plan_date: date
    available_tasks: List[TaskWithSuggestion] = Field(
        default_factory=list, description="All available tasks with AI suggestions"
    )
    meetings: List[MeetingWithSuggestion] = Field(
        default_factory=list, description="Today's meetings with prep suggestions"
    )
    journal_context: Optional[JournalContextSummary] = Field(
        None, description="Journal insights if consider_energy is enabled"
    )
    patterns: Optional[PatternSummary] = Field(
        None, description="Historical productivity patterns"
    )
    recommendations: ContextRecommendations = Field(
        ..., description="AI recommendations for the day"
    )


# =============================================================================
# Task Suggestion Endpoint Schemas
# =============================================================================


class TaskSuggestionRequest(BaseModel):
    """Request for AI task suggestions."""

    session_id: str = Field(..., description="Session ID from initialization")
    plan_date: date = Field(..., description="Date being planned")
    consider_energy: bool = Field(
        False, description="Whether to consider energy levels"
    )


class TaskSuggestionsResponse(BaseModel):
    """Response with AI task suggestions."""

    session_id: str
    suggested_tasks: List[TaskWithSuggestion] = Field(
        default_factory=list, description="Tasks AI suggests for today"
    )
    other_tasks: List[TaskWithSuggestion] = Field(
        default_factory=list, description="Other available tasks"
    )
    workload_assessment: str = Field(
        "moderate", description="Overall workload: light, moderate, heavy"
    )
    energy_recommendation: Optional[str] = Field(
        None, description="Energy-based recommendation if enabled"
    )


# =============================================================================
# Optimize Endpoint Schemas
# =============================================================================


class TimeBlockPreference(BaseModel):
    """User's time block preference."""

    start: str = Field(..., description="Start time (HH:MM)")
    end: str = Field(..., description="End time (HH:MM)")
    activity: str = Field(..., description="Activity description")
    task_ids: List[int] = Field(default_factory=list, description="Associated task IDs")
    energy_level: str = Field("medium", description="Expected energy level for this block")


class PlanOptimizeRequest(BaseModel):
    """Request to generate optimized plan from selections."""

    session_id: str = Field(..., description="Session ID from initialization")
    plan_date: date = Field(..., description="Date being planned")
    selected_task_ids: List[int] = Field(..., description="IDs of selected tasks")
    selected_meetings: List[MeetingSelection] = Field(
        default_factory=list, description="Meeting selections with prep config"
    )
    time_blocks: Optional[List[TimeBlockPreference]] = Field(
        None, description="Optional custom time block preferences"
    )
    preferences: Optional[Dict[str, Any]] = Field(
        None, description="User planning preferences"
    )


class TaskPriorityWithReasoning(BaseModel):
    """Task priority with AI reasoning."""

    task_id: int
    priority_order: int = Field(..., ge=1, description="Priority order (1 = highest)")
    reasoning: str = Field(..., description="Why this task has this priority")


class OptimizedTimeBlock(BaseModel):
    """Optimized time block from AI."""

    start: str = Field(..., description="Start time (HH:MM)")
    end: str = Field(..., description="End time (HH:MM)")
    activity: str = Field(..., description="Activity description")
    task_ids: List[int] = Field(default_factory=list, description="Associated task IDs")
    energy_level: str = Field("medium", description="Energy level for this block")
    is_break: bool = Field(False, description="Whether this is a break")
    is_meeting: bool = Field(False, description="Whether this is a meeting")


class OptimizedPlanResponse(BaseModel):
    """Response with AI-optimized plan."""

    session_id: str
    plan_date: date
    task_priorities: List[TaskPriorityWithReasoning] = Field(
        default_factory=list, description="Prioritized tasks with reasoning"
    )
    time_blocks: List[OptimizedTimeBlock] = Field(
        default_factory=list, description="Optimized time blocks"
    )
    energy_recommendations: str = Field(
        "", description="Energy-based recommendations"
    )
    focus_areas: List[str] = Field(default_factory=list, description="Focus areas for the day")
    breaks: List[Dict[str, Any]] = Field(
        default_factory=list, description="Scheduled breaks"
    )
    optimization_notes: List[str] = Field(
        default_factory=list, description="Notes explaining optimization decisions"
    )


# =============================================================================
# Finalize Endpoint Schemas
# =============================================================================


class FinalizePlanRequest(BaseModel):
    """Request to finalize and save the plan."""

    session_id: str = Field(..., description="Session ID from initialization")
    plan_date: date = Field(..., description="Date being planned")
    final_plan: Dict[str, Any] = Field(..., description="Final plan content")
    save_as_template: bool = Field(False, description="Whether to save as template")
    template_name: Optional[str] = Field(
        None, max_length=255, description="Name for the template"
    )
    template_day_type: Optional[DayType] = Field(
        None, description="Day type for the template"
    )


class FinalizePlanResponse(BaseModel):
    """Response after finalizing the plan."""

    plan_id: int = Field(..., description="ID of the saved daily plan")
    plan_date: date
    template_id: Optional[int] = Field(None, description="ID of saved template if created")
    template_name: Optional[str] = Field(None, description="Name of saved template")
    success: bool = Field(True, description="Whether save was successful")


# =============================================================================
# Template Schemas
# =============================================================================


class PlanTemplateCreate(BaseModel):
    """Schema for creating a plan template."""

    name: str = Field(..., min_length=1, max_length=255, description="Template name")
    description: Optional[str] = Field(None, description="Template description")
    day_type: DayType = Field(DayType.CUSTOM, description="Day type category")
    template_data: Dict[str, Any] = Field(..., description="Template structure")
    preferences: Optional[Dict[str, Any]] = Field(
        None, description="Preferences snapshot"
    )


class PlanTemplateRead(BaseModel):
    """Schema for reading a plan template."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: Optional[str] = None
    day_type: str
    template_data: Dict[str, Any]
    preferences: Optional[Dict[str, Any]] = None
    times_used: int = 0
    last_used_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class PlanTemplateUpdate(BaseModel):
    """Schema for updating a plan template."""

    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    day_type: Optional[DayType] = None
    template_data: Optional[Dict[str, Any]] = None


class TemplateListResponse(BaseModel):
    """Response with list of templates."""

    templates: List[PlanTemplateRead] = Field(default_factory=list)
    total: int = Field(0, description="Total number of templates")


# =============================================================================
# Session Schemas
# =============================================================================


class SessionStatusRead(BaseModel):
    """Schema for reading session status."""

    model_config = ConfigDict(from_attributes=True)

    session_id: str
    plan_date: date
    current_step: int
    consider_energy: bool
    is_expired: bool
    created_at: datetime
    expires_at: datetime
