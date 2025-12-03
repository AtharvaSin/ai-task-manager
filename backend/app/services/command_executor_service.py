"""Command Executor Service - Execute confirmed chat commands."""

import json
import logging
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

from dateutil import parser as date_parser
from sqlalchemy.orm import Session

from app.models.pending_command import CommandType, CommandStatus, PendingCommand
from app.models.task import Task, TaskStatus, TaskPriority, TaskSource
from app.models.meeting import Meeting
from app.models.journal import Journal
from app.models.project import Project
from app.models.project_roadmap import ProjectRoadmap
from app.schemas.chat_command import CommandExecutionResult

logger = logging.getLogger(__name__)


class CommandExecutorService:
    """Service for executing confirmed chat commands."""

    def __init__(self, db: Session):
        self.db = db

    async def execute_command(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute a confirmed command.

        Args:
            pending_command: The confirmed pending command

        Returns:
            CommandExecutionResult with execution details
        """
        if pending_command.status != CommandStatus.CONFIRMED:
            return CommandExecutionResult(
                success=False,
                command_type=pending_command.command_type,
                message="Command is not confirmed",
                error="Invalid command status",
            )

        # Route to appropriate executor based on command type
        executors = {
            CommandType.ADD_TASK: self._execute_add_task,
            CommandType.ADD_MEETING: self._execute_add_meeting,
            CommandType.ADD_JOURNAL: self._execute_add_journal,
            CommandType.ADD_PHASE: self._execute_add_phase,
            CommandType.UPDATE_PHASE: self._execute_update_phase,
            CommandType.DELETE_PHASE: self._execute_delete_phase,
            CommandType.ADD_MILESTONE: self._execute_add_milestone,
            CommandType.UPDATE_MILESTONE: self._execute_update_milestone,
            CommandType.DELETE_MILESTONE: self._execute_delete_milestone,
            CommandType.REORDER_PHASES: self._execute_reorder_phases,
            CommandType.GENERATE_RESEARCH: self._execute_generate_research,
        }

        executor = executors.get(pending_command.command_type)
        if not executor:
            return CommandExecutionResult(
                success=False,
                command_type=pending_command.command_type,
                message=f"Unknown command type: {pending_command.command_type}",
                error="Unsupported command type",
            )

        try:
            result = await executor(pending_command)
            return result
        except Exception as e:
            logger.error(f"Error executing command {pending_command.command_id}: {e}")
            return CommandExecutionResult(
                success=False,
                command_type=pending_command.command_type,
                message=f"Error executing command: {str(e)}",
                error=str(e),
            )

    async def _execute_add_task(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute ADD_TASK command."""
        params = pending_command.extracted_params

        # Parse due date if provided
        due_date = None
        if params.get("due_date"):
            try:
                due_date = date_parser.parse(params["due_date"])
            except:
                pass

        # Parse priority
        priority_str = params.get("priority", "medium").lower()
        try:
            priority = TaskPriority(priority_str)
        except ValueError:
            priority = TaskPriority.MEDIUM

        # Create the task
        task = Task(
            user_id=pending_command.user_id,
            project_id=pending_command.project_id,
            title=params.get("title", "Untitled Task"),
            description=params.get("description"),
            due_date=due_date,
            status=TaskStatus.TODO,
            priority=priority,
            source=TaskSource.CHAT_COMMAND,
        )

        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)

        return CommandExecutionResult(
            success=True,
            command_type=CommandType.ADD_TASK,
            created_entity_id=task.id,
            created_entity_type="task",
            message=f"Created task: {task.title}",
        )

    async def _execute_add_meeting(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute ADD_MEETING command."""
        params = pending_command.extracted_params

        # Parse datetime
        datetime_start = None
        if params.get("datetime_start"):
            try:
                datetime_start = date_parser.parse(params["datetime_start"])
            except:
                datetime_start = datetime.now()
        else:
            datetime_start = datetime.now()

        # Parse end time or calculate from duration
        datetime_end = None
        if params.get("datetime_end"):
            try:
                datetime_end = date_parser.parse(params["datetime_end"])
            except:
                pass
        elif params.get("duration_minutes"):
            from datetime import timedelta
            datetime_end = datetime_start + timedelta(
                minutes=int(params["duration_minutes"])
            )

        # Check if user wants to link to project
        link_to_project = params.get("link_to_project", False)

        # Create the meeting
        meeting = Meeting(
            user_id=pending_command.user_id,
            project_id=pending_command.project_id if link_to_project else None,
            title=params.get("title", "Untitled Meeting"),
            datetime_start=datetime_start,
            datetime_end=datetime_end,
            location=params.get("location"),
            notes=params.get("notes"),
        )

        self.db.add(meeting)
        self.db.commit()
        self.db.refresh(meeting)

        linked_msg = " (linked to project)" if link_to_project else ""
        return CommandExecutionResult(
            success=True,
            command_type=CommandType.ADD_MEETING,
            created_entity_id=meeting.id,
            created_entity_type="meeting",
            message=f"Scheduled meeting: {meeting.title}{linked_msg}",
        )

    async def _execute_add_journal(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute ADD_JOURNAL command."""
        params = pending_command.extracted_params

        # Get mood score
        mood_score = params.get("detected_mood")
        if mood_score:
            try:
                mood_score = float(mood_score)
                mood_score = max(1.0, min(10.0, mood_score))  # Clamp to 1-10
            except:
                mood_score = None

        # Create the journal entry
        journal = Journal(
            user_id=pending_command.user_id,
            content=params.get("content", ""),
            manual_mood_score=mood_score,
            manual_mood_emoji=params.get("manual_mood_emoji"),
        )

        self.db.add(journal)
        self.db.commit()
        self.db.refresh(journal)

        return CommandExecutionResult(
            success=True,
            command_type=CommandType.ADD_JOURNAL,
            created_entity_id=journal.id,
            created_entity_type="journal",
            message="Journal entry saved",
        )

    async def _execute_add_phase(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute ADD_PHASE command."""
        params = pending_command.extracted_params
        project_id = pending_command.project_id

        # Get or create roadmap
        roadmap = self.db.query(ProjectRoadmap).filter(
            ProjectRoadmap.project_id == project_id
        ).first()

        if not roadmap:
            roadmap = ProjectRoadmap(
                project_id=project_id,
                phases=[],
                risks=[],
                dependencies=[],
            )
            self.db.add(roadmap)

        # Get current phases
        phases = list(roadmap.phases or [])

        # Create new phase
        new_phase = {
            "name": params.get("phase_name", params.get("name", "New Phase")),
            "description": params.get("description", ""),
            "order": len(phases) + 1,
            "milestones": [],
        }

        # Determine position
        position = params.get("position")
        insert_index = len(phases)  # Default: append

        if position:
            position_lower = position.lower()
            for i, phase in enumerate(phases):
                phase_name = phase.get("name", "").lower()
                if f"after {phase_name}" in position_lower:
                    insert_index = i + 1
                    break
                elif f"before {phase_name}" in position_lower:
                    insert_index = i
                    break

        # Insert phase
        phases.insert(insert_index, new_phase)

        # Update order numbers
        for i, phase in enumerate(phases):
            phase["order"] = i + 1

        # Update roadmap
        roadmap.phases = phases
        roadmap.version = (roadmap.version or 0) + 1
        self.db.commit()

        return CommandExecutionResult(
            success=True,
            command_type=CommandType.ADD_PHASE,
            created_entity_id=roadmap.id,
            created_entity_type="roadmap_phase",
            message=f"Added phase: {new_phase['name']}",
        )

    async def _execute_update_phase(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute UPDATE_PHASE command."""
        params = pending_command.extracted_params
        project_id = pending_command.project_id

        roadmap = self.db.query(ProjectRoadmap).filter(
            ProjectRoadmap.project_id == project_id
        ).first()

        if not roadmap or not roadmap.phases:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.UPDATE_PHASE,
                message="No roadmap found",
                error="Roadmap not found",
            )

        phase_name = params.get("phase_name", params.get("current_name", ""))
        phases = list(roadmap.phases)
        found = False

        for phase in phases:
            if phase.get("name", "").lower() == phase_name.lower():
                if params.get("new_name"):
                    phase["name"] = params["new_name"]
                if params.get("description") is not None:
                    phase["description"] = params["description"]
                found = True
                break

        if not found:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.UPDATE_PHASE,
                message=f"Phase not found: {phase_name}",
                error="Phase not found",
            )

        roadmap.phases = phases
        roadmap.version = (roadmap.version or 0) + 1
        self.db.commit()

        return CommandExecutionResult(
            success=True,
            command_type=CommandType.UPDATE_PHASE,
            created_entity_id=roadmap.id,
            created_entity_type="roadmap_phase",
            message=f"Updated phase: {phase_name}",
        )

    async def _execute_delete_phase(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute DELETE_PHASE command."""
        params = pending_command.extracted_params
        project_id = pending_command.project_id

        roadmap = self.db.query(ProjectRoadmap).filter(
            ProjectRoadmap.project_id == project_id
        ).first()

        if not roadmap or not roadmap.phases:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.DELETE_PHASE,
                message="No roadmap found",
                error="Roadmap not found",
            )

        phase_name = params.get("phase_name", "")
        phases = list(roadmap.phases)
        original_count = len(phases)

        phases = [p for p in phases if p.get("name", "").lower() != phase_name.lower()]

        if len(phases) == original_count:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.DELETE_PHASE,
                message=f"Phase not found: {phase_name}",
                error="Phase not found",
            )

        # Update order numbers
        for i, phase in enumerate(phases):
            phase["order"] = i + 1

        roadmap.phases = phases
        roadmap.version = (roadmap.version or 0) + 1
        self.db.commit()

        return CommandExecutionResult(
            success=True,
            command_type=CommandType.DELETE_PHASE,
            created_entity_id=roadmap.id,
            created_entity_type="roadmap_phase",
            message=f"Deleted phase: {phase_name}",
        )

    async def _execute_add_milestone(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute ADD_MILESTONE command."""
        params = pending_command.extracted_params
        project_id = pending_command.project_id

        roadmap = self.db.query(ProjectRoadmap).filter(
            ProjectRoadmap.project_id == project_id
        ).first()

        if not roadmap or not roadmap.phases:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.ADD_MILESTONE,
                message="No roadmap found",
                error="Roadmap not found",
            )

        phase_name = params.get("phase_name", "")
        phases = list(roadmap.phases)
        found = False

        for phase in phases:
            if phase.get("name", "").lower() == phase_name.lower():
                milestones = list(phase.get("milestones", []))
                new_milestone = {
                    "name": params.get("milestone_name", params.get("name", "New Milestone")),
                    "description": params.get("description", ""),
                    "suggested_tasks": [],
                    "estimated_effort": params.get("estimated_effort", "medium"),
                }
                milestones.append(new_milestone)
                phase["milestones"] = milestones
                found = True
                break

        if not found:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.ADD_MILESTONE,
                message=f"Phase not found: {phase_name}",
                error="Phase not found",
            )

        roadmap.phases = phases
        roadmap.version = (roadmap.version or 0) + 1
        self.db.commit()

        return CommandExecutionResult(
            success=True,
            command_type=CommandType.ADD_MILESTONE,
            created_entity_id=roadmap.id,
            created_entity_type="roadmap_milestone",
            message=f"Added milestone to {phase_name}",
        )

    async def _execute_update_milestone(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute UPDATE_MILESTONE command."""
        params = pending_command.extracted_params
        project_id = pending_command.project_id

        roadmap = self.db.query(ProjectRoadmap).filter(
            ProjectRoadmap.project_id == project_id
        ).first()

        if not roadmap or not roadmap.phases:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.UPDATE_MILESTONE,
                message="No roadmap found",
                error="Roadmap not found",
            )

        phase_name = params.get("phase_name", "")
        milestone_name = params.get("milestone_name", params.get("current_name", ""))
        phases = list(roadmap.phases)
        found = False

        for phase in phases:
            if phase.get("name", "").lower() == phase_name.lower():
                milestones = list(phase.get("milestones", []))
                for milestone in milestones:
                    if milestone.get("name", "").lower() == milestone_name.lower():
                        if params.get("new_name"):
                            milestone["name"] = params["new_name"]
                        if params.get("description") is not None:
                            milestone["description"] = params["description"]
                        found = True
                        break
                phase["milestones"] = milestones
                break

        if not found:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.UPDATE_MILESTONE,
                message=f"Milestone not found: {milestone_name}",
                error="Milestone not found",
            )

        roadmap.phases = phases
        roadmap.version = (roadmap.version or 0) + 1
        self.db.commit()

        return CommandExecutionResult(
            success=True,
            command_type=CommandType.UPDATE_MILESTONE,
            created_entity_id=roadmap.id,
            created_entity_type="roadmap_milestone",
            message=f"Updated milestone: {milestone_name}",
        )

    async def _execute_delete_milestone(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute DELETE_MILESTONE command."""
        params = pending_command.extracted_params
        project_id = pending_command.project_id

        roadmap = self.db.query(ProjectRoadmap).filter(
            ProjectRoadmap.project_id == project_id
        ).first()

        if not roadmap or not roadmap.phases:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.DELETE_MILESTONE,
                message="No roadmap found",
                error="Roadmap not found",
            )

        phase_name = params.get("phase_name", "")
        milestone_name = params.get("milestone_name", "")
        phases = list(roadmap.phases)
        found = False

        for phase in phases:
            if phase.get("name", "").lower() == phase_name.lower():
                milestones = list(phase.get("milestones", []))
                original_count = len(milestones)
                milestones = [
                    m for m in milestones
                    if m.get("name", "").lower() != milestone_name.lower()
                ]
                if len(milestones) < original_count:
                    found = True
                phase["milestones"] = milestones
                break

        if not found:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.DELETE_MILESTONE,
                message=f"Milestone not found: {milestone_name}",
                error="Milestone not found",
            )

        roadmap.phases = phases
        roadmap.version = (roadmap.version or 0) + 1
        self.db.commit()

        return CommandExecutionResult(
            success=True,
            command_type=CommandType.DELETE_MILESTONE,
            created_entity_id=roadmap.id,
            created_entity_type="roadmap_milestone",
            message=f"Deleted milestone: {milestone_name}",
        )

    async def _execute_reorder_phases(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute REORDER_PHASES command."""
        params = pending_command.extracted_params
        project_id = pending_command.project_id

        roadmap = self.db.query(ProjectRoadmap).filter(
            ProjectRoadmap.project_id == project_id
        ).first()

        if not roadmap or not roadmap.phases:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.REORDER_PHASES,
                message="No roadmap found",
                error="Roadmap not found",
            )

        phase_name = params.get("phase_name", "")
        new_position = params.get("new_position", "")
        phases = list(roadmap.phases)

        # Find the phase to move
        phase_to_move = None
        phase_index = -1
        for i, phase in enumerate(phases):
            if phase.get("name", "").lower() == phase_name.lower():
                phase_to_move = phase
                phase_index = i
                break

        if phase_to_move is None:
            return CommandExecutionResult(
                success=False,
                command_type=CommandType.REORDER_PHASES,
                message=f"Phase not found: {phase_name}",
                error="Phase not found",
            )

        # Remove phase from current position
        phases.pop(phase_index)

        # Find new position
        new_index = len(phases)  # Default: end
        new_position_lower = new_position.lower()

        for i, phase in enumerate(phases):
            phase_name_lower = phase.get("name", "").lower()
            if f"before {phase_name_lower}" in new_position_lower:
                new_index = i
                break
            elif f"after {phase_name_lower}" in new_position_lower:
                new_index = i + 1
                break

        # Insert at new position
        phases.insert(new_index, phase_to_move)

        # Update order numbers
        for i, phase in enumerate(phases):
            phase["order"] = i + 1

        roadmap.phases = phases
        roadmap.version = (roadmap.version or 0) + 1
        self.db.commit()

        return CommandExecutionResult(
            success=True,
            command_type=CommandType.REORDER_PHASES,
            created_entity_id=roadmap.id,
            created_entity_type="roadmap_phases",
            message=f"Moved phase: {phase_name}",
        )

    async def _execute_generate_research(
        self,
        pending_command: PendingCommand,
    ) -> CommandExecutionResult:
        """Execute GENERATE_RESEARCH command.

        Note: This is a placeholder that triggers the research generation.
        The actual generation is handled by the existing research artifact system.
        """
        params = pending_command.extracted_params
        research_type = params.get("research_type", "general")

        # Return success - the actual research generation will be triggered
        # by the router using the existing research artifact endpoints
        return CommandExecutionResult(
            success=True,
            command_type=CommandType.GENERATE_RESEARCH,
            created_entity_type="research_artifact",
            message=f"Starting {research_type} research generation...",
        )
