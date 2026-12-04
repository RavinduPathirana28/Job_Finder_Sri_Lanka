"""
SkillBridge Lanka AI — P0 Vertical Slice Integration Tests

Covers:
  - Health endpoint & default offline mode
  - Demo A (Matara A/L Commerce, Sinhala, Smartphone): onboarding -> analysis -> mission ->
    weak submission -> NEEDS_PRACTICE + remedial follow-up -> remedial pass -> Skill Passport
  - Demo B (Kandy IT Undergrad, English, Laptop): onboarding -> pasted JD -> analysis ->
    applied mission -> pass -> Skill Passport + Career Progression
  - Workflow events recording real agent execution
  - Invalid / private URL rejection (SSRF guard)
  - Crawler disabled by default (403)
  - Profile cascade deletion
"""

from __future__ import annotations

import os
from pathlib import Path

try:
    import pytest
except ImportError:
    pytest = None  # type: ignore[assignment]

from fastapi.testclient import TestClient

# Use isolated test SQLite DB
os.environ["DATABASE_URL"] = "sqlite:///./test_skillbridge_p0.db"
os.environ["OPERATING_MODE"] = "OFFLINE_DEMO"
os.environ["ENABLE_CRAWLER"] = "false"

from app.main import app  # noqa: E402


if pytest is not None:
    @pytest.fixture(scope="module")
    def client():
        test_db = Path("test_skillbridge_p0.db")
        if test_db.exists():
            try:
                test_db.unlink()
            except PermissionError:
                pass
        with TestClient(app) as c:
            yield c
        if test_db.exists():
            try:
                test_db.unlink()
            except PermissionError:
                pass


