"""AI API endpoints for intelligent features."""

import json
import logging
from datetime import date, datetime, timedelta
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import DailyPlan, Journal, Meeting, Task, WeeklySummary
from app.models.journal_insight import JournalInsight
from app.schemas.ai import (
    AIProviderStatus,
    AIStatusResponse,
    BulkParsedTasks,
    BulkParseTaskRequest,
    DailyPlanRead,
    DailyPlanRequest,
    JournalInsightRead,
    MoodTrendResponse,
    ParsedTask,
    ParseTaskRequest,
    WeeklySummaryRead,
    WeeklySummaryRequest,
)
from app.services.ai import (
    AIFeatureType,
    get_ai_service,
    get_available_providers,
    get_configured_service,
    get_default_provider,
)
from app.services.ai.prompts import (
    BULK_TASK_EXTRACTION_SYSTEM,
    DAILY_PLAN_SYSTEM,
    JOURNAL_ANALYSIS_SYSTEM,
    TASK_PARSING_SYSTEM,
    WEEKLY_SUMMARY_SYSTEM,
    format_bulk_task_extraction_prompt,
    format_daily_plan_prompt,
    format_journal_analysis_prompt,
    format_task_parsing_prompt,
    format_weekly_summary_prompt,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/ai", tags=["AI"])


# =============================================================================
# Task Parsing Endpoints
# =============================================================================


@router.post("/parse-task", response_model=ParsedTask)
async def parse_task(request: ParseTaskRequest, db: Session = Depends(get_db)):
    """Parse natural language input into a structured task.

    Example input: "Remind me to call mom tomorrow at 3pm, high priority"
    """
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured. Please set up API keys.",
        )

    current_datetime = datetime.now().isoformat()
    prompt = format_task_parsing_prompt(request.text, current_datetime)

    try:
        result = await ai_service.complete_json(
            prompt=prompt,
            system=TASK_PARSING_SYSTEM,
            max_tokens=500,
        )

        if "error" in result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI parsing failed: {result['error']}",
            )

        return ParsedTask(
            title=result.get("title", request.text[:100]),
            description=result.get("description"),
            due_date=result.get("due_date"),
            priority=result.get("priority", "medium"),
            confidence=result.get("confidence", 0.5),
        )

    except Exception as e:
        logger.error(f"Task parsing error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to parse task: {str(e)}",
        )


@router.post("/parse-tasks-bulk", response_model=BulkParsedTasks)
async def parse_tasks_bulk(request: BulkParseTaskRequest, db: Session = Depends(get_db)):
    """Extract multiple tasks from a text block."""
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    current_datetime = datetime.now().isoformat()

    # Use centralized prompt from prompts.py
    prompt = format_bulk_task_extraction_prompt(request.text, current_datetime)

    try:
        result = await ai_service.complete_json(
            prompt=prompt,
            system=BULK_TASK_EXTRACTION_SYSTEM,
            max_tokens=1000,
        )

        if "error" in result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI parsing failed: {result['error']}",
            )

        tasks = [
            ParsedTask(
                title=t.get("title", ""),
                description=t.get("description"),
                due_date=t.get("due_date"),
                priority=t.get("priority", "medium"),
                confidence=0.8,
            )
            for t in result.get("tasks", [])
        ]

        return BulkParsedTasks(tasks=tasks, total_found=len(tasks))

    except Exception as e:
        logger.error(f"Bulk task parsing error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to parse tasks: {str(e)}",
        )


# =============================================================================
# Daily Plan Endpoints
# =============================================================================


