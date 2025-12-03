"""Database models package."""

from app.database import Base
from app.models.user import User
from app.models.task import Task, TaskStatus, TaskPriority, TaskSource
from app.models.meeting import Meeting
from app.models.journal import Journal, Sentiment
from app.models.ai_usage import AIUsage, AIProviderEnum, AIFeatureEnum
from app.models.daily_plan import DailyPlan
from app.models.weekly_summary import WeeklySummary
from app.models.journal_insight import JournalInsight
from app.models.google_credential import GoogleCredential
from app.models.sync_state import (
    SyncState,
    SyncLog,
    SyncEntityType,
    SyncDirection,
    SyncStatus,
    ConflictResolution,
)
# Project Intelligence models
from app.models.project import Project, ProjectStatus
from app.models.project_chat import ProjectChatMessage, MessageRole
from app.models.project_roadmap import ProjectRoadmap
# Custom Plan Builder models
from app.models.custom_plan_session import CustomPlanSession
from app.models.plan_template import PlanTemplate, DayType
# Chat Command models
from app.models.pending_command import PendingCommand, CommandType, CommandStatus

__all__ = [
    "Base",
    # Auth models
    "User",
    # Core models
    "Task",
    "TaskStatus",
    "TaskPriority",
    "TaskSource",
    "Meeting",
    "Journal",
    "Sentiment",
    # AI models
    "AIUsage",
    "AIProviderEnum",
    "AIFeatureEnum",
    "DailyPlan",
    "WeeklySummary",
    "JournalInsight",
    # Google integration models
    "GoogleCredential",
    "SyncState",
    "SyncLog",
    "SyncEntityType",
    "SyncDirection",
    "SyncStatus",
    "ConflictResolution",
    # Project Intelligence models
    "Project",
    "ProjectStatus",
    "ProjectChatMessage",
    "MessageRole",
    "ProjectRoadmap",
    # Custom Plan Builder models
    "CustomPlanSession",
    "PlanTemplate",
    "DayType",
    # Chat Command models
    "PendingCommand",
    "CommandType",
    "CommandStatus",
]
