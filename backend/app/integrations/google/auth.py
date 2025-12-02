"""Google OAuth2 authentication service."""

import json
import secrets
from datetime import datetime, timedelta
from typing import Optional

from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.google_credential import GoogleCredential

settings = get_settings()


class GoogleAuthService:
    """Handle Google OAuth2 authentication flow."""

    # OAuth2 scopes for Calendar and Tasks access
    SCOPES = [
        "https://www.googleapis.com/auth/calendar",
        "https://www.googleapis.com/auth/calendar.events",
        "https://www.googleapis.com/auth/tasks",
        "https://www.googleapis.com/auth/userinfo.email",
        "https://www.googleapis.com/auth/userinfo.profile",
        "openid",
    ]

    def __init__(self):
        """Initialize the auth service with settings."""
        self.client_id = settings.google_client_id
        self.client_secret = settings.google_client_secret
        self.redirect_uri = settings.google_redirect_uri

    @property
    def client_config(self) -> dict:
        """Get OAuth2 client configuration."""
        return {
            "web": {
                "client_id": self.client_id,
                "client_secret": self.client_secret,
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
                "redirect_uris": [self.redirect_uri],
            }
        }

    def generate_state_token(self) -> str:
        """Generate a secure state token for OAuth flow."""
        return secrets.token_urlsafe(32)

    def get_authorization_url(self, state: str) -> str:
        """Generate the Google OAuth2 authorization URL.

        Args:
            state: A secure state token to prevent CSRF attacks.

        Returns:
            The authorization URL to redirect the user to.
        """
        flow = Flow.from_client_config(
            self.client_config,
            scopes=self.SCOPES,
            redirect_uri=self.redirect_uri
        )

        auth_url, _ = flow.authorization_url(
            access_type="offline",  # Get refresh token
            include_granted_scopes="false",  # Don't include other apps' scopes
            state=state,
            prompt="consent",  # Force consent to get refresh token
        )

        return auth_url

    def exchange_code_for_tokens(self, code: str) -> dict:
        """Exchange authorization code for access and refresh tokens.

        Args:
            code: The authorization code from Google OAuth callback.

        Returns:
            Dictionary containing token information.
        """
        flow = Flow.from_client_config(
            self.client_config,
            scopes=self.SCOPES,
            redirect_uri=self.redirect_uri
        )

        flow.fetch_token(code=code)
        credentials = flow.credentials

        return {
            "access_token": credentials.token,
            "refresh_token": credentials.refresh_token,
            "token_uri": credentials.token_uri,
            "expiry": credentials.expiry.isoformat() if credentials.expiry else None,
            "scopes": list(credentials.scopes) if credentials.scopes else self.SCOPES,
        }

    def get_user_info(self, access_token: str) -> dict:
        """Get user profile information from Google.

        Args:
            access_token: Valid Google OAuth2 access token.

        Returns:
            Dictionary with user email and ID.
        """
        credentials = Credentials(token=access_token)
        service = build("oauth2", "v2", credentials=credentials)
        user_info = service.userinfo().get().execute()

        return {
            "email": user_info.get("email"),
            "google_user_id": user_info.get("id"),
            "name": user_info.get("name"),
            "picture": user_info.get("picture"),
        }

    def refresh_credentials(self, google_credential: GoogleCredential) -> Credentials:
        """Refresh expired OAuth2 credentials.

        Args:
            google_credential: The stored GoogleCredential model instance.

        Returns:
            Refreshed Credentials object.

        Raises:
            ValueError: If refresh token is not available.
        """
        if not google_credential.refresh_token:
            raise ValueError("No refresh token available. User must re-authenticate.")

        credentials = Credentials(
            token=google_credential.access_token,
            refresh_token=google_credential.refresh_token,
            token_uri=google_credential.token_uri,
            client_id=self.client_id,
            client_secret=self.client_secret,
            scopes=google_credential.scopes_list,
        )

        # Refresh the credentials
        credentials.refresh(Request())

        return credentials

    def get_valid_credentials(
        self,
        db: Session,
        user_id: str
    ) -> Optional[Credentials]:
        """Get valid credentials for a user, refreshing if necessary.

        Args:
            db: Database session.
            user_id: The user's ID.

        Returns:
            Valid Credentials object or None if not found.
        """
        google_cred = db.query(GoogleCredential).filter(
            GoogleCredential.user_id == user_id,
            GoogleCredential.is_active == True
        ).first()

        if not google_cred:
            return None

        # Check if token is expired
        if google_cred.is_token_expired:
            try:
                new_credentials = self.refresh_credentials(google_cred)

                # Update stored credentials
                google_cred.access_token = new_credentials.token
                google_cred.token_expiry = new_credentials.expiry
                google_cred.last_token_refresh = datetime.utcnow()
                db.commit()

                return new_credentials
            except Exception as e:
                # Mark as inactive if refresh fails
                google_cred.is_active = False
                db.commit()
                raise ValueError(f"Failed to refresh credentials: {str(e)}")

        # Return existing valid credentials
        return Credentials(
            token=google_cred.access_token,
            refresh_token=google_cred.refresh_token,
            token_uri=google_cred.token_uri,
            client_id=self.client_id,
            client_secret=self.client_secret,
            scopes=google_cred.scopes_list,
        )

    def save_credentials(
        self,
        db: Session,
        user_id: str,
        tokens: dict,
        user_info: dict
    ) -> GoogleCredential:
        """Save OAuth2 credentials to database.

        Args:
            db: Database session.
            user_id: The user's ID.
            tokens: Token dictionary from exchange_code_for_tokens.
            user_info: User info dictionary from get_user_info.

        Returns:
            The created or updated GoogleCredential instance.
        """
        # Check for existing credentials
        existing = db.query(GoogleCredential).filter(
            GoogleCredential.user_id == user_id
        ).first()

        expiry = None
        if tokens.get("expiry"):
            expiry = datetime.fromisoformat(tokens["expiry"].replace("Z", "+00:00"))

        if existing:
            # Update existing credentials
            existing.access_token = tokens["access_token"]
            existing.refresh_token = tokens.get("refresh_token") or existing.refresh_token
            existing.token_expiry = expiry
            existing.scopes = json.dumps(tokens.get("scopes", self.SCOPES))
            existing.google_email = user_info.get("email")
            existing.google_user_id = user_info.get("google_user_id")
            existing.is_active = True
            existing.last_token_refresh = datetime.utcnow()
            db.commit()
            db.refresh(existing)
            return existing

        # Create new credentials
        google_cred = GoogleCredential(
            user_id=user_id,
            access_token=tokens["access_token"],
            refresh_token=tokens.get("refresh_token"),
            token_uri=tokens.get("token_uri", "https://oauth2.googleapis.com/token"),
            token_expiry=expiry,
            scopes=json.dumps(tokens.get("scopes", self.SCOPES)),
            google_email=user_info.get("email"),
            google_user_id=user_info.get("google_user_id"),
            is_active=True,
        )

        db.add(google_cred)
        db.commit()
        db.refresh(google_cred)
        return google_cred

    def revoke_credentials(
        self,
        db: Session,
        user_id: str
    ) -> bool:
        """Revoke and remove stored credentials.

        Args:
            db: Database session.
            user_id: The user's ID.

        Returns:
            True if credentials were found and revoked.
        """
        google_cred = db.query(GoogleCredential).filter(
            GoogleCredential.user_id == user_id
        ).first()

        if not google_cred:
            return False

        # Mark as inactive (soft delete)
        google_cred.is_active = False
        google_cred.access_token = ""  # Clear sensitive data
        db.commit()

        return True

    def get_connection_status(
        self,
        db: Session,
        user_id: str
    ) -> dict:
        """Get the Google connection status for a user.

        Args:
            db: Database session.
            user_id: The user's ID.

        Returns:
            Dictionary with connection status details.
        """
        google_cred = db.query(GoogleCredential).filter(
            GoogleCredential.user_id == user_id,
            GoogleCredential.is_active == True
        ).first()

        if not google_cred:
            return {
                "connected": False,
                "email": None,
                "sync_calendar_enabled": False,
                "sync_tasks_enabled": False,
            }

        return {
            "connected": True,
            "email": google_cred.google_email,
            "sync_calendar_enabled": google_cred.sync_calendar_enabled,
            "sync_tasks_enabled": google_cred.sync_tasks_enabled,
            "selected_calendar_id": google_cred.selected_calendar_id,
            "selected_tasklist_id": google_cred.selected_tasklist_id,
            "last_token_refresh": google_cred.last_token_refresh.isoformat() if google_cred.last_token_refresh else None,
        }


# Singleton instance
google_auth_service = GoogleAuthService()
