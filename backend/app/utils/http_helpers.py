"""HTTP helper functions for standardized error handling."""

from fastapi import HTTPException, status


def raise_not_found(resource_type: str, resource_id: any) -> None:
    """
    Raise a 404 Not Found HTTPException.

    Args:
        resource_type: The type of resource (e.g., "Task", "Project", "Journal")
        resource_id: The ID of the resource that wasn't found

    Raises:
        HTTPException: Always raises with 404 status
    """
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"{resource_type} with id {resource_id} not found",
    )


def raise_bad_request(detail: str) -> None:
    """
    Raise a 400 Bad Request HTTPException.

    Args:
        detail: The error message to include

    Raises:
        HTTPException: Always raises with 400 status
    """
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail=detail,
    )


def raise_unauthorized(detail: str = "Not authenticated") -> None:
    """
    Raise a 401 Unauthorized HTTPException.

    Args:
        detail: The error message to include

    Raises:
        HTTPException: Always raises with 401 status
    """
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
    )


def raise_forbidden(detail: str = "Access denied") -> None:
    """
    Raise a 403 Forbidden HTTPException.

    Args:
        detail: The error message to include

    Raises:
        HTTPException: Always raises with 403 status
    """
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=detail,
    )


def raise_service_unavailable(detail: str = "Service unavailable") -> None:
    """
    Raise a 503 Service Unavailable HTTPException.

    Args:
        detail: The error message to include

    Raises:
        HTTPException: Always raises with 503 status
    """
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail=detail,
    )
