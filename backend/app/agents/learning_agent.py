"""
AGENT 2 — Adaptive Learning Agent

Owner: Member 3 (Opportunity & Learning Agents).
Responsibilities:
  - Generate practical, achievable learning missions mapped to skill gaps.
  - Adapt difficulty to education level, device (smartphone vs laptop), and weekly hours.
  - Support English (en), Sinhala (si), and Tamil (ta) natively.
  - Support LIVE_AI structured mission generation via Gemini with strict Pydantic validation
    and seamless fallback to curated templates in DEGRADED / OFFLINE_DEMO modes.
  - Generate targeted, easier remedial follow-up missions when Proof Agent flags weak skills.
"""

from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from pydantic import BaseModel, Field

from app.models.schemas import (
    EducationLevel,
    Language,
    LearningResource,
    MissionDifficulty,
    MissionQuestion,
    MissionRead,
    OperatingMode,
    OpportunityRecord,
    ProfileRead,
    RubricCriterion,
    WorkflowStatus,
)
from app.services.llm_client import LLMClient

TEMPLATES_PATH = Path(__file__).resolve().parents[2] / "data" / "mission_templates.json"
RESOURCES_PATH = Path(__file__).resolve().parents[2] / "data" / "learning_resources.json"


class _LLMMissionDraft(BaseModel):
    title: str = Field(..., min_length=4, max_length=200)
    difficulty: MissionDifficulty
    learning_objectives: List[str] = Field(..., min_length=1, max_length=5)
    scenario_context: str = Field(..., min_length=20, max_length=2000)
    instructions: str = Field(..., min_length=10, max_length=1500)
    practice_material: List[MissionQuestion] = Field(..., min_length=1, max_length=4)
    expected_deliverables: List[str] = Field(..., min_length=1, max_length=4)
    rubric: List[RubricCriterion] = Field(..., min_length=1, max_length=4)
    estimated_minutes: int = Field(default=15, ge=5, le=90)


