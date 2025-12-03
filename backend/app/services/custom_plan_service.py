"""Custom Plan Builder service layer for wizard operations."""

import json
import uuid
from datetime import date, datetime, timedelta
from typing import Any, Dict, List, Optional

from sqlalchemy import select, and_
from sqlalchemy.orm import Session

from app.models.custom_plan_session import CustomPlanSession
from app.models.plan_template import PlanTemplate, DayType
from app.models.task import Task, TaskStatus, TaskPriority
from app.models.meeting import Meeting
from app.models.journal import Journal
from app.models.journal_insight import JournalInsight
from app.models.daily_plan import DailyPlan
from app.schemas.custom_plan import (
    TaskSuggestion,
    TaskWithSuggestion,
    MeetingPrepSuggestion,
    MeetingWithSuggestion,
    JournalContextSummary,
    PatternSummary,
    ContextRecommendations,
    MeetingSelection,
    TaskPriorityWithReasoning,
    OptimizedTimeBlock,
)
from app.schemas.task import TaskRead


# =============================================================================
# Session Management
# =============================================================================


def create_session(
    db: Session,
    plan_date: date,
    consider_energy: bool = False,
) -> CustomPlanSession:
    """Create a new Custom Plan Builder session."""
    session = CustomPlanSession(
        session_id=str(uuid.uuid4()),
        plan_date=plan_date,
        consider_energy=consider_energy,
        current_step=1,
        expires_at=datetime.utcnow() + timedelta(hours=24),
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def get_session(db: Session, session_id: str) -> Optional[CustomPlanSession]:
    """Get a session by ID."""
    query = select(CustomPlanSession).where(
        CustomPlanSession.session_id == session_id
    )
    return db.scalars(query).first()


def get_active_session(db: Session, session_id: str) -> Optional[CustomPlanSession]:
    """Get a session that hasn't expired."""
    session = get_session(db, session_id)
    if session and not session.is_expired():
        return session
    return None


def update_session_step(
    db: Session, session_id: str, step: int
) -> Optional[CustomPlanSession]:
    """Update the current step of a session."""
    session = get_active_session(db, session_id)
    if not session:
        return None
    session.current_step = step
    db.commit()
    db.refresh(session)
    return session


def update_session_context(
    db: Session,
    session_id: str,
    context_data: Dict[str, Any] = None,
    task_suggestions: List[Dict] = None,
    selected_tasks: List[int] = None,
    selected_meetings: List[Dict] = None,
    generated_plan: Dict = None,
    optimization_notes: List[str] = None,
) -> Optional[CustomPlanSession]:
    """Update session with context or selections."""
    session = get_active_session(db, session_id)
    if not session:
        return None

    if context_data is not None:
        session.context_data = context_data
    if task_suggestions is not None:
        session.task_suggestions = task_suggestions
    if selected_tasks is not None:
        session.selected_tasks = selected_tasks
    if selected_meetings is not None:
        session.selected_meetings = selected_meetings
    if generated_plan is not None:
        session.generated_plan = generated_plan
    if optimization_notes is not None:
        session.optimization_notes = optimization_notes

    db.commit()
    db.refresh(session)
    return session


def delete_session(db: Session, session_id: str) -> bool:
    """Delete a session."""
    session = get_session(db, session_id)
    if not session:
        return False
    db.delete(session)
    db.commit()
    return True


def cleanup_expired_sessions(db: Session) -> int:
    """Delete all expired sessions. Returns count of deleted sessions."""
    query = select(CustomPlanSession).where(
        CustomPlanSession.expires_at < datetime.utcnow()
    )
    expired_sessions = list(db.scalars(query).all())
    count = len(expired_sessions)
    for session in expired_sessions:
        db.delete(session)
    db.commit()
    return count


# =============================================================================
# Context Gathering
# =============================================================================


def get_available_tasks(db: Session, user_id: str = None) -> List[Task]:
    """Get all tasks that could be planned (TODO or IN_PROGRESS)."""
    query = select(Task).where(
        Task.status.in_([TaskStatus.TODO, TaskStatus.IN_PROGRESS])
    )
    if user_id:
        query = query.where(Task.user_id == user_id)
    return list(db.scalars(query).all())


def get_meetings_for_date(
    db: Session, plan_date: date, user_id: str = None
) -> List[Meeting]:
    """Get all meetings for a specific date."""
    start_of_day = datetime.combine(plan_date, datetime.min.time())
    end_of_day = datetime.combine(plan_date + timedelta(days=1), datetime.min.time())

    query = select(Meeting).where(
        and_(
            Meeting.datetime_start >= start_of_day,
            Meeting.datetime_start < end_of_day,
        )
    )
    if user_id:
        query = query.where(Meeting.user_id == user_id)

    return list(db.scalars(query.order_by(Meeting.datetime_start)).all())


def get_journal_context(
    db: Session, days: int = 7, user_id: str = None
) -> Optional[JournalContextSummary]:
    """Get journal insights context for planning."""
    cutoff_date = datetime.utcnow() - timedelta(days=days)

    query = select(JournalInsight).join(Journal).where(
        Journal.created_at >= cutoff_date
    )
    if user_id:
        query = query.where(Journal.user_id == user_id)

    insights = list(db.scalars(query.order_by(Journal.created_at.desc())).all())

    if not insights:
        return None

    # Calculate mood average
    mood_scores = [i.mood_score for i in insights if i.mood_score is not None]
    avg_mood = sum(mood_scores) / len(mood_scores) if mood_scores else None

    # Collect energy indicators
    all_energy = []
    for insight in insights:
        if insight.energy_indicators:
            all_energy.extend(insight.energy_indicators)

    # Determine energy trend based on indicators
    energy_trend = _determine_energy_trend(all_energy, mood_scores)

    # Collect themes
    all_themes = []
    for insight in insights:
        if insight.themes:
            all_themes.extend(insight.themes)
    # Get unique themes (most common first)
    theme_counts = {}
    for theme in all_themes:
        theme_counts[theme] = theme_counts.get(theme, 0) + 1
    sorted_themes = sorted(theme_counts.keys(), key=lambda t: theme_counts[t], reverse=True)

    # Determine workload recommendation
    workload_rec = _determine_workload_recommendation(avg_mood, energy_trend)

    return JournalContextSummary(
        recent_mood_average=round(avg_mood, 1) if avg_mood else None,
        energy_trend=energy_trend,
        detected_themes=sorted_themes[:5],  # Top 5 themes
        workload_recommendation=workload_rec,
    )


def _determine_energy_trend(energy_indicators: List[str], mood_scores: List[float]) -> str:
    """Determine energy trend from indicators and mood scores."""
    if not energy_indicators and not mood_scores:
        return "unknown"

    # Count positive/negative energy indicators
    positive_words = ["energetic", "motivated", "focused", "productive", "rested", "refreshed"]
    negative_words = ["tired", "exhausted", "drained", "fatigued", "sluggish", "unmotivated"]

    positive_count = sum(1 for e in energy_indicators if any(p in e.lower() for p in positive_words))
    negative_count = sum(1 for e in energy_indicators if any(n in e.lower() for n in negative_words))

    # Also consider mood scores
    if mood_scores:
        avg_mood = sum(mood_scores) / len(mood_scores)
        if avg_mood >= 7:
            positive_count += 2
        elif avg_mood <= 4:
            negative_count += 2

    if positive_count > negative_count + 2:
        return "high"
    elif negative_count > positive_count + 2:
        return "low"
    else:
        return "stable"


def _determine_workload_recommendation(avg_mood: Optional[float], energy_trend: str) -> str:
    """Determine recommended workload based on mood and energy."""
    if avg_mood is not None and avg_mood < 4:
        return "light"
    if energy_trend == "low":
        return "light"
    if avg_mood is not None and avg_mood >= 7 and energy_trend == "high":
        return "full"
    return "standard"


def get_historical_patterns(db: Session, user_id: str = None) -> PatternSummary:
    """Get historical productivity patterns."""
    # Get completed tasks from last 30 days
    cutoff_date = datetime.utcnow() - timedelta(days=30)

    query = select(Task).where(
        and_(
            Task.status == TaskStatus.COMPLETED,
            Task.updated_at >= cutoff_date,
        )
    )
    if user_id:
        query = query.where(Task.user_id == user_id)

    completed_tasks = list(db.scalars(query).all())

    # Calculate average tasks per day
    if completed_tasks:
        days_with_tasks = len(set(t.updated_at.date() for t in completed_tasks))
        avg_tasks = len(completed_tasks) / max(days_with_tasks, 1)
    else:
        avg_tasks = 0

    # Get total tasks for completion rate
    total_query = select(Task).where(Task.created_at >= cutoff_date)
    if user_id:
        total_query = total_query.where(Task.user_id == user_id)
    total_tasks = len(list(db.scalars(total_query).all()))
    completion_rate = len(completed_tasks) / max(total_tasks, 1) if total_tasks > 0 else 0

    # Determine productive hours (simplified - based on completion timestamps)
    productive_hours = _analyze_productive_hours(completed_tasks)

    return PatternSummary(
        typical_productive_hours=productive_hours,
        average_tasks_per_day=round(avg_tasks, 1),
        completion_rate=round(completion_rate, 2),
        success_patterns=_identify_success_patterns(completed_tasks),
    )


def _analyze_productive_hours(completed_tasks: List[Task]) -> List[str]:
    """Analyze which hours have most task completions."""
    hour_counts = {}
    for task in completed_tasks:
        if task.updated_at:
            hour = task.updated_at.hour
            hour_counts[hour] = hour_counts.get(hour, 0) + 1

    if not hour_counts:
        return ["09:00-12:00"]  # Default

    # Get top 3 hours
    sorted_hours = sorted(hour_counts.keys(), key=lambda h: hour_counts[h], reverse=True)[:3]
    return [f"{h:02d}:00-{h+1:02d}:00" for h in sorted(sorted_hours)]


def _identify_success_patterns(completed_tasks: List[Task]) -> List[str]:
    """Identify patterns in successfully completed tasks."""
    patterns = []

    if not completed_tasks:
        return ["No data yet - complete some tasks to see patterns"]

    # Check for priority patterns
    high_priority_count = sum(1 for t in completed_tasks if t.priority in [TaskPriority.HIGH, TaskPriority.URGENT])
    if high_priority_count / max(len(completed_tasks), 1) > 0.6:
        patterns.append("Strong focus on high-priority tasks")

    # Check for consistency
    if len(completed_tasks) >= 7:
        patterns.append("Consistent task completion")

    if not patterns:
        patterns.append("Building productivity patterns - keep going!")

    return patterns


# =============================================================================
# Task Suggestion Processing
# =============================================================================


def format_tasks_for_ai(tasks: List[Task]) -> str:
    """Format tasks as JSON for AI prompt."""
    task_data = []
    for task in tasks:
        task_data.append({
            "id": task.id,
            "title": task.title,
            "description": task.description[:200] if task.description else None,
            "priority": task.priority.value if task.priority else "medium",
            "due_date": task.due_date.isoformat() if task.due_date else None,
            "status": task.status.value if task.status else "todo",
        })
    return json.dumps(task_data, indent=2)


def format_meetings_for_ai(meetings: List[Meeting]) -> str:
    """Format meetings as JSON for AI prompt."""
    meeting_data = []
    for meeting in meetings:
        meeting_data.append({
            "id": meeting.id,
            "title": meeting.title,
            "start": meeting.datetime_start.isoformat() if meeting.datetime_start else None,
            "end": meeting.datetime_end.isoformat() if meeting.datetime_end else None,
            "duration_minutes": _calculate_meeting_duration(meeting),
        })
    return json.dumps(meeting_data, indent=2)


def _calculate_meeting_duration(meeting: Meeting) -> int:
    """Calculate meeting duration in minutes."""
    if meeting.datetime_start and meeting.datetime_end:
        delta = meeting.datetime_end - meeting.datetime_start
        return int(delta.total_seconds() / 60)
    return 60  # Default 1 hour


def process_ai_suggestions(
    ai_response: Dict[str, Any],
    tasks: List[Task],
) -> tuple[List[TaskWithSuggestion], List[TaskWithSuggestion]]:
    """Process AI suggestions and pair with task data."""
    suggestions_data = ai_response.get("suggestions", [])
    suggestions_map = {s["task_id"]: s for s in suggestions_data}

    suggested_tasks = []
    other_tasks = []

    for task in tasks:
        task_read = TaskRead.model_validate(task)

        suggestion_data = suggestions_map.get(task.id, {})
        suggestion = TaskSuggestion(
            task_id=task.id,
            suggested=suggestion_data.get("suggested", False),
            reasoning=suggestion_data.get("reasoning", "No specific reasoning provided"),
            suggested_time_slot=suggestion_data.get("suggested_time_slot", "morning"),
            energy_match=suggestion_data.get("energy_match", "medium"),
            priority_score=suggestion_data.get("priority_score", 0.5),
        )

        task_with_suggestion = TaskWithSuggestion(task=task_read, suggestion=suggestion)

        if suggestion.suggested:
            suggested_tasks.append(task_with_suggestion)
        else:
            other_tasks.append(task_with_suggestion)

    # Sort suggested tasks by priority score (highest first)
    suggested_tasks.sort(key=lambda t: t.suggestion.priority_score, reverse=True)

    return suggested_tasks, other_tasks


def build_meeting_suggestions(meetings: List[Meeting]) -> List[MeetingWithSuggestion]:
    """Build meeting suggestions with prep time recommendations."""
    result = []
    for meeting in meetings:
        # Suggest prep time based on meeting title/type
        prep_time, prep_reason = _suggest_meeting_prep(meeting)

        suggestion = MeetingPrepSuggestion(
            suggested_prep_time=prep_time,
            prep_reason=prep_reason,
        )

        meeting_with_suggestion = MeetingWithSuggestion(
            id=meeting.id,
            title=meeting.title,
            datetime_start=meeting.datetime_start,
            datetime_end=meeting.datetime_end,
            location=meeting.location,
            suggestion=suggestion,
        )
        result.append(meeting_with_suggestion)

    return result


def _suggest_meeting_prep(meeting: Meeting) -> tuple[int, Optional[str]]:
    """Suggest prep time for a meeting based on its characteristics."""
    title_lower = meeting.title.lower() if meeting.title else ""

    # Important meetings get more prep time
    important_keywords = ["client", "interview", "presentation", "review", "demo", "board"]
    if any(keyword in title_lower for keyword in important_keywords):
        return 30, "Important meeting - consider reviewing materials and preparing talking points"

    # Regular meetings get some prep time
    regular_keywords = ["standup", "sync", "1:1", "one-on-one", "check-in"]
    if any(keyword in title_lower for keyword in regular_keywords):
        return 10, "Quick prep - review any action items from previous meeting"

    # Default suggestion
    return 15, None


# =============================================================================
# Plan Finalization
# =============================================================================


def save_daily_plan(
    db: Session,
    plan_date: date,
    plan_content: Dict[str, Any],
) -> DailyPlan:
    """Save or update a daily plan."""
    # Check if plan exists for this date
    existing = db.query(DailyPlan).filter(DailyPlan.plan_date == plan_date).first()

    task_priorities = plan_content.get("task_priorities", [])
    # Extract just the IDs if task_priorities contains objects
    if task_priorities and isinstance(task_priorities[0], dict):
        task_priority_ids = [t.get("task_id", t.get("id")) for t in task_priorities]
    else:
        task_priority_ids = task_priorities

    time_blocks = plan_content.get("time_blocks", [])
    focus_areas = plan_content.get("focus_areas", [])
    if isinstance(focus_areas, list):
        focus_areas_str = ", ".join(focus_areas)
    else:
        focus_areas_str = focus_areas

    if existing:
        existing.plan_content = plan_content
        existing.task_priorities = task_priority_ids
        existing.time_blocks = time_blocks
        existing.energy_recommendations = plan_content.get("energy_recommendations", "")
        existing.focus_areas = focus_areas_str
        existing.breaks = plan_content.get("breaks", [])
        db.commit()
        db.refresh(existing)
        return existing
    else:
        plan = DailyPlan(
            plan_date=plan_date,
            plan_content=plan_content,
            task_priorities=task_priority_ids,
            time_blocks=time_blocks,
            energy_recommendations=plan_content.get("energy_recommendations", ""),
            focus_areas=focus_areas_str,
            breaks=plan_content.get("breaks", []),
        )
        db.add(plan)
        db.commit()
        db.refresh(plan)
        return plan


# =============================================================================
# Template Management
# =============================================================================


def create_template(
    db: Session,
    name: str,
    day_type: DayType,
    template_data: Dict[str, Any],
    description: str = None,
    preferences: Dict[str, Any] = None,
) -> PlanTemplate:
    """Create a new plan template."""
    template = PlanTemplate(
        name=name,
        description=description,
        day_type=day_type,
        template_data=template_data,
        preferences=preferences,
    )
    db.add(template)
    db.commit()
    db.refresh(template)
    return template


def get_template(db: Session, template_id: int) -> Optional[PlanTemplate]:
    """Get a template by ID."""
    return db.query(PlanTemplate).filter(PlanTemplate.id == template_id).first()


def get_templates(
    db: Session,
    day_type: DayType = None,
    limit: int = 50,
) -> List[PlanTemplate]:
    """Get templates with optional filtering."""
    query = db.query(PlanTemplate)
    if day_type:
        query = query.filter(PlanTemplate.day_type == day_type)
    return query.order_by(PlanTemplate.times_used.desc()).limit(limit).all()


def use_template(db: Session, template_id: int) -> Optional[PlanTemplate]:
    """Mark a template as used and return it."""
    template = get_template(db, template_id)
    if template:
        template.increment_usage()
        db.commit()
        db.refresh(template)
    return template


def delete_template(db: Session, template_id: int) -> bool:
    """Delete a template."""
    template = get_template(db, template_id)
    if not template:
        return False
    db.delete(template)
    db.commit()
    return True


# =============================================================================
# Utility Functions
# =============================================================================


def build_context_recommendations(
    tasks: List[Task],
    meetings: List[Meeting],
    journal_context: Optional[JournalContextSummary],
    patterns: PatternSummary,
) -> ContextRecommendations:
    """Build AI recommendations based on gathered context."""
    # Calculate recommended task count
    base_task_count = 5
    if journal_context:
        if journal_context.workload_recommendation == "light":
            base_task_count = 3
        elif journal_context.workload_recommendation == "full":
            base_task_count = 7

    # Adjust for meetings
    meeting_hours = sum(_calculate_meeting_duration(m) for m in meetings) / 60
    if meeting_hours > 4:
        base_task_count = max(2, base_task_count - 2)

    # Determine energy level
    energy_level = "medium"
    if journal_context:
        if journal_context.energy_trend == "high":
            energy_level = "high"
        elif journal_context.energy_trend == "low":
            energy_level = "low"

    # Build focus areas
    focus_areas = []
    urgent_tasks = [t for t in tasks if t.priority == TaskPriority.URGENT]
    if urgent_tasks:
        focus_areas.append("Urgent tasks")
    due_today = [t for t in tasks if t.due_date and t.due_date.date() == date.today()]
    if due_today:
        focus_areas.append("Tasks due today")
    if not focus_areas:
        focus_areas.append("General productivity")

    # Build warnings
    warnings = []
    if meeting_hours > 6:
        warnings.append("Very heavy meeting day - focus on essential tasks only")
    elif meeting_hours > 4:
        warnings.append("Heavy meeting day - consider fewer tasks")
    if journal_context and journal_context.recent_mood_average and journal_context.recent_mood_average < 4:
        warnings.append("Recent entries suggest lower energy - be gentle with yourself")

    return ContextRecommendations(
        recommended_task_count=base_task_count,
        energy_level_today=energy_level,
        focus_areas=focus_areas,
        warnings=warnings,
    )
