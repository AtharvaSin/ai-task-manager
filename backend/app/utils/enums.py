"""Enum conversion utilities."""

from app.models.task import TaskPriority, TaskStatus


def priority_to_enum(priority_str: str) -> TaskPriority:
    """
    Convert a priority string to TaskPriority enum.

    Args:
        priority_str: Priority string (e.g., "low", "medium", "high", "urgent")

    Returns:
        TaskPriority enum value, defaults to MEDIUM if not recognized
    """
    priority_map = {
        "low": TaskPriority.LOW,
        "medium": TaskPriority.MEDIUM,
        "high": TaskPriority.HIGH,
        "urgent": TaskPriority.URGENT,
    }
    return priority_map.get(priority_str.lower(), TaskPriority.MEDIUM)


def status_to_enum(status_str: str) -> TaskStatus:
    """
    Convert a status string to TaskStatus enum.

    Args:
        status_str: Status string (e.g., "todo", "in_progress", "done")

    Returns:
        TaskStatus enum value, defaults to TODO if not recognized
    """
    status_map = {
        "todo": TaskStatus.TODO,
        "in_progress": TaskStatus.IN_PROGRESS,
        "done": TaskStatus.DONE,
    }
    return status_map.get(status_str.lower(), TaskStatus.TODO)
