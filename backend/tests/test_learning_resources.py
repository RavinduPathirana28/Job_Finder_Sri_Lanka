"""
Tests for Learning Resources endpoints and recommendations.
"""

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.models.schemas import Language, ProfileCreate


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_list_learning_resources_seeded(client: TestClient):
    res = client.get("/api/resources")
    assert res.status_code == 200
    data = res.json()
    assert data["total"] >= 10
    assert len(data["items"]) >= 10

    # Ensure resource structure is valid
    item = data["items"][0]
    assert "id" in item
    assert "title" in item
    assert "resource_type" in item
    assert "language" in item
    assert "summary" in item


def test_filter_by_resource_type(client: TestClient):
    # Videos only
    vid_res = client.get("/api/resources?resource_type=video")
    assert vid_res.status_code == 200
    vids = vid_res.json()
    assert vids["total"] >= 3
    assert all(item["resource_type"] == "video" for item in vids["items"])

    # PDFs only
    pdf_res = client.get("/api/resources?resource_type=pdf")
    assert pdf_res.status_code == 200
    pdfs = pdf_res.json()
    assert pdfs["total"] >= 3
    assert all(item["resource_type"] == "pdf" for item in pdfs["items"])


def test_filter_by_language(client: TestClient):
    # Sinhala
    si_res = client.get("/api/resources?language=si")
    assert si_res.status_code == 200
    si_items = si_res.json()["items"]
    assert len(si_items) >= 2
    assert all(item["language"] == "si" for item in si_items)

    # Tamil
    ta_res = client.get("/api/resources?language=ta")
    assert ta_res.status_code == 200
    ta_items = ta_res.json()["items"]
    assert len(ta_items) >= 2
    assert all(item["language"] == "ta" for item in ta_items)


def test_search_resources(client: TestClient):
    res = client.get("/api/resources?search=python")
    assert res.status_code == 200
    items = res.json()["items"]
    assert len(items) >= 1
    assert any("python" in (item["title"] + item["summary"] + str(item.get("skill_target", ""))).lower() for item in items)


def test_recommended_resources_for_profile(client: TestClient):
    # 1. Create a learner profile interested in Bookkeeping
    profile_payload = {
        "display_name": "Test Bookkeeper",
        "education_level": "school_leaver",
        "district": "Matara",
        "preferred_language": "si",
        "available_device": "smartphone",
        "internet_availability": "mobile_data_limited",
        "weekly_hours": 6,
        "existing_skills": ["Basic Arithmetic"],
        "career_interests": ["Bookkeeping", "Accounting"],
        "career_goal": "Junior Accounts Clerk in Matara",
    }
    p_res = client.post("/api/profiles", json=profile_payload)
    assert p_res.status_code == 201
    profile = p_res.json()

    # 2. Get recommendations
    rec_res = client.get(f"/api/resources/recommended/{profile['id']}?limit=4")
    assert rec_res.status_code == 200
    recs = rec_res.json()
    assert len(recs["items"]) >= 1

    # Cleanup profile
    client.delete(f"/api/profiles/{profile['id']}")


def test_toggle_resource_completion(client: TestClient):
    # 1. Create a profile
    p_res = client.post(
        "/api/profiles",
        json={
            "display_name": "Progress Learner",
            "education_level": "nvq_vocational",
            "district": "Colombo",
            "preferred_language": "en",
            "available_device": "laptop",
            "internet_availability": "reliable_broadband",
            "weekly_hours": 10,
            "existing_skills": ["Python"],
            "career_interests": ["Data Science"],
            "career_goal": "Python Data Analyst",
        },
    )
    assert p_res.status_code == 201
    profile = p_res.json()
    profile_id = profile["id"]

    try:
        # 2. Get a resource ID
        res_list = client.get("/api/resources?limit=1")
        assert res_list.status_code == 200
        items = res_list.json()["items"]
        assert len(items) > 0
        resource_id = items[0]["id"]

        # 3. Initially completed should be empty for this profile
        completed_res = client.get(f"/api/resources/completed/{profile_id}")
        assert completed_res.status_code == 200
        assert resource_id not in completed_res.json()["completed_ids"]

        # 4. Mark as completed
        toggle_res1 = client.post(f"/api/resources/{resource_id}/toggle-complete?profile_id={profile_id}")
        assert toggle_res1.status_code == 200
        assert toggle_res1.json()["completed"] is True

        # 5. Verify it appears in completed list
        completed_res2 = client.get(f"/api/resources/completed/{profile_id}")
        assert completed_res2.status_code == 200
        assert resource_id in completed_res2.json()["completed_ids"]
        assert completed_res2.json()["total"] >= 1

        # 6. Toggle again (mark uncompleted)
        toggle_res2 = client.post(f"/api/resources/{resource_id}/toggle-complete?profile_id={profile_id}")
        assert toggle_res2.status_code == 200
        assert toggle_res2.json()["completed"] is False

        # 7. Verify removed from completed list
        completed_res3 = client.get(f"/api/resources/completed/{profile_id}")
        assert resource_id not in completed_res3.json()["completed_ids"]
    finally:
        client.delete(f"/api/profiles/{profile_id}")
