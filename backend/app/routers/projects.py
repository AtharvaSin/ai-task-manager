"""Project Intelligence API endpoints."""

import logging
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.project import ProjectStatus
from app.models.project_chat import MessageRole
from app.models.task import TaskStatus
from app.models.user import User
from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectRead,
    ProjectListRead,
    ChatMessageCreate,
    ChatMessageRead,
    ChatResponse,
    ChatHistoryRead,
    ResearchReportRead,
    RoadmapRead,
    RoadmapUpdate,
    RoadmapGenerateRequest,
    TaskSuggestion,
    TaskSuggestionRequest,
    TaskSuggestionResponse,
    CreateTasksRequest,
    CreateTasksResponse,
    # Research Artifact schemas
    ResearchType,
    ResearchStatus,
    ResearchArtifact,
    ResearchArtifactCreate,
    ResearchArtifactUpdate,
    ResearchArtifactListRead,
    ResearchLinkRequest,
    # Roadmap Chat schemas
    RoadmapChatRequest,
    RoadmapChatResponse,
    ApplyChangesRequest,
    RejectChangesRequest,
    ProposedChanges,
    RoadmapChange,
    RoadmapChangeType,
    RoadmapChangeTarget,
    # Research-to-Roadmap schemas
    RoadmapSuggestionsResponse,
    RoadmapSuggestion,
    # Chat Command schemas
    EnhancedChatResponse,
    ChatCommandResultRead,
    CommandConfirmRequest,
    CommandConfirmResponse,
)
from app.schemas.task import TaskRead
from app.services import project_service
from app.services.ai import get_configured_service
from app.services.chat_command_service import ChatCommandService
from app.services.command_executor_service import CommandExecutorService
from app.models.pending_command import CommandType, CommandStatus
from app.services.ai.prompts import (
    PROJECT_CHAT_SYSTEM,
    RESEARCH_REPORT_SYSTEM,
    ROADMAP_GENERATION_SYSTEM,
    CHAT_CONDENSATION_SYSTEM,
    format_project_chat_prompt,
    format_research_report_prompt,
    format_roadmap_generation_prompt,
    format_chat_condensation_prompt,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/projects", tags=["Projects"])


# =============================================================================
# Project CRUD Endpoints
# =============================================================================

@router.post("/", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Create a new project."""
    return project_service.create_project(db, project, current_user.id)


@router.get("/", response_model=List[ProjectListRead])
def list_projects(
    skip: int = 0,
    limit: int = 100,
    status: Optional[ProjectStatus] = None,
    include_archived: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get a list of projects for the current user."""
    return project_service.get_projects(
        db,
        user_id=current_user.id,
        skip=skip,
        limit=limit,
        status=status,
        include_archived=include_archived,
    )


@router.get("/{project_id}", response_model=ProjectRead)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get a single project by ID."""
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )
    return project


@router.put("/{project_id}", response_model=ProjectRead)
def update_project(
    project_id: int,
    project: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Update an existing project."""
    updated_project = project_service.update_project(db, project_id, project, current_user.id)
    if not updated_project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )
    return updated_project


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    permanent: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Delete a project (soft delete by default, permanent if specified)."""
    if permanent:
        deleted = project_service.hard_delete_project(db, project_id, current_user.id)
    else:
        deleted = project_service.delete_project(db, project_id, current_user.id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )
    return None


# =============================================================================
# Chat Endpoints
# =============================================================================

@router.get("/{project_id}/chat", response_model=ChatHistoryRead)
def get_chat_history(
    project_id: int,
    include_condensed: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get chat history for a project."""
    # Verify project exists and belongs to user
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    messages = project_service.get_chat_messages(db, project_id, current_user.id, include_condensed)
    condensed_count = sum(1 for m in messages if m.is_condensed) if include_condensed else 0

    return ChatHistoryRead(
        messages=[ChatMessageRead.model_validate(m) for m in messages],
        condensed_count=condensed_count,
    )


@router.post("/{project_id}/chat", response_model=ChatResponse)
async def send_chat_message(
    project_id: int,
    message: ChatMessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Send a message and get AI response."""
    # Verify project exists
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    # Get AI service
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Save user message
    user_msg = project_service.create_chat_message(
        db, project_id, MessageRole.USER, message.content
    )

    # Get recent messages for context
    recent_messages = project_service.get_chat_messages(db, project_id, current_user.id)
    recent_text = "\n".join([
        f"{m.role.value}: {m.content}"
        for m in recent_messages[-10:]  # Last 10 messages
    ])

    # Format prompt
    prompt = format_project_chat_prompt(
        project_name=project.name,
        project_description=project.description,
        project_goals=project.goals,
        context_summary=project.ai_context_summary,
        recent_messages=recent_text,
        user_message=message.content,
    )

    try:
        # Get AI response
        response = await ai_service.complete(
            prompt=prompt,
            system=PROJECT_CHAT_SYSTEM,
            max_tokens=1000,
        )

        # Save assistant message (extract content from AIResponse)
        assistant_msg = project_service.create_chat_message(
            db, project_id, MessageRole.ASSISTANT, response.content
        )

        return ChatResponse(
            user_message=ChatMessageRead.model_validate(user_msg),
            assistant_message=ChatMessageRead.model_validate(assistant_msg),
        )

    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get AI response: {str(e)}",
        )


@router.post("/{project_id}/chat/condense", status_code=status.HTTP_200_OK)
async def condense_chat_history(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Condense old chat messages into a summary."""
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Get all messages
    messages = project_service.get_chat_messages(db, project_id, current_user.id)
    if len(messages) <= 10:
        return {"message": "Not enough messages to condense", "condensed_count": 0}

    # Messages to condense (all except last 10)
    to_condense = messages[:-10]
    chat_text = "\n".join([f"{m.role.value}: {m.content}" for m in to_condense])

    try:
        # Generate summary
        prompt = format_chat_condensation_prompt(chat_text)
        response = await ai_service.complete(
            prompt=prompt,
            system=CHAT_CONDENSATION_SYSTEM,
            max_tokens=500,
        )
        summary = response.content

        # Update project context summary
        project_service.update_project_context_summary(db, project_id, current_user.id, summary)

        # Create summary message
        summary_msg = project_service.create_chat_message(
            db, project_id, MessageRole.SYSTEM,
            f"[Context Summary]\n{summary}"
        )

        # Mark old messages as condensed
        message_ids = [m.id for m in to_condense]
        condensed_count = project_service.condense_chat_messages(
            db, project_id, message_ids, summary_msg.id
        )

        return {"message": "Chat history condensed", "condensed_count": condensed_count}

    except Exception as e:
        logger.error(f"Condensation error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to condense chat: {str(e)}",
        )


@router.delete("/{project_id}/chat", status_code=status.HTTP_204_NO_CONTENT)
def clear_chat_history(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Clear all chat history for a project."""
    cleared = project_service.clear_chat_history(db, project_id, current_user.id)
    if not cleared:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )
    return None


# =============================================================================
# Research Report Endpoints
# =============================================================================

@router.post("/{project_id}/research", response_model=ResearchReportRead)
async def generate_research_report(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Generate a research report from chat context."""
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Build context from chat history
    messages = project_service.get_chat_messages(db, project_id, current_user.id)
    context = "\n".join([f"{m.role.value}: {m.content}" for m in messages])

    # Add existing context summary if available
    if project.ai_context_summary:
        context = f"Previous Summary:\n{project.ai_context_summary}\n\nRecent Chat:\n{context}"

    prompt = format_research_report_prompt(
        project_name=project.name,
        project_goals=project.goals,
        context=context,
    )

    try:
        result = await ai_service.complete_json(
            prompt=prompt,
            system=RESEARCH_REPORT_SYSTEM,
            max_tokens=2000,
        )

        if "error" in result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI generation failed: {result['error']}",
            )

        # Save report to project
        project_service.update_project_research_report(db, project_id, current_user.id, result)

        from datetime import datetime
        return ResearchReportRead(
            project_id=project_id,
            report=result,
            generated_at=datetime.now(),
        )

    except Exception as e:
        logger.error(f"Research report error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate research report: {str(e)}",
        )


@router.get("/{project_id}/research", response_model=ResearchReportRead)
def get_research_report(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get the existing research report for a project."""
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    return ResearchReportRead(
        project_id=project_id,
        report=project.research_report,
        generated_at=project.updated_at if project.research_report else None,
    )


# =============================================================================
# Roadmap Endpoints
# =============================================================================

@router.post("/{project_id}/roadmap", response_model=RoadmapRead)
async def generate_roadmap(
    project_id: int,
    request: RoadmapGenerateRequest = RoadmapGenerateRequest(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Generate or regenerate a roadmap from project context."""
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    # Check if roadmap already exists and regenerate not requested
    existing_roadmap = project_service.get_roadmap(db, project_id, current_user.id)
    if existing_roadmap and not request.regenerate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Roadmap already exists. Set regenerate=true to replace it.",
        )

    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Build context
    context = project.ai_context_summary or ""
    messages = project_service.get_chat_messages(db, project_id, current_user.id)
    if messages:
        recent_chat = "\n".join([f"{m.role.value}: {m.content}" for m in messages[-10:]])
        context = f"{context}\n\nRecent Discussion:\n{recent_chat}"

    # Research summary
    research_summary = ""
    if project.research_report:
        # Handle both dict and list formats for research_report
        if isinstance(project.research_report, dict):
            research_summary = project.research_report.get("executive_summary", "")
        elif isinstance(project.research_report, list) and len(project.research_report) > 0:
            # If it's a list, try to extract summary from first item or concatenate key findings
            first_item = project.research_report[0]
            if isinstance(first_item, dict):
                research_summary = first_item.get("executive_summary", first_item.get("summary", ""))
            else:
                research_summary = str(first_item)

    prompt = format_roadmap_generation_prompt(
        project_name=project.name,
        project_goals=project.goals,
        context=context,
        research_summary=research_summary,
    )

    try:
        result = await ai_service.complete_json(
            prompt=prompt,
            system=ROADMAP_GENERATION_SYSTEM,
            max_tokens=3000,
        )

        if "error" in result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI generation failed: {result['error']}",
            )

        # Create or update roadmap
        roadmap = project_service.create_or_update_roadmap(
            db,
            project_id,
            current_user.id,
            phases=result.get("phases", []),
            risks=result.get("risks", []),
            dependencies=result.get("dependencies", []),
            recommendations=result.get("recommendations"),
        )

        # Update project status to planning
        if project.status == ProjectStatus.IDEATION:
            project_service.update_project(
                db, project_id,
                ProjectUpdate(status=ProjectStatus.PLANNING),
                current_user.id
            )

        return RoadmapRead.model_validate(roadmap)

    except Exception as e:
        logger.error(f"Roadmap generation error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate roadmap: {str(e)}",
        )


@router.get("/{project_id}/roadmap", response_model=RoadmapRead)
def get_roadmap(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get the roadmap for a project."""
    roadmap = project_service.get_roadmap(db, project_id, current_user.id)
    if not roadmap:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Roadmap for project {project_id} not found",
        )
    return RoadmapRead.model_validate(roadmap)


@router.put("/{project_id}/roadmap", response_model=RoadmapRead)
def update_roadmap(
    project_id: int,
    update: RoadmapUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Manually update a roadmap."""
    roadmap = project_service.update_roadmap(db, project_id, current_user.id, update)
    if not roadmap:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Roadmap for project {project_id} not found",
        )
    return RoadmapRead.model_validate(roadmap)


# =============================================================================
# Task Suggestion Endpoints
# =============================================================================

@router.post("/{project_id}/suggest-tasks", response_model=TaskSuggestionResponse)
def get_task_suggestions(
    project_id: int,
    request: TaskSuggestionRequest = TaskSuggestionRequest(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get task suggestions from the roadmap."""
    suggestions = project_service.get_task_suggestions_from_roadmap(
        db,
        project_id,
        current_user.id,
        phase_name=request.phase_name,
        milestone_name=request.milestone_name,
    )

    return TaskSuggestionResponse(
        suggestions=suggestions,
        total_count=len(suggestions),
    )


@router.post("/{project_id}/create-tasks", response_model=CreateTasksResponse)
def create_tasks_from_suggestions(
    project_id: int,
    request: CreateTasksRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Create tasks from approved suggestions."""
    created_ids = project_service.create_tasks_from_suggestions(
        db, project_id, current_user.id, request.tasks
    )

    if not created_ids and request.tasks:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    return CreateTasksResponse(
        created_count=len(created_ids),
        task_ids=created_ids,
    )


@router.get("/{project_id}/tasks", response_model=List[TaskRead])
def get_project_tasks(
    project_id: int,
    status: Optional[TaskStatus] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get all tasks linked to a project."""
    tasks = project_service.get_project_tasks(db, project_id, current_user.id, status)
    return tasks


# =============================================================================
# Research Artifact Endpoints (Multi-Report Support)
# =============================================================================

@router.get("/{project_id}/research/artifacts", response_model=ResearchArtifactListRead)
def list_research_artifacts(
    project_id: int,
    type_filter: Optional[ResearchType] = None,
    status_filter: Optional[ResearchStatus] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """List all research artifacts for a project."""
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    artifacts = project_service.get_research_artifacts(
        db, project_id, current_user.id, type_filter, status_filter
    )

    return ResearchArtifactListRead(
        artifacts=artifacts,
        total=len(artifacts),
    )


@router.get("/{project_id}/research/artifacts/{artifact_id}", response_model=ResearchArtifact)
def get_research_artifact(
    project_id: int,
    artifact_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get a single research artifact by ID."""
    artifact = project_service.get_research_artifact(
        db, project_id, current_user.id, artifact_id
    )

    if not artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Research artifact with id {artifact_id} not found",
        )

    return artifact


@router.post("/{project_id}/research/artifacts", response_model=ResearchArtifact, status_code=status.HTTP_201_CREATED)
async def generate_research_artifact(
    project_id: int,
    request: ResearchArtifactCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Generate a new research artifact."""
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Build context from chat history
    messages = project_service.get_chat_messages(db, project_id, current_user.id)
    context = "\n".join([f"{m.role.value}: {m.content}" for m in messages])

    # Add existing context summary if available
    if project.ai_context_summary:
        context = f"Previous Summary:\n{project.ai_context_summary}\n\nRecent Chat:\n{context}"

    # Add focus areas if provided
    focus_context = ""
    if request.focus_areas:
        focus_context = f"\n\nFocus Areas: {', '.join(request.focus_areas)}"

    prompt = format_research_report_prompt(
        project_name=project.name,
        project_goals=project.goals,
        context=context + focus_context,
        research_type=request.type.value,
    )

    try:
        result = await ai_service.complete_json(
            prompt=prompt,
            system=RESEARCH_REPORT_SYSTEM,
            max_tokens=2000,
        )

        if "error" in result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI generation failed: {result['error']}",
            )

        # Generate title if not provided
        title = request.title
        if not title:
            title_map = {
                ResearchType.GENERAL: "General Research",
                ResearchType.COMPETITOR: "Competitor Analysis",
                ResearchType.MARKET: "Market Research",
                ResearchType.TECHNICAL: "Technical Analysis",
            }
            title = title_map.get(request.type, "Research Report")

        # Create the artifact
        artifact = project_service.create_research_artifact(
            db, project_id, current_user.id, request, result, title
        )

        if not artifact:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to save research artifact",
            )

        return artifact

    except Exception as e:
        logger.error(f"Research artifact generation error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate research artifact: {str(e)}",
        )


@router.put("/{project_id}/research/artifacts/{artifact_id}", response_model=ResearchArtifact)
def update_research_artifact(
    project_id: int,
    artifact_id: str,
    update: ResearchArtifactUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Update a research artifact."""
    artifact = project_service.update_research_artifact(
        db, project_id, current_user.id, artifact_id, update
    )

    if not artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Research artifact with id {artifact_id} not found",
        )

    return artifact


@router.delete("/{project_id}/research/artifacts/{artifact_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_research_artifact(
    project_id: int,
    artifact_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Delete a research artifact."""
    deleted = project_service.delete_research_artifact(
        db, project_id, current_user.id, artifact_id
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Research artifact with id {artifact_id} not found",
        )

    return None


@router.post("/{project_id}/research/artifacts/{artifact_id}/link-to-roadmap", response_model=ResearchArtifact)
def link_research_to_roadmap(
    project_id: int,
    artifact_id: str,
    link: ResearchLinkRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Link a research artifact to a roadmap phase/milestone."""
    artifact = project_service.link_research_to_roadmap(
        db, project_id, current_user.id, artifact_id, link
    )

    if not artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Research artifact with id {artifact_id} not found",
        )

    return artifact


# =============================================================================
# Tasks with Phase Grouping
# =============================================================================

@router.get("/{project_id}/tasks/grouped")
def get_project_tasks_grouped(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get project tasks grouped by roadmap phase with progress."""
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    grouped = project_service.get_tasks_grouped_by_phase(db, project_id, current_user.id)
    progress = project_service.get_phase_progress(db, project_id, current_user.id)

    # Convert Task objects to dicts for serialization
    result = {}
    for phase, tasks in grouped.items():
        result[phase] = {
            "tasks": [TaskRead.model_validate(t).model_dump() for t in tasks],
            "progress": progress.get(phase, {"total": 0, "completed": 0, "percentage": 0}),
        }

    return result


# =============================================================================
# Enhanced Chat with Command Detection
# =============================================================================

@router.post("/{project_id}/chat/smart", response_model=EnhancedChatResponse)
async def send_smart_chat_message(
    project_id: int,
    message: ChatMessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Send a message with command detection and preview.

    This enhanced endpoint detects actionable commands in the user's message
    and returns a preview for confirmation before execution.
    """
    # Verify project exists
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    # Get AI service
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Initialize command service
    command_service = ChatCommandService(db)

    # Save user message
    user_msg = project_service.create_chat_message(
        db, project_id, MessageRole.USER, message.content
    )

    try:
        # Detect if message contains a command
        detection_result = await command_service.detect_command(
            message=message.content,
            project=project,
        )

        if detection_result.is_command and detection_result.confidence >= 0.8:
            # Create pending command and generate preview
            pending_command = await command_service.create_pending_command(
                user_id=current_user.id,
                project_id=project_id,
                detection_result=detection_result,
                original_message=message.content,
                chat_message_id=user_msg.id,
            )

            # Build preview for response
            preview = command_service.build_preview(
                command_type=detection_result.command_type,
                params=detection_result.extracted_params,
                project=project,
            )

            # Save assistant message with preview
            assistant_msg = project_service.create_chat_message(
                db, project_id, MessageRole.ASSISTANT, preview.preview_text
            )

            return EnhancedChatResponse(
                user_message=ChatMessageRead.model_validate(user_msg),
                assistant_message=ChatMessageRead.model_validate(assistant_msg),
                command_result=ChatCommandResultRead(
                    status="pending",
                    command_id=pending_command.command_id,
                    command_type=detection_result.command_type.value,
                    confidence=detection_result.confidence,
                    preview_text=preview.preview_text,
                    preview_data=preview.preview_data.model_dump() if hasattr(preview.preview_data, 'model_dump') else preview.preview_data,
                ),
            )

        else:
            # No command detected - proceed with normal chat
            recent_messages = project_service.get_chat_messages(db, project_id, current_user.id)
            recent_text = "\n".join([
                f"{m.role.value}: {m.content}"
                for m in recent_messages[-10:]
            ])

            prompt = format_project_chat_prompt(
                project_name=project.name,
                project_description=project.description,
                project_goals=project.goals,
                context_summary=project.ai_context_summary,
                recent_messages=recent_text,
                user_message=message.content,
            )

            response = await ai_service.complete(
                prompt=prompt,
                system=PROJECT_CHAT_SYSTEM,
                max_tokens=1000,
            )

            assistant_msg = project_service.create_chat_message(
                db, project_id, MessageRole.ASSISTANT, response.content
            )

            return EnhancedChatResponse(
                user_message=ChatMessageRead.model_validate(user_msg),
                assistant_message=ChatMessageRead.model_validate(assistant_msg),
                command_result=ChatCommandResultRead(
                    status="no_command",
                ),
            )

    except Exception as e:
        logger.error(f"Smart chat error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process message: {str(e)}",
        )


@router.post("/{project_id}/chat/confirm", response_model=CommandConfirmResponse)
async def confirm_chat_command(
    project_id: int,
    request: CommandConfirmRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Confirm, edit, or cancel a pending command.

    Actions:
    - confirm: Execute the command as-is or with modifications
    - edit: Update the command parameters (requires modifications)
    - cancel: Cancel the pending command
    """
    # Verify project exists
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    command_service = ChatCommandService(db)
    executor_service = CommandExecutorService(db)

    # Get pending command
    pending_command = command_service.get_pending_command(request.command_id)
    if not pending_command:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Command with id {request.command_id} not found",
        )

    # Verify command belongs to this project and user
    if pending_command.project_id != project_id or pending_command.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Command does not belong to this project or user",
        )

    # Check if already processed
    if pending_command.status != CommandStatus.PENDING:
        return CommandConfirmResponse(
            success=False,
            message=f"Command already {pending_command.status.value}",
            error="Command not pending",
        )

    # Handle cancel action
    if request.action == "cancel":
        command_service.cancel_command(request.command_id)

        # Add cancellation message to chat
        project_service.create_chat_message(
            db, project_id, MessageRole.ASSISTANT,
            "Command cancelled. Let me know if you'd like to try something else."
        )

        return CommandConfirmResponse(
            success=True,
            command_type=pending_command.command_type.value,
            message="Command cancelled",
        )

    # Handle confirm/edit action
    try:
        # Apply modifications if provided
        modifications = request.modifications or {}

        # Handle meeting project link option
        if pending_command.command_type == CommandType.ADD_MEETING:
            if request.link_to_project is not None:
                modifications["link_to_project"] = request.link_to_project

        # Confirm the command
        confirmed_command = command_service.confirm_command(
            request.command_id,
            modifications=modifications,
        )

        if not confirmed_command:
            return CommandConfirmResponse(
                success=False,
                message="Command expired or invalid",
                error="Could not confirm command",
            )

        # Execute the command
        result = await executor_service.execute_command(confirmed_command)

        # Mark as executed
        command_service.mark_executed(
            request.command_id,
            result={
                "entity_id": result.created_entity_id,
                "entity_type": result.created_entity_type,
            },
            success=result.success,
        )

        # Add confirmation message to chat
        if result.success:
            project_service.create_chat_message(
                db, project_id, MessageRole.ASSISTANT,
                f"Done! {result.message}"
            )
        else:
            project_service.create_chat_message(
                db, project_id, MessageRole.ASSISTANT,
                f"There was an issue: {result.message}"
            )

        return CommandConfirmResponse(
            success=result.success,
            command_type=pending_command.command_type.value,
            created_entity_id=result.created_entity_id,
            created_entity_type=result.created_entity_type,
            message=result.message,
            error=result.error,
        )

    except Exception as e:
        logger.error(f"Command execution error: {e}")
        command_service.mark_executed(
            request.command_id,
            result={"error": str(e)},
            success=False,
        )
        return CommandConfirmResponse(
            success=False,
            command_type=pending_command.command_type.value,
            message=f"Error executing command: {str(e)}",
            error=str(e),
        )


@router.get("/{project_id}/chat/pending-commands")
def get_pending_commands(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get all pending commands for a project."""
    project = project_service.get_project(db, project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with id {project_id} not found",
        )

    command_service = ChatCommandService(db)
    pending = command_service.get_pending_commands_for_project(
        project_id=project_id,
        user_id=current_user.id,
    )

    return [
        {
            "command_id": cmd.command_id,
            "command_type": cmd.command_type.value,
            "status": cmd.status.value,
            "preview_text": cmd.preview_text,
            "created_at": cmd.created_at.isoformat(),
            "expires_at": cmd.expires_at.isoformat(),
        }
        for cmd in pending
    ]
