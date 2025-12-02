"""Pydantic schemas for AI features."""

from datetime import date, datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.ai_usage import AIFeatureEnum, AIProviderEnum


# =============================================================================
# Task Parsing Schemas
# =============================================================================


class ParseTaskRequest(BaseModel):
    """Request schema for parsing natural language into a task."""

    text: str = Field(..., min_length=1, description="Natural language task input")


class ParsedTask(BaseModel):
    """Response schema for parsed task data."""

    title: str = Field(..., description="Extracted task title")
    description: Optional[str] = Field(None, description="Task description if found")
    due_date: Optional[datetime] = Field(None, description="Extracted due date")
    priority: str = Field("medium", description="Task priority (low/medium/high/urgent)")
    confidence: float = Field(
        ..., ge=0.0, le=1.0, description="Confidence score of extraction"
    )


class BulkParseTaskRequest(BaseModel):
    """Request schema for extracting multiple tasks from text."""

    text: str = Field(..., min_length=1, description="Text containing multiple tasks")


class BulkParsedTasks(BaseModel):
    """Response schema for bulk task extraction."""

    tasks: List[ParsedTask] = Field(default_factory=list)
    total_found: int = Field(0, description="Total number of tasks found")


# =============================================================================
# Daily Plan Schemas
# =============================================================================


class PlanPreferences(BaseModel):
    """User preferences for daily planning."""

    start_hour: int = Field(9, ge=0, le=23, description="Preferred start hour")
    end_hour: int = Field(17, ge=0, le=23, description="Preferred end hour")
    break_duration: int = Field(15, ge=5, le=60, description="Break duration in minutes")
    focus_session_duration: int = Field(
        90, ge=30, le=180, description="Focus session duration in minutes"
    )


class TimeBlock(BaseModel):
    """A time block in the daily plan."""

    start: str = Field(..., description="Start time (HH:MM)")
    end: str = Field(..., description="End time (HH:MM)")
    activity: str = Field(..., description="Activity type or description")
    task_ids: List[int] = Field(default_factory=list, description="Associated task IDs")


class DailyPlanRequest(BaseModel):
    """Request schema for generating a daily plan."""

    plan_date: date = Field(..., description="Date to plan for")
    preferences: Optional[PlanPreferences] = Field(
        None, description="Optional user preferences"
    )


class DailyPlanRead(BaseModel):
    """Response schema for reading a daily plan."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    plan_date: date
    plan_content: Optional[Dict[str, Any]] = None
    task_priorities: Optional[List[int]] = None
    time_blocks: Optional[List[TimeBlock]] = None
    energy_recommendations: Optional[str] = None
    focus_areas: Optional[str] = None
    breaks: Optional[List[str]] = None
    created_at: datetime
    updated_at: datetime


# =============================================================================
# Weekly Summary Schemas
# =============================================================================


class WeeklySummaryRequest(BaseModel):
    """Request schema for generating a weekly summary."""

    week_start: date = Field(..., description="Start date of the week (Monday)")


class TasksAnalysis(BaseModel):
    """Analysis of task completion for the week."""

    completed: int = 0
    created: int = 0
    completion_rate: float = 0.0
    summary: str = ""


class TimeAnalysis(BaseModel):
    """Analysis of time allocation for the week."""

    deep_work_hours: float = 0.0
    meetings_hours: float = 0.0
    summary: str = ""


class MoodAnalysis(BaseModel):
    """Analysis of mood trends for the week."""

    average_score: Optional[float] = 0.0
    trend: str = "stable"  # improving, declining, stable, variable
    summary: str = ""

    @field_validator("average_score", mode="before")
    @classmethod
    def parse_average_score(cls, v):
        """Convert non-numeric values to None."""
        if v is None:
            return None
        if isinstance(v, (int, float)):
            return float(v)
        if isinstance(v, str):
            try:
                return float(v)
            except ValueError:
                return None
        return None


class WeeklySummaryRead(BaseModel):
    """Response schema for reading a weekly summary."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    week_start: date
    week_end: date
    tasks_completed: int
    tasks_created: int
    meetings_count: int
    productivity_score: Optional[float] = None
    tasks_analysis: Optional[TasksAnalysis] = None
    time_analysis: Optional[TimeAnalysis] = None
    mood_analysis: Optional[MoodAnalysis] = None
    achievements: Optional[List[str]] = None
    improvements: Optional[List[str]] = None
    recommendations: Optional[List[str]] = None
    summary_text: Optional[str] = None
    created_at: datetime


# =============================================================================
# Journal Insight Schemas
# =============================================================================


class JournalAnalyzeRequest(BaseModel):
    """Request schema for analyzing a journal entry."""

    include_context: bool = Field(
        True, description="Include previous entries for pattern detection"
    )
    context_days: int = Field(
        7, ge=1, le=30, description="Number of days of context to include"
    )


class JournalInsightRead(BaseModel):
    """Response schema for reading journal insights."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    journal_id: int
    themes: Optional[List[str]] = None
    mood_score: Optional[float] = None
    energy_indicators: Optional[List[str]] = None
    action_suggestions: Optional[List[str]] = None
    patterns_detected: Optional[List[str]] = None
    created_at: datetime


class MoodTrendPoint(BaseModel):
    """A single point in mood trend data."""

    date: date
    mood_score: float
    journal_id: int


class MoodTrendResponse(BaseModel):
    """Response schema for mood trend analysis."""

    overall_trend: str = Field(
        ..., description="Overall trend: improving, declining, stable, variable"
    )
    average_mood: float
    highest_day: Optional[Dict[str, Any]] = None
    lowest_day: Optional[Dict[str, Any]] = None
    common_positive_themes: List[str] = Field(default_factory=list)
    common_negative_themes: List[str] = Field(default_factory=list)
    suggestions: List[str] = Field(default_factory=list)
    data_points: List[MoodTrendPoint] = Field(default_factory=list)


# =============================================================================
# AI Status and Usage Schemas
# =============================================================================


class AIProviderStatus(BaseModel):
    """Status of an AI provider."""

    name: str
    configured: bool
    model: Optional[str] = None
    error: Optional[str] = None


class AIStatusResponse(BaseModel):
    """Response schema for AI service status."""

    default_provider: str
    providers: List[AIProviderStatus]
    usage_stats: Optional[Dict[str, Any]] = None


class AIUsageRead(BaseModel):
    """Response schema for reading AI usage records."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    provider: AIProviderEnum
    feature_type: AIFeatureEnum
    model_used: str
    tokens_input: int
    tokens_output: int
    cost_estimate: float
    created_at: datetime

    @property
    def total_tokens(self) -> int:
        """Get total tokens used."""
        return self.tokens_input + self.tokens_output
