"""Task API endpoints."""

import logging
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.task import Task, TaskPriority, TaskStatus
from app.schemas.ai import BulkParsedTasks, BulkParseTaskRequest, ParsedTask, ParseTaskRequest
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate
from app.services import task_service
from app.services.ai import get_configured_service
from app.services.ai.prompts import (
    BULK_TASK_EXTRACTION_SYSTEM,
    TASK_PARSING_SYSTEM,
    format_bulk_task_extraction_prompt,
    format_task_parsing_prompt,
)
from app.services.auto_sync_service import sync_task_to_google, delete_task_from_google

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.post("/", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    """Create a new task."""
    created_task = task_service.create_task(db, task)
    # Auto-sync to Google Tasks (non-blocking)
    sync_task_to_google(db, created_task)
    return created_task


@router.get("/", response_model=List[TaskRead])
def list_tasks(
    skip: int = 0,
    limit: int = 100,
    status: Optional[TaskStatus] = None,
    db: Session = Depends(get_db),
):
    """Get a list of tasks with optional filtering."""
    return task_service.get_tasks(db, skip=skip, limit=limit, status=status)


@router.get("/{task_id}", response_model=TaskRead)
def get_task(task_id: int, db: Session = Depends(get_db)):
    """Get a single task by ID."""
    task = task_service.get_task(db, task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with id {task_id} not found",
        )
    return task


@router.put("/{task_id}", response_model=TaskRead)
def update_task(task_id: int, task: TaskUpdate, db: Session = Depends(get_db)):
    """Update an existing task."""
    updated_task = task_service.update_task(db, task_id, task)
    if not updated_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with id {task_id} not found",
        )
    # Auto-sync to Google Tasks (non-blocking)
    sync_task_to_google(db, updated_task)
    return updated_task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    """Delete a task by ID."""
    # Delete from Google first (while we still have the task)
    delete_task_from_google(db, task_id)
    deleted = task_service.delete_task(db, task_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with id {task_id} not found",
        )
    return None


# =============================================================================
# AI-Powered Task Endpoints
# =============================================================================


def _priority_to_enum(priority_str: str) -> TaskPriority:
    """Convert priority string to enum."""
    priority_map = {
        "low": TaskPriority.LOW,
        "medium": TaskPriority.MEDIUM,
        "high": TaskPriority.HIGH,
        "urgent": TaskPriority.URGENT,
    }
    return priority_map.get(priority_str.lower(), TaskPriority.MEDIUM)


@router.post("/from-text", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
async def create_task_from_text(request: ParseTaskRequest, db: Session = Depends(get_db)):
    """Create a task from natural language input.

    Parses the text using AI and creates a structured task.

    Example: "Remind me to call mom tomorrow at 3pm, high priority"
    """
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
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

        # Parse due_date if provided
        due_date = None
        if result.get("due_date"):
            try:
                due_date = datetime.fromisoformat(result["due_date"].replace("Z", "+00:00"))
            except (ValueError, TypeError):
                pass  # Ignore invalid dates

        # Create the task
        task = Task(
            title=result.get("title", request.text[:100]),
            description=result.get("description"),
            due_date=due_date,
            priority=_priority_to_enum(result.get("priority", "medium")),
            status=TaskStatus.TODO,
        )

        db.add(task)
        db.commit()
        db.refresh(task)

        # Auto-sync to Google Tasks (non-blocking)
        sync_task_to_google(db, task)

        return task

    except Exception as e:
        logger.error(f"Task creation from text error: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create task from text: {str(e)}",
        )


@router.post("/from-text/bulk", response_model=List[TaskRead], status_code=status.HTTP_201_CREATED)
async def create_tasks_from_text_bulk(
    request: BulkParseTaskRequest, db: Session = Depends(get_db)
):
    """Create multiple tasks from a text block.

    Extracts all actionable items from the text and creates tasks for each.
    """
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

        parsed_tasks = result.get("tasks", [])
        created_tasks = []

        for parsed in parsed_tasks:
            # Parse due_date
            due_date = None
            if parsed.get("due_date"):
                try:
                    due_date = datetime.fromisoformat(parsed["due_date"].replace("Z", "+00:00"))
                except (ValueError, TypeError):
                    pass

            task = Task(
                title=parsed.get("title", "Untitled Task"),
                description=parsed.get("description"),
                due_date=due_date,
                priority=_priority_to_enum(parsed.get("priority", "medium")),
                status=TaskStatus.TODO,
            )

            db.add(task)
            created_tasks.append(task)

        db.commit()

        # Refresh all tasks to get their IDs and sync to Google
        for task in created_tasks:
            db.refresh(task)
            # Auto-sync to Google Tasks (non-blocking)
            sync_task_to_google(db, task)

        return created_tasks

    except Exception as e:
        logger.error(f"Bulk task creation error: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create tasks from text: {str(e)}",
        )
