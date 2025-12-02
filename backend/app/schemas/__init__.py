"""Pydantic schemas package."""

from app.schemas.task import TaskBase, TaskCreate, TaskRead, TaskUpdate
from app.schemas.meeting import MeetingBase, MeetingCreate, MeetingRead, MeetingUpdate
from app.schemas.journal import JournalBase, JournalCreate, JournalRead, JournalUpdate
from app.schemas.ai import (
    # Task parsing
    ParseTaskRequest,
    ParsedTask,
    BulkParseTaskRequest,
    BulkParsedTasks,
    # Daily plan
    PlanPreferences,
    TimeBlock,
    DailyPlanRequest,
    DailyPlanRead,
    # Weekly summary
    WeeklySummaryRequest,
    TasksAnalysis,
    TimeAnalysis,
    MoodAnalysis,
    WeeklySummaryRead,
    # Journal insight
    JournalAnalyzeRequest,
    JournalInsightRead,
    MoodTrendPoint,
    MoodTrendResponse,
    # AI status
    AIProviderStatus,
    AIStatusResponse,
    AIUsageRead,
)
from app.schemas.project import (
    # Project schemas
    ProjectBase,
    ProjectCreate,
    ProjectUpdate,
    ProjectRead,
    ProjectListRead,
    # Chat schemas
    ChatMessageCreate,
    ChatMessageRead,
    ChatResponse,
    ChatHistoryRead,
    # Research schemas
    ResearchReport,
    ResearchReportRead,
    # Roadmap schemas
    RoadmapRead,
    RoadmapUpdate,
    RoadmapGenerateRequest,
    # Task suggestion schemas
    TaskSuggestion,
    TaskSuggestionRequest,
    TaskSuggestionResponse,
    CreateTasksRequest,
    CreateTasksResponse,
    # Web search schemas
    WebSearchRequest,
    WebSearchResponse,
)

__all__ = [
    # Task schemas
    "TaskBase",
    "TaskCreate",
    "TaskRead",
    "TaskUpdate",
    # Meeting schemas
    "MeetingBase",
    "MeetingCreate",
    "MeetingRead",
    "MeetingUpdate",
    # Journal schemas
    "JournalBase",
    "JournalCreate",
    "JournalRead",
    "JournalUpdate",
    # AI schemas - Task parsing
    "ParseTaskRequest",
    "ParsedTask",
    "BulkParseTaskRequest",
    "BulkParsedTasks",
    # AI schemas - Daily plan
    "PlanPreferences",
    "TimeBlock",
    "DailyPlanRequest",
    "DailyPlanRead",
    # AI schemas - Weekly summary
    "WeeklySummaryRequest",
    "TasksAnalysis",
    "TimeAnalysis",
    "MoodAnalysis",
    "WeeklySummaryRead",
    # AI schemas - Journal insight
    "JournalAnalyzeRequest",
    "JournalInsightRead",
    "MoodTrendPoint",
    "MoodTrendResponse",
    # AI schemas - Status
    "AIProviderStatus",
    "AIStatusResponse",
    "AIUsageRead",
    # Project schemas
    "ProjectBase",
    "ProjectCreate",
    "ProjectUpdate",
    "ProjectRead",
    "ProjectListRead",
    # Chat schemas
    "ChatMessageCreate",
    "ChatMessageRead",
    "ChatResponse",
    "ChatHistoryRead",
    # Research schemas
    "ResearchReport",
    "ResearchReportRead",
    # Roadmap schemas
    "RoadmapRead",
    "RoadmapUpdate",
    "RoadmapGenerateRequest",
    # Task suggestion schemas
    "TaskSuggestion",
    "TaskSuggestionRequest",
    "TaskSuggestionResponse",
    "CreateTasksRequest",
    "CreateTasksResponse",
    # Web search schemas
    "WebSearchRequest",
    "WebSearchResponse",
]
