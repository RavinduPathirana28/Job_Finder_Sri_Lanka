"""Profile API routes."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.repository import Repository
from app.models.database import get_db
from app.models.schemas import ProfileCreate, ProfileDeleteResponse, ProfileRead

router = APIRouter(prefix="/api/profiles", tags=["Profiles"])


@router.post("", response_model=ProfileRead, status_code=status.HTTP_201_CREATED)
def create_profile(payload: ProfileCreate, db: Session = Depends(get_db)) -> ProfileRead:
    repo = Repository(db)
    return repo.create_profile(payload)


@router.get("/{profile_id}", response_model=ProfileRead)
def get_profile(profile_id: str, db: Session = Depends(get_db)) -> ProfileRead:
    repo = Repository(db)
    profile = repo.get_profile(profile_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.delete("/{profile_id}", response_model=ProfileDeleteResponse)
def delete_profile(profile_id: str, db: Session = Depends(get_db)) -> ProfileDeleteResponse:
    repo = Repository(db)
    deleted = repo.delete_profile(profile_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Profile not found")
    return ProfileDeleteResponse(deleted=True, profile_id=profile_id)
