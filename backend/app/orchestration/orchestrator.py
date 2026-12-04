"""
SkillBridge Lanka AI — Lightweight Multi-Agent Orchestrator

Owner: Member 2 (Backend & Orchestration).
Coordinates the 4 primary agents using explicit workflow state transitions
and records real execution events in the database.
"""

from __future__ import annotations

import uuid
from typing import Optional

from app.agents.career_agent import CareerProgressionAgent
from app.agents.learning_agent import AdaptiveLearningAgent
from app.agents.opportunity_agent import OpportunityIntelligenceAgent
from app.agents.proof_agent import ProofOfSkillAgent
from app.database.repository import Repository
from app.ingestion.skill_web_crawler import crawl_jobs_for_profile
from app.models.schemas import (
    CareerProgressResponse,
    EvaluationRecommendation,
    MissionGenerateRequest,
    MissionRead,
    MissionSubmitResponse,
    OperatingMode,
    OpportunityAnalysisResponse,
    OpportunityAnalyzeRequest,
    SubmissionCreate,
    WorkflowStatus,
)
from app.orchestration.workflow_state import (
    InvalidStateTransitionError,
    WorkflowContext,
)
from app.services.llm_client import llm_client


class AgentOrchestrator:
    def __init__(self, repo: Repository) -> None:
        self.repo = repo
        self.opportunity_agent = OpportunityIntelligenceAgent(llm_client)
        self.learning_agent = AdaptiveLearningAgent(llm_client)
        self.proof_agent = ProofOfSkillAgent(llm_client)
        self.career_agent = CareerProgressionAgent(llm_client)

    async def run_opportunity_analysis(
        self, req: OpportunityAnalyzeRequest
    ) -> OpportunityAnalysisResponse:
        profile = self.repo.get_profile(req.profile_id)
        if not profile:
            raise ValueError(f"Profile {req.profile_id} not found")

        mode = llm_client.resolve_mode(req.operating_mode)
        workflow_id = f"wf-{uuid.uuid4().hex[:10]}"
        ctx = WorkflowContext(
            workflow_id=workflow_id,
            profile_id=profile.id,
            operating_mode=mode,
            state=WorkflowStatus.CREATED,
        )

        self.repo.log_workflow_event(
            workflow_id=workflow_id,
            profile_id=profile.id,
            agent_name="Orchestrator",
            state=WorkflowStatus.CREATED,
            message="Started opportunity intelligence workflow.",
            operating_mode=mode,
        )

        ctx.transition(WorkflowStatus.ANALYZING)
        self.repo.log_workflow_event(
            workflow_id=workflow_id,
            profile_id=profile.id,
            agent_name=self.opportunity_agent.name,
            state=WorkflowStatus.ANALYZING,
            message="Analyzing learner profile, career goal, and opportunity requirements.",
            operating_mode=mode,
        )

        # In LIVE_AI mode (when no specific opportunity_id or pasted JD was locked),
        # crawl live web jobs tailored to this learner's skills & career goal.
        if (
            mode == OperatingMode.LIVE_AI
            and not req.opportunity_id
            and not (req.pasted_job_description and req.pasted_job_description.strip())
        ):
            crawled_opps = await crawl_jobs_for_profile(profile, req.career_goal)
            for rec in crawled_opps:
                self.repo.upsert_opportunity(rec)
            if crawled_opps:
                self.repo.log_workflow_event(
                    workflow_id=workflow_id,
                    profile_id=profile.id,
                    agent_name=self.opportunity_agent.name,
                    state=WorkflowStatus.ANALYZING,
                    message=f"Web-crawled {len(crawled_opps)} live opportunity listing(s) matching learner skills.",
                    operating_mode=mode,
                )

        stored_opps = self.repo.list_opportunities()
        analysis, pasted_record = await self.opportunity_agent.analyze(
            workflow_id=workflow_id,
            profile=profile,
            stored_opportunities=stored_opps,
            career_goal=req.career_goal,
            pasted_job_description=req.pasted_job_description,
            opportunity_id=req.opportunity_id,
            requested_mode=req.operating_mode,
        )

        if pasted_record:
            self.repo.upsert_opportunity(pasted_record)

        self.repo.log_workflow_event(
            workflow_id=workflow_id,
            profile_id=profile.id,
            agent_name=self.opportunity_agent.name,
            state=WorkflowStatus.ANALYZING,
            message=(
                f"Identified {len(analysis.required_skills)} required skill(s) and "
                f"{len(analysis.skill_gaps)} skill gap(s) across {len(analysis.matched_opportunities)} opportunity record(s)."
            ),
            operating_mode=analysis.operating_mode,
        )
        return analysis

    async def run_mission_generation(self, req: MissionGenerateRequest) -> MissionRead:
        profile = self.repo.get_profile(req.profile_id)
        if not profile:
            raise ValueError(f"Profile {req.profile_id} not found")

        mode = llm_client.resolve_mode(req.operating_mode)
        workflow_id = req.workflow_id or f"wf-{uuid.uuid4().hex[:10]}"
        prior_events = self.repo.get_workflow_events(workflow_id)
        initial_state = prior_events[-1].state if prior_events else WorkflowStatus.CREATED
        ctx = WorkflowContext(
            workflow_id=workflow_id,
            profile_id=profile.id,
            operating_mode=mode,
            state=initial_state,
            opportunity_id=req.opportunity_id,
            skill_gaps=list(req.target_skills),
            weak_skills=list(req.weak_skills),
        )

        # Validate state transition into MISSION_READY
        if ctx.state == WorkflowStatus.CREATED:
            ctx.transition(WorkflowStatus.ANALYZING)
        if ctx.state != WorkflowStatus.MISSION_READY:
            ctx.transition(WorkflowStatus.MISSION_READY)

        opportunity = (
            self.repo.get_opportunity(req.opportunity_id) if req.opportunity_id else None
        )

        try:
            mission = await self.learning_agent.generate_mission(
                workflow_id=workflow_id,
                profile=profile,
                target_skills=req.target_skills,
                opportunity=opportunity,
                remedial_from_mission_id=req.remedial_from_mission_id,
                weak_skills=req.weak_skills,
                requested_mode=req.operating_mode,
            )
            saved = self.repo.save_mission(mission)
        except Exception as exc:
            self._record_error(ctx, self.learning_agent.name, exc)
            raise

        ctx.mission_id = saved.id
        self.repo.log_workflow_event(
            workflow_id=workflow_id,
            profile_id=profile.id,
            agent_name=self.learning_agent.name,
            state=ctx.state,
            message=(
                f"Generated {'remedial ' if saved.is_remedial else ''}mission '{saved.title}' "
                f"({saved.difficulty.value}, {saved.language.value}, ~{saved.estimated_minutes} min)."
            ),
            operating_mode=saved.operating_mode,
        )
        return saved

    async def run_submission_and_adaptation(
        self, mission_id: str, submission: SubmissionCreate
    ) -> MissionSubmitResponse:
        mission = self.repo.get_mission(mission_id)
        if not mission:
            raise ValueError(f"Mission {mission_id} not found")

        profile = self.repo.get_profile(submission.profile_id)
        if not profile:
            raise ValueError(f"Profile {submission.profile_id} not found")

        mode = llm_client.resolve_mode(submission.operating_mode)
        workflow_id = mission.workflow_id
        ctx = WorkflowContext(
            workflow_id=workflow_id,
            profile_id=profile.id,
            operating_mode=mode,
            state=mission.status,
            opportunity_id=mission.opportunity_id,
            mission_id=mission.id,
        )

        # Enforce valid transition into EVALUATING (raises InvalidStateTransitionError if already completed/invalid)
        ctx.transition(WorkflowStatus.EVALUATING)

        # Record submission
        sub_orm = self.repo.create_submission(
            mission_id=mission.id,
            profile_id=profile.id,
            answers=submission.answers,
            written_response=submission.written_response,
        )

        self.repo.update_mission_status(mission.id, ctx.state)
        self.repo.log_workflow_event(
            workflow_id=workflow_id,
            profile_id=profile.id,
            agent_name=self.proof_agent.name,
            state=ctx.state,
            message=f"Evaluating submission against rubric for '{mission.title}'.",
            operating_mode=mode,
        )

        try:
            # Agent 3: Proof-of-Skill Evaluation
            evaluation, evidence_records = await self.proof_agent.evaluate(
                mission=mission,
                submission_id=sub_orm.id,
                submission=submission,
                requested_mode=submission.operating_mode,
            )
            self.repo.save_evaluation(evaluation, profile_id=profile.id)
            self.repo.save_skill_evidence(evidence_records, profile_id=profile.id)

            remedial_mission: Optional[MissionRead] = None
            career_progression: Optional[CareerProgressResponse] = None

            if evaluation.recommendation == EvaluationRecommendation.RETRY_WITH_REMEDIAL:
                # Adaptive Feedback Loop: EVALUATING -> NEEDS_PRACTICE -> MISSION_READY (remedial)
                ctx.transition(WorkflowStatus.NEEDS_PRACTICE)
                ctx.weak_skills = list(evaluation.weak_skills)
                self.repo.update_mission_status(mission.id, ctx.state)
                self.repo.log_workflow_event(
                    workflow_id=workflow_id,
                    profile_id=profile.id,
                    agent_name=self.proof_agent.name,
                    state=ctx.state,
                    message=(
                        f"Score {evaluation.overall_score}/100. Weak skill(s) identified: "
                        f"{', '.join(evaluation.weak_skills)}. Requesting remedial mission."
                    ),
                    operating_mode=evaluation.operating_mode,
                )

                opportunity = (
                    self.repo.get_opportunity(mission.opportunity_id)
                    if mission.opportunity_id
                    else None
                )
                remedial_raw = await self.learning_agent.generate_mission(
                    workflow_id=workflow_id,
                    profile=profile,
                    target_skills=evaluation.weak_skills or mission.target_skills,
                    opportunity=opportunity,
                    remedial_from_mission_id=mission.id,
                    weak_skills=evaluation.weak_skills,
                    requested_mode=submission.operating_mode,
                )
                remedial_mission = self.repo.save_mission(remedial_raw)
                ctx.remedial_mission_id = remedial_mission.id
                ctx.transition(WorkflowStatus.MISSION_READY)

                self.repo.log_workflow_event(
                    workflow_id=workflow_id,
                    profile_id=profile.id,
                    agent_name=self.learning_agent.name,
                    state=ctx.state,
                    message=f"Created targeted remedial mission: '{remedial_mission.title}'.",
                    operating_mode=remedial_mission.operating_mode,
                )
                final_status = WorkflowStatus.NEEDS_PRACTICE
            else:
                # Passed: EVALUATING -> COMPLETED -> Update Skill Passport & Run Agent 4
                self.repo.log_workflow_event(
                    workflow_id=workflow_id,
                    profile_id=profile.id,
                    agent_name=self.proof_agent.name,
                    state=ctx.state,
                    message=(
                        f"Passed with {evaluation.overall_score}/100! Recorded {len(evidence_records)} "
                        f"skill evidence item(s) to Skill Passport."
                    ),
                    operating_mode=evaluation.operating_mode,
                )
                ctx.transition(WorkflowStatus.COMPLETED)
                self.repo.update_mission_status(mission.id, ctx.state)

                passport = self.repo.build_skill_passport(profile.id)
                if passport:
                    opportunities = self.repo.list_opportunities()
                    career_progression = await self.career_agent.recommend(
                        profile=profile,
                        passport=passport,
                        opportunities=opportunities,
                        requested_mode=submission.operating_mode,
                    )
                    self.repo.log_workflow_event(
                        workflow_id=workflow_id,
                        profile_id=profile.id,
                        agent_name=self.career_agent.name,
                        state=ctx.state,
                        message=(
                            f"Updated career progression plan ({len(career_progression.recommended_next_steps)} next steps)."
                        ),
                        operating_mode=career_progression.operating_mode,
                    )
                final_status = ctx.state
        except InvalidStateTransitionError:
            raise
        except Exception as exc:
            self._record_error(ctx, "Orchestrator", exc)
            raise

        return MissionSubmitResponse(
            workflow_id=workflow_id,
            workflow_status=final_status,
            submission_id=sub_orm.id,
            evaluation=evaluation,
            remedial_mission=remedial_mission,
            career_progression=career_progression,
        )

    def _record_error(self, ctx: WorkflowContext, agent_name: str, exc: Exception) -> None:
        ctx.last_error = type(exc).__name__
        try:
            ctx.transition(WorkflowStatus.ERROR)
        except InvalidStateTransitionError:
            ctx.state = WorkflowStatus.ERROR
        if ctx.mission_id:
            self.repo.update_mission_status(ctx.mission_id, WorkflowStatus.ERROR)
        self.repo.log_workflow_event(
            workflow_id=ctx.workflow_id,
            profile_id=ctx.profile_id,
            agent_name=agent_name,
            state=WorkflowStatus.ERROR,
            message=f"Workflow halted safely due to {type(exc).__name__}.",
            operating_mode=ctx.operating_mode,
        )

    async def get_career_progress(
        self, profile_id: str, requested_mode: Optional[OperatingMode] = None
    ) -> CareerProgressResponse:
        profile = self.repo.get_profile(profile_id)
        if not profile:
            raise ValueError(f"Profile {profile_id} not found")
        passport = self.repo.build_skill_passport(profile_id)
        assert passport is not None
        opportunities = self.repo.list_opportunities()
        return await self.career_agent.recommend(
            profile=profile,
            passport=passport,
            opportunities=opportunities,
            requested_mode=requested_mode,
        )
