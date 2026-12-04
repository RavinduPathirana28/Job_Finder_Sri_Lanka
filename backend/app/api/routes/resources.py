"""
SkillBridge Lanka AI — Learning Resources API Routes

Provides endpoints for browsing, filtering, and receiving personalized
recommendations for videos, PDFs, and interactive lessons.
"""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.repository import Repository
from app.models.database import get_db
from app.models.schemas import (
    Language,
    LearningResource,
    LearningResourcesResponse,
)

router = APIRouter(prefix="/api/resources", tags=["Learning Resources"])


@router.get("", response_model=LearningResourcesResponse)
def list_resources(
    skill: Optional[str] = Query(default=None, description="Filter by target skill name (e.g. Bookkeeping, Python)"),
    language: Optional[str] = Query(default=None, description="Filter by language (en, si, ta)"),
    resource_type: Optional[str] = Query(default=None, description="Filter by type (video, pdf, lesson, guide, all)"),
    difficulty: Optional[str] = Query(default=None, description="Filter by difficulty level (beginner, intermediate, advanced, all)"),
    search: Optional[str] = Query(default=None, description="Full-text search in title, summary, or skill"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> LearningResourcesResponse:
    """List curated educational materials with multi-criteria filtering."""
    repo = Repository(db)

    lang_enum = None
    if language and language in ("en", "si", "ta"):
        lang_enum = Language(language)

    total, items = repo.list_learning_resources(
        skill=skill,
        language=lang_enum,
        resource_type=resource_type,
        difficulty=difficulty,
        search=search,
        limit=limit,
        offset=offset,
    )
    return LearningResourcesResponse(total=total, items=items)


@router.get("/recommended/{profile_id}", response_model=LearningResourcesResponse)
def get_recommended_resources(
    profile_id: str,
    limit: int = Query(default=6, ge=1, le=20),
    db: Session = Depends(get_db),
) -> LearningResourcesResponse:
    """Retrieve personalized learning resources matching the learner's profile, career goal, and declared skills."""
    repo = Repository(db)
    items = repo.get_recommended_resources_for_profile(profile_id=profile_id, limit=limit)
    return LearningResourcesResponse(total=len(items), items=items)


@router.get("/completed/{profile_id}")
def get_completed_resources(
    profile_id: str,
    db: Session = Depends(get_db),
):
    """Retrieve IDs of all resources marked as completed by the learner."""
    repo = Repository(db)
    completed_ids = repo.get_completed_resource_ids(profile_id)
    return {"profile_id": profile_id, "completed_ids": completed_ids, "total": len(completed_ids)}


@router.post("/{resource_id}/toggle-complete")
def toggle_resource_completion(
    resource_id: str,
    profile_id: str = Query(..., description="Learner profile ID"),
    completed: Optional[bool] = Query(default=None, description="Explicit completion state (omitted to toggle)"),
    db: Session = Depends(get_db),
):
    """Toggle or set the completed status of a learning resource for a learner."""
    repo = Repository(db)
    state = repo.toggle_resource_completion(
        profile_id=profile_id,
        resource_id=resource_id,
        completed=completed,
    )
    return {"resource_id": resource_id, "completed": state}


@router.get("/{resource_id}", response_model=LearningResource)
def get_resource(
    resource_id: str,
    db: Session = Depends(get_db),
) -> LearningResource:
    """Retrieve single resource details by ID."""
    repo = Repository(db)
    res = repo.get_learning_resource_by_id(resource_id)
    if not res:
        raise HTTPException(status_code=404, detail=f"Learning resource '{resource_id}' not found")
    return res


@router.post("", response_model=LearningResource, status_code=201)
def create_resource(
    payload: LearningResource,
    db: Session = Depends(get_db),
) -> LearningResource:
    """Create a new curated learning resource."""
    repo = Repository(db)
    return repo.create_learning_resource(payload)