@router.post("/daily-plan", response_model=DailyPlanRead)
async def generate_daily_plan(request: DailyPlanRequest, db: Session = Depends(get_db)):
    """Generate a personalized daily plan for the specified date."""
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Check if plan already exists for this date
    existing_plan = (
        db.query(DailyPlan).filter(DailyPlan.plan_date == request.plan_date).first()
    )

    # Get tasks and meetings for the date
    tasks = db.query(Task).filter(
        Task.status.in_(["TODO", "IN_PROGRESS"])
    ).all()

    meetings = db.query(Meeting).filter(
        Meeting.datetime_start >= datetime.combine(request.plan_date, datetime.min.time()),
        Meeting.datetime_start < datetime.combine(request.plan_date + timedelta(days=1), datetime.min.time()),
    ).all()

    # Format data for AI
    tasks_text = json.dumps([
        {"id": t.id, "title": t.title, "priority": t.priority.value, "due_date": t.due_date.isoformat() if t.due_date else None}
        for t in tasks
    ])

    meetings_text = json.dumps([
        {"id": m.id, "title": m.title, "start": m.datetime_start.isoformat(), "end": m.datetime_end.isoformat() if m.datetime_end else None}
        for m in meetings
    ])

    preferences = json.dumps(request.preferences.model_dump() if request.preferences else {})

    prompt = format_daily_plan_prompt(
        date=request.plan_date.isoformat(),
        tasks=tasks_text,
        meetings=meetings_text,
        preferences=preferences,
        patterns="No historical data available yet.",
    )

    try:
        result = await ai_service.complete_json(
            prompt=prompt,
            system=DAILY_PLAN_SYSTEM,
            max_tokens=1000,
        )

        if "error" in result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI planning failed: {result['error']}",
            )

        # Create or update the plan
        if existing_plan:
            existing_plan.plan_content = result
            existing_plan.task_priorities = result.get("task_priorities", [])
            existing_plan.time_blocks = result.get("time_blocks", [])
            existing_plan.energy_recommendations = result.get("energy_recommendations", "")
            existing_plan.focus_areas = ", ".join(result.get("focus_areas", []))
            existing_plan.breaks = result.get("breaks", [])
            db.commit()
            db.refresh(existing_plan)
            plan = existing_plan
        else:
            plan = DailyPlan(
                plan_date=request.plan_date,
                plan_content=result,
                task_priorities=result.get("task_priorities", []),
                time_blocks=result.get("time_blocks", []),
                energy_recommendations=result.get("energy_recommendations", ""),
                focus_areas=", ".join(result.get("focus_areas", [])),
                breaks=result.get("breaks", []),
            )
            db.add(plan)
            db.commit()
            db.refresh(plan)

        return plan

    except Exception as e:
        logger.error(f"Daily plan generation error: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate daily plan: {str(e)}",
        )


@router.get("/daily-plan/{plan_date}", response_model=Optional[DailyPlanRead])
async def get_daily_plan(plan_date: date, db: Session = Depends(get_db)):
    """Get an existing daily plan for the specified date."""
    plan = db.query(DailyPlan).filter(DailyPlan.plan_date == plan_date).first()
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No daily plan found for {plan_date}",
        )
    return plan


# =============================================================================
# Weekly Summary Endpoints
# =============================================================================


