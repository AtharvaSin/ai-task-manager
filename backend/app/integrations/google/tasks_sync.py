"""Google Tasks synchronization service."""

from datetime import datetime
from typing import Optional

from sqlalchemy.orm import Session

from app.models.task import Task, TaskStatus
from app.models.sync_state import SyncState, SyncEntityType
from app.integrations.google.auth import GoogleAuthService
from app.integrations.google.mappers import (
    google_task_to_task,
    task_to_google_task,
    update_task_from_google,
    is_task_different,
)
from app.integrations.google.sync_base import BaseSyncService, SyncResult


class TasksSyncService(BaseSyncService):
    """Service for bidirectional synchronization with Google Tasks."""

    def __init__(self, db: Session, auth_service: GoogleAuthService):
        """Initialize tasks sync service.

        Args:
            db: Database session.
            auth_service: Google auth service for credentials.
        """
        super().__init__(db, auth_service)

    def sync_tasks(self, user_id: str) -> SyncResult:
        """Synchronize tasks with Google Tasks.

        Args:
            user_id: The user's ID.

        Returns:
            SyncResult with operation counts.
        """
        result = SyncResult()
        started_at = datetime.utcnow()

        try:
            _, tasks_client = self._get_clients(user_id)
            if not tasks_client:
                result.success = False
                result.errors.append("Google not connected")
                return result

            google_cred = self._get_google_credential(user_id)
            if not google_cred or not google_cred.sync_tasks_enabled:
                result.success = False
                result.errors.append("Tasks sync not enabled")
                return result

            tasklist_id = google_cred.selected_tasklist_id or "@default"

            # Get all Google tasks
            google_tasks = tasks_client.get_all_tasks(
                tasklist_id=tasklist_id,
                include_completed=True,
            )
            google_tasks_by_id = {t["id"]: t for t in google_tasks}

            # Get all local tasks
            local_tasks = self.db.query(Task).all()

            # Get existing sync states
            sync_states = self.db.query(SyncState).filter(
                SyncState.user_id == user_id,
                SyncState.entity_type == SyncEntityType.TASK,
            ).all()
            sync_by_google_id = {s.google_id: s for s in sync_states}
            sync_by_local_id = {s.local_id: s for s in sync_states}

            # Process Google tasks -> Local
            self._sync_google_to_local(
                user_id=user_id,
                tasks_client=tasks_client,
                tasklist_id=tasklist_id,
                google_tasks_by_id=google_tasks_by_id,
                sync_by_google_id=sync_by_google_id,
                result=result,
            )

            # Process Local tasks -> Google
            self._sync_local_to_google(
                user_id=user_id,
                tasks_client=tasks_client,
                tasklist_id=tasklist_id,
                local_tasks=local_tasks,
                sync_by_local_id=sync_by_local_id,
                result=result,
            )

            self.db.commit()

        except Exception as e:
            result.success = False
            result.errors.append(str(e))
            self.db.rollback()

        # Log the sync
        self._log_sync(user_id, SyncEntityType.TASK, result, started_at)
        self.db.commit()

        return result

    def _sync_google_to_local(
        self,
        user_id: str,
        tasks_client,
        tasklist_id: str,
        google_tasks_by_id: dict,
        sync_by_google_id: dict,
        result: SyncResult,
    ) -> None:
        """Sync tasks from Google to local database.

        Args:
            user_id: The user's ID.
            tasks_client: Google Tasks client.
            tasklist_id: Google Tasks list ID.
            google_tasks_by_id: Dict of Google tasks keyed by ID.
            sync_by_google_id: Dict of sync states keyed by Google ID.
            result: SyncResult to update.
        """
        for task_id, gtask in google_tasks_by_id.items():
            sync_state = sync_by_google_id.get(task_id)

            if sync_state:
                # Existing synced task - check for updates
                task = self.db.query(Task).get(sync_state.local_id)
                if task and is_task_different(task, gtask):
                    # Determine winner
                    winner = self._resolve_conflict(
                        task.updated_at,
                        gtask.get("updated"),
                    )

                    if winner == "google":
                        update_task_from_google(task, gtask)
                        result.updated_local += 1
                    else:
                        # Update Google with local version
                        gtask_data = task_to_google_task(task)
                        tasks_client.update_task(
                            tasklist_id,
                            task_id,
                            title=gtask_data.get("title"),
                            notes=gtask_data.get("notes"),
                            due_date=task.due_date,
                            status=gtask_data.get("status"),
                        )
                        result.updated_google += 1

                    sync_state.last_synced = datetime.utcnow()
            else:
                # New task from Google - create locally
                task_data = google_task_to_task(gtask)
                task = Task(
                    title=task_data["title"],
                    description=task_data.get("description"),
                    due_date=task_data.get("due_date"),
                    status=task_data["status"],
                    priority=task_data["priority"],
                )
                self.db.add(task)
                self.db.flush()  # Get the ID

                self._create_sync_state(
                    user_id=user_id,
                    entity_type=SyncEntityType.TASK,
                    local_id=task.id,
                    google_id=task_id,
                    google_etag=gtask.get("etag"),
                    google_updated=gtask.get("updated"),
                )
                result.created_local += 1

    def _sync_local_to_google(
        self,
        user_id: str,
        tasks_client,
        tasklist_id: str,
        local_tasks: list,
        sync_by_local_id: dict,
        result: SyncResult,
    ) -> None:
        """Sync tasks from local database to Google.

        Args:
            user_id: The user's ID.
            tasks_client: Google Tasks client.
            tasklist_id: Google Tasks list ID.
            local_tasks: List of local Task objects.
            sync_by_local_id: Dict of sync states keyed by local ID.
            result: SyncResult to update.
        """
        for task in local_tasks:
            sync_state = sync_by_local_id.get(task.id)

            if not sync_state:
                # New local task - create on Google
                try:
                    created_task = tasks_client.create_task(
                        tasklist_id=tasklist_id,
                        title=task.title,
                        notes=task.description,
                        due_date=task.due_date,
                    )

                    # If completed locally, mark as completed on Google
                    if task.status == TaskStatus.COMPLETED:
                        tasks_client.complete_task(
                            tasklist_id,
                            created_task["id"],
                        )

                    self._create_sync_state(
                        user_id=user_id,
                        entity_type=SyncEntityType.TASK,
                        local_id=task.id,
                        google_id=created_task["id"],
                        google_etag=created_task.get("etag"),
                        google_updated=created_task.get("updated"),
                    )
                    result.created_google += 1
                except Exception as e:
                    result.errors.append(f"Failed to create task: {e}")
