"""Repository-level tests: persistence, skill passport, duplicate detection, profile deletion, career agent."""

from __future__ import annotations

import asyncio
import json
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.agents.career_agent import CareerProgressionAgent
from app.agents.proof_agent import ProofOfSkillAgent
from app.database.repository import Repository
from app.models.schemas import (
    CareerProgressResponse,
    OperatingMode,
    OpportunityRecord,
    SourceStatus,
    SourceType,
    SubmissionCreate,
)
from app.services.llm_client import LLMClient

DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "opportunities.json"
CORRECT = {"q1_income": "12000", "q2_type": "Stock Purchase", "q3_net": "5000"}
GOOD_TEXT = "Sugar is stock for resale, while the water bill is an operating utility expense."


def run(coro):
    return asyncio.run(coro)


def _opp(opp_id: str, url: str | None, title: str = "Data Analyst Intern") -> OpportunityRecord:
    return OpportunityRecord(
        id=opp_id,
        title=title,
        organization=None,
        category="Internship",
        district_or_remote="Colombo",
        required_skills=["Python"],
        description="Sample description text for testing.",
        source_url=url,
        source_type=SourceType.PUBLIC_URL,
        source_status=SourceStatus.FETCHED_UNVERIFIED,
        retrieved_at=datetime.now(timezone.utc),
    )


def _seed_passed_attempt(repo: Repository, profile_create, mission_factory):
    """Profile -> mission -> submission -> evaluation -> evidence (passing attempt)."""
    profile = repo.create_profile(profile_create)
    mission = repo.save_mission(mission_factory(profile.id))
    sub = repo.create_submission(
        mission_id=mission.id,
        profile_id=profile.id,
        answers=CORRECT,
        written_response=GOOD_TEXT,
    )
    evaluation, evidence = run(
        ProofOfSkillAgent(LLMClient()).evaluate(
            mission=mission,
            submission_id=sub.id,
            submission=SubmissionCreate(
                profile_id=profile.id, answers=CORRECT, written_response=GOOD_TEXT
            ),
            requested_mode=OperatingMode.OFFLINE_DEMO,
        )
    )
    repo.save_evaluation(evaluation, profile_id=profile.id)
    repo.save_skill_evidence(evidence, profile_id=profile.id)
    return profile, mission, evaluation


def test_profile_creation_roundtrip(repo_factory, profile_create):
    repo, _ = repo_factory()
    created = repo.create_profile(profile_create)
    fetched = repo.get_profile(created.id)
    assert fetched is not None
    assert fetched.display_name == "Test Learner"
    assert fetched.district == "Galle"
    assert fetched.existing_skills == ["Basic Arithmetic"]


def test_skill_passport_and_persistence_across_sessions(repo_factory, profile_create, mission_factory):
    repo, engine = repo_factory("persist.db")
    profile, mission, evaluation = _seed_passed_attempt(repo, profile_create, mission_factory)

    # Simulate an app restart: brand-new engine + session on the same SQLite file.
    engine2 = create_engine(engine.url)
    try:
        with Session(engine2) as session2:
            passport = Repository(session2).build_skill_passport(profile.id)
    finally:
        engine2.dispose()

    assert passport is not None
    assert passport.display_name == "Test Learner"
    assert len(passport.completed_missions) == 1
    assert passport.completed_missions[0].passed is True
    assert set(passport.demonstrated_skills) == set(mission.target_skills)
    assert passport.skills_needing_improvement == []
    assert len(passport.evidence_records) == len(mission.target_skills)
    assert "not an accredited" in passport.disclaimer


def test_duplicate_opportunity_urls_are_deduplicated(repo_factory):
    repo, _ = repo_factory()
    repo.upsert_opportunity(_opp("opp-a", "https://example.lk/jobs/1"))
    # same URL, different id and different letter case -> updates, does not duplicate
    repo.upsert_opportunity(_opp("opp-b", "https://EXAMPLE.lk/jobs/1", title="Data Analyst Intern v2"))
    items = repo.list_opportunities()
    assert len(items) == 1
    assert items[0].title == "Data Analyst Intern v2"
    # a genuinely different URL is a new record
    repo.upsert_opportunity(_opp("opp-c", "https://example.lk/jobs/2"))
    assert len(repo.list_opportunities()) == 2


def test_profile_deletion_removes_learning_records(repo_factory, profile_create, mission_factory):
    repo, _ = repo_factory()
    profile, _, _ = _seed_passed_attempt(repo, profile_create, mission_factory)
    assert repo.build_skill_passport(profile.id) is not None

    assert repo.delete_profile(profile.id) is True
    assert repo.get_profile(profile.id) is None
    assert repo.build_skill_passport(profile.id) is None
    assert repo.list_missions_for_profile(profile.id) == []
    assert repo.delete_profile(profile.id) is False  # already gone


def test_career_progression_is_guidance_not_a_guarantee(repo_factory, profile_create, mission_factory):
    repo, _ = repo_factory()
    for item in json.loads(DATA_FILE.read_text(encoding="utf-8")):
        repo.upsert_opportunity(OpportunityRecord.model_validate(item))

    profile, _, _ = _seed_passed_attempt(repo, profile_create, mission_factory)
    passport = repo.build_skill_passport(profile.id)

    result = run(
        CareerProgressionAgent(LLMClient()).recommend(
            profile=profile,
            passport=passport,
            opportunities=repo.list_opportunities(),
            requested_mode=OperatingMode.OFFLINE_DEMO,
        )
    )
    assert isinstance(result, CareerProgressResponse)
    assert len(result.recommended_next_steps) >= 1
    assert "guarantee" in result.disclaimer.lower()
    # only SAMPLE records are in the database, so nothing may be presented as verified
    assert all(o.source_status == SourceStatus.SAMPLE for o in result.recommended_opportunities)