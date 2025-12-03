"""Pydantic schemas for Task model."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.task import TaskPriority, TaskStatus, TaskSource


class TaskBase(BaseModel):
    """Base schema for Task with common fields."""

    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    status: TaskStatus = TaskStatus.TODO
    priority: TaskPriority = TaskPriority.MEDIUM


class TaskCreate(TaskBase):
    """Schema for creating a new task."""

    source: TaskSource = TaskSource.MANUAL
    project_id: Optional[int] = None


class TaskUpdate(BaseModel):
    """Schema for updating an existing task."""

    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None


class TaskRead(TaskBase):
    """Schema for reading a task."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    source: TaskSource = TaskSource.MANUAL
    project_id: Optional[int] = None
    roadmap_phase: Optional[str] = None
    roadmap_milestone: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class TaskReadWithProject(TaskRead):
    """Schema for reading a task with project details."""

    project_name: Optional[str] = None
    project_color: Optional[str] = None
