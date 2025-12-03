"""Custom Plan Builder API endpoints for multi-step planning wizard."""

import json
import logging
from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.plan_template import DayType
from app.schemas.custom_plan import (
    CustomPlanInitRequest,
    CustomPlanContext,
    TaskSuggestionRequest,
    TaskSuggestionsResponse,
    PlanOptimizeRequest,
    OptimizedPlanResponse,
    FinalizePlanRequest,
    FinalizePlanResponse,
    PlanTemplateRead,
    TemplateListResponse,
    SessionStatusRead,
    TaskPriorityWithReasoning,
    OptimizedTimeBlock,
)
from app.services import custom_plan_service as cps
from app.services.ai import get_configured_service
from app.services.ai.prompts import (
    TASK_SUGGESTION_SYSTEM,
    PLAN_OPTIMIZATION_SYSTEM,
    format_task_suggestion_prompt,
    format_plan_optimization_prompt,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/ai/custom-plan", tags=["Custom Plan Builder"])


# =============================================================================
# Initialize Endpoint
# =============================================================================


@router.post("/initialize", response_model=CustomPlanContext)
async def initialize_custom_plan(
    request: CustomPlanInitRequest,
    db: Session = Depends(get_db),
):
    """Initialize a Custom Plan Builder session.

    Step 1 of the wizard - gathers context from tasks, meetings, and journals,
    then returns AI-powered suggestions for the day.
    """
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Create session
    session = cps.create_session(
        db=db,
        plan_date=request.plan_date,
        consider_energy=request.consider_energy,
    )

    # Gather context
    tasks = cps.get_available_tasks(db)
    meetings = cps.get_meetings_for_date(db, request.plan_date)

    # Get journal context if energy consideration is enabled
    journal_context = None
    if request.consider_energy:
        journal_context = cps.get_journal_context(db)

    # Get historical patterns
    patterns = cps.get_historical_patterns(db)

    # Build meeting suggestions
    meetings_with_suggestions = cps.build_meeting_suggestions(meetings)

    # Format data for AI
    tasks_json = cps.format_tasks_for_ai(tasks)
    meetings_json = cps.format_meetings_for_ai(meetings)

    # Build energy context for AI prompt
    energy_context = None
    if journal_context:
        energy_context = {
            "mood_average": journal_context.recent_mood_average,
            "energy_trend": journal_context.energy_trend,
            "themes": journal_context.detected_themes,
            "workload_recommendation": journal_context.workload_recommendation,
        }

    # Get AI task suggestions
    prompt = format_task_suggestion_prompt(
        date=request.plan_date.isoformat(),
        tasks_json=tasks_json,
        meetings_json=meetings_json,
        energy_context=energy_context,
    )

    try:
        ai_response = await ai_service.complete_json(
            prompt=prompt,
            system=TASK_SUGGESTION_SYSTEM,
            max_tokens=2000,
        )

        if "error" in ai_response:
            logger.error(f"AI suggestion error: {ai_response['error']}")
            # Continue with empty suggestions rather than failing
            ai_response = {"suggestions": [], "workload_assessment": "moderate"}

    except Exception as e:
        logger.error(f"AI suggestion request failed: {e}")
        ai_response = {"suggestions": [], "workload_assessment": "moderate"}

    # Process AI suggestions
    suggested_tasks, other_tasks = cps.process_ai_suggestions(ai_response, tasks)

    # Store suggestions in session
    suggestions_data = [
        {
            "task_id": t.task.id,
            "suggested": t.suggestion.suggested,
            "reasoning": t.suggestion.reasoning,
            "suggested_time_slot": t.suggestion.suggested_time_slot,
            "energy_match": t.suggestion.energy_match,
            "priority_score": t.suggestion.priority_score,
        }
        for t in suggested_tasks + other_tasks
    ]
    cps.update_session_context(
        db=db,
        session_id=session.session_id,
        task_suggestions=suggestions_data,
        context_data={
            "workload_assessment": ai_response.get("workload_assessment", "moderate"),
            "energy_recommendation": ai_response.get("energy_recommendation"),
            "warnings": ai_response.get("warnings", []),
        },
    )

    # Build recommendations
    recommendations = cps.build_context_recommendations(
        tasks=tasks,
        meetings=meetings,
        journal_context=journal_context,
        patterns=patterns,
    )

    # Add AI warnings to recommendations
    if ai_response.get("warnings"):
        recommendations.warnings.extend(ai_response["warnings"])

    return CustomPlanContext(
        session_id=session.session_id,
        plan_date=request.plan_date,
        available_tasks=suggested_tasks + other_tasks,
        meetings=meetings_with_suggestions,
        journal_context=journal_context,
        patterns=patterns,
        recommendations=recommendations,
    )


# =============================================================================
# Task Suggestions Endpoint
# =============================================================================


@router.post("/suggest-tasks", response_model=TaskSuggestionsResponse)
async def get_task_suggestions(
    request: TaskSuggestionRequest,
    db: Session = Depends(get_db),
):
    """Get or refresh AI task suggestions for a session.

    Can be called to regenerate suggestions with different energy settings.
    """
    session = cps.get_active_session(db, request.session_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found or expired",
        )

    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Update energy preference if changed
    if session.consider_energy != request.consider_energy:
        session.consider_energy = request.consider_energy
        db.commit()

    # Gather fresh data
    tasks = cps.get_available_tasks(db)
    meetings = cps.get_meetings_for_date(db, request.plan_date)

    # Get journal context if enabled
    energy_context = None
    if request.consider_energy:
        journal_context = cps.get_journal_context(db)
        if journal_context:
            energy_context = {
                "mood_average": journal_context.recent_mood_average,
                "energy_trend": journal_context.energy_trend,
                "themes": journal_context.detected_themes,
                "workload_recommendation": journal_context.workload_recommendation,
            }

    # Format data for AI
    tasks_json = cps.format_tasks_for_ai(tasks)
    meetings_json = cps.format_meetings_for_ai(meetings)

    prompt = format_task_suggestion_prompt(
        date=request.plan_date.isoformat(),
        tasks_json=tasks_json,
        meetings_json=meetings_json,
        energy_context=energy_context,
    )

    try:
        ai_response = await ai_service.complete_json(
            prompt=prompt,
            system=TASK_SUGGESTION_SYSTEM,
            max_tokens=2000,
        )

        if "error" in ai_response:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI suggestion failed: {ai_response['error']}",
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"AI suggestion error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get suggestions: {str(e)}",
        )

    # Process suggestions
    suggested_tasks, other_tasks = cps.process_ai_suggestions(ai_response, tasks)

    # Update session
    suggestions_data = [
        {
            "task_id": t.task.id,
            "suggested": t.suggestion.suggested,
            "reasoning": t.suggestion.reasoning,
            "suggested_time_slot": t.suggestion.suggested_time_slot,
            "energy_match": t.suggestion.energy_match,
            "priority_score": t.suggestion.priority_score,
        }
        for t in suggested_tasks + other_tasks
    ]
    cps.update_session_context(
        db=db,
        session_id=request.session_id,
        task_suggestions=suggestions_data,
    )

    return TaskSuggestionsResponse(
        session_id=request.session_id,
        suggested_tasks=suggested_tasks,
        other_tasks=other_tasks,
        workload_assessment=ai_response.get("workload_assessment", "moderate"),
        energy_recommendation=ai_response.get("energy_recommendation"),
    )