def test_health_and_seeded_opportunities(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["operating_mode"] in ("OFFLINE_DEMO", "LIVE_AI")
    assert body["crawler_enabled"] is False

    opps = client.get("/api/opportunities").json()
    assert opps["total"] >= 5
    assert any(o["source_status"] == "SAMPLE" for o in opps["items"])


def test_demo_a_school_leaver_adaptive_remedial_loop(client: TestClient):
    # 1. Create Demo A profile
    p_res = client.post(
        "/api/profiles",
        json={
            "display_name": "Nimali",
            "education_level": "school_leaver",
            "al_stream": "Commerce",
            "age_group": "18-20",
            "district": "Matara",
            "preferred_language": "si",
            "available_device": "smartphone",
            "internet_availability": "mobile_data_limited",
            "weekly_hours": 6,
            "existing_skills": ["Basic Arithmetic"],
            "career_interests": ["Business Administration", "Bookkeeping"],
            "career_goal": "Learn practical bookkeeping for local shops",
        },
    )
    assert p_res.status_code == 201
    profile_id = p_res.json()["id"]

    # 2. Agent 1: Opportunity analysis
    a_res = client.post(
        "/api/opportunities/analyze",
        json={"profile_id": profile_id, "operating_mode": "OFFLINE_DEMO"},
    )
    assert a_res.status_code == 200
    analysis = a_res.json()
    workflow_id = analysis["workflow_id"]
    assert len(analysis["skill_gaps"]) >= 1
    assert len(analysis["career_pathways"]) >= 1

    # 3. Agent 2: Generate beginner Sinhala bookkeeping mission
    m_res = client.post(
        "/api/missions/generate",
        json={
            "profile_id": profile_id,
            "workflow_id": workflow_id,
            "target_skills": analysis["skill_gaps"],
            "operating_mode": "OFFLINE_DEMO",
        },
    )
    assert m_res.status_code == 201
    mission = m_res.json()
    assert mission["language"] == "si"
    assert mission["is_remedial"] is False

    # 4. Submit WEAK answers -> Agent 3 flags NEEDS_PRACTICE -> Agent 2 generates remedial mission
    sub_weak = client.post(
        f"/api/missions/{mission['id']}/submit",
        json={
            "profile_id": profile_id,
            "answers": {
                "q1_total_income": "21000",
                "q2_stock_vs_operating": "Stock Purchase (තොග වියදම)",
                "q3_net_cash": "5000",
            },
            "written_response": "Tried adding sales and subtracting expenses.",
        },
    )
    assert sub_weak.status_code == 200
    weak_body = sub_weak.json()
    assert weak_body["workflow_status"] == "NEEDS_PRACTICE"
    assert weak_body["evaluation"]["passed"] is False
    assert weak_body["evaluation"]["recommendation"] == "RETRY_WITH_REMEDIAL"
    assert weak_body["remedial_mission"] is not None
    remedial = weak_body["remedial_mission"]
    assert remedial["is_remedial"] is True
    assert remedial["parent_mission_id"] == mission["id"]

    # 5. Complete remedial mission correctly -> Agent 3 passes -> Agent 4 updates career progression
    sub_pass = client.post(
        f"/api/missions/{remedial['id']}/submit",
        json={
            "profile_id": profile_id,
            "answers": {
                "r1_sugar_stock": "Stock Purchase (තොග වියදම)",
                "r2_water_bill": "Operating Expense (මෙහෙයුම් වියදම)",
            },
            "written_response": "Sugar is bought for resale (stock), while water bill is a monthly operating utility expense.",
        },
    )
    assert sub_pass.status_code == 200
    pass_body = sub_pass.json()
    assert pass_body["workflow_status"] == "COMPLETED"
    assert pass_body["evaluation"]["passed"] is True
    assert pass_body["career_progression"] is not None
    assert len(pass_body["career_progression"]["recommended_education_pathways"]) >= 1

    # 6. Verify persistent Skill Passport & real Workflow Events
    passport = client.get(f"/api/passport/{profile_id}").json()
    assert len(passport["completed_missions"]) == 2
    assert "Expense Categorization" in passport["demonstrated_skills"]

    events = client.get(f"/api/workflows/{workflow_id}/events").json()
    assert events["current_state"] == "COMPLETED"
    agent_names = {e["agent_name"] for e in events["events"]}
    assert {
        "OpportunityIntelligenceAgent",
        "AdaptiveLearningAgent",
        "ProofOfSkillAgent",
        "CareerProgressionAgent",
    }.issubset(agent_names)

    # 7. Delete profile & verify cascade cleanup
    del_res = client.delete(f"/api/profiles/{profile_id}")
    assert del_res.status_code == 200
    assert client.get(f"/api/profiles/{profile_id}").status_code == 404
    assert client.get(f"/api/passport/{profile_id}").status_code == 404


def test_demo_b_university_student_pasted_jd_flow(client: TestClient):
    p_res = client.post(
        "/api/profiles",
        json={
            "display_name": "Kasun",
            "education_level": "undergraduate",
            "al_stream": "Physical Science",
            "age_group": "21-24",
            "district": "Kandy",
            "preferred_language": "en",
            "available_device": "laptop",
            "internet_availability": "reliable_broadband",
            "weekly_hours": 10,
            "existing_skills": ["Python", "SQL"],
            "career_interests": ["Data Analytics"],
            "career_goal": "Land a Data Analyst internship",
        },
    )
    assert p_res.status_code == 201
    profile_id = p_res.json()["id"]

    pasted_jd = (
        "Retail Data Analyst Intern (Colombo / Hybrid). Seeking an IT undergraduate "
        "with Python and SQL to clean supermarket POS CSV files, compute basket KPIs, "
        "and present an executive summary for store managers."
    )
    a_res = client.post(
        "/api/opportunities/analyze",
        json={
            "profile_id": profile_id,
            "pasted_job_description": pasted_jd,
            "operating_mode": "OFFLINE_DEMO",
        },
    )
    assert a_res.status_code == 200
    analysis = a_res.json()
    assert analysis["matched_opportunities"][0]["source_status"] == "USER_PROVIDED"
    assert "Data Cleaning" in analysis["skill_gaps"]

    m_res = client.post(
        "/api/missions/generate",
        json={
            "profile_id": profile_id,
            "workflow_id": analysis["workflow_id"],
            "opportunity_id": analysis["matched_opportunities"][0]["id"],
            "target_skills": analysis["skill_gaps"],
        },
    )
    assert m_res.status_code == 201
    mission = m_res.json()
    assert mission["difficulty"] == "applied"

    sub = client.post(
        f"/api/missions/{mission['id']}/submit",
        json={
            "profile_id": profile_id,
            "answers": {
                "b1_clean_revenue": "12000",
                "b2_abv": "4000",
                "b3_wow_growth": "20",
            },
            "written_response": "Used SQL DISTINCT and WHERE amount IS NOT NULL to drop T3 and T5. Revenue grew 20% WoW with LKR 4,000 average basket value.",
        },
    )
    assert sub.status_code == 200
    body = sub.json()
    assert body["evaluation"]["passed"] is True
    assert body["evaluation"]["overall_score"] >= 90
    assert body["career_progression"] is not None

    prog = client.get(f"/api/progress/{profile_id}")
    assert prog.status_code == 200
    assert "Data Cleaning" in prog.json()["demonstrated_skills"]


def test_security_guards_url_and_crawler(client: TestClient):
    # Private / HTTP URLs rejected
    assert client.post("/api/opportunities/import-url", json={"url": "http://example.com"}).status_code == 400
    assert client.post("/api/opportunities/import-url", json={"url": "https://127.0.0.1/admin"}).status_code == 400
    assert client.post("/api/opportunities/import-url", json={"url": "https://localhost:8000"}).status_code == 400

    # Crawler disabled by default
    assert client.post("/api/admin/crawler/run").status_code == 403


async def _run_async_suite() -> None:
    import httpx
    from app.main import _seed_local_opportunities
    from app.models.database import init_db

    test_db = Path("test_skillbridge_p0.db")
    if test_db.exists():
        test_db.unlink()
    init_db()
    await _seed_local_opportunities()

    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as c:
        # 1. Health & seeded opportunities
        r = await c.get("/api/health")
        assert r.status_code == 200 and r.json()["status"] == "ok"
        opps = (await c.get("/api/opportunities")).json()
        assert opps["total"] >= 5
        assert all(o["source_status"] == "SAMPLE" for o in opps["items"])

        # 2. Demo A: Matara A/L Commerce (Sinhala, Smartphone) + adaptive remedial loop
        prof = (
            await c.post(
                "/api/profiles",
                json={
                    "display_name": "Nimali",
                    "education_level": "school_leaver",
                    "al_stream": "Commerce",
                    "district": "Matara",
                    "preferred_language": "si",
                    "available_device": "smartphone",
                    "internet_availability": "mobile_data_limited",
                    "weekly_hours": 6,
                    "existing_skills": ["Basic Arithmetic"],
                    "career_interests": ["Business Administration", "Bookkeeping"],
                    "career_goal": "Learn practical bookkeeping for local shops",
                },
            )
        ).json()
        pid = prof["id"]
        ana = (await c.post("/api/opportunities/analyze", json={"profile_id": pid})).json()
        mis = (
            await c.post(
                "/api/missions/generate",
                json={
                    "profile_id": pid,
                    "workflow_id": ana["workflow_id"],
                    "target_skills": ana["skill_gaps"],
                },
            )
        ).json()
        assert mis["language"] == "si" and mis["is_remedial"] is False

        weak = (
            await c.post(
                f"/api/missions/{mis['id']}/submit",
                json={
                    "profile_id": pid,
                    "answers": {
                        "q1_total_income": "21000",
                        "q2_stock_vs_operating": "Stock Purchase (තොග වියදම)",
                        "q3_net_cash": "5000",
                    },
                    "written_response": "Tried adding sales and subtracting expenses.",
                },
            )
        ).json()
        assert weak["workflow_status"] == "NEEDS_PRACTICE"
        assert weak["remedial_mission"] is not None
        rem = weak["remedial_mission"]
        assert rem["is_remedial"] is True

        passed = (
            await c.post(
                f"/api/missions/{rem['id']}/submit",
                json={
                    "profile_id": pid,
                    "answers": {
                        "r1_sugar_stock": "Stock Purchase (තොග වියදම)",
                        "r2_water_bill": "Operating Expense (මෙහෙයුම් වියදම)",
                    },
                    "written_response": "Sugar is stock for resale; water bill is an operating utility expense.",
                },
            )
        ).json()
        assert passed["workflow_status"] == "COMPLETED"
        assert passed["evaluation"]["passed"] is True
        assert passed["career_progression"] is not None

        pp = (await c.get(f"/api/passport/{pid}")).json()
        assert len(pp["completed_missions"]) == 2
        assert "Expense Categorization" in pp["demonstrated_skills"]

        ev = (await c.get(f"/api/workflows/{ana['workflow_id']}/events")).json()
        assert ev["current_state"] == "COMPLETED"
        agents = {e["agent_name"] for e in ev["events"]}
        assert {
            "OpportunityIntelligenceAgent",
            "AdaptiveLearningAgent",
            "ProofOfSkillAgent",
            "CareerProgressionAgent",
        }.issubset(agents)

        assert (await c.delete(f"/api/profiles/{pid}")).status_code == 200
        assert (await c.get(f"/api/profiles/{pid}")).status_code == 404

        # 3. Demo B: Kandy IT Undergrad (English, Laptop) + pasted JD
        prof_b = (
            await c.post(
                "/api/profiles",
                json={
                    "display_name": "Kasun",
                    "education_level": "undergraduate",
                    "district": "Kandy",
                    "preferred_language": "en",
                    "available_device": "laptop",
                    "internet_availability": "reliable_broadband",
                    "weekly_hours": 10,
                    "existing_skills": ["Python", "SQL"],
                    "career_interests": ["Data Analytics"],
                    "career_goal": "Data Analyst internship",
                },
            )
        ).json()
        ana_b = (
            await c.post(
                "/api/opportunities/analyze",
                json={
                    "profile_id": prof_b["id"],
                    "pasted_job_description": (
                        "Retail Data Analyst Intern (Colombo / Hybrid). Clean supermarket POS CSV "
                        "exports, calculate basket KPIs, and write manager summary."
                    ),
                },
            )
        ).json()
        assert ana_b["matched_opportunities"][0]["source_status"] == "USER_PROVIDED"
        mis_b = (
            await c.post(
                "/api/missions/generate",
                json={
                    "profile_id": prof_b["id"],
                    "workflow_id": ana_b["workflow_id"],
                    "target_skills": ana_b["skill_gaps"],
                },
            )
        ).json()
        sub_b = (
            await c.post(
                f"/api/missions/{mis_b['id']}/submit",
                json={
                    "profile_id": prof_b["id"],
                    "answers": {
                        "b1_clean_revenue": "12000",
                        "b2_abv": "4000",
                        "b3_wow_growth": "20",
                    },
                    "written_response": "Removed duplicate T3 and NULL T5 with SQL DISTINCT and WHERE amount IS NOT NULL.",
                },
            )
        ).json()
        assert sub_b["evaluation"]["passed"] is True
        assert sub_b["evaluation"]["overall_score"] >= 90
        assert sub_b["career_progression"] is not None

        # 4. Security guards
        assert (await c.post("/api/opportunities/import-url", json={"url": "http://example.com"})).status_code == 400
        assert (await c.post("/api/opportunities/import-url", json={"url": "https://127.0.0.1/admin"})).status_code == 400
        assert (await c.post("/api/admin/crawler/run")).status_code == 403

    print("ALL P0 BACKEND INTEGRATION TESTS PASSED!")


if __name__ == "__main__":
    import asyncio
    import sys

    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    asyncio.run(_run_async_suite())
