"""Project Intelligence service layer for CRUD and AI operations."""

import uuid
from datetime import datetime
from typing import Any, List, Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.project import Project, ProjectStatus
from app.models.project_chat import ProjectChatMessage, MessageRole
from app.models.project_roadmap import ProjectRoadmap
from app.models.task import Task, TaskStatus, TaskPriority
from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ChatMessageCreate,
    RoadmapUpdate,
    TaskSuggestion,
    ResearchType,
    ResearchStatus,
    ResearchArtifact,
    ResearchArtifactCreate,
    ResearchArtifactUpdate,
    ResearchLinkRequest,
)


# =============================================================================
# Project CRUD Operations
# =============================================================================

def get_project(db: Session, project_id: int, user_id: UUID) -> Optional[Project]:
    """Get a single project by ID, ensuring it belongs to the user."""
    query = select(Project).where(Project.id == project_id, Project.user_id == user_id)
    return db.scalars(query).first()


def get_projects(
    db: Session,
    user_id: UUID,
    skip: int = 0,
    limit: int = 100,
    status: Optional[ProjectStatus] = None,
    include_archived: bool = False,
) -> List[Project]:
    """Get a list of projects for a user with optional filtering."""
    query = select(Project).where(Project.user_id == user_id)

    if status:
        query = query.where(Project.status == status)
    elif not include_archived:
        # By default, exclude archived projects
        query = query.where(Project.status != ProjectStatus.ARCHIVED)

    query = query.order_by(Project.updated_at.desc()).offset(skip).limit(limit)
    return list(db.scalars(query).all())


def create_project(db: Session, project: ProjectCreate, user_id: UUID) -> Project:
    """Create a new project for a user."""
    db_project = Project(**project.model_dump(), user_id=user_id)
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project


def update_project(
    db: Session, project_id: int, project: ProjectUpdate, user_id: UUID
) -> Optional[Project]:
    """Update an existing project."""
    db_project = get_project(db, project_id, user_id)
    if not db_project:
        return None

    update_data = project.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_project, field, value)

    db.commit()
    db.refresh(db_project)
    return db_project


def delete_project(db: Session, project_id: int, user_id: UUID) -> bool:
    """Delete a project (soft delete by setting status to archived)."""
    db_project = get_project(db, project_id, user_id)
    if not db_project:
        return False

    # Soft delete - set to archived
    db_project.status = ProjectStatus.ARCHIVED
    db.commit()
    return True


def hard_delete_project(db: Session, project_id: int, user_id: UUID) -> bool:
    """Permanently delete a project and all related data."""
    db_project = get_project(db, project_id, user_id)
    if not db_project:
        return False

    db.delete(db_project)
    db.commit()
    return True


# =============================================================================
# Chat Operations
# =============================================================================

def get_chat_messages(
    db: Session,
    project_id: int,
    user_id: UUID,
    include_condensed: bool = False,
) -> List[ProjectChatMessage]:
    """Get chat messages for a project."""
    # First verify user owns the project
    project = get_project(db, project_id, user_id)
    if not project:
        return []

    query = select(ProjectChatMessage).where(ProjectChatMessage.project_id == project_id)

    if not include_condensed:
        query = query.where(ProjectChatMessage.is_condensed == False)

    query = query.order_by(ProjectChatMessage.created_at.asc())
    return list(db.scalars(query).all())


def create_chat_message(
    db: Session,
    project_id: int,
    role: MessageRole,
    content: str,
) -> ProjectChatMessage:
    """Create a new chat message."""
    db_message = ProjectChatMessage(
        project_id=project_id,
        role=role,
        content=content,
    )
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    return db_message


def condense_chat_messages(
    db: Session,
    project_id: int,
    message_ids: List[int],
    summary_message_id: int,
) -> int:
    """Mark messages as condensed into a summary message."""
    count = 0
    for msg_id in message_ids:
        msg = db.get(ProjectChatMessage, msg_id)
        if msg and msg.project_id == project_id:
            msg.is_condensed = True
            msg.condensed_into_id = summary_message_id
            count += 1
    db.commit()
    return count


