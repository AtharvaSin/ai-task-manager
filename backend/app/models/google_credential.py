"""Google OAuth2 credential storage model."""

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, String, Text, Boolean, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class GoogleCredential(Base):
    """Model for storing Google OAuth2 credentials per user."""

    __tablename__ = "google_credentials"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    # Foreign key to user (for now, keeping as string for backward compatibility with DEFAULT_USER_ID)
    # TODO: After migration, change to UUID foreign key
    user_id: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)

    # New UUID foreign key (nullable for backward compatibility during migration)
    user_uuid: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True
    )

    # OAuth2 tokens (encrypted in production)
    access_token: Mapped[str] = mapped_column(Text, nullable=False)
    refresh_token: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    token_uri: Mapped[str] = mapped_column(
        String(255),
        default="https://oauth2.googleapis.com/token",
        nullable=False
    )

    # Token metadata
    token_expiry: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    scopes: Mapped[str] = mapped_column(Text, nullable=False)  # JSON array of scopes

    # Google user info
    google_email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    google_user_id: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    # Sync settings
    sync_calendar_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    sync_tasks_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    selected_calendar_id: Mapped[Optional[str]] = mapped_column(String(255), nullable=True, default="primary")
    selected_tasklist_id: Mapped[Optional[str]] = mapped_column(String(255), nullable=True, default="@default")

    # Connection status
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_token_refresh: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    # Relationships
    user: Mapped[Optional["User"]] = relationship(
        "User", back_populates="google_credential", foreign_keys=[user_uuid]
    )

    def __repr__(self) -> str:
        return f"<GoogleCredential(id={self.id}, user_id='{self.user_id}', email='{self.google_email}')>"

    @property
    def is_token_expired(self) -> bool:
        """Check if the access token has expired."""
        if self.token_expiry is None:
            return True
        return datetime.utcnow() >= self.token_expiry.replace(tzinfo=None)

    @property
    def scopes_list(self) -> list[str]:
        """Get scopes as a list."""
        import json
        try:
            return json.loads(self.scopes)
        except (json.JSONDecodeError, TypeError):
            return []