# =============================================================================
# Optimize Plan Endpoint
# =============================================================================


@router.post("/optimize", response_model=OptimizedPlanResponse)
async def optimize_plan(
    request: PlanOptimizeRequest,
    db: Session = Depends(get_db),
):
    """Generate an optimized plan from user's task and meeting selections.

    Step 4 of the wizard - AI creates an optimized schedule based on
    the user's selections from steps 2 and 3.
    """
    session = cps.get_active_session(db, request.session_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found or expired",
        )

    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Update session with selections
    cps.update_session_context(
        db=db,
        session_id=request.session_id,
        selected_tasks=request.selected_task_ids,
        selected_meetings=[m.model_dump() for m in request.selected_meetings],
    )
    cps.update_session_step(db, request.session_id, 4)

    # Get selected tasks
    all_tasks = cps.get_available_tasks(db)
    selected_tasks = [t for t in all_tasks if t.id in request.selected_task_ids]

    # Get meetings for the day
    meetings = cps.get_meetings_for_date(db, request.plan_date)

    # Format data for AI
    selected_tasks_json = cps.format_tasks_for_ai(selected_tasks)

    # Format meetings with prep time
    meetings_data = []
    meeting_selection_map = {m.meeting_id: m for m in request.selected_meetings}
    for meeting in meetings:
        selection = meeting_selection_map.get(meeting.id)
        meeting_info = {
            "id": meeting.id,
            "title": meeting.title,
            "start": meeting.datetime_start.isoformat() if meeting.datetime_start else None,
            "end": meeting.datetime_end.isoformat() if meeting.datetime_end else None,
        }
        if selection and selection.include_prep:
            meeting_info["prep_minutes"] = selection.prep_minutes
        meetings_data.append(meeting_info)
    meetings_json = json.dumps(meetings_data, indent=2)

    # Build context summary
    context = None
    if session.consider_energy:
        journal_context = cps.get_journal_context(db)
        if journal_context:
            context = f"User energy context: Mood average {journal_context.recent_mood_average}/10, " \
                      f"trend: {journal_context.energy_trend}, recommendation: {journal_context.workload_recommendation}"

    # Extract preferences
    work_start = "09:00"
    work_end = "17:00"
    peak_energy = "10:00"
    break_duration = 15
    if request.preferences:
        work_start = request.preferences.get("work_start_time", work_start)
        work_end = request.preferences.get("work_end_time", work_end)
        peak_energy = request.preferences.get("peak_energy_time", peak_energy)
        break_duration = request.preferences.get("preferred_break_duration", break_duration)

    prompt = format_plan_optimization_prompt(
        date=request.plan_date.isoformat(),
        selected_tasks=selected_tasks_json,
        meetings=meetings_json,
        work_start=work_start,
        work_end=work_end,
        peak_energy=peak_energy,
        break_duration=break_duration,
        context=context,
    )

    try:
        ai_response = await ai_service.complete_json(
            prompt=prompt,
            system=PLAN_OPTIMIZATION_SYSTEM,
            max_tokens=2500,
        )

        if "error" in ai_response:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI optimization failed: {ai_response['error']}",
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"AI optimization error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to optimize plan: {str(e)}",
        )

    # Process AI response into structured format
    task_priorities = [
        TaskPriorityWithReasoning(
            task_id=p.get("task_id"),
            priority_order=p.get("priority_order", i + 1),
            reasoning=p.get("reasoning", ""),
        )
        for i, p in enumerate(ai_response.get("task_priorities", []))
    ]

    time_blocks = [
        OptimizedTimeBlock(
            start=b.get("start", ""),
            end=b.get("end", ""),
            activity=b.get("activity", ""),
            task_ids=b.get("task_ids", []),
            energy_level=b.get("energy_level", "medium"),
            is_break=b.get("is_break", False),
            is_meeting=b.get("is_meeting", False),
        )
        for b in ai_response.get("time_blocks", [])
    ]

    optimization_notes = ai_response.get("optimization_notes", [])

    # Store generated plan in session
    cps.update_session_context(
        db=db,
        session_id=request.session_id,
        generated_plan=ai_response,
        optimization_notes=optimization_notes,
    )

    return OptimizedPlanResponse(
        session_id=request.session_id,
        plan_date=request.plan_date,
        task_priorities=task_priorities,
        time_blocks=time_blocks,
        energy_recommendations=ai_response.get("energy_recommendations", ""),
        focus_areas=ai_response.get("focus_areas", []),
        breaks=ai_response.get("breaks", []),
        optimization_notes=optimization_notes,
    )