def clear_chat_history(db: Session, project_id: int, user_id: UUID) -> bool:
    """Clear all chat messages for a project."""
    project = get_project(db, project_id, user_id)
    if not project:
        return False

    query = select(ProjectChatMessage).where(ProjectChatMessage.project_id == project_id)
    messages = db.scalars(query).all()

    for msg in messages:
        db.delete(msg)

    db.commit()
    return True


def update_project_context_summary(
    db: Session,
    project_id: int,
    user_id: UUID,
    summary: str,
) -> Optional[Project]:
    """Update the AI context summary for a project."""
    project = get_project(db, project_id, user_id)
    if not project:
        return None

    project.ai_context_summary = summary
    db.commit()
    db.refresh(project)
    return project


def update_project_research_report(
    db: Session,
    project_id: int,
    user_id: UUID,
    report: dict,
) -> Optional[Project]:
    """Update the research report for a project."""
    project = get_project(db, project_id, user_id)
    if not project:
        return None

    project.research_report = report
    db.commit()
    db.refresh(project)
    return project


# =============================================================================
# Roadmap Operations
# =============================================================================

def get_roadmap(db: Session, project_id: int, user_id: UUID) -> Optional[ProjectRoadmap]:
    """Get the roadmap for a project."""
    project = get_project(db, project_id, user_id)
    if not project:
        return None

    query = select(ProjectRoadmap).where(ProjectRoadmap.project_id == project_id)
    return db.scalars(query).first()


def create_or_update_roadmap(
    db: Session,
    project_id: int,
    user_id: UUID,
    phases: list,
    risks: list,
    dependencies: list,
    recommendations: Optional[str] = None,
) -> Optional[ProjectRoadmap]:
    """Create or update the roadmap for a project."""
    project = get_project(db, project_id, user_id)
    if not project:
        return None

    existing_roadmap = get_roadmap(db, project_id, user_id)

    if existing_roadmap:
        existing_roadmap.phases = phases
        existing_roadmap.risks = risks
        existing_roadmap.dependencies = dependencies
        existing_roadmap.recommendations = recommendations
        existing_roadmap.version += 1
        db.commit()
        db.refresh(existing_roadmap)
        return existing_roadmap
    else:
        db_roadmap = ProjectRoadmap(
            project_id=project_id,
            phases=phases,
            risks=risks,
            dependencies=dependencies,
            recommendations=recommendations,
        )
        db.add(db_roadmap)
        db.commit()
        db.refresh(db_roadmap)
        return db_roadmap


def update_roadmap(
    db: Session,
    project_id: int,
    user_id: UUID,
    update: RoadmapUpdate,
) -> Optional[ProjectRoadmap]:
    """Partially update a roadmap."""
    roadmap = get_roadmap(db, project_id, user_id)
    if not roadmap:
        return None

    update_data = update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(roadmap, field, value)

    roadmap.version += 1
    db.commit()
    db.refresh(roadmap)
    return roadmap


# =============================================================================
# Task Suggestion Operations
# =============================================================================

def get_task_suggestions_from_roadmap(
    db: Session,
    project_id: int,
    user_id: UUID,
    phase_name: Optional[str] = None,
    milestone_name: Optional[str] = None,
) -> List[TaskSuggestion]:
    """Extract task suggestions from a project's roadmap."""
    roadmap = get_roadmap(db, project_id, user_id)
    if not roadmap or not roadmap.phases:
        return []

    suggestions = []
    for phase in roadmap.phases:
        if phase_name and phase.get("name") != phase_name:
            continue

        for milestone in phase.get("milestones", []):
            if milestone_name and milestone.get("name") != milestone_name:
                continue

            for task in milestone.get("suggested_tasks", []):
                suggestions.append(
                    TaskSuggestion(
                        title=task.get("title", ""),
                        description=task.get("description"),
                        effort=task.get("effort", "medium"),
                        priority=task.get("priority", "medium"),
                        phase_name=phase.get("name", ""),
                        milestone_name=milestone.get("name", ""),
                    )
                )

    return suggestions


