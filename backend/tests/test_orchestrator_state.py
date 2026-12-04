"""Tests for WorkflowContext state-transition enforcement across orchestrator stages."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app


def test_orchestrator_enforces_state_transitions_and_rejects_resubmitting_completed_mission():
    with TestClient(app) as client:
        prof = client.post(
            "/api/profiles",
            json={
                "display_name": "StateTest Kasun",
                "education_level": "undergraduate",
                "al_stream": "Physical Science",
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
        assert prof.status_code == 201
        pid = prof.json()["id"]

        analysis = client.post(
            "/api/opportunities/analyze",
            json={"profile_id": pid, "operating_mode": "OFFLINE_DEMO"},
        )
        assert analysis.status_code == 200
        wf_id = analysis.json()["workflow_id"]

        mission = client.post(
            "/api/missions/generate",
            json={
                "profile_id": pid,
                "workflow_id": wf_id,
                "target_skills": analysis.json()["skill_gaps"],
                "operating_mode": "OFFLINE_DEMO",
            },
        )
        assert mission.status_code == 201
        mid = mission.json()["id"]

        # Valid submission: MISSION_READY -> EVALUATING -> COMPLETED
        sub1 = client.post(
            f"/api/missions/{mid}/submit",
            json={
                "profile_id": pid,
                "answers": {"b1_clean_revenue": "12000", "b2_abv": "4000", "b3_wow_growth": "20"},
                "written_response": "Used SQL DISTINCT and WHERE amount IS NOT NULL to remove duplicates and nulls.",
                "operating_mode": "OFFLINE_DEMO",
            },
        )
        assert sub1.status_code == 200
        assert sub1.json()["workflow_status"] == "COMPLETED"

        # Invalid transition: re-submitting an already COMPLETED mission -> 409 Conflict
        sub2 = client.post(
            f"/api/missions/{mid}/submit",
            json={
                "profile_id": pid,
                "answers": {"b1_clean_revenue": "12000", "b2_abv": "4000", "b3_wow_growth": "20"},
                "written_response": "Duplicate submission attempt on completed mission.",
                "operating_mode": "OFFLINE_DEMO",
            },
        )
        assert sub2.status_code == 409

        # Cleanup
        client.delete(f"/api/profiles/{pid}")
