"""Usage tracking router for freemium limits."""

from datetime import date, datetime, timedelta
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func, and_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.ai_usage import AIUsage, AIFeatureEnum
from app.auth.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/usage", tags=["Usage"])


# =============================================================================
# Schemas
# =============================================================================


class FeatureLimits(BaseModel):
    """Free tier limits for each feature."""

    ai_parsing: int = 25       # per day
    daily_plans: int = 3       # per day
    weekly_summaries: int = 1  # per week
    journal_analysis: int = 5  # per week


class FeatureUsage(BaseModel):
    """Usage stats for a single feature."""

    feature: str
    used: int
    limit: int
    remaining: int
    reset_period: str  # "daily" or "weekly"
    reset_at: datetime
    is_within_limit: bool


class UsageResponse(BaseModel):
    """Full usage response with all features."""

    tier: str = "free"
    is_pro: bool = False
    features: Dict[str, FeatureUsage]
    total_ai_queries_today: int
    last_updated: datetime


class UsageIncrementRequest(BaseModel):
    """Request to increment usage for a feature."""

    feature: str = Field(..., description="Feature key: ai_parsing, daily_plans, weekly_summaries, journal_analysis")


class UsageIncrementResponse(BaseModel):
    """Response after incrementing usage."""

    success: bool
    feature: str
    used: int
    remaining: int
    is_within_limit: bool


# =============================================================================
# Constants
# =============================================================================


FREE_TIER_LIMITS = FeatureLimits()

FEATURE_TO_ENUM: Dict[str, List[AIFeatureEnum]] = {
    "ai_parsing": [AIFeatureEnum.TASK_PARSING],
    "daily_plans": [AIFeatureEnum.DAILY_PLAN],
    "weekly_summaries": [AIFeatureEnum.WEEKLY_SUMMARY],
    "journal_analysis": [AIFeatureEnum.JOURNAL_SUMMARY, AIFeatureEnum.JOURNAL_ANALYSIS, AIFeatureEnum.MOOD_ANALYSIS],
}

FEATURE_RESET_PERIODS: Dict[str, str] = {
    "ai_parsing": "daily",
    "daily_plans": "daily",
    "weekly_summaries": "weekly",
    "journal_analysis": "weekly",
}


# =============================================================================
# Helper Functions
# =============================================================================


def get_period_start(period: str) -> datetime:
    """Get the start of the current period (day or week)."""
    now = datetime.utcnow()

    if period == "daily":
        return datetime(now.year, now.month, now.day)
    else:  # weekly
        # Start of week (Monday)
        days_since_monday = now.weekday()
        monday = now - timedelta(days=days_since_monday)
        return datetime(monday.year, monday.month, monday.day)


def get_period_end(period: str) -> datetime:
    """Get the end of the current period."""
    start = get_period_start(period)

    if period == "daily":
        return start + timedelta(days=1)
    else:  # weekly
        return start + timedelta(days=7)


def count_feature_usage(
    db: Session,
    user_id: int,
    feature: str,
    period_start: datetime,
) -> int:
    """Count usage for a feature since period start."""
    enums = FEATURE_TO_ENUM.get(feature, [])

    if not enums:
        return 0

    count = db.query(func.count(AIUsage.id)).filter(
        and_(
            AIUsage.feature_type.in_(enums),
            AIUsage.created_at >= period_start,
            # In production, add: AIUsage.user_id == user_id
        )
    ).scalar()

    return count or 0


# =============================================================================
# Endpoints
# =============================================================================


@router.get("", response_model=UsageResponse)
async def get_usage(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get current usage stats for all features.

    Returns usage counts, limits, and remaining for each feature.
    """
    now = datetime.utcnow()
    features: Dict[str, FeatureUsage] = {}
    total_ai_today = 0

    for feature, limit in [
        ("ai_parsing", FREE_TIER_LIMITS.ai_parsing),
        ("daily_plans", FREE_TIER_LIMITS.daily_plans),
        ("weekly_summaries", FREE_TIER_LIMITS.weekly_summaries),
        ("journal_analysis", FREE_TIER_LIMITS.journal_analysis),
    ]:
        period = FEATURE_RESET_PERIODS[feature]
        period_start = get_period_start(period)
        reset_at = get_period_end(period)

        used = count_feature_usage(db, current_user.id, feature, period_start)
        remaining = max(limit - used, 0)

        features[feature] = FeatureUsage(
            feature=feature,
            used=used,
            limit=limit,
            remaining=remaining,
            reset_period=period,
            reset_at=reset_at,
            is_within_limit=used < limit,
        )

        # Count total AI queries today
        if period == "daily":
            total_ai_today += used

    # Check if user is Pro (placeholder - integrate with payment system)
    is_pro = getattr(current_user, 'is_pro', False)

    return UsageResponse(
        tier="pro" if is_pro else "free",
        is_pro=is_pro,
        features=features,
        total_ai_queries_today=total_ai_today,
        last_updated=now,
    )


@router.get("/{feature}", response_model=FeatureUsage)
async def get_feature_usage(
    feature: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get usage stats for a specific feature.
    """
    if feature not in FEATURE_TO_ENUM:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown feature: {feature}. Valid features: {list(FEATURE_TO_ENUM.keys())}",
        )

    limit = getattr(FREE_TIER_LIMITS, feature)
    period = FEATURE_RESET_PERIODS[feature]
    period_start = get_period_start(period)
    reset_at = get_period_end(period)

    used = count_feature_usage(db, current_user.id, feature, period_start)
    remaining = max(limit - used, 0)

    return FeatureUsage(
        feature=feature,
        used=used,
        limit=limit,
        remaining=remaining,
        reset_period=period,
        reset_at=reset_at,
        is_within_limit=used < limit,
    )


@router.post("/check/{feature}")
async def check_can_use_feature(
    feature: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Check if user can use a feature (within limits).

    Returns 200 if allowed, 429 if limit exceeded.
    """
    if feature not in FEATURE_TO_ENUM:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown feature: {feature}",
        )

    # Pro users always allowed
    is_pro = getattr(current_user, 'is_pro', False)
    if is_pro:
        return {"allowed": True, "tier": "pro"}

    limit = getattr(FREE_TIER_LIMITS, feature)
    period = FEATURE_RESET_PERIODS[feature]
    period_start = get_period_start(period)

    used = count_feature_usage(db, current_user.id, feature, period_start)

    if used >= limit:
        reset_at = get_period_end(period)
        raise HTTPException(
            status_code=429,
            detail={
                "error": "limit_exceeded",
                "feature": feature,
                "used": used,
                "limit": limit,
                "reset_at": reset_at.isoformat(),
                "message": f"Daily limit for {feature} exceeded. Upgrade to Pro for unlimited access.",
            },
        )

    return {
        "allowed": True,
        "tier": "free",
        "remaining": limit - used,
    }


@router.get("/limits", response_model=FeatureLimits)
async def get_limits():
    """
    Get the free tier limits for all features.

    This endpoint is public and doesn't require authentication.
    """
    return FREE_TIER_LIMITS
