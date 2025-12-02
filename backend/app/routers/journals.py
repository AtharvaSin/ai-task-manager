"""Journal API endpoints."""

import json
import logging
from datetime import datetime, timedelta
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.journal import Journal, Sentiment
from app.models.journal_insight import JournalInsight
from app.schemas.ai import JournalAnalyzeRequest, JournalInsightRead, MoodTrendResponse
from app.schemas.journal import JournalCreate, JournalRead, JournalUpdate
from app.services import journal_service
from app.services.ai import get_configured_service
from app.services.ai.prompts import (
    JOURNAL_ANALYSIS_SYSTEM,
    JOURNAL_SUMMARY_SYSTEM,
    format_journal_analysis_prompt,
    format_journal_summary_prompt,
    format_mood_trend_prompt,
    MOOD_TREND_SYSTEM,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/journals", tags=["Journals"])


@router.post("/", response_model=JournalRead, status_code=status.HTTP_201_CREATED)
def create_journal(journal: JournalCreate, db: Session = Depends(get_db)):
    """Create a new journal entry."""
    return journal_service.create_journal(db, journal)


@router.get("/", response_model=List[JournalRead])
def list_journals(
    skip: int = 0,
    limit: int = 100,
    sentiment: Optional[Sentiment] = None,
    db: Session = Depends(get_db),
):
    """Get a list of journal entries with optional sentiment filtering."""
    return journal_service.get_journals(db, skip=skip, limit=limit, sentiment=sentiment)


@router.get("/{journal_id}", response_model=JournalRead)
def get_journal(journal_id: int, db: Session = Depends(get_db)):
    """Get a single journal entry by ID."""
    journal = journal_service.get_journal(db, journal_id)
    if not journal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Journal entry with id {journal_id} not found",
        )
    return journal


@router.put("/{journal_id}", response_model=JournalRead)
def update_journal(
    journal_id: int, journal: JournalUpdate, db: Session = Depends(get_db)
):
    """Update an existing journal entry."""
    updated_journal = journal_service.update_journal(db, journal_id, journal)
    if not updated_journal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Journal entry with id {journal_id} not found",
        )
    return updated_journal


@router.delete("/{journal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_journal(journal_id: int, db: Session = Depends(get_db)):
    """Delete a journal entry by ID."""
    deleted = journal_service.delete_journal(db, journal_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Journal entry with id {journal_id} not found",
        )
    return None


# =============================================================================
# AI-Powered Journal Endpoints
# =============================================================================


@router.post("/{journal_id}/analyze", response_model=JournalInsightRead)
async def analyze_journal(
    journal_id: int,
    request: JournalAnalyzeRequest = JournalAnalyzeRequest(),
    db: Session = Depends(get_db),
):
    """Analyze a journal entry using AI to extract insights."""
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Get the journal entry
    journal = db.query(Journal).filter(Journal.id == journal_id).first()
    if not journal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Journal entry with id {journal_id} not found",
        )

    # Get context from previous entries if requested
    context = None
    if request.include_context:
        cutoff_date = datetime.now() - timedelta(days=request.context_days)
        previous_entries = (
            db.query(Journal)
            .filter(Journal.created_at >= cutoff_date, Journal.id != journal_id)
            .order_by(Journal.created_at.desc())
            .limit(5)
            .all()
        )
        if previous_entries:
            context = "\n---\n".join(
                [f"[{e.created_at.date()}]: {e.content[:200]}..." for e in previous_entries]
            )

    prompt = format_journal_analysis_prompt(journal.content, context)

    try:
        result = await ai_service.complete_json(
            prompt=prompt,
            system=JOURNAL_ANALYSIS_SYSTEM,
            max_tokens=500,
        )

        if "error" in result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI analysis failed: {result['error']}",
            )

        # Check if insight already exists
        existing_insight = (
            db.query(JournalInsight).filter(JournalInsight.journal_id == journal_id).first()
        )

        # Use manual mood if available, otherwise use AI-generated mood
        final_mood_score = (
            journal.manual_mood_score
            if journal.manual_mood_score is not None
            else result.get("mood_score")
        )

        if existing_insight:
            # Update existing insight
            existing_insight.themes = result.get("themes", [])
            existing_insight.mood_score = final_mood_score
            existing_insight.energy_indicators = result.get("energy_indicators", [])
            existing_insight.action_suggestions = result.get("action_suggestions", [])
            existing_insight.patterns_detected = result.get("patterns_detected", [])
            existing_insight.raw_analysis = result
            db.commit()
            db.refresh(existing_insight)
            insight = existing_insight
        else:
            # Create new insight
            insight = JournalInsight(
                journal_id=journal_id,
                themes=result.get("themes", []),
                mood_score=final_mood_score,
                energy_indicators=result.get("energy_indicators", []),
                action_suggestions=result.get("action_suggestions", []),
                patterns_detected=result.get("patterns_detected", []),
                raw_analysis=result,
            )
            db.add(insight)
            db.commit()
            db.refresh(insight)

        return insight

    except Exception as e:
        logger.error(f"Journal analysis error: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to analyze journal: {str(e)}",
        )


