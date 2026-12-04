"""Mission API routes."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.repository import Repository
from app.models.database import get_db
from app.models.schemas import (
    MissionGenerateRequest,
    MissionRead,
    MissionSubmitResponse,
    SubmissionCreate,
)
from app.orchestration.orchestrator import AgentOrchestrator
from app.orchestration.workflow_state import InvalidStateTransitionError

router = APIRouter(prefix="/api/missions", tags=["Missions"])


@router.post("/generate", response_model=MissionRead, status_code=status.HTTP_201_CREATED)
async def generate_mission(
    payload: MissionGenerateRequest,
    db: Session = Depends(get_db),
) -> MissionRead:
    repo = Repository(db)
    orchestrator = AgentOrchestrator(repo)
    try:
        return await orchestrator.run_mission_generation(payload)
    except InvalidStateTransitionError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/{mission_id}", response_model=MissionRead)
def get_mission(mission_id: str, db: Session = Depends(get_db)) -> MissionRead:
    repo = Repository(db)
    mission = repo.get_mission(mission_id)
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")
    return mission


@router.post("/{mission_id}/submit", response_model=MissionSubmitResponse)
async def submit_mission(
    mission_id: str,
    payload: SubmissionCreate,
    db: Session = Depends(get_db),
) -> MissionSubmitResponse:
    repo = Repository(db)
    orchestrator = AgentOrchestrator(repo)
    try:
        return await orchestrator.run_submission_and_adaptation(mission_id, payload)
    except InvalidStateTransitionError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