def create_tasks_from_suggestions(
    db: Session,
    project_id: int,
    user_id: UUID,
    suggestions: List[TaskSuggestion],
) -> List[int]:
    """Create actual tasks from approved suggestions."""
    project = get_project(db, project_id, user_id)
    if not project:
        return []

    created_ids = []
    priority_map = {
        "low": TaskPriority.LOW,
        "medium": TaskPriority.MEDIUM,
        "high": TaskPriority.HIGH,
        "urgent": TaskPriority.URGENT,
    }

    for suggestion in suggestions:
        task = Task(
            user_id=user_id,
            project_id=project_id,
            title=suggestion.title,
            description=suggestion.description,
            status=TaskStatus.TODO,
            priority=priority_map.get(suggestion.priority, TaskPriority.MEDIUM),
            roadmap_phase=suggestion.phase_name,
            roadmap_milestone=suggestion.milestone_name,
        )
        db.add(task)
        db.flush()  # Get the ID without committing
        created_ids.append(task.id)

    db.commit()
    return created_ids


def get_project_tasks(
    db: Session,
    project_id: int,
    user_id: UUID,
    status: Optional[TaskStatus] = None,
) -> List[Task]:
    """Get all tasks linked to a project."""
    project = get_project(db, project_id, user_id)
    if not project:
        return []

    query = select(Task).where(Task.project_id == project_id)

    if status:
        query = query.where(Task.status == status)

    query = query.order_by(Task.created_at.desc())
    return list(db.scalars(query).all())


# =============================================================================
# Research Artifact Operations (Multi-Report Support)
# =============================================================================

def _migrate_legacy_research(project: Project) -> List[dict]:
    """Convert legacy single research report to array format."""
    if project.research_report is None:
        return []

    # Check if already an array
    if isinstance(project.research_report, list):
        return project.research_report

    # Convert single report to array format
    legacy_report = project.research_report
    if not legacy_report:
        return []

    # Wrap legacy report as a general research artifact
    migrated = {
        "id": str(uuid.uuid4()),
        "title": "Initial Research Report",
        "type": ResearchType.GENERAL.value,
        "status": ResearchStatus.COMPLETED.value,
        "content": legacy_report,
        "roadmap_references": [],
        "created_at": project.updated_at.isoformat() if project.updated_at else datetime.now().isoformat(),
        "updated_at": project.updated_at.isoformat() if project.updated_at else datetime.now().isoformat(),
        "version": 1,
    }
    return [migrated]


def get_research_artifacts(
    db: Session,
    project_id: int,
    user_id: UUID,
    type_filter: Optional[ResearchType] = None,
    status_filter: Optional[ResearchStatus] = None,
) -> List[dict]:
    """Get all research artifacts for a project."""
    project = get_project(db, project_id, user_id)
    if not project:
        return []

    artifacts = _migrate_legacy_research(project)

    # Apply filters
    if type_filter:
        artifacts = [a for a in artifacts if a.get("type") == type_filter.value]

    if status_filter:
        artifacts = [a for a in artifacts if a.get("status") == status_filter.value]

    # Sort by created_at desc
    artifacts.sort(key=lambda x: x.get("created_at", ""), reverse=True)

    return artifacts


def get_research_artifact(
    db: Session,
    project_id: int,
    user_id: UUID,
    artifact_id: str,
) -> Optional[dict]:
    """Get a single research artifact by ID."""
    artifacts = get_research_artifacts(db, project_id, user_id)
    for artifact in artifacts:
        if artifact.get("id") == artifact_id:
            return artifact
    return None


def create_research_artifact(
    db: Session,
    project_id: int,
    user_id: UUID,
    artifact_data: ResearchArtifactCreate,
    content: dict,
    title: Optional[str] = None,
) -> Optional[dict]:
    """Create a new research artifact."""
    project = get_project(db, project_id, user_id)
    if not project:
        return None

    # Get existing artifacts (with migration)
    artifacts = _migrate_legacy_research(project)

    # Create new artifact
    now = datetime.now()
    new_artifact = {
        "id": str(uuid.uuid4()),
        "title": title or artifact_data.title or f"{artifact_data.type.value.title()} Research",
        "type": artifact_data.type.value,
        "status": ResearchStatus.COMPLETED.value,
        "content": content,
        "roadmap_references": [],
        "created_at": now.isoformat(),
        "updated_at": now.isoformat(),
        "version": 1,
    }

    # Add to artifacts list
    artifacts.append(new_artifact)

    # Save back to project
    project.research_report = artifacts
    db.commit()
    db.refresh(project)

    return new_artifact


