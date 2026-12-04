"""
SkillBridge Lanka AI — SQLAlchemy Repository Layer

Owner: Member 2 (Backend & Orchestration).
All queries use SQLAlchemy parameterized statements.
"""

from __future__ import annotations

import hashlib
import json
from datetime import datetime, timezone
from typing import Dict, List, Optional

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.database import (
    EvaluationORM,
    LearningResourceORM,
    MissionORM,
    OpportunityORM,
    ProfileORM,
    SkillEvidenceORM,
    SubmissionORM,
    UserResourceProgressORM,
    WorkflowEventORM,
)
from app.models.schemas import (
    CompletedMissionSummary,
    DeviceType,
    EducationLevel,
    EvaluationRead,
    EvaluationRecommendation,
    InternetAvailability,
    Language,
    LearningResource,
    MissionDifficulty,
    MissionQuestion,
    MissionRead,
    OperatingMode,
    OpportunityRecord,
    ProfileCreate,
    ProfileRead,
    RubricCriterion,
    RubricScore,
    SkillEvidenceRead,
    SkillPassportRead,
    SkillProficiency,
    SourceStatus,
    SourceType,
    WorkflowEventRead,
    WorkflowStatus,
)


def _loads_list(raw: str) -> list:
    try:
        data = json.loads(raw)
        return data if isinstance(data, list) else []
    except Exception:
        return []


def _loads_dict(raw: str) -> dict:
    try:
        data = json.loads(raw)
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


