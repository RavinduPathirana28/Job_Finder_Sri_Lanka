"""Section 21 API-level tests: profile creation, analysis, missions, adaptive loop, career, error handling."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.main import app

DEMO_A = {
    "display_name": "Sec21 Nimali",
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
}

DEMO_B = {
    "display_name": "Sec21 Kasun",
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
}

PASTED_JD = (
    "Retail Data Analyst Intern (Colombo / Hybrid). Seeking an IT undergraduate "
    "with Python and SQL to clean supermarket POS CSV files, compute basket KPIs, "
    "and present an executive summary for store managers."
)


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def _create_profile(client: TestClient, payload: dict) -> str:
    res = client.post("/api/profiles", json=payload)
    assert res.status_code == 201, res.text
    return res.json()["id"]


def test_profile_creation_and_validation(client):
    pid = _create_profile(client, DEMO_A)
    got = client.get(f"/api/profiles/{pid}")
    assert got.status_code == 200
    assert got.json()["district"] == "Matara"
    assert got.json()["preferred_language"] == "si"

    assert client.post("/api/profiles", json={"display_name": ""}).status_code == 422
    assert client.post("/api/profiles", json={**DEMO_A, "weekly_hours": 0}).status_code == 422
    client.delete(f"/api/profiles/{pid}")


def test_demo_a_analysis_mission_and_adaptive_remedial_loop(client):
    pid = _create_profile(client, DEMO_A)

    analysis = client.post(
        "/api/opportunities/analyze",
        json={"profile_id": pid, "operating_mode": "OFFLINE_DEMO"},
    ).json()
    assert analysis["career_pathways"]
    assert analysis["skill_gaps"]
    assert analysis["confidence_limitations"]

    mission = client.post(
        "/api/missions/generate",
        json={
            "profile_id": pid,
            "workflow_id": analysis["workflow_id"],
            "target_skills": analysis["skill_gaps"],
            "operating_mode": "OFFLINE_DEMO",
        },
    ).json()
    assert mission["language"] == "si"
    assert mission["practice_material"]
    assert mission["rubric"]

    weak = client.post(
        f"/api/missions/{mission['id']}/submit",
        json={
            "profile_id": pid,
            "answers": {
                "q1_total_income": "21000",
                "q2_stock_vs_operating": "Stock Purchase (තොග වියදම)",
                "q3_net_cash": "5000",
            },
            "written_response": "Tried adding sales and subtracting expenses.",
        },
    ).json()
    assert weak["workflow_status"] == "NEEDS_PRACTICE"
    assert weak["evaluation"]["recommendation"] == "RETRY_WITH_REMEDIAL"
    assert "not an accredited" in weak["evaluation"]["disclaimer"]
    assert weak["remedial_mission"]["is_remedial"] is True
    assert weak["remedial_mission"]["parent_mission_id"] == mission["id"]
    client.delete(f"/api/profiles/{pid}")


def test_demo_b_pasted_jd_career_progression(client):
    pid = _create_profile(client, DEMO_B)

    analysis = client.post(
        "/api/opportunities/analyze",
        json={"profile_id": pid, "pasted_job_description": PASTED_JD, "operating_mode": "OFFLINE_DEMO"},
    ).json()
    assert analysis["required_skills"]
    assert analysis["matched_opportunities"][0]["source_status"] == "USER_PROVIDED"

    mission = client.post(
        "/api/missions/generate",
        json={
            "profile_id": pid,
            "workflow_id": analysis["workflow_id"],
            "opportunity_id": analysis["matched_opportunities"][0]["id"],
            "target_skills": analysis["skill_gaps"],
            "operating_mode": "OFFLINE_DEMO",
        },
    ).json()

    body = client.post(
        f"/api/missions/{mission['id']}/submit",
        json={
            "profile_id": pid,
            "answers": {"b1_clean_revenue": "12000", "b2_abv": "4000", "b3_wow_growth": "20"},
            "written_response": "Used SQL DISTINCT and WHERE amount IS NOT NULL to drop T3 and T5. Revenue grew 20% WoW.",
        },
    ).json()
    assert body["evaluation"]["passed"] is True
    assert body["career_progression"] is not None

    progress = client.get(f"/api/progress/{pid}")
    assert progress.status_code == 200
    assert "guarantee" in progress.json()["disclaimer"].lower()
    assert progress.json()["demonstrated_skills"]

    passport = client.get(f"/api/passport/{pid}").json()
    assert passport["completed_missions"]
    assert "not an accredited" in passport["disclaimer"]
    client.delete(f"/api/profiles/{pid}")


def test_api_error_handling_returns_clean_client_errors():
    # raise_server_exceptions=False so an unhandled backend error shows up as a 500 we can assert on
    with TestClient(app, raise_server_exceptions=False) as c:
        assert c.get("/api/profiles/does-not-exist").status_code == 404
        assert c.get("/api/missions/does-not-exist").status_code == 404
        assert c.get("/api/passport/does-not-exist").status_code == 404
        assert c.get("/api/progress/does-not-exist").status_code in (400, 404)

        submit = c.post(
            "/api/missions/does-not-exist/submit",
            json={"profile_id": "x", "answers": {}, "written_response": "some text here"},
        )
        assert submit.status_code in (400, 404)

        analyze = c.post("/api/opportunities/analyze", json={"profile_id": "missing"})
        assert analyze.status_code in (400, 404)

        assert c.post("/api/opportunities/import-url", json={"url": "ftp://example.com/job"}).status_code in (400, 422)
        assert c.post("/api/admin/crawler/run").status_code == 403