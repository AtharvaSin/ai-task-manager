"""Google Tasks API client."""

from datetime import datetime
from typing import Optional

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError


class GoogleTasksClient:
    """Client for interacting with Google Tasks API."""

    def __init__(self, credentials: Credentials):
        """Initialize the Tasks client with OAuth credentials.

        Args:
            credentials: Valid Google OAuth2 credentials.
        """
        self.service = build("tasks", "v1", credentials=credentials)

    def list_task_lists(self) -> list[dict]:
        """List all task lists for the user.

        Returns:
            List of task list dictionaries with id and title.
        """
        try:
            result = self.service.tasklists().list().execute()
            task_lists = result.get("items", [])

            return [
                {
                    "id": tl.get("id"),
                    "title": tl.get("title"),
                    "updated": tl.get("updated"),
                }
                for tl in task_lists
            ]
        except HttpError as e:
            raise RuntimeError(f"Failed to list task lists: {e}")

    def create_task_list(self, title: str) -> dict:
        """Create a new task list.

        Args:
            title: The title for the new task list.

        Returns:
            Created task list dictionary.
        """
        try:
            return self.service.tasklists().insert(
                body={"title": title}
            ).execute()
        except HttpError as e:
            raise RuntimeError(f"Failed to create task list: {e}")

    def list_tasks(
        self,
        tasklist_id: str = "@default",
        show_completed: bool = False,
        show_hidden: bool = False,
        max_results: int = 100,
        due_min: Optional[datetime] = None,
        due_max: Optional[datetime] = None,
    ) -> list[dict]:
        """List tasks from a task list.

        Args:
            tasklist_id: The task list ID (default: @default for primary).
            show_completed: Include completed tasks.
            show_hidden: Include hidden tasks.
            max_results: Maximum number of tasks to return.
            due_min: Filter by minimum due date.
            due_max: Filter by maximum due date.

        Returns:
            List of task dictionaries.
        """
        try:
            params = {
                "tasklist": tasklist_id,
                "showCompleted": show_completed,
                "showHidden": show_hidden,
                "maxResults": max_results,
            }

            if due_min:
                params["dueMin"] = due_min.strftime("%Y-%m-%dT%H:%M:%S.000Z")
            if due_max:
                params["dueMax"] = due_max.strftime("%Y-%m-%dT%H:%M:%S.000Z")

            result = self.service.tasks().list(**params).execute()
            return result.get("items", [])
        except HttpError as e:
            raise RuntimeError(f"Failed to list tasks: {e}")

    def get_task(self, tasklist_id: str, task_id: str) -> dict:
        """Get a specific task by ID.

        Args:
            tasklist_id: The task list ID.
            task_id: The task ID.

        Returns:
            Task dictionary.
        """
        try:
            return self.service.tasks().get(
                tasklist=tasklist_id,
                task=task_id
            ).execute()
        except HttpError as e:
            if e.resp.status == 404:
                raise ValueError(f"Task not found: {task_id}")
            raise RuntimeError(f"Failed to get task: {e}")

    def create_task(
        self,
        tasklist_id: str,
        title: str,
        notes: Optional[str] = None,
        due_date: Optional[datetime] = None,
        parent_task_id: Optional[str] = None,
    ) -> dict:
        """Create a new task.

        Args:
            tasklist_id: The task list ID.
            title: Task title.
            notes: Optional task notes/description.
            due_date: Optional due date.
            parent_task_id: Optional parent task ID for subtasks.

        Returns:
            Created task dictionary with ID.
        """
        task_body = {"title": title}

        if notes:
            task_body["notes"] = notes
        if due_date:
            # Google Tasks API expects RFC 3339 format for due date
            task_body["due"] = due_date.strftime("%Y-%m-%dT00:00:00.000Z")

        try:
            params = {
                "tasklist": tasklist_id,
                "body": task_body,
            }

            if parent_task_id:
                params["parent"] = parent_task_id

            return self.service.tasks().insert(**params).execute()
        except HttpError as e:
            raise RuntimeError(f"Failed to create task: {e}")

    def update_task(
        self,
        tasklist_id: str,
        task_id: str,
        title: Optional[str] = None,
        notes: Optional[str] = None,
        due_date: Optional[datetime] = None,
        status: Optional[str] = None,
    ) -> dict:
        """Update an existing task.

        Args:
            tasklist_id: The task list ID.
            task_id: The task ID to update.
            title: New task title (optional).
            notes: New notes (optional).
            due_date: New due date (optional).
            status: New status - 'needsAction' or 'completed' (optional).

        Returns:
            Updated task dictionary.
        """
        try:
            # Get current task
            task = self.service.tasks().get(
                tasklist=tasklist_id,
                task=task_id
            ).execute()

            # Update fields
            if title is not None:
                task["title"] = title
            if notes is not None:
                task["notes"] = notes
            if due_date is not None:
                task["due"] = due_date.strftime("%Y-%m-%dT00:00:00.000Z")
            if status is not None:
                task["status"] = status
                if status == "completed":
                    task["completed"] = datetime.utcnow().isoformat() + "Z"
                else:
                    task.pop("completed", None)

            return self.service.tasks().update(
                tasklist=tasklist_id,
                task=task_id,
                body=task
            ).execute()
        except HttpError as e:
            if e.resp.status == 404:
                raise ValueError(f"Task not found: {task_id}")
            raise RuntimeError(f"Failed to update task: {e}")

    def complete_task(self, tasklist_id: str, task_id: str) -> dict:
        """Mark a task as completed.

        Args:
            tasklist_id: The task list ID.
            task_id: The task ID.

        Returns:
            Updated task dictionary.
        """
        return self.update_task(
            tasklist_id=tasklist_id,
            task_id=task_id,
            status="completed"
        )

    def uncomplete_task(self, tasklist_id: str, task_id: str) -> dict:
        """Mark a task as not completed.

        Args:
            tasklist_id: The task list ID.
            task_id: The task ID.

        Returns:
            Updated task dictionary.
        """
        return self.update_task(
            tasklist_id=tasklist_id,
            task_id=task_id,
            status="needsAction"
        )

    def delete_task(self, tasklist_id: str, task_id: str) -> bool:
        """Delete a task.

        Args:
            tasklist_id: The task list ID.
            task_id: The task ID to delete.

        Returns:
            True if deleted successfully.
        """
        try:
            self.service.tasks().delete(
                tasklist=tasklist_id,
                task=task_id
            ).execute()
            return True
        except HttpError as e:
            if e.resp.status == 404:
                # Already deleted
                return True
            raise RuntimeError(f"Failed to delete task: {e}")

    def move_task(
        self,
        tasklist_id: str,
        task_id: str,
        parent_task_id: Optional[str] = None,
        previous_task_id: Optional[str] = None,
    ) -> dict:
        """Move a task to a new position or parent.

        Args:
            tasklist_id: The task list ID.
            task_id: The task ID to move.
            parent_task_id: New parent task ID (for subtasks).
            previous_task_id: Task after which to insert.

        Returns:
            Moved task dictionary.
        """
        try:
            params = {
                "tasklist": tasklist_id,
                "task": task_id,
            }

            if parent_task_id:
                params["parent"] = parent_task_id
            if previous_task_id:
                params["previous"] = previous_task_id

            return self.service.tasks().move(**params).execute()
        except HttpError as e:
            raise RuntimeError(f"Failed to move task: {e}")

    def clear_completed_tasks(self, tasklist_id: str) -> bool:
        """Clear all completed tasks from a task list.

        Args:
            tasklist_id: The task list ID.

        Returns:
            True if cleared successfully.
        """
        try:
            self.service.tasks().clear(tasklist=tasklist_id).execute()
            return True
        except HttpError as e:
            raise RuntimeError(f"Failed to clear completed tasks: {e}")

    def get_all_tasks(
        self,
        tasklist_id: str = "@default",
        include_completed: bool = True
    ) -> list[dict]:
        """Get all tasks from a task list, handling pagination.

        Args:
            tasklist_id: The task list ID.
            include_completed: Include completed tasks.

        Returns:
            Complete list of tasks.
        """
        all_tasks = []
        page_token = None

        try:
            while True:
                params = {
                    "tasklist": tasklist_id,
                    "showCompleted": include_completed,
                    "showHidden": include_completed,
                    "maxResults": 100,
                }

                if page_token:
                    params["pageToken"] = page_token

                result = self.service.tasks().list(**params).execute()
                tasks = result.get("items", [])
                all_tasks.extend(tasks)

                page_token = result.get("nextPageToken")
                if not page_token:
                    break

            return all_tasks
        except HttpError as e:
            raise RuntimeError(f"Failed to get all tasks: {e}")
