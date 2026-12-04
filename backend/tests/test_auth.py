"""
SkillBridge Lanka AI — Authentication Integration Tests

Covers:
  - Account registration with unique username, email, and encrypted password
  - Prevention of duplicate username and duplicate email
  - Successful login via username OR email with password
  - Rejection of invalid credentials (401)
  - Verification that password is never stored in plaintext (PBKDF2-SHA256 hash check)
  - Username availability check endpoint
"""

from __future__ import annotations

import asyncio
from pathlib import Path
import sys
import uuid

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app
from app.models.database import SessionLocal, ProfileORM


async def run_auth_tests() -> None:
    suffix = uuid.uuid4().hex[:6]
    test_user = f"user_{suffix}"
    test_email = f"user_{suffix}@example.com"
    profile_id = None

    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as client:
        try:
            # 1. Check availability of unused username
            avail_res = await client.get("/api/auth/check-username", params={"username": test_user})
            assert avail_res.status_code == 200
            assert avail_res.json()["available"] is True

            # 2. Register new user
            reg_payload = {
                "username": test_user,
                "email": test_email,
                "password": "SecretPassword123!",
                "display_name": "Kasun Perera",
                "education_level": "undergraduate",
                "al_stream": "Physical Science",
                "age_group": "21-23",
                "district": "Kandy",
                "preferred_language": "en",
                "available_device": "laptop",
                "internet_availability": "reliable_broadband",
                "weekly_hours": 10,
                "existing_skills": ["Python", "SQL"],
                "career_interests": ["Data Analytics"],
                "career_goal": "Secure a data analyst internship",
            }
            reg_res = await client.post("/api/auth/register", json=reg_payload)
            assert reg_res.status_code == 201
            reg_data = reg_res.json()
            assert "token" in reg_data
            assert "profile" in reg_data
            profile = reg_data["profile"]
            profile_id = profile["id"]
            assert profile["username"] == test_user
            assert profile["email"] == test_email
            assert "password" not in profile

            # 3. Verify in database that password is encrypted with PBKDF2
            db = SessionLocal()
            try:
                db_user = db.query(ProfileORM).filter_by(username=test_user).first()
                assert db_user is not None
                assert db_user.password_hash is not None
                assert "SecretPassword123!" not in db_user.password_hash
                assert db_user.password_hash.startswith("pbkdf2_sha256$")
            finally:
                db.close()

            # 4. Check availability of taken username
            taken_res = await client.get("/api/auth/check-username", params={"username": test_user})
            assert taken_res.status_code == 200
            assert taken_res.json()["available"] is False

            # 5. Prevent duplicate username registration
            dup_username_payload = dict(reg_payload)
            dup_username_payload["email"] = f"other_{suffix}@example.com"
            dup_u_res = await client.post("/api/auth/register", json=dup_username_payload)
            assert dup_u_res.status_code == 400
            assert "already taken" in dup_u_res.json()["detail"].lower()

            # 6. Prevent duplicate email registration
            dup_email_payload = dict(reg_payload)
            dup_email_payload["username"] = f"different_{suffix}"
            dup_e_res = await client.post("/api/auth/register", json=dup_email_payload)
            assert dup_e_res.status_code == 400
            assert "already registered" in dup_e_res.json()["detail"].lower()

            # 7. Successful login via USERNAME
            login_u_res = await client.post(
                "/api/auth/login",
                json={"identifier": test_user, "password": "SecretPassword123!"},
            )
            assert login_u_res.status_code == 200
            login_u_data = login_u_res.json()
            assert login_u_data["profile"]["id"] == profile["id"]
            assert "token" in login_u_data

            # 8. Successful login via EMAIL (case-insensitive)
            login_e_res = await client.post(
                "/api/auth/login",
                json={"identifier": test_email.upper(), "password": "SecretPassword123!"},
            )
            assert login_e_res.status_code == 200
            login_e_data = login_e_res.json()
            assert login_e_data["profile"]["id"] == profile["id"]

            # 9. Failed login with wrong password
            fail_pw_res = await client.post(
                "/api/auth/login",
                json={"identifier": test_user, "password": "WrongPassword!"},
            )
            assert fail_pw_res.status_code == 401
            assert "invalid" in fail_pw_res.json()["detail"].lower()

            # 10. Failed login with non-existent identifier
            fail_id_res = await client.post(
                "/api/auth/login",
                json={"identifier": f"non_existent_{suffix}", "password": "AnyPassword"},
            )
            assert fail_id_res.status_code == 401
        finally:
            if profile_id:
                await client.delete(f"/api/profiles/{profile_id}")

    print("ALL AUTHENTICATION INTEGRATION TESTS PASSED!")


if __name__ == "__main__":
    asyncio.run(run_auth_tests())
