"""Tests for Agent 4 (CareerProgressionAgent) LIVE_AI enrichment and DEGRADED/OFFLINE_DEMO fallback."""

from __future__ import annotations

import asyncio
import json
from datetime import datetime, timezone

import httpx

from app.agents.career_agent import CareerProgressionAgent
from app.models.schemas import (
    CompletedMissionSummary,
    DeviceType,
    EducationLevel,
    InternetAvailability,
    Language,
    MissionDifficulty,
    OperatingMode,
    OpportunityRecord,
    ProfileRead,
    SkillPassportRead,
    SourceStatus,
    SourceType,
)
from app.services.llm_client import LLMClient


def _sample_profile() -> ProfileRead:
    now = datetime.now(timezone.utc)
    return ProfileRead(
        id="prof-test-1",
        display_name="Kasun",
        education_level=EducationLevel.UNDERGRADUATE,
        al_stream="Physical Science",
        age_group="21-24",
        district="Kandy",
        preferred_language=Language.EN,
        available_device=DeviceType.LAPTOP,
        internet_availability=InternetAvailability.RELIABLE_BROADBAND,
        weekly_hours=10,
        existing_skills=["Python", "SQL"],
        career_interests=["Data Analytics"],
        career_goal="Land a Data Analyst internship",
        created_at=now,
        updated_at=now,
    )


def _sample_passport(profile: ProfileRead) -> SkillPassportRead:
    now = datetime.now(timezone.utc)
    return SkillPassportRead(
        profile_id=profile.id,
        display_name=profile.display_name,
        education_level=profile.education_level,
        district=profile.district,
        career_goal=profile.career_goal,
        completed_missions=[
            CompletedMissionSummary(
                mission_id="m-1",
                title="Retail POS Data Cleaning",
                difficulty=MissionDifficulty.APPLIED,
                is_remedial=False,
                score=92,
                passed=True,
                completed_at=now,
            )
        ],
        demonstrated_skills=["Data Cleaning", "Retail KPI Calculation"],
        skills_needing_improvement=["Executive Reporting"],
        evidence_records=[],
        portfolio_summary="Completed 1 mission.",
    )


def _sample_opportunities() -> list[OpportunityRecord]:
    now = datetime.now(timezone.utc)
    return [
        OpportunityRecord(
            id="opp-1",
            title="Retail Data Analyst Intern",
            organization="Sample Retail LK",
            category="Data Analytics",
            district_or_remote="Kandy / Hybrid",
            education_requirements=["Undergraduate"],
            required_skills=["Python", "SQL", "Data Cleaning"],
            eligibility_constraints=[],
            description="Analyze POS datasets and build KPI summaries.",
            source_url=None,
            source_type=SourceType.LOCAL_DATASET,
            source_status=SourceStatus.SAMPLE,
            retrieved_at=now,
        )
    ]


def test_career_agent_offline_demo_deterministic():
    profile = _sample_profile()
    passport = _sample_passport(profile)
    opps = _sample_opportunities()

    agent = CareerProgressionAgent(LLMClient())
    result = asyncio.run(
        agent.recommend(
            profile=profile,
            passport=passport,
            opportunities=opps,
            requested_mode=OperatingMode.OFFLINE_DEMO,
        )
    )
    assert result.operating_mode == OperatingMode.OFFLINE_DEMO
    assert result.demonstrated_skills == ["Data Cleaning", "Retail KPI Calculation"]
    assert len(result.recommended_next_steps) >= 2
    assert len(result.recommended_opportunities) == 1
    assert "guarantee" in result.disclaimer.lower()


def test_career_agent_live_ai_enrichment(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setenv("OPERATING_MODE", "LIVE_AI")

    llm_payload = {
        "learning_readiness": "Developing — strong SQL/Python foundation; build an executive reporting sample next.",
        "career_preparation_summary": "You demonstrated Data Cleaning and Retail KPI Calculation. Focus on summarizing insights clearly for store managers.",
        "recommended_next_steps": [
            {
                "title": "Write a 1-Page Executive KPI Brief",
                "category": "portfolio",
                "description": "Summarize your POS cleaning results into 3 clear business recommendations.",
                "priority": "high",
            }
        ],
        "recommended_education_pathways": ["BSc IT Industrial Training Track"],
        "alternative_pathways": ["Junior BI Support Intern"],
    }

    def handler(_request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={
                "candidates": [
                    {"content": {"parts": [{"text": json.dumps(llm_payload)}]}}
                ]
            },
        )

    profile = _sample_profile()
    passport = _sample_passport(profile)
    opps = _sample_opportunities()

    agent = CareerProgressionAgent(LLMClient(transport=httpx.MockTransport(handler)))
    result = asyncio.run(
        agent.recommend(
            profile=profile,
            passport=passport,
            opportunities=opps,
            requested_mode=OperatingMode.LIVE_AI,
        )
    )
    assert result.operating_mode == OperatingMode.LIVE_AI
    assert result.learning_readiness == llm_payload["learning_readiness"]
    assert result.recommended_next_steps[0].title == "Write a 1-Page Executive KPI Brief"
    assert result.recommended_opportunities == opps


def test_career_agent_live_ai_failure_falls_back_to_degraded(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setenv("OPERATING_MODE", "LIVE_AI")
    monkeypatch.setenv("LLM_MAX_RETRIES", "0")

    def handler(_request: httpx.Request) -> httpx.Response:
        return httpx.Response(503, text="service unavailable")

    profile = _sample_profile()
    passport = _sample_passport(profile)
    opps = _sample_opportunities()

    agent = CareerProgressionAgent(LLMClient(transport=httpx.MockTransport(handler)))
    result = asyncio.run(
        agent.recommend(
            profile=profile,
            passport=passport,
            opportunities=opps,
            requested_mode=OperatingMode.LIVE_AI,
        )
    )
    assert result.operating_mode == OperatingMode.DEGRADED
    assert len(result.recommended_next_steps) >= 2
    assert len(result.recommended_education_pathways) >= 1
    assert result.recommended_opportunities == opps
