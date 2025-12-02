"""Data mappers for converting between local models and Google API formats."""

from datetime import datetime, timedelta
from typing import Optional
from zoneinfo import ZoneInfo

from app.models.task import Task, TaskStatus, TaskPriority
from app.models.meeting import Meeting


def parse_google_datetime(dt_obj: dict) -> datetime:
    """Parse Google Calendar datetime object.

    Args:
        dt_obj: Dictionary with 'dateTime' or 'date' key.

    Returns:
        Parsed datetime object.
    """
    if "dateTime" in dt_obj:
        # Full datetime with timezone
        dt_str = dt_obj["dateTime"]
        # Handle various ISO formats
        if dt_str.endswith("Z"):
            return datetime.fromisoformat(dt_str.replace("Z", "+00:00"))
        return datetime.fromisoformat(dt_str)
    elif "date" in dt_obj:
        # All-day event (date only)
        return datetime.strptime(dt_obj["date"], "%Y-%m-%d")
    else:
        raise ValueError("Invalid datetime object: missing dateTime or date")


def parse_google_task_due(due_str: Optional[str]) -> Optional[datetime]:
    """Parse Google Tasks due date string.

    Args:
        due_str: RFC 3339 timestamp string or None.

    Returns:
        Parsed datetime or None.
    """
    if not due_str:
        return None

    # Google Tasks due dates are typically at midnight UTC
    if due_str.endswith("Z"):
        return datetime.fromisoformat(due_str.replace("Z", "+00:00"))
    return datetime.fromisoformat(due_str)


# =============================================================================
# Meeting <-> Google Calendar Event Mappers
# =============================================================================

def google_event_to_meeting(event: dict) -> dict:
    """Convert Google Calendar event to Meeting creation data.

    Args:
        event: Google Calendar event dictionary.

    Returns:
        Dictionary suitable for creating a Meeting instance.
    """
    start = parse_google_datetime(event.get("start", {}))
    end = parse_google_datetime(event.get("end", {}))

    return {
        "title": event.get("summary", "Untitled Event"),
        "datetime_start": start,
        "datetime_end": end,
        "location": event.get("location"),
        "notes": event.get("description"),
        # Google-specific fields
        "google_event_id": event.get("id"),
        "google_calendar_id": event.get("organizer", {}).get("email"),
        "google_etag": event.get("etag"),
        "google_updated": event.get("updated"),
    }


def meeting_to_google_event(meeting: Meeting, timezone: str = "UTC") -> dict:
    """Convert Meeting to Google Calendar event format.

    Args:
        meeting: Meeting model instance.
        timezone: Timezone for the event.

    Returns:
        Dictionary for Google Calendar API.
    """
    event = {
        "summary": meeting.title,
        "start": {
            "dateTime": meeting.datetime_start.isoformat(),
            "timeZone": timezone,
        },
        "end": {
            "dateTime": (
                meeting.datetime_end.isoformat()
                if meeting.datetime_end
                else (meeting.datetime_start + timedelta(hours=1)).isoformat()
            ),
            "timeZone": timezone,
        },
    }

    if meeting.notes:
        event["description"] = meeting.notes
    if meeting.location:
        event["location"] = meeting.location

    return event


def update_meeting_from_google(meeting: Meeting, event: dict) -> Meeting:
    """Update Meeting instance with Google Calendar event data.

    Args:
        meeting: Existing Meeting instance.
        event: Google Calendar event dictionary.

    Returns:
        Updated Meeting instance (not committed).
    """
    start = parse_google_datetime(event.get("start", {}))
    end = parse_google_datetime(event.get("end", {}))

    meeting.title = event.get("summary", meeting.title)
    meeting.datetime_start = start
    meeting.datetime_end = end
    meeting.location = event.get("location")
    meeting.notes = event.get("description")

    return meeting


# =============================================================================
# Task <-> Google Task Mappers
# =============================================================================

def google_task_status_to_local(status: str) -> TaskStatus:
    """Convert Google Tasks status to local TaskStatus.

    Args:
        status: Google task status ('needsAction' or 'completed').

    Returns:
        Local TaskStatus enum value.
    """
    if status == "completed":
        return TaskStatus.COMPLETED
    return TaskStatus.TODO


def local_status_to_google_task(status: TaskStatus) -> str:
    """Convert local TaskStatus to Google Tasks status.

    Args:
        status: Local TaskStatus enum value.

    Returns:
        Google task status string.
    """
    if status == TaskStatus.COMPLETED:
        return "completed"
    return "needsAction"