@router.get("/{journal_id}/insights", response_model=Optional[JournalInsightRead])
async def get_journal_insights(journal_id: int, db: Session = Depends(get_db)):
    """Get existing AI insights for a journal entry."""
    # Verify journal exists
    journal = db.query(Journal).filter(Journal.id == journal_id).first()
    if not journal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Journal entry with id {journal_id} not found",
        )

    insight = db.query(JournalInsight).filter(JournalInsight.journal_id == journal_id).first()
    if not insight:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No insights found for journal {journal_id}. Use POST /analyze to generate.",
        )

    return insight


@router.post("/{journal_id}/summarize", response_model=JournalRead)
async def summarize_journal(journal_id: int, db: Session = Depends(get_db)):
    """Generate or regenerate an AI summary for a journal entry."""
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    # Get the journal entry
    journal = db.query(Journal).filter(Journal.id == journal_id).first()
    if not journal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Journal entry with id {journal_id} not found",
        )

    prompt = format_journal_summary_prompt(journal.content)

    try:
        response = await ai_service.complete(
            prompt=prompt,
            system=JOURNAL_SUMMARY_SYSTEM,
            max_tokens=200,
        )

        # Update journal with summary
        journal.summary = response.content
        db.commit()
        db.refresh(journal)

        return journal

    except Exception as e:
        logger.error(f"Journal summarization error: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to summarize journal: {str(e)}",
        )


@router.get("/insights/trends", response_model=MoodTrendResponse)
async def get_mood_trends(
    days: int = Query(default=30, ge=7, le=90, description="Number of days to analyze"),
    db: Session = Depends(get_db),
):
    """Get mood trends from journal insights over a period of time."""
    ai_service = get_configured_service()
    if not ai_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No AI provider is configured.",
        )

    cutoff_date = datetime.now() - timedelta(days=days)

    # Get journal entries with manual mood OR AI-generated insights
    from sqlalchemy import or_
    from sqlalchemy.orm import aliased

    journals_with_mood = (
        db.query(Journal, JournalInsight)
        .outerjoin(JournalInsight, Journal.id == JournalInsight.journal_id)
        .filter(Journal.created_at >= cutoff_date)
        .filter(
            or_(
                Journal.manual_mood_score.isnot(None),
                JournalInsight.mood_score.isnot(None)
            )
        )
        .order_by(Journal.created_at.desc())
        .all()
    )

    if not journals_with_mood:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No journals with mood data found in the specified period.",
        )

    # Prepare data for AI analysis - prioritize manual mood over AI mood
    journal_entries = []
    for j, i in journals_with_mood:
        # Use manual mood if available, otherwise use AI-generated mood
        mood_score = j.manual_mood_score if j.manual_mood_score is not None else (i.mood_score if i else None)
        if mood_score is not None:
            journal_entries.append({
                "date": j.created_at.date().isoformat(),
                "mood_score": mood_score,
                "themes": i.themes if i else [],
                "content_preview": j.content[:100],
                "is_manual": j.manual_mood_score is not None,
            })

    journal_data = json.dumps(journal_entries)

    prompt = format_mood_trend_prompt(days, journal_data)

    try:
        result = await ai_service.complete_json(
            prompt=prompt,
            system=MOOD_TREND_SYSTEM,
            max_tokens=800,
        )

        if "error" in result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI trend analysis failed: {result['error']}",
            )

        # Add actual data points - prioritize manual mood over AI mood
        data_points = []
        for j, i in journals_with_mood:
            mood_score = j.manual_mood_score if j.manual_mood_score is not None else (i.mood_score if i else None)
            if mood_score is not None:
                data_points.append({
                    "date": j.created_at.date().isoformat(),
                    "mood_score": mood_score,
                    "journal_id": j.id,
                })

        return MoodTrendResponse(
            overall_trend=result.get("overall_trend", "stable"),
            average_mood=result.get("average_mood", 5.0),
            highest_day=result.get("highest_day"),
            lowest_day=result.get("lowest_day"),
            common_positive_themes=result.get("common_positive_themes", []),
            common_negative_themes=result.get("common_negative_themes", []),
            suggestions=result.get("suggestions", []),
            data_points=data_points,
        )

    except Exception as e:
        logger.error(f"Mood trend analysis error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to analyze mood trends: {str(e)}",
        )
