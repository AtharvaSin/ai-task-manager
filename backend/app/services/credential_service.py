"""Credential service for centralized Google OAuth credential management."""

import logging
from typing import Optional, Union
from uuid import UUID

from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.google_credential import GoogleCredential

logger = logging.getLogger(__name__)


class CredentialService:
    """Centralized service for managing Google OAuth credentials.

    This service provides a single point of access for credential operations,
    eliminating duplicate credential fetching logic scattered across the codebase.

    Supports both legacy string user_id and new UUID user_uuid for the
    migration period. Prefers user_uuid when available.
    """

    @staticmethod
    def get_active_credential(
        db: Session,
        user_id: Union[str, UUID],
    ) -> Optional[GoogleCredential]:
        """Get the active Google credential for a user.

        Searches by both user_uuid (preferred) and legacy user_id for
        backward compatibility during the migration period.

        Args:
            db: Database session
            user_id: User identifier (string or UUID)

        Returns:
            Active GoogleCredential if found, None otherwise
        """
        # Try UUID lookup first (preferred)
        if isinstance(user_id, UUID):
            credential = db.query(GoogleCredential).filter(
                GoogleCredential.user_uuid == user_id,
                GoogleCredential.is_active == True,
            ).first()
            if credential:
                return credential

        # Fallback to legacy string lookup
        user_id_str = str(user_id)
        credential = db.query(GoogleCredential).filter(
            GoogleCredential.user_id == user_id_str,
            GoogleCredential.is_active == True,
        ).first()

        return credential

    @staticmethod
    def get_active_credential_by_uuid(
        db: Session,
        user_uuid: UUID,
    ) -> Optional[GoogleCredential]:
        """Get the active Google credential by UUID only.

        Use this method when you're sure the credential has a user_uuid set.

        Args:
            db: Database session
            user_uuid: User UUID

        Returns:
            Active GoogleCredential if found, None otherwise
        """
        return db.query(GoogleCredential).filter(
            GoogleCredential.user_uuid == user_uuid,
            GoogleCredential.is_active == True,
        ).first()

    @staticmethod
    def get_credential_by_id(
        db: Session,
        credential_id: int,
    ) -> Optional[GoogleCredential]:
        """Get a credential by its ID.

        Args:
            db: Database session
            credential_id: Credential primary key

        Returns:
            GoogleCredential if found, None otherwise
        """
        return db.query(GoogleCredential).filter(
            GoogleCredential.id == credential_id
        ).first()

    @staticmethod
    def get_any_credential(
        db: Session,
        user_id: Union[str, UUID],
    ) -> Optional[GoogleCredential]:
        """Get any Google credential for a user (active or inactive).

        Useful for checking if user has ever connected Google.

        Args:
            db: Database session
            user_id: User identifier (string or UUID)

        Returns:
            GoogleCredential if found, None otherwise
        """
        user_id_str = str(user_id)

        return db.query(GoogleCredential).filter(
            GoogleCredential.user_id == user_id_str
        ).first()

    @staticmethod
    def deactivate_credential(
        db: Session,
        user_id: Union[str, UUID],
    ) -> bool:
        """Deactivate a user's Google credential.

        Args:
            db: Database session
            user_id: User identifier

        Returns:
            True if a credential was deactivated, False otherwise
        """
        user_id_str = str(user_id)

        result = db.query(GoogleCredential).filter(
            GoogleCredential.user_id == user_id_str,
            GoogleCredential.is_active == True,
        ).update({"is_active": False})

        db.commit()

        return result > 0

    @staticmethod
    def is_connected(
        db: Session,
        user_id: Union[str, UUID],
    ) -> bool:
        """Check if a user has an active Google connection.

        Args:
            db: Database session
            user_id: User identifier

        Returns:
            True if user has active Google credential
        """
        credential = CredentialService.get_active_credential(db, user_id)
        return credential is not None


# Singleton instance for convenience
credential_service = CredentialService()