class Repository:
    def __init__(self, db: Session) -> None:
        self.db = db

    # ------------------------------------------------------------------
    # Profiles
    # ------------------------------------------------------------------

    def create_profile(
        self, payload: ProfileCreate, password_hash: Optional[str] = None
    ) -> ProfileRead:
        clean_username = payload.username.strip().lower() if payload.username and payload.username.strip() else None
        clean_email = payload.email.strip().lower() if payload.email and payload.email.strip() else None

        existing = None
        if clean_username:
            existing = self.get_profile_orm_by_username(clean_username)
        if not existing and clean_email:
            existing = self.get_profile_orm_by_email(clean_email)

        if existing:
            if clean_username and not self.get_profile_orm_by_username(clean_username):
                existing.username = clean_username
            if clean_email and not self.get_profile_orm_by_email(clean_email):
                existing.email = clean_email
            if password_hash is not None:
                existing.password_hash = password_hash
            existing.display_name = payload.display_name
            existing.education_level = payload.education_level.value
            existing.al_stream = payload.al_stream
            existing.age_group = payload.age_group
            existing.district = payload.district
            existing.preferred_language = payload.preferred_language.value
            existing.available_device = payload.available_device.value
            existing.internet_availability = payload.internet_availability.value
            existing.weekly_hours = payload.weekly_hours
            existing.existing_skills_json = json.dumps(payload.existing_skills, ensure_ascii=False)
            existing.career_interests_json = json.dumps(payload.career_interests, ensure_ascii=False)
            existing.career_goal = payload.career_goal
            existing.updated_at = datetime.now(timezone.utc)
            self.db.commit()
            self.db.refresh(existing)
            return self._to_profile(existing)

        orm = ProfileORM(
            username=clean_username,
            email=clean_email,
            password_hash=password_hash,
            display_name=payload.display_name,
            education_level=payload.education_level.value,
            al_stream=payload.al_stream,
            age_group=payload.age_group,
            district=payload.district,
            preferred_language=payload.preferred_language.value,
            available_device=payload.available_device.value,
            internet_availability=payload.internet_availability.value,
            weekly_hours=payload.weekly_hours,
            existing_skills_json=json.dumps(payload.existing_skills, ensure_ascii=False),
            career_interests_json=json.dumps(payload.career_interests, ensure_ascii=False),
            career_goal=payload.career_goal,
        )
        self.db.add(orm)
        self.db.commit()
        self.db.refresh(orm)
        return self._to_profile(orm)

    def get_profile(self, profile_id: str) -> Optional[ProfileRead]:
        orm = self.db.get(ProfileORM, profile_id)
        return self._to_profile(orm) if orm else None

    def get_profile_orm_by_identifier(self, identifier: str) -> Optional[ProfileORM]:
        """Look up raw ProfileORM by username or email (case-insensitive)."""
        clean = identifier.strip().lower()
        stmt = select(ProfileORM).where(
            or_(
                func.lower(ProfileORM.username) == clean,
                func.lower(ProfileORM.email) == clean,
            )
        )
        return self.db.scalars(stmt).first()

    def get_profile_orm_by_username(self, username: str) -> Optional[ProfileORM]:
        clean = username.strip().lower()
        stmt = select(ProfileORM).where(func.lower(ProfileORM.username) == clean)
        return self.db.scalars(stmt).first()

    def get_profile_orm_by_email(self, email: str) -> Optional[ProfileORM]:
        clean = email.strip().lower()
        stmt = select(ProfileORM).where(func.lower(ProfileORM.email) == clean)
        return self.db.scalars(stmt).first()

    def delete_profile(self, profile_id: str) -> bool:
        orm = self.db.get(ProfileORM, profile_id)
        if not orm:
            return False
        self.db.delete(orm)
        self.db.commit()
        return True

    @staticmethod
    def _to_profile(orm: ProfileORM) -> ProfileRead:
        return ProfileRead(
            id=orm.id,
            username=orm.username,
            email=orm.email,
            display_name=orm.display_name,
            education_level=EducationLevel(orm.education_level),
            al_stream=orm.al_stream,
            age_group=orm.age_group,
            district=orm.district,
            preferred_language=Language(orm.preferred_language),
            available_device=DeviceType(orm.available_device),
            internet_availability=InternetAvailability(orm.internet_availability),
            weekly_hours=orm.weekly_hours,
            existing_skills=_loads_list(orm.existing_skills_json),
            career_interests=_loads_list(orm.career_interests_json),
            career_goal=orm.career_goal,
            created_at=orm.created_at,
            updated_at=orm.updated_at,
        )

    # ------------------------------------------------------------------
    # Opportunities
    # ------------------------------------------------------------------

    def upsert_opportunity(self, record: OpportunityRecord) -> OpportunityRecord:
        url_hash = (
            hashlib.sha256(record.source_url.strip().lower().encode("utf-8")).hexdigest()
            if record.source_url
            else None
        )
        existing = self.db.get(OpportunityORM, record.id)
        if not existing and url_hash:
            existing = self.db.execute(
                select(OpportunityORM).where(OpportunityORM.normalized_url_hash == url_hash)
            ).scalar_one_or_none()

        if existing:
            existing.title = record.title
            existing.organization = record.organization
            existing.category = record.category
            existing.district_or_remote = record.district_or_remote
            existing.education_requirements_json = json.dumps(record.education_requirements, ensure_ascii=False)
            existing.required_skills_json = json.dumps(record.required_skills, ensure_ascii=False)
            existing.eligibility_constraints_json = json.dumps(record.eligibility_constraints, ensure_ascii=False)
            existing.description = record.description
            existing.source_url = record.source_url
            existing.normalized_url_hash = url_hash
            existing.source_type = record.source_type.value
            existing.source_status = record.source_status.value
            existing.retrieved_at = record.retrieved_at
            existing.last_verified_at = record.last_verified_at
            existing.expires_at = record.expires_at
            self.db.commit()
            self.db.refresh(existing)
            return self._to_opportunity(existing)

        orm = OpportunityORM(
            id=record.id,
            title=record.title,
            organization=record.organization,
            category=record.category,
            district_or_remote=record.district_or_remote,
            education_requirements_json=json.dumps(record.education_requirements, ensure_ascii=False),
            required_skills_json=json.dumps(record.required_skills, ensure_ascii=False),
            eligibility_constraints_json=json.dumps(record.eligibility_constraints, ensure_ascii=False),
            description=record.description,
            source_url=record.source_url,
            normalized_url_hash=url_hash,
            source_type=record.source_type.value,
            source_status=record.source_status.value,
            retrieved_at=record.retrieved_at,
            last_verified_at=record.last_verified_at,
            expires_at=record.expires_at,
        )
        self.db.add(orm)
        self.db.commit()
        self.db.refresh(orm)
        return self._to_opportunity(orm)

    def get_opportunity(self, opportunity_id: str) -> Optional[OpportunityRecord]:
        orm = self.db.get(OpportunityORM, opportunity_id)
        return self._to_opportunity(orm) if orm else None

    def list_opportunities(
        self,
        *,
        category: Optional[str] = None,
        district: Optional[str] = None,
        source_status: Optional[str] = None,
        search: Optional[str] = None,
    ) -> List[OpportunityRecord]:
        rows = self.db.execute(
            select(OpportunityORM).order_by(OpportunityORM.retrieved_at.desc())
        ).scalars().all()
        items = [self._to_opportunity(r) for r in rows]

        if category:
            cat = category.lower()
            items = [i for i in items if cat in i.category.lower()]
        if district:
            dist = district.lower()
            items = [i for i in items if dist in i.district_or_remote.lower()]
        if source_status:
            items = [i for i in items if i.source_status.value == source_status]
        if search:
            q = search.lower()
            items = [
                i
                for i in items
                if q in i.title.lower()
                or q in i.description.lower()
                or any(q in s.lower() for s in i.required_skills)
            ]
        return items

    @staticmethod
    def _to_opportunity(orm: OpportunityORM) -> OpportunityRecord:
        return OpportunityRecord(
            id=orm.id,
            title=orm.title,
            organization=orm.organization,
            category=orm.category,
            district_or_remote=orm.district_or_remote,
            education_requirements=_loads_list(orm.education_requirements_json),
            required_skills=_loads_list(orm.required_skills_json),
            eligibility_constraints=_loads_list(orm.eligibility_constraints_json),
            description=orm.description,
            source_url=orm.source_url,
            source_type=SourceType(orm.source_type),
            source_status=SourceStatus(orm.source_status),
            retrieved_at=orm.retrieved_at,
            last_verified_at=orm.last_verified_at,
            expires_at=orm.expires_at,
        )

    # ------------------------------------------------------------------
    # Missions
    # ------------------------------------------------------------------

    def save_mission(self, mission: MissionRead) -> MissionRead:
        orm = MissionORM(
            id=mission.id,
            profile_id=mission.profile_id,
            workflow_id=mission.workflow_id,
            opportunity_id=mission.opportunity_id,
            parent_mission_id=mission.parent_mission_id,
            title=mission.title,
            language=mission.language.value,
            difficulty=mission.difficulty.value,
            is_remedial=mission.is_remedial,
            target_skills_json=json.dumps(mission.target_skills, ensure_ascii=False),
            learning_objectives_json=json.dumps(mission.learning_objectives, ensure_ascii=False),
            scenario_context=mission.scenario_context,
            instructions=mission.instructions,
            practice_material_json=json.dumps(
                [q.model_dump() for q in mission.practice_material], ensure_ascii=False
            ),
            expected_deliverables_json=json.dumps(mission.expected_deliverables, ensure_ascii=False),
            rubric_json=json.dumps([r.model_dump() for r in mission.rubric], ensure_ascii=False),
            resources_json=json.dumps([r.model_dump() for r in mission.resources], ensure_ascii=False),
            estimated_minutes=mission.estimated_minutes,
            status=mission.status.value,
            operating_mode=mission.operating_mode.value,
            created_at=mission.created_at,
        )
        self.db.add(orm)
        self.db.commit()
        self.db.refresh(orm)
        return self._to_mission(orm)

    def get_mission(self, mission_id: str) -> Optional[MissionRead]:
        orm = self.db.get(MissionORM, mission_id)
        return self._to_mission(orm) if orm else None

    def update_mission_status(self, mission_id: str, status: WorkflowStatus) -> None:
        orm = self.db.get(MissionORM, mission_id)
        if orm:
            orm.status = status.value
            self.db.commit()

    def list_missions_for_profile(self, profile_id: str) -> List[MissionRead]:
        rows = self.db.execute(
            select(MissionORM)
            .where(MissionORM.profile_id == profile_id)
            .order_by(MissionORM.created_at.desc())
        ).scalars().all()
        return [self._to_mission(r) for r in rows]

    @staticmethod
    def _to_mission(orm: MissionORM) -> MissionRead:
        return MissionRead(
            id=orm.id,
            profile_id=orm.profile_id,
            workflow_id=orm.workflow_id,
            opportunity_id=orm.opportunity_id,
            parent_mission_id=orm.parent_mission_id,
            title=orm.title,
            language=Language(orm.language),
            difficulty=MissionDifficulty(orm.difficulty),
            is_remedial=orm.is_remedial,
            target_skills=_loads_list(orm.target_skills_json),
            learning_objectives=_loads_list(orm.learning_objectives_json),
            scenario_context=orm.scenario_context,
            instructions=orm.instructions,
            practice_material=[MissionQuestion.model_validate(q) for q in _loads_list(orm.practice_material_json)],
            expected_deliverables=_loads_list(orm.expected_deliverables_json),
            rubric=[RubricCriterion.model_validate(r) for r in _loads_list(orm.rubric_json)],
            resources=[LearningResource.model_validate(r) for r in _loads_list(orm.resources_json)],
            estimated_minutes=orm.estimated_minutes,
            status=WorkflowStatus(orm.status),
            operating_mode=OperatingMode(orm.operating_mode),
            created_at=orm.created_at,
        )

    # ------------------------------------------------------------------
    # Submissions, Evaluations, Skill Evidence
    # ------------------------------------------------------------------

    def create_submission(
        self,
        *,
        mission_id: str,
        profile_id: str,
        answers: Dict[str, str],
        written_response: str,
    ) -> SubmissionORM:
        orm = SubmissionORM(
            mission_id=mission_id,
            profile_id=profile_id,
            answers_json=json.dumps(answers, ensure_ascii=False),
            written_response=written_response,
        )
        self.db.add(orm)
        self.db.commit()
        self.db.refresh(orm)
        return orm

    def save_evaluation(self, evaluation: EvaluationRead, profile_id: str) -> EvaluationRead:
        orm = EvaluationORM(
            id=evaluation.id,
            submission_id=evaluation.submission_id,
            mission_id=evaluation.mission_id,
            profile_id=profile_id,
            overall_score=evaluation.overall_score,
            passed=evaluation.passed,
            recommendation=evaluation.recommendation.value,
            rubric_scores_json=json.dumps([r.model_dump() for r in evaluation.rubric_scores], ensure_ascii=False),
            demonstrated_skills_json=json.dumps(evaluation.demonstrated_skills, ensure_ascii=False),
            weak_skills_json=json.dumps(evaluation.weak_skills, ensure_ascii=False),
            feedback_summary=evaluation.feedback_summary,
            actionable_steps_json=json.dumps(evaluation.actionable_steps, ensure_ascii=False),
            operating_mode=evaluation.operating_mode.value,
            evaluated_at=evaluation.evaluated_at,
        )
        self.db.add(orm)
        self.db.commit()
        self.db.refresh(orm)
        return evaluation

    def save_skill_evidence(self, records: List[SkillEvidenceRead], profile_id: str) -> None:
        for ev in records:
            orm = SkillEvidenceORM(
                id=ev.id,
                profile_id=profile_id,
                mission_id=ev.mission_id,
                evaluation_id=ev.evaluation_id,
                skill_name=ev.skill_name,
                proficiency_level=ev.proficiency_level.value,
                evidence_summary=ev.evidence_summary,
                portfolio_snippet=ev.portfolio_snippet,
                created_at=ev.created_at,
            )
            self.db.add(orm)
        self.db.commit()

    def build_skill_passport(self, profile_id: str) -> Optional[SkillPassportRead]:
        profile = self.get_profile(profile_id)
        if not profile:
            return None

        missions = {m.id: m for m in self.list_missions_for_profile(profile_id)}
        eval_rows = self.db.execute(
            select(EvaluationORM)
            .where(EvaluationORM.profile_id == profile_id)
            .order_by(EvaluationORM.evaluated_at.desc())
        ).scalars().all()

        ev_rows = self.db.execute(
            select(SkillEvidenceORM)
            .where(SkillEvidenceORM.profile_id == profile_id)
            .order_by(SkillEvidenceORM.created_at.desc())
        ).scalars().all()

        completed_missions: List[CompletedMissionSummary] = []
        demonstrated_set: List[str] = []
        weak_set: List[str] = []

        for e in eval_rows:
            mission = missions.get(e.mission_id)
            if mission:
                completed_missions.append(
                    CompletedMissionSummary(
                        mission_id=mission.id,
                        title=mission.title,
                        difficulty=mission.difficulty,
                        is_remedial=mission.is_remedial,
                        score=e.overall_score,
                        passed=e.passed,
                        completed_at=e.evaluated_at,
                    )
                )
            for s in _loads_list(e.demonstrated_skills_json):
                if s not in demonstrated_set:
                    demonstrated_set.append(s)
            for w in _loads_list(e.weak_skills_json):
                if w not in weak_set:
                    weak_set.append(w)

        # Remove skills from needing-improvement if later demonstrated
        still_weak = [w for w in weak_set if w not in demonstrated_set]

        evidence_records = [
            SkillEvidenceRead(
                id=r.id,
                mission_id=r.mission_id,
                evaluation_id=r.evaluation_id,
                skill_name=r.skill_name,
                proficiency_level=SkillProficiency(r.proficiency_level),
                evidence_summary=r.evidence_summary,
                portfolio_snippet=r.portfolio_snippet,
                created_at=r.created_at,
            )
            for r in ev_rows
        ]

        if demonstrated_set:
            portfolio_summary = (
                f"{profile.display_name} ({profile.district}) has completed {len(completed_missions)} "
                f"practical learning mission(s) demonstrating: {', '.join(demonstrated_set)}."
            )
        else:
            portfolio_summary = (
                f"{profile.display_name} has started building an evidence-based Skill Passport "
                f"toward: {profile.career_goal}."
            )

        return SkillPassportRead(
            profile_id=profile.id,
            display_name=profile.display_name,
            education_level=profile.education_level,
            district=profile.district,
            career_goal=profile.career_goal,
            completed_missions=completed_missions,
            demonstrated_skills=demonstrated_set,
            skills_needing_improvement=still_weak,
            evidence_records=evidence_records,
            portfolio_summary=portfolio_summary,
        )

    # ------------------------------------------------------------------
    # Workflow Events
    # ------------------------------------------------------------------

    def log_workflow_event(
        self,
        *,
        workflow_id: str,
        profile_id: str,
        agent_name: str,
        state: WorkflowStatus,
        message: str,
        operating_mode: OperatingMode,
        metadata: Optional[dict] = None,
    ) -> WorkflowEventRead:
        orm = WorkflowEventORM(
            workflow_id=workflow_id,
            profile_id=profile_id,
            agent_name=agent_name,
            state=state.value,
            message=message,
            operating_mode=operating_mode.value,
            metadata_json=json.dumps(metadata or {}, ensure_ascii=False),
            created_at=datetime.now(timezone.utc),
        )
        self.db.add(orm)
        self.db.commit()
        self.db.refresh(orm)
        return WorkflowEventRead(
            id=orm.id,
            workflow_id=orm.workflow_id,
            agent_name=orm.agent_name,
            state=WorkflowStatus(orm.state),
            message=orm.message,
            operating_mode=OperatingMode(orm.operating_mode),
            created_at=orm.created_at,
        )

    def get_workflow_events(self, workflow_id: str) -> List[WorkflowEventRead]:
        rows = self.db.execute(
            select(WorkflowEventORM)
            .where(WorkflowEventORM.workflow_id == workflow_id)
            .order_by(WorkflowEventORM.created_at.asc())
        ).scalars().all()
        return [
            WorkflowEventRead(
                id=r.id,
                workflow_id=r.workflow_id,
                agent_name=r.agent_name,
                state=WorkflowStatus(r.state),
                message=r.message,
                operating_mode=OperatingMode(r.operating_mode),
                created_at=r.created_at,
            )
            for r in rows
        ]

    # ------------------------------------------------------------------
    # Learning Materials & Resources
    # ------------------------------------------------------------------

    def create_learning_resource(self, resource: LearningResource) -> LearningResource:
        orm = LearningResourceORM(
            id=resource.id,
            title=resource.title,
            url=resource.url,
            resource_type=resource.resource_type,
            language=resource.language.value,
            summary=resource.summary,
            skill_target=resource.skill_target,
            duration_or_pages=resource.duration_or_pages,
            source_platform=resource.source_platform,
            difficulty=resource.difficulty,
            thumbnail_url=resource.thumbnail_url,
        )
        self.db.add(orm)
        self.db.commit()
        self.db.refresh(orm)
        return self._orm_to_resource(orm)

    def _orm_to_resource(self, orm: LearningResourceORM) -> LearningResource:
        return LearningResource(
            id=orm.id,
            title=orm.title,
            url=orm.url,
            resource_type=orm.resource_type,
            language=Language(orm.language) if orm.language in ("en", "si", "ta") else Language.EN,
            summary=orm.summary,
            skill_target=orm.skill_target,
            duration_or_pages=orm.duration_or_pages,
            source_platform=orm.source_platform,
            difficulty=orm.difficulty,
            thumbnail_url=orm.thumbnail_url,
        )

    def list_learning_resources(
        self,
        *,
        skill: Optional[str] = None,
        language: Optional[Language] = None,
        resource_type: Optional[str] = None,
        search: Optional[str] = None,
        difficulty: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> tuple[int, List[LearningResource]]:
        stmt = select(LearningResourceORM)

        if skill:
            stmt = stmt.where(func.lower(LearningResourceORM.skill_target).like(f"%{skill.lower()}%"))
        if language:
            stmt = stmt.where(LearningResourceORM.language == language.value)
        if resource_type and resource_type != "all":
            stmt = stmt.where(LearningResourceORM.resource_type == resource_type)
        if difficulty and difficulty != "all":
            stmt = stmt.where(LearningResourceORM.difficulty == difficulty)
        if search:
            kw = f"%{search.lower()}%"
            stmt = stmt.where(
                or_(
                    func.lower(LearningResourceORM.title).like(kw),
                    func.lower(LearningResourceORM.summary).like(kw),
                    func.lower(LearningResourceORM.skill_target).like(kw),
                )
            )

        # Count total matches
        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = self.db.execute(count_stmt).scalar() or 0

        # Fetch page
        stmt = stmt.order_by(LearningResourceORM.created_at.desc()).offset(offset).limit(limit)
        rows = self.db.execute(stmt).scalars().all()
        return total, [self._orm_to_resource(r) for r in rows]

    def get_learning_resource_by_id(self, resource_id: str) -> Optional[LearningResource]:
        orm = self.db.get(LearningResourceORM, resource_id)
        return self._orm_to_resource(orm) if orm else None

    def get_recommended_resources_for_profile(self, profile_id: str, limit: int = 6) -> List[LearningResource]:
        profile = self.get_profile(profile_id)
        if not profile:
            # Fallback to general listing
            _, items = self.list_learning_resources(limit=limit)
            return items

        # Build candidate skill keywords from profile's career goal, interests, and existing skills
        tokens: list[str] = []
        if profile.career_interests:
            tokens.extend(profile.career_interests)
        if profile.existing_skills:
            tokens.extend(profile.existing_skills)
        if profile.career_goal:
            tokens.extend([w for w in profile.career_goal.split() if len(w) > 3])

        matched_ids: set[str] = set()
        recommended: list[LearningResource] = []

        # 1. Match by profile skills/interests in preferred language
        for token in tokens:
            if len(recommended) >= limit:
                break
            kw = f"%{token.lower()}%"
            stmt = (
                select(LearningResourceORM)
                .where(
                    or_(
                        func.lower(LearningResourceORM.skill_target).like(kw),
                        func.lower(LearningResourceORM.title).like(kw),
                        func.lower(LearningResourceORM.summary).like(kw),
                    )
                )
                .order_by(
                    (LearningResourceORM.language == profile.preferred_language.value).desc(),
                    LearningResourceORM.created_at.desc(),
                )
                .limit(limit)
            )
            rows = self.db.execute(stmt).scalars().all()
            for r in rows:
                if r.id not in matched_ids:
                    matched_ids.add(r.id)
                    recommended.append(self._orm_to_resource(r))
                    if len(recommended) >= limit:
                        break

        # 2. Backfill with general top resources if not enough matches
        if len(recommended) < limit:
            remaining = limit - len(recommended)
            backfill_stmt = (
                select(LearningResourceORM)
                .where(LearningResourceORM.id.not_in(matched_ids) if matched_ids else True)
                .order_by(
                    (LearningResourceORM.language == profile.preferred_language.value).desc(),
                    LearningResourceORM.created_at.desc(),
                )
                .limit(remaining)
            )
            for r in self.db.execute(backfill_stmt).scalars().all():
                matched_ids.add(r.id)
                recommended.append(self._orm_to_resource(r))

        return recommended

    def seed_default_learning_resources(self) -> int:
        existing_count = self.db.execute(select(func.count(LearningResourceORM.id))).scalar() or 0
        if existing_count > 0:
            return 0

        seed_data: list[dict] = [
            # Commerce & Bookkeeping
            {
                "title": "Double Entry Bookkeeping & Ledgers in Sinhala",
                "url": "https://www.youtube.com/results?search_query=double+entry+bookkeeping+sinhala",
                "resource_type": "video",
                "language": "si",
                "summary": "ප්‍රායෝගික ගිණුම්කරණය, ද්විත්ව සටහන් මූලධර්ම සහ ලෙජර් සටහන් පියවරෙන් පියවර තේරුම් ගන්න.",
                "skill_target": "Basic Arithmetic, Bookkeeping",
                "duration_or_pages": "12 min video",
                "source_platform": "YouTube · Education Sri Lanka",
                "difficulty": "beginner",
            },
            {
                "title": "G.C.E. A/L & NVQ Level 4 Bookkeeping Reference Guide (PDF)",
                "url": "https://www.treasury.gov.lk/",
                "resource_type": "pdf",
                "language": "si",
                "summary": "මුදල් පොත, බැංකු සැසඳුම් සහ ශේෂ පත්‍ර සටහන් සඳහා සම්පූර්ණ ප්‍රායෝගික අත්පොත.",
                "skill_target": "Financial Reporting, Bookkeeping",
                "duration_or_pages": "8 pages PDF",
                "source_platform": "TVEC Sri Lanka Official Syllabus",
                "difficulty": "beginner",
            },
            {
                "title": "Bank Reconciliation & Cash Flow Management Practice",
                "url": "https://www.khanacademy.org/economics-finance-domain/core-finance/accounting-and-financial-statements",
                "resource_type": "lesson",
                "language": "en",
                "summary": "Master bank reconciliation statements, unpresented cheques, and internal financial controls with interactive exercises.",
                "skill_target": "Bank Reconciliation, Bookkeeping",
                "duration_or_pages": "15 min interactive",
                "source_platform": "Khan Academy Financial Accounting",
                "difficulty": "intermediate",
            },
            {
                "title": "கணக்கியல் அடிப்படைகள் (Accounting Fundamentals in Tamil)",
                "url": "https://www.youtube.com/results?search_query=accounting+basics+tamil",
                "resource_type": "video",
                "language": "ta",
                "summary": "இரட்டைப் பதிவு கணக்கியல் விதிகள் மற்றும் நாளேடு பதிவுகள் பற்றிய விரிவான எளிய வழிகாட்டி.",
                "skill_target": "Basic Arithmetic, Bookkeeping",
                "duration_or_pages": "14 min video",
                "source_platform": "YouTube · Tamil Edu Hub",
                "difficulty": "beginner",
            },
            # Software Development & Python
            {
                "title": "Python Programming Practical Crash Course in Sinhala",
                "url": "https://www.youtube.com/results?search_query=python+programming+sinhala+tutorial",
                "resource_type": "video",
                "language": "si",
                "summary": "Python විචල්‍යයන්, කොන්දේසි, ලූප සහ ශ්‍රිත මුල සිට ප්‍රායෝගික උදාහරණ සමඟින් ඉගෙනගන්න.",
                "skill_target": "Python, Programming Basics",
                "duration_or_pages": "25 min video",
                "source_platform": "YouTube · Sri Lankan Tech Community",
                "difficulty": "beginner",
            },
            {
                "title": "Web Development & Fast API Backend Cheat-Sheet (PDF)",
                "url": "https://fastapi.tiangolo.com/tutorial/",
                "resource_type": "pdf",
                "language": "en",
                "summary": "Quick-reference guide covering REST API endpoints, Pydantic data schemas, HTTP request status codes, and JSON responses.",
                "skill_target": "FastAPI, REST APIs, Python",
                "duration_or_pages": "6 pages PDF",
                "source_platform": "FastAPI & Python Docs",
                "difficulty": "intermediate",
            },
            {
                "title": "SQL & Relational Database Essentials Interactive Walkthrough",
                "url": "https://www.w3schools.com/sql/",
                "resource_type": "lesson",
                "language": "en",
                "summary": "Interactive query practice covering SELECT, WHERE, JOINs, GROUP BY, and indexing for fast performance.",
                "skill_target": "SQL, PostgreSQL, Database Management",
                "duration_or_pages": "20 min interactive",
                "source_platform": "W3Schools SQL Practice Lab",
                "difficulty": "beginner",
            },
            {
                "title": "பைதான் அடிப்படைகள் (Python Programming in Tamil)",
                "url": "https://www.youtube.com/results?search_query=python+programming+tamil",
                "resource_type": "video",
                "language": "ta",
                "summary": "நிரலாக்கத்தின் அடிப்படைக் கருத்துக்கள், மாறிகள் மற்றும் நிபந்தனை அறிக்கைகள் பற்றிய செய்முறை பயிற்சி.",
                "skill_target": "Python, Coding Fundamentals",
                "duration_or_pages": "18 min video",
                "source_platform": "YouTube · Tamil Tech Tutorials",
                "difficulty": "beginner",
            },
            # Excel / Data Analysis
            {
                "title": "Mastering Excel Formulas: VLOOKUP, XLOOKUP & Pivot Tables",
                "url": "https://support.microsoft.com/en-us/excel",
                "resource_type": "video",
                "language": "en",
                "summary": "Step-by-step walkthrough of high-demand spreadsheet functions for junior financial and data entry roles.",
                "skill_target": "Data Entry, Spreadsheets, Microsoft Excel",
                "duration_or_pages": "16 min video",
                "source_platform": "Microsoft Learning Network",
                "difficulty": "beginner",
            },
            {
                "title": "Data Analysis & Business Reporting Handbook (PDF)",
                "url": "https://www.coursera.org/",
                "resource_type": "pdf",
                "language": "en",
                "summary": "Learn KPI formulation, automated data cleaning, and executive dashboard preparation.",
                "skill_target": "Data Analysis, Business Administration",
                "duration_or_pages": "10 pages PDF",
                "source_platform": "Open University Sri Lanka / Coursera Guide",
                "difficulty": "intermediate",
            },
            # Business English & Professional Communication
            {
                "title": "Professional Email Writing & Workplace Communication Guide",
                "url": "https://learnenglish.britishcouncil.org/business-english",
                "resource_type": "pdf",
                "language": "en",
                "summary": "Templates and phraseology for client emails, formal reports, meeting minutes, and professional stakeholder follow-ups.",
                "skill_target": "Business English, Professional Communication",
                "duration_or_pages": "5 pages PDF",
                "source_platform": "British Council Business English",
                "difficulty": "beginner",
            },
            {
                "title": "Customer Service & Communication for Remote Support Roles",
                "url": "https://www.youtube.com/results?search_query=customer+service+skills+training",
                "resource_type": "video",
                "language": "en",
                "summary": "Key principles of active listening, de-escalation techniques, and clear messaging for remote assistance jobs.",
                "skill_target": "Customer Service, Communication",
                "duration_or_pages": "10 min video",
                "source_platform": "Customer Support Academy",
                "difficulty": "beginner",
            },
        ]

        inserted = 0
        for item in seed_data:
            orm = LearningResourceORM(
                title=item["title"],
                url=item["url"],
                resource_type=item["resource_type"],
                language=item["language"],
                summary=item["summary"],
                skill_target=item["skill_target"],
                duration_or_pages=item["duration_or_pages"],
                source_platform=item["source_platform"],
                difficulty=item["difficulty"],
            )
            self.db.add(orm)
            inserted += 1

        self.db.commit()
        return inserted

    def toggle_resource_completion(
        self,
        *,
        profile_id: str,
        resource_id: str,
        completed: Optional[bool] = None,
    ) -> bool:
        stmt = (
            select(UserResourceProgressORM)
            .where(
                UserResourceProgressORM.profile_id == profile_id,
                UserResourceProgressORM.resource_id == resource_id,
            )
        )
        existing = self.db.execute(stmt).scalars().first()
        if existing:
            if completed is None:
                existing.completed = not existing.completed
            else:
                existing.completed = completed
            existing.completed_at = datetime.now(timezone.utc)
            self.db.commit()
            return existing.completed
        else:
            new_state = True if completed is None else completed
            orm = UserResourceProgressORM(
                profile_id=profile_id,
                resource_id=resource_id,
                completed=new_state,
                completed_at=datetime.now(timezone.utc),
            )
            self.db.add(orm)
            self.db.commit()
            return new_state

    def get_completed_resource_ids(self, profile_id: str) -> list[str]:
        stmt = (
            select(UserResourceProgressORM.resource_id)
            .where(
                UserResourceProgressORM.profile_id == profile_id,
                UserResourceProgressORM.completed == True,
            )
        )
        return list(self.db.execute(stmt).scalars().all())
