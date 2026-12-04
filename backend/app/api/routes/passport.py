"""Skill Passport, Career Progression, Workflow Events, and Admin Crawler routes."""

from __future__ import annotations

import hmac
import os
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.database.repository import Repository
from app.ingestion.crawler_provider import (
    MAX_PAGES_HARD_CAP,
    MIN_DELAY_SECONDS,
    AllowedCrawlerProvider,
)
from app.models.database import get_db
from app.models.schemas import (
    CareerProgressResponse,
    CrawlerRunResponse,
    SkillPassportRead,
    WorkflowEventsResponse,
    WorkflowStatus,
)
from app.orchestration.orchestrator import AgentOrchestrator

router = APIRouter(tags=["Passport & Workflows"])


@router.get("/api/passport/{profile_id}", response_model=SkillPassportRead)
def get_skill_passport(profile_id: str, db: Session = Depends(get_db)) -> SkillPassportRead:
    repo = Repository(db)
    passport = repo.build_skill_passport(profile_id)
    if not passport:
        raise HTTPException(status_code=404, detail="Profile not found")
    return passport


@router.get("/api/progress/{profile_id}", response_model=CareerProgressResponse)
async def get_career_progress(
    profile_id: str, db: Session = Depends(get_db)
) -> CareerProgressResponse:
    repo = Repository(db)
    orchestrator = AgentOrchestrator(repo)
    try:
        return await orchestrator.get_career_progress(profile_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/api/workflows/{workflow_id}/events", response_model=WorkflowEventsResponse)
def get_workflow_events(
    workflow_id: str, db: Session = Depends(get_db)
) -> WorkflowEventsResponse:
    repo = Repository(db)
    events = repo.get_workflow_events(workflow_id)
    current_state = events[-1].state if events else WorkflowStatus.CREATED
    return WorkflowEventsResponse(
        workflow_id=workflow_id,
        current_state=current_state,
        events=events,
    )


def _parse_int_env(name: str, default: int) -> int:
    try:
        return int(os.getenv(name, str(default)).strip())
    except ValueError:
        return default


def _parse_float_env(name: str, default: float) -> float:
    try:
        return float(os.getenv(name, str(default)).strip())
    except ValueError:
        return default


@router.post("/api/admin/crawler/run", response_model=CrawlerRunResponse)
async def run_crawler(
    x_admin_token: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> CrawlerRunResponse:
    provider = AllowedCrawlerProvider(
        max_pages=_parse_int_env("CRAWLER_MAX_PAGES", MAX_PAGES_HARD_CAP),
        delay_seconds=_parse_float_env("CRAWLER_DELAY_SECONDS", MIN_DELAY_SECONDS),
    )
    if not provider.enabled:
        raise HTTPException(
            status_code=403,
            detail="Automated crawler is disabled by default (ENABLE_CRAWLER=false).",
        )
    expected_token = os.getenv("ADMIN_CRAWLER_TOKEN", "").strip()
    if not expected_token or not x_admin_token or not hmac.compare_digest(x_admin_token, expected_token):
        raise HTTPException(status_code=401, detail="Invalid or missing X-Admin-Token.")

    repo = Repository(db)
    return await provider.run_and_store(repo)