# =============================================================================
# Finalize Plan Endpoint
# =============================================================================


@router.post("/finalize", response_model=FinalizePlanResponse)
async def finalize_plan(
    request: FinalizePlanRequest,
    db: Session = Depends(get_db),
):
    """Finalize and save the custom plan.

    Step 5 of the wizard - saves the final plan and optionally creates a template.
    """
    session = cps.get_active_session(db, request.session_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found or expired",
        )

    # Save the daily plan
    try:
        plan = cps.save_daily_plan(
            db=db,
            plan_date=request.plan_date,
            plan_content=request.final_plan,
        )
    except Exception as e:
        logger.error(f"Failed to save plan: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save plan: {str(e)}",
        )

    # Create template if requested
    template_id = None
    template_name = None
    if request.save_as_template and request.template_name:
        try:
            template = cps.create_template(
                db=db,
                name=request.template_name,
                day_type=request.template_day_type or DayType.CUSTOM,
                template_data=request.final_plan,
                description=f"Template created from {request.plan_date}",
            )
            template_id = template.id
            template_name = template.name
        except Exception as e:
            logger.error(f"Failed to create template: {e}")
            # Don't fail the whole request, just skip template creation

    # Clean up session
    cps.delete_session(db, request.session_id)

    return FinalizePlanResponse(
        plan_id=plan.id,
        plan_date=request.plan_date,
        template_id=template_id,
        template_name=template_name,
        success=True,
    )


# =============================================================================
# Template Endpoints
# =============================================================================


@router.get("/templates", response_model=TemplateListResponse)
async def list_templates(
    day_type: Optional[DayType] = None,
    db: Session = Depends(get_db),
):
    """List available plan templates."""
    templates = cps.get_templates(db, day_type=day_type)
    return TemplateListResponse(
        templates=[PlanTemplateRead.model_validate(t) for t in templates],
        total=len(templates),
    )


@router.get("/templates/{template_id}", response_model=PlanTemplateRead)
async def get_template(
    template_id: int,
    db: Session = Depends(get_db),
):
    """Get a specific template by ID."""
    template = cps.get_template(db, template_id)
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template not found",
        )
    return PlanTemplateRead.model_validate(template)


@router.delete("/templates/{template_id}")
async def delete_template(
    template_id: int,
    db: Session = Depends(get_db),
):
    """Delete a template."""
    if not cps.delete_template(db, template_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template not found",
        )
    return {"success": True}


# =============================================================================
# Session Endpoints
# =============================================================================


@router.get("/session/{session_id}", response_model=SessionStatusRead)
async def get_session_status(
    session_id: str,
    db: Session = Depends(get_db),
):
    """Get the status of a planning session."""
    session = cps.get_session(db, session_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found",
        )
    return SessionStatusRead(
        session_id=session.session_id,
        plan_date=session.plan_date,
        current_step=session.current_step,
        consider_energy=session.consider_energy,
        is_expired=session.is_expired(),
        created_at=session.created_at,
        expires_at=session.expires_at,
    )


@router.delete("/session/{session_id}")
async def cancel_session(
    session_id: str,
    db: Session = Depends(get_db),
):
    """Cancel and delete a planning session."""
    if not cps.delete_session(db, session_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found",
        )
    return {"success": True}