def google_task_to_task(gtask: dict) -> dict:
    """Convert Google Task to Task creation data.

    Args:
        gtask: Google Tasks task dictionary.

    Returns:
        Dictionary suitable for creating a Task instance.
    """
    due_date = parse_google_task_due(gtask.get("due"))
    status = google_task_status_to_local(gtask.get("status", "needsAction"))

    return {
        "title": gtask.get("title", "Untitled Task"),
        "description": gtask.get("notes"),
        "due_date": due_date,
        "status": status,
        "priority": TaskPriority.MEDIUM,  # Default, Google Tasks has no priority
        # Google-specific fields
        "google_task_id": gtask.get("id"),
        "google_tasklist_id": gtask.get("parent"),
        "google_etag": gtask.get("etag"),
        "google_updated": gtask.get("updated"),
    }


def task_to_google_task(task: Task) -> dict:
    """Convert Task to Google Tasks format.

    Args:
        task: Task model instance.

    Returns:
        Dictionary for Google Tasks API.
    """
    gtask = {
        "title": task.title,
        "status": local_status_to_google_task(task.status),
    }

    if task.description:
        gtask["notes"] = task.description
    if task.due_date:
        gtask["due"] = task.due_date.strftime("%Y-%m-%dT00:00:00.000Z")

    return gtask


def update_task_from_google(task: Task, gtask: dict) -> Task:
    """Update Task instance with Google Tasks data.

    Args:
        task: Existing Task instance.
        gtask: Google Tasks task dictionary.

    Returns:
        Updated Task instance (not committed).
    """
    due_date = parse_google_task_due(gtask.get("due"))
    status = google_task_status_to_local(gtask.get("status", "needsAction"))

    task.title = gtask.get("title", task.title)
    task.description = gtask.get("notes")
    task.due_date = due_date
    task.status = status

    return task


# =============================================================================
# Sync Comparison Utilities
# =============================================================================

def is_meeting_different(meeting: Meeting, event: dict) -> bool:
    """Check if a Meeting differs from a Google Calendar event.

    Args:
        meeting: Local Meeting instance.
        event: Google Calendar event dictionary.

    Returns:
        True if there are differences.
    """
    google_start = parse_google_datetime(event.get("start", {}))
    google_end = parse_google_datetime(event.get("end", {}))

    # Compare core fields
    if meeting.title != event.get("summary", ""):
        return True
    if meeting.datetime_start != google_start:
        return True
    if meeting.datetime_end != google_end:
        return True
    if (meeting.location or "") != (event.get("location") or ""):
        return True
    if (meeting.notes or "") != (event.get("description") or ""):
        return True

    return False


def is_task_different(task: Task, gtask: dict) -> bool:
    """Check if a Task differs from a Google Task.

    Args:
        task: Local Task instance.
        gtask: Google Tasks task dictionary.

    Returns:
        True if there are differences.
    """
    google_due = parse_google_task_due(gtask.get("due"))
    google_status = google_task_status_to_local(gtask.get("status", "needsAction"))

    # Compare core fields
    if task.title != gtask.get("title", ""):
        return True
    if task.status != google_status:
        return True
    if (task.description or "") != (gtask.get("notes") or ""):
        return True

    # Compare due dates (date only comparison for Google Tasks)
    if task.due_date and google_due:
        if task.due_date.date() != google_due.date():
            return True
    elif task.due_date != google_due:
        return True

    return False


def get_newer_timestamp(
    local_updated: Optional[datetime],
    google_updated: Optional[str]
) -> str:
    """Determine which record is newer.

    Args:
        local_updated: Local record's updated_at timestamp.
        google_updated: Google record's updated timestamp (ISO string).

    Returns:
        'local' or 'google' indicating which is newer.
    """
    if not local_updated:
        return "google"
    if not google_updated:
        return "local"

    # Parse Google timestamp
    if google_updated.endswith("Z"):
        google_dt = datetime.fromisoformat(google_updated.replace("Z", "+00:00"))
    else:
        google_dt = datetime.fromisoformat(google_updated)

    # Make local timezone-aware if needed
    local_dt = local_updated
    if local_dt.tzinfo is None:
        local_dt = local_dt.replace(tzinfo=ZoneInfo("UTC"))

    # Make google timezone-aware if needed
    if google_dt.tzinfo is None:
        google_dt = google_dt.replace(tzinfo=ZoneInfo("UTC"))

    return "local" if local_dt > google_dt else "google"
