"""
SkillBridge Lanka AI — Shared Workflow State Machine

Owner: Member 2 (Backend & Orchestration).
Defines explicit allowed state transitions and the typed workflow context
passed between the orchestrator and the four agents.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict, List, Optional, Set

from app.models.schemas import OperatingMode, WorkflowStatus

ALLOWED_TRANSITIONS: Dict[WorkflowStatus, Set[WorkflowStatus]] = {
    WorkflowStatus.CREATED: {WorkflowStatus.ANALYZING, WorkflowStatus.ERROR},
    WorkflowStatus.ANALYZING: {WorkflowStatus.MISSION_READY, WorkflowStatus.ERROR},
    WorkflowStatus.MISSION_READY: {
        WorkflowStatus.AWAITING_SUBMISSION,
        WorkflowStatus.EVALUATING,
        WorkflowStatus.ERROR,
    },
    WorkflowStatus.AWAITING_SUBMISSION: {WorkflowStatus.EVALUATING, WorkflowStatus.ERROR},
    WorkflowStatus.EVALUATING: {
        WorkflowStatus.NEEDS_PRACTICE,
        WorkflowStatus.COMPLETED,
        WorkflowStatus.ERROR,
    },
    WorkflowStatus.NEEDS_PRACTICE: {
        WorkflowStatus.MISSION_READY,
        WorkflowStatus.ERROR,
    },
    WorkflowStatus.COMPLETED: {
        WorkflowStatus.ANALYZING,
        WorkflowStatus.MISSION_READY,
    },
    WorkflowStatus.ERROR: {
        WorkflowStatus.CREATED,
        WorkflowStatus.ANALYZING,
    },
}


class InvalidStateTransitionError(ValueError):
    """Raised when an invalid workflow state transition is attempted."""


@dataclass
class WorkflowContext:
    workflow_id: str
    profile_id: str
    operating_mode: OperatingMode = OperatingMode.OFFLINE_DEMO
    state: WorkflowStatus = WorkflowStatus.CREATED
    opportunity_id: Optional[str] = None
    mission_id: Optional[str] = None
    remedial_mission_id: Optional[str] = None
    skill_gaps: List[str] = field(default_factory=list)
    weak_skills: List[str] = field(default_factory=list)
    last_error: Optional[str] = None

    def transition(self, next_state: WorkflowStatus) -> None:
        allowed = ALLOWED_TRANSITIONS.get(self.state, set())
        if next_state not in allowed:
            raise InvalidStateTransitionError(
                f"Cannot transition workflow {self.workflow_id} "
                f"from {self.state.value} to {next_state.value}"
            )
        self.state = next_state