class AdaptiveLearningAgent:
    name = "AdaptiveLearningAgent"

    def __init__(self, llm: LLMClient) -> None:
        self.llm = llm

    async def generate_mission(
        self,
        *,
        workflow_id: str,
        profile: ProfileRead,
        target_skills: List[str],
        opportunity: Optional[OpportunityRecord] = None,
        remedial_from_mission_id: Optional[str] = None,
        weak_skills: Optional[List[str]] = None,
        requested_mode: Optional[OperatingMode] = None,
    ) -> MissionRead:
        mode = self.llm.resolve_mode(requested_mode)
        is_remedial = bool(remedial_from_mission_id or weak_skills)
        focus_skills = (weak_skills if (is_remedial and weak_skills) else target_skills) or [
            "Practical Problem Solving"
        ]
        resources = self._select_resources(profile.preferred_language)

        # 1. Try dynamic Gemini mission generation when LIVE_AI is active
        if mode == OperatingMode.LIVE_AI:
            draft, mode = await self._try_live_mission(
                profile=profile,
                focus_skills=focus_skills,
                opportunity=opportunity,
                is_remedial=is_remedial,
                requested_mode=requested_mode,
            )
            if draft is not None:
                return MissionRead(
                    id=f"mission-{uuid.uuid4().hex[:10]}",
                    profile_id=profile.id,
                    workflow_id=workflow_id,
                    opportunity_id=opportunity.id if opportunity else None,
                    parent_mission_id=remedial_from_mission_id,
                    title=draft.title,
                    language=profile.preferred_language,
                    difficulty=draft.difficulty,
                    is_remedial=is_remedial,
                    target_skills=focus_skills,
                    learning_objectives=draft.learning_objectives,
                    scenario_context=draft.scenario_context,
                    instructions=draft.instructions,
                    practice_material=draft.practice_material,
                    expected_deliverables=draft.expected_deliverables,
                    rubric=draft.rubric,
                    resources=resources,
                    estimated_minutes=draft.estimated_minutes,
                    status=WorkflowStatus.MISSION_READY,
                    operating_mode=mode,
                    created_at=datetime.now(timezone.utc),
                )

        # 2. Deterministic template selection (OFFLINE_DEMO & DEGRADED fallback)
        templates = (
            json.loads(TEMPLATES_PATH.read_text(encoding="utf-8"))
            if TEMPLATES_PATH.exists()
            else {}
        )
        template_key = self._pick_template_key(profile, focus_skills, opportunity, is_remedial)
        tpl = templates.get(template_key)

        if tpl:
            mission_lang = Language(tpl.get("language", profile.preferred_language.value))
            return MissionRead(
                id=f"mission-{uuid.uuid4().hex[:10]}",
                profile_id=profile.id,
                workflow_id=workflow_id,
                opportunity_id=opportunity.id if opportunity else None,
                parent_mission_id=remedial_from_mission_id,
                title=tpl["title"],
                language=mission_lang,
                difficulty=MissionDifficulty(tpl["difficulty"]),
                is_remedial=is_remedial,
                target_skills=weak_skills if (is_remedial and weak_skills) else tpl["target_skills"],
                learning_objectives=tpl["learning_objectives"],
                scenario_context=tpl["scenario_context"],
                instructions=tpl["instructions"],
                practice_material=[MissionQuestion.model_validate(q) for q in tpl["practice_material"]],
                expected_deliverables=tpl["expected_deliverables"],
                rubric=[RubricCriterion.model_validate(r) for r in tpl["rubric"]],
                resources=resources,
                estimated_minutes=tpl["estimated_minutes"],
                status=WorkflowStatus.MISSION_READY,
                operating_mode=mode,
                created_at=datetime.now(timezone.utc),
            )

        # 3. Generic fallback mission if templates file is missing
        return MissionRead(
            id=f"mission-{uuid.uuid4().hex[:10]}",
            profile_id=profile.id,
            workflow_id=workflow_id,
            opportunity_id=opportunity.id if opportunity else None,
            parent_mission_id=remedial_from_mission_id,
            title=f"{'Guided Practice: ' if is_remedial else ''}Applied Challenge — {focus_skills[0]}",
            language=profile.preferred_language,
            difficulty=MissionDifficulty.FOUNDATIONAL if is_remedial else MissionDifficulty.BEGINNER,
            is_remedial=is_remedial,
            target_skills=focus_skills[:2],
            learning_objectives=[f"Apply {focus_skills[0]} to a realistic Sri Lankan workplace task."],
            scenario_context=f"A local team in {profile.district} needs help organizing a daily work log.",
            instructions="Complete the check below and write a concise explanation of your approach.",
            practice_material=[
                MissionQuestion(
                    id="g1_check",
                    prompt="If a shop earns LKR 5,000 and spends LKR 3,200, what is the remaining balance (LKR)?",
                    question_type="numeric",
                    expected_answer="1800",
                    hint="Subtract expenses from income.",
                )
            ],
            expected_deliverables=["Accurate calculation and brief explanation"],
            rubric=[
                RubricCriterion(criterion="Accuracy", max_score=60, description="Correct numerical result."),
                RubricCriterion(criterion="Explanation", max_score=40, description="Clear step-by-step reasoning."),
            ],
            resources=resources,
            estimated_minutes=10 if is_remedial else 15,
            status=WorkflowStatus.MISSION_READY,
            operating_mode=mode,
            created_at=datetime.now(timezone.utc),
        )

    async def _try_live_mission(
        self,
        *,
        profile: ProfileRead,
        focus_skills: List[str],
        opportunity: Optional[OpportunityRecord],
        is_remedial: bool,
        requested_mode: Optional[OperatingMode],
    ) -> tuple[Optional[_LLMMissionDraft], OperatingMode]:
        lang_names = {"en": "English", "si": "Sinhala (සිංහල)", "ta": "Tamil (தமிழ்)"}
        safe_context = {
            "education_level": profile.education_level.value,
            "district": profile.district,
            "language": lang_names.get(profile.preferred_language.value, "English"),
            "device": profile.available_device.value,
            "is_remedial": is_remedial,
            "focus_skills": focus_skills[:3],
            "target_role": opportunity.title if opportunity else profile.career_goal,
        }
        return await self.llm.generate_structured(
            system_instruction=(
                "You are Agent 2 (Adaptive Learning Agent) for SkillBridge Lanka AI. "
                "Generate a realistic, culturally grounded Sri Lankan workplace learning mission "
                "in the learner's requested language and adapted to their device. "
                "Each practice_material item MUST include an exact expected_answer for objective grading, "
                "and rubric max_score values MUST sum to 100."
            ),
            user_prompt=(
                f"Create a {'shorter foundational remedial' if is_remedial else 'practical'} mission "
                f"matching this context: {json.dumps(safe_context, ensure_ascii=False)}"
            ),
            response_model=_LLMMissionDraft,
            requested_mode=requested_mode,
        )

    @staticmethod
    def _track_kind(
        profile: ProfileRead,
        target_skills: List[str],
        opportunity: Optional[OpportunityRecord],
    ) -> str:
        haystack = " ".join(
            [
                profile.career_goal,
                " ".join(profile.career_interests),
                " ".join(profile.existing_skills),
                " ".join(target_skills),
                opportunity.title if opportunity else "",
            ]
        ).lower()
        is_uni = profile.education_level in {
            EducationLevel.UNDERGRADUATE,
            EducationLevel.FRESH_GRADUATE,
        }
        if any(k in haystack for k in ("api", "backend", "debug", "full-stack", "software", "fastapi", "react")):
            return "software"
        if is_uni or any(k in haystack for k in ("python", "sql", "data", "kpi", "analyst", "pos")):
            return "data"
        return "bookkeeping"

    def _pick_template_key(
        self,
        profile: ProfileRead,
        target_skills: List[str],
        opportunity: Optional[OpportunityRecord],
        is_remedial: bool,
    ) -> str:
        track = self._track_kind(profile, target_skills, opportunity)
        if track == "software":
            return "software_api_remedial_en" if is_remedial else "software_api_debugging_en"
        if track == "data":
            return "retail_data_remedial_en" if is_remedial else "retail_data_analysis_en"

        # Bookkeeping / Business Admin track localized by preferred_language (si / ta / en)
        lang = profile.preferred_language
        if lang == Language.TA:
            return "bookkeeping_remedial_ta" if is_remedial else "bookkeeping_beginner_ta"
        if lang == Language.EN:
            return "bookkeeping_remedial_en" if is_remedial else "bookkeeping_beginner_en"
        return "bookkeeping_remedial_si" if is_remedial else "bookkeeping_beginner_si"

    @staticmethod
    def _select_resources(language: Language) -> List[LearningResource]:
        if not RESOURCES_PATH.exists():
            return []
        all_res = [
            LearningResource.model_validate(r)
            for r in json.loads(RESOURCES_PATH.read_text(encoding="utf-8"))
        ]
        matching = [r for r in all_res if r.language == language]
        return matching or all_res[:2]