@router.post("/weekly-summary", response_model=WeeklySummaryRead)
async def generate_weekly_summary(request: WeeklySummaryRequest, db: Session = Depends(get_db)):
    """Generate a comprehensive weekly summary."""
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    week_end = request.week_start + timedelta(days=6)

    # Check if summary already exists
    existing_summary = (
        db.query(WeeklySummary)
        .filter(WeeklySummary.week_start == request.week_start)
        .first()
    )

    # Get data for the week
    completed_tasks = db.query(Task).filter(
        Task.status == "COMPLETED",
        Task.updated_at >= datetime.combine(request.week_start, datetime.min.time()),
        Task.updated_at < datetime.combine(week_end + timedelta(days=1), datetime.min.time()),
    ).all()

    created_tasks = db.query(Task).filter(
        Task.created_at >= datetime.combine(request.week_start, datetime.min.time()),
        Task.created_at < datetime.combine(week_end + timedelta(days=1), datetime.min.time()),
    ).all()

    meetings = db.query(Meeting).filter(
        Meeting.datetime_start >= datetime.combine(request.week_start, datetime.min.time()),
        Meeting.datetime_start < datetime.combine(week_end + timedelta(days=1), datetime.min.time()),
    ).all()

    journals = db.query(Journal).filter(
        Journal.created_at >= datetime.combine(request.week_start, datetime.min.time()),
        Journal.created_at < datetime.combine(week_end + timedelta(days=1), datetime.min.time()),
    ).all()

    # Format for AI
    completed_text = json.dumps([{"title": t.title, "priority": t.priority.value} for t in completed_tasks])
    created_text = json.dumps([{"title": t.title, "priority": t.priority.value} for t in created_tasks])
    journals_text = json.dumps([{"content": j.content[:200], "sentiment": j.sentiment.value if j.sentiment else "unknown"} for j in journals])

    prompt = format_weekly_summary_prompt(
        week_start=request.week_start.isoformat(),
        week_end=week_end.isoformat(),
        completed_tasks=completed_text,
        created_tasks=created_text,
        meetings_count=len(meetings),
        journal_entries=journals_text,
    )

    try:
        result = await ai_service.complete_json(
            prompt=prompt,
            system=WEEKLY_SUMMARY_SYSTEM,
            max_tokens=1500,
        )

        if "error" in result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI summary failed: {result['error']}",
            )

        # Create or update
        if existing_summary:
            existing_summary.tasks_completed = len(completed_tasks)
            existing_summary.tasks_created = len(created_tasks)
            existing_summary.meetings_count = len(meetings)
            existing_summary.productivity_score = result.get("productivity_score")
            existing_summary.tasks_analysis = result.get("tasks_analysis")
            existing_summary.time_analysis = result.get("time_analysis")
            existing_summary.mood_analysis = result.get("mood_analysis")
            existing_summary.achievements = result.get("achievements", [])
            existing_summary.improvements = result.get("improvements", [])
            existing_summary.recommendations = result.get("recommendations", [])
            db.commit()
            db.refresh(existing_summary)
            summary = existing_summary
        else:
            summary = WeeklySummary(
                week_start=request.week_start,
                week_end=week_end,
                tasks_completed=len(completed_tasks),
                tasks_created=len(created_tasks),
                meetings_count=len(meetings),
                productivity_score=result.get("productivity_score"),
                tasks_analysis=result.get("tasks_analysis"),
                time_analysis=result.get("time_analysis"),
                mood_analysis=result.get("mood_analysis"),
                achievements=result.get("achievements", []),
                improvements=result.get("improvements", []),
                recommendations=result.get("recommendations", []),
            )
            db.add(summary)
            db.commit()
            db.refresh(summary)

        return summary

    except Exception as e:
        logger.error(f"Weekly summary generation error: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate weekly summary: {str(e)}",
        )


@router.get("/weekly-summary/{week_start}", response_model=Optional[WeeklySummaryRead])
async def get_weekly_summary(week_start: date, db: Session = Depends(get_db)):
    """Get an existing weekly summary."""
    summary = (
        db.query(WeeklySummary).filter(WeeklySummary.week_start == week_start).first()
    )
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No weekly summary found for week starting {week_start}",
        )
    return summary


# =============================================================================
# AI Status Endpoints
# =============================================================================


@router.get("/providers", response_model=List[AIProviderStatus])
async def list_providers():
    """List all available AI providers and their configuration status."""
    providers = get_available_providers()
    return [
        AIProviderStatus(
            name=p["name"],
            configured=p["configured"],
            model=p.get("model"),
            error=p.get("error"),
        )
        for p in providers
    ]


@router.get("/status", response_model=AIStatusResponse)
async def get_ai_status():
    """Get the current AI service status including usage stats."""
    providers = get_available_providers()
    default = get_default_provider()

    # Get usage stats from the default service
    service = get_configured_service()
    usage_stats = service.get_usage_stats() if service else None

    return AIStatusResponse(
        default_provider=default.value,
        providers=[
            AIProviderStatus(
                name=p["name"],
                configured=p["configured"],
                model=p.get("model"),
                error=p.get("error"),
            )
            for p in providers
        ],
        usage_stats=usage_stats,
    )
