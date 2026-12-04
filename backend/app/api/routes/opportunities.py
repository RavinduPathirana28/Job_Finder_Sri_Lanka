"""Opportunity API routes."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.repository import Repository
from app.ingestion.skill_web_crawler import (
    crawl_jobs_for_profile,
    rank_and_filter_for_profile,
)
from app.ingestion.url_provider import PublicURLProvider
from app.ingestion.validator import URLSecurityError
from app.models.database import get_db
from app.models.schemas import (
    ImportURLRequest,
    ImportURLResponse,
    OpportunityAnalysisResponse,
    OpportunityAnalyzeRequest,
    OpportunityListResponse,
)
from app.orchestration.orchestrator import AgentOrchestrator

router = APIRouter(prefix="/api/opportunities", tags=["Opportunities"])


@router.get("", response_model=OpportunityListResponse)
async def list_opportunities(
    category: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    source_status: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    profile_id: Optional[str] = Query(default=None),
    crawl_web: bool = Query(default=False),
    db: Session = Depends(get_db),
) -> OpportunityListResponse:
    repo = Repository(db)
    profile = repo.get_profile(profile_id) if profile_id else None

    if profile:
        crawled: list = []
        if crawl_web:
            crawled = await crawl_jobs_for_profile(profile)
            for record in crawled:
                repo.upsert_opportunity(record)

        # Combine this user's freshly crawled web jobs with strictly matching stored records
        stored = repo.list_opportunities(
            category=category,
            district=district,
            source_status=source_status,
            search=search,
        )
        # Only keep stored items that strictly match THIS user's skills (exclude unrelated crawled jobs from other users)
        crawled_ids = {c.id for c in crawled}
        candidate_pool = list(crawled) + [
            s for s in stored
            if s.id not in crawled_ids and (s.source_status.value != "FETCHED_UNVERIFIED" or not crawl_web)
        ]
        items = rank_and_filter_for_profile(profile, candidate_pool, limit=5)
        return OpportunityListResponse(items=items, total=len(items))

    items = repo.list_opportunities(
        category=category,
        district=district,
        source_status=source_status,
        search=search,
    )
    return OpportunityListResponse(items=items, total=len(items))


@router.post("/analyze", response_model=OpportunityAnalysisResponse)
async def analyze_opportunities(
    payload: OpportunityAnalyzeRequest,
    db: Session = Depends(get_db),
) -> OpportunityAnalysisResponse:
    repo = Repository(db)
    orchestrator = AgentOrchestrator(repo)
    try:
        return await orchestrator.run_opportunity_analysis(payload)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/import-url", response_model=ImportURLResponse)
async def import_opportunity_url(
    payload: ImportURLRequest,
    db: Session = Depends(get_db),
) -> ImportURLResponse:
    """
    Source C — Public Job URL import.
    Validates HTTPS + SSRF rules, fetches safe HTML, persists as FETCHED_UNVERIFIED,
    or returns fallback_required=True asking the learner to paste the JD.
    """
    provider = PublicURLProvider()
    try:
        result = await provider.fetch(url=payload.url)
    except URLSecurityError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if result.fallback_required or not result.opportunities:
        return ImportURLResponse(
            success=False,
            opportunity=None,
            fallback_required=True,
            message=result.message
            or "Could not extract job details from this URL. Please paste the description text instead.",
        )

    repo = Repository(db)
    saved = repo.upsert_opportunity(result.opportunities[0])
    return ImportURLResponse(
        success=True,
        opportunity=saved,
        fallback_required=False,
        message=result.message,
    )
