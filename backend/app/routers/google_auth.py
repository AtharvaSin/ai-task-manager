"""Google OAuth2 authentication endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.integrations.google.auth import google_auth_service
from app.schemas.google import (
    GoogleAuthURLResponse,
    GoogleConnectionStatus,
)

router = APIRouter(prefix="/auth/google", tags=["Google Authentication"])

# In-memory state token storage (use Redis in production)
_state_tokens: dict[str, str] = {}

# Temporary user ID until auth is implemented
DEFAULT_USER_ID = "default-user"


@router.get("/authorize", response_model=GoogleAuthURLResponse)
async def get_authorization_url():
    """Get Google OAuth2 authorization URL.

    Returns the URL to redirect the user to for Google authentication.
    """
    state = google_auth_service.generate_state_token()

    # Store state for validation (use user session in production)
    _state_tokens[state] = DEFAULT_USER_ID

    auth_url = google_auth_service.get_authorization_url(state)

    return GoogleAuthURLResponse(
        authorization_url=auth_url,
        state=state,
    )


@router.get("/callback")
async def oauth_callback(
    code: str = Query(..., description="Authorization code from Google"),
    state: str = Query(..., description="State token for CSRF protection"),
    db: Session = Depends(get_db),
):
    """Handle Google OAuth2 callback.

    Exchanges the authorization code for tokens and stores credentials.
    """
    # Validate state token
    user_id = _state_tokens.pop(state, None)
    if not user_id:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired state token",
        )

    try:
        # Exchange code for tokens
        tokens = google_auth_service.exchange_code_for_tokens(code)

        # Get user info
        user_info = google_auth_service.get_user_info(tokens["access_token"])

        # Save credentials
        google_auth_service.save_credentials(
            db=db,
            user_id=user_id,
            tokens=tokens,
            user_info=user_info,
        )

        # Redirect to frontend settings page
        return RedirectResponse(
            url="http://localhost:5173/settings?google=connected",
            status_code=302,
        )

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to complete OAuth flow: {str(e)}",
        )


@router.get("/status", response_model=GoogleConnectionStatus)
async def get_connection_status(
    db: Session = Depends(get_db),
):
    """Get Google connection status for the current user."""
    status = google_auth_service.get_connection_status(db, DEFAULT_USER_ID)
    return GoogleConnectionStatus(**status)


@router.post("/disconnect")
async def disconnect_google(
    db: Session = Depends(get_db),
):
    """Disconnect Google account and revoke credentials."""
    success = google_auth_service.revoke_credentials(db, DEFAULT_USER_ID)

    if not success:
        raise HTTPException(
            status_code=404,
            detail="No Google connection found",
        )

    return {"message": "Google account disconnected successfully"}