def update_research_artifact(
    db: Session,
    project_id: int,
    user_id: UUID,
    artifact_id: str,
    update: ResearchArtifactUpdate,
) -> Optional[dict]:
    """Update an existing research artifact."""
    project = get_project(db, project_id, user_id)
    if not project:
        return None

    artifacts = _migrate_legacy_research(project)

    # Find and update artifact
    updated_artifact = None
    for i, artifact in enumerate(artifacts):
        if artifact.get("id") == artifact_id:
            if update.title is not None:
                artifact["title"] = update.title
            if update.status is not None:
                artifact["status"] = update.status.value
            if update.content is not None:
                artifact["content"] = update.content

            artifact["updated_at"] = datetime.now().isoformat()
            artifact["version"] = artifact.get("version", 1) + 1
            updated_artifact = artifact
            break

    if updated_artifact:
        project.research_report = artifacts
        db.commit()
        db.refresh(project)

    return updated_artifact


def delete_research_artifact(
    db: Session,
    project_id: int,
    user_id: UUID,
    artifact_id: str,
) -> bool:
    """Delete a research artifact."""
    project = get_project(db, project_id, user_id)
    if not project:
        return False

    artifacts = _migrate_legacy_research(project)
    original_length = len(artifacts)

    # Remove artifact with matching ID
    artifacts = [a for a in artifacts if a.get("id") != artifact_id]

    if len(artifacts) == original_length:
        return False  # Nothing removed

    project.research_report = artifacts
    db.commit()
    return True


def link_research_to_roadmap(
    db: Session,
    project_id: int,
    user_id: UUID,
    artifact_id: str,
    link: ResearchLinkRequest,
) -> Optional[dict]:
    """Link a research artifact to a roadmap phase/milestone."""
    project = get_project(db, project_id, user_id)
    if not project:
        return None

    artifacts = _migrate_legacy_research(project)

    # Find artifact and add reference
    updated_artifact = None
    for artifact in artifacts:
        if artifact.get("id") == artifact_id:
            references = artifact.get("roadmap_references", [])
            new_reference = {
                "phase_name": link.phase_name,
                "milestone_name": link.milestone_name,
                "link_type": link.link_type,
                "insights_used": link.insights_used or [],
                "created_at": datetime.now().isoformat(),
            }
            references.append(new_reference)
            artifact["roadmap_references"] = references
            artifact["updated_at"] = datetime.now().isoformat()
            updated_artifact = artifact
            break

    if updated_artifact:
        project.research_report = artifacts
        db.commit()
        db.refresh(project)

    return updated_artifact


def get_tasks_grouped_by_phase(
    db: Session,
    project_id: int,
    user_id: UUID,
) -> dict[str, List[Task]]:
    """Get project tasks grouped by roadmap phase."""
    tasks = get_project_tasks(db, project_id, user_id)

    grouped = {"Unassigned": []}

    for task in tasks:
        phase = task.roadmap_phase if task.roadmap_phase else "Unassigned"
        if phase not in grouped:
            grouped[phase] = []
        grouped[phase].append(task)

    return grouped


def get_phase_progress(
    db: Session,
    project_id: int,
    user_id: UUID,
) -> dict[str, dict[str, int]]:
    """Calculate progress for each roadmap phase."""
    grouped = get_tasks_grouped_by_phase(db, project_id, user_id)

    progress = {}
    for phase, tasks in grouped.items():
        total = len(tasks)
        completed = sum(1 for t in tasks if t.status == TaskStatus.COMPLETED)
        progress[phase] = {
            "total": total,
            "completed": completed,
            "percentage": round((completed / total * 100) if total > 0 else 0),
        }

    return progress
