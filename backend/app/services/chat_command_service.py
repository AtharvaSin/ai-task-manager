"""Chat Command Service - Parse and process natural language commands from chat."""

import json
import logging
import uuid
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional, Tuple

from dateutil import parser as date_parser
from sqlalchemy.orm import Session

from app.models.pending_command import CommandType, CommandStatus, PendingCommand
from app.models.project import Project
from app.models.project_roadmap import ProjectRoadmap
from app.schemas.chat_command import (
    CommandDetectionResult,
    CommandPreview,
    TaskPreview,
    MeetingPreview,
    JournalPreview,
    PhasePreview,
    MilestonePreview,
    RoadmapEditPreview,
    ResearchPreview,
)
from app.services.ai.factory import get_configured_service
from app.services.ai.prompts import (
    CHAT_COMMAND_DETECTION_SYSTEM,
    CHAT_COMMAND_PREVIEW_SYSTEM,
    format_command_detection_prompt,
    format_command_preview_prompt,
)

logger = logging.getLogger(__name__)

# Command expiration time in minutes
COMMAND_EXPIRATION_MINUTES = 10

# Confidence threshold for command detection
CONFIDENCE_THRESHOLD = 0.8


class ChatCommandService:
    """Service for parsing and managing chat commands."""

    def __init__(self, db: Session):
        self.db = db
        self.ai_service = get_configured_service()

    async def detect_command(
        self,
        message: str,
        project: Project,
        recent_commands: List[str] = None,
    ) -> CommandDetectionResult:
        """Detect if a message contains an actionable command.

        Args:
            message: The user's chat message
            project: The project context
            recent_commands: List of recent command types

        Returns:
            CommandDetectionResult with detection details
        """
        if not self.ai_service:
            logger.warning("No AI service configured for command detection")
            return CommandDetectionResult(
                is_command=False,
                command_type=CommandType.QUERY,
                confidence=0.0,
                reason="No AI service configured"
            )

        # Get current roadmap phases for context
        phase_names = []
        if project.roadmap:
            phases = project.roadmap.phases or []
            phase_names = [p.get("name", "") for p in phases]

        # Format the prompt
        current_datetime = datetime.now().isoformat()
        prompt = format_command_detection_prompt(
            user_message=message,
            project_name=project.name,
            phase_names=phase_names,
            recent_commands=recent_commands or [],
            current_datetime=current_datetime,
        )

        try:
            # Call AI service for command detection
            response = await self.ai_service.complete_json(
                prompt=prompt,
                system=CHAT_COMMAND_DETECTION_SYSTEM,
                max_tokens=1000,
                temperature=0.1,  # Low temperature for consistent parsing
            )

            # Parse the response
            is_command = response.get("is_command", False)
            command_type_str = response.get("command_type", "query")
            confidence = float(response.get("confidence", 0.0))

            # Map command type string to enum
            try:
                command_type = CommandType(command_type_str)
            except ValueError:
                command_type = CommandType.QUERY
                is_command = False

            return CommandDetectionResult(
                is_command=is_command and confidence >= CONFIDENCE_THRESHOLD,
                command_type=command_type,
                confidence=confidence,
                extracted_params=response.get("extracted_params", {}),
                clarification_needed=response.get("clarification_needed", []),
                reason=response.get("reason", ""),
            )

        except Exception as e:
            logger.error(f"Error detecting command: {e}")
            return CommandDetectionResult(
                is_command=False,
                command_type=CommandType.QUERY,
                confidence=0.0,
                reason=f"Detection error: {str(e)}"
            )

    async def create_pending_command(
        self,
        user_id: uuid.UUID,
        project_id: int,
        detection_result: CommandDetectionResult,
        original_message: str,
        chat_message_id: int = None,
    ) -> PendingCommand:
        """Create a pending command awaiting confirmation.

        Args:
            user_id: The user's ID
            project_id: The project's ID
            detection_result: Result from detect_command
            original_message: The original user message
            chat_message_id: Optional ID of the chat message

        Returns:
            The created PendingCommand
        """
        # Generate preview text
        preview_text = await self._generate_preview_text(
            detection_result.command_type,
            detection_result.extracted_params,
            project_id,
        )

        # Calculate expiration time
        expires_at = datetime.now() + timedelta(minutes=COMMAND_EXPIRATION_MINUTES)

        # Create the pending command
        pending_command = PendingCommand(
            command_id=str(uuid.uuid4()),
            user_id=user_id,
            project_id=project_id,
            chat_message_id=chat_message_id,
            command_type=detection_result.command_type,
            status=CommandStatus.PENDING,
            extracted_params=detection_result.extracted_params,
            confidence=detection_result.confidence,
            original_message=original_message,
            preview_text=preview_text,
            expires_at=expires_at,
        )

        self.db.add(pending_command)
        self.db.commit()
        self.db.refresh(pending_command)

        return pending_command

    async def _generate_preview_text(
        self,
        command_type: CommandType,
        params: Dict[str, Any],
        project_id: int,
    ) -> str:
        """Generate preview text for a command.

        Args:
            command_type: Type of command
            params: Extracted parameters
            project_id: Project ID for context

        Returns:
            Formatted preview text
        """
        # Get project for context
        project = self.db.query(Project).filter(Project.id == project_id).first()
        project_name = project.name if project else "Unknown Project"

        # Use AI to generate preview
        if self.ai_service:
            try:
                prompt = format_command_preview_prompt(
                    command_type=command_type.value,
                    params=params,
                    project_name=project_name,
                )
                preview = await self.ai_service.complete(
                    prompt=prompt,
                    system=CHAT_COMMAND_PREVIEW_SYSTEM,
                    max_tokens=500,
                    temperature=0.3,
                )
                return preview
            except Exception as e:
                logger.warning(f"Error generating AI preview: {e}")

        # Fallback: Generate simple preview
        return self._generate_simple_preview(command_type, params, project_name)

    def _generate_simple_preview(
        self,
        command_type: CommandType,
        params: Dict[str, Any],
        project_name: str,
    ) -> str:
        """Generate a simple preview without AI.

        Args:
            command_type: Type of command
            params: Extracted parameters
            project_name: Name of the project

        Returns:
            Simple formatted preview text
        """
        if command_type == CommandType.ADD_TASK:
            title = params.get("title", "Untitled Task")
            due = params.get("due_date", "No due date")
            priority = params.get("priority", "medium")
            return (
                f"I'll create the following task for you:\n\n"
                f"**Task Preview**\n"
                f"- Title: {title}\n"
                f"- Due: {due}\n"
                f"- Priority: {priority}\n"
                f"- Project: {project_name}\n\n"
                f"Would you like me to create this task?"
            )

        elif command_type == CommandType.ADD_MEETING:
            title = params.get("title", "Untitled Meeting")
            start = params.get("datetime_start", "TBD")
            return (
                f"I'll schedule this meeting for you:\n\n"
                f"**Meeting Preview**\n"
                f"- Title: {title}\n"
                f"- Date/Time: {start}\n\n"
                f"Should this meeting be linked to the project?"
            )

        elif command_type == CommandType.ADD_JOURNAL:
            content = params.get("content", "")[:100]
            mood = params.get("detected_mood", "Unknown")
            return (
                f"I'll create this journal entry:\n\n"
                f"**Journal Preview**\n"
                f"{content}...\n\n"
                f"Detected mood: {mood}\n\n"
                f"Would you like me to save this entry?"
            )

        elif command_type in [CommandType.ADD_PHASE, CommandType.UPDATE_PHASE, CommandType.DELETE_PHASE]:
            action = command_type.value.replace("_", " ").title()
            phase_name = params.get("phase_name", "Unknown Phase")
            return (
                f"I'll modify your roadmap:\n\n"
                f"**Roadmap Change**\n"
                f"- Action: {action}\n"
                f"- Phase: {phase_name}\n\n"
                f"Would you like me to apply this change?"
            )

        elif command_type == CommandType.GENERATE_RESEARCH:
            research_type = params.get("research_type", "general")
            return (
                f"I'll generate a research report:\n\n"
                f"**Research Request**\n"
                f"- Type: {research_type.title()} Research\n"
                f"- Project: {project_name}\n\n"
                f"Would you like me to start generating?"
            )

        else:
            return (
                f"I detected a command:\n\n"
                f"- Type: {command_type.value}\n"
                f"- Parameters: {json.dumps(params, indent=2)}\n\n"
                f"Would you like me to proceed?"
            )

    def get_pending_command(self, command_id: str) -> Optional[PendingCommand]:
        """Get a pending command by its ID.

        Args:
            command_id: The command's UUID string

        Returns:
            The PendingCommand or None
        """
        return self.db.query(PendingCommand).filter(
            PendingCommand.command_id == command_id
        ).first()

    def get_pending_commands_for_project(
        self,
        project_id: int,
        user_id: uuid.UUID,
    ) -> List[PendingCommand]:
        """Get all pending commands for a project.

        Args:
            project_id: The project's ID
            user_id: The user's ID

        Returns:
            List of pending commands
        """
        return self.db.query(PendingCommand).filter(
            PendingCommand.project_id == project_id,
            PendingCommand.user_id == user_id,
            PendingCommand.status == CommandStatus.PENDING,
        ).all()

    def confirm_command(
        self,
        command_id: str,
        modifications: Dict[str, Any] = None,
    ) -> Optional[PendingCommand]:
        """Confirm a pending command.

        Args:
            command_id: The command's UUID string
            modifications: Optional modifications to the extracted params

        Returns:
            The updated PendingCommand or None
        """
        command = self.get_pending_command(command_id)
        if not command or command.status != CommandStatus.PENDING:
            return None

        # Check expiration
        if command.is_expired():
            command.status = CommandStatus.EXPIRED
            self.db.commit()
            return None

        # Apply modifications
        if modifications:
            command.user_modifications = modifications
            # Merge modifications into extracted params
            command.extracted_params = {
                **command.extracted_params,
                **modifications,
            }

        command.status = CommandStatus.CONFIRMED
        command.confirmed_at = datetime.now()
        self.db.commit()
        self.db.refresh(command)

        return command

    def cancel_command(self, command_id: str) -> Optional[PendingCommand]:
        """Cancel a pending command.

        Args:
            command_id: The command's UUID string

        Returns:
            The updated PendingCommand or None
        """
        command = self.get_pending_command(command_id)
        if not command or command.status != CommandStatus.PENDING:
            return None

        command.status = CommandStatus.CANCELLED
        self.db.commit()
        self.db.refresh(command)

        return command

    def mark_executed(
        self,
        command_id: str,
        result: Dict[str, Any],
        success: bool = True,
    ) -> Optional[PendingCommand]:
        """Mark a command as executed.

        Args:
            command_id: The command's UUID string
            result: Execution result details
            success: Whether execution was successful

        Returns:
            The updated PendingCommand or None
        """
        command = self.get_pending_command(command_id)
        if not command:
            return None

        command.status = CommandStatus.EXECUTED if success else CommandStatus.FAILED
        command.execution_result = result
        command.executed_at = datetime.now()
        self.db.commit()
        self.db.refresh(command)

        return command

    def build_preview(
        self,
        command_type: CommandType,
        params: Dict[str, Any],
        project: Project,
    ) -> CommandPreview:
        """Build a structured preview for a command.

        Args:
            command_type: Type of command
            params: Extracted parameters
            project: The project

        Returns:
            CommandPreview with structured preview data
        """
        preview_text = self._generate_simple_preview(
            command_type, params, project.name
        )

        if command_type == CommandType.ADD_TASK:
            # Parse due date if provided
            due_date = None
            due_date_display = None
            if params.get("due_date"):
                try:
                    due_date = date_parser.parse(params["due_date"])
                    due_date_display = due_date.strftime("%B %d, %Y")
                except:
                    due_date_display = params["due_date"]

            preview_data = TaskPreview(
                title=params.get("title", "Untitled Task"),
                description=params.get("description"),
                due_date=due_date,
                due_date_display=due_date_display,
                priority=params.get("priority", "medium"),
                project_name=project.name,
            )

        elif command_type == CommandType.ADD_MEETING:
            # Parse datetime
            datetime_start = None
            datetime_end = None
            datetime_display = "TBD"
            if params.get("datetime_start"):
                try:
                    datetime_start = date_parser.parse(params["datetime_start"])
                    datetime_display = datetime_start.strftime("%B %d, %Y %I:%M %p")
                    if params.get("datetime_end"):
                        datetime_end = date_parser.parse(params["datetime_end"])
                        datetime_display += f" - {datetime_end.strftime('%I:%M %p')}"
                    elif params.get("duration_minutes"):
                        datetime_end = datetime_start + timedelta(
                            minutes=int(params["duration_minutes"])
                        )
                        datetime_display += f" - {datetime_end.strftime('%I:%M %p')}"
                except:
                    datetime_display = params["datetime_start"]

            preview_data = MeetingPreview(
                title=params.get("title", "Untitled Meeting"),
                datetime_start=datetime_start or datetime.now(),
                datetime_end=datetime_end,
                datetime_display=datetime_display,
                location=params.get("location"),
                show_project_link_option=True,
            )

        elif command_type == CommandType.ADD_JOURNAL:
            mood_score = params.get("detected_mood")
            mood_label = None
            if mood_score:
                if mood_score >= 7:
                    mood_label = "Positive"
                elif mood_score >= 4:
                    mood_label = "Neutral"
                else:
                    mood_label = "Negative"

            preview_data = JournalPreview(
                content=params.get("content", ""),
                detected_mood_score=mood_score,
                detected_mood_label=mood_label,
            )

        elif command_type in [CommandType.ADD_PHASE, CommandType.UPDATE_PHASE, CommandType.DELETE_PHASE]:
            current_phases = []
            if project.roadmap:
                current_phases = [p.get("name", "") for p in (project.roadmap.phases or [])]

            preview_data = PhasePreview(
                action=command_type.value.replace("_", " ").replace("add ", "Add ").replace("update ", "Update ").replace("delete ", "Delete "),
                phase_name=params.get("phase_name", params.get("name", "Unknown")),
                description=params.get("description"),
                position_description=params.get("position"),
                current_phases=current_phases,
            )

        elif command_type in [CommandType.ADD_MILESTONE, CommandType.UPDATE_MILESTONE, CommandType.DELETE_MILESTONE]:
            preview_data = MilestonePreview(
                action=command_type.value.replace("_", " ").title(),
                phase_name=params.get("phase_name", "Unknown"),
                milestone_name=params.get("milestone_name", params.get("name", "Unknown")),
                description=params.get("description"),
            )

        elif command_type == CommandType.GENERATE_RESEARCH:
            research_type = params.get("research_type", "general")
            type_display_map = {
                "general": "General Research",
                "competitor": "Competitor Analysis",
                "market": "Market Research",
                "technical": "Technical Research",
            }
            preview_data = ResearchPreview(
                research_type=research_type,
                research_type_display=type_display_map.get(research_type, research_type.title()),
                focus_area=params.get("focus_area"),
            )

        else:
            preview_data = params

        return CommandPreview(
            command_type=command_type,
            preview_data=preview_data,
            preview_text=preview_text,
        )

    def cleanup_expired_commands(self) -> int:
        """Clean up expired pending commands.

        Returns:
            Number of commands expired
        """
        now = datetime.now()
        expired = self.db.query(PendingCommand).filter(
            PendingCommand.status == CommandStatus.PENDING,
            PendingCommand.expires_at < now,
        ).all()

        count = 0
        for cmd in expired:
            cmd.status = CommandStatus.EXPIRED
            count += 1

        if count > 0:
            self.db.commit()

        return count
