"""Celery application configuration for background tasks.

NOTE: Celery is configured but not actively used yet.
Background tasks can be added in the future for:
- Email notifications
- Scheduled sync operations
- AI report generation
- Data cleanup jobs

TODO: Create app/tasks.py when background tasks are needed.
"""

from celery import Celery

from app.config import get_settings

settings = get_settings()

# Create Celery application
celery_app = Celery(
    "ai_task_manager",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
    # TODO: Uncomment when tasks module is created
    # include=["app.tasks"],
)

# Celery configuration
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=300,  # 5 minutes
    worker_prefetch_multiplier=1,
    task_acks_late=True,
)
