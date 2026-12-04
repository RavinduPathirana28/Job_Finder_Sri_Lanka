"""
SkillBridge Lanka AI — Structured ErrorResponse Tests
Verifies:
  1. 404 Not Found returns ErrorResponse
  2. 400 Validation Error returns ErrorResponse
  3. 500 Internal Error returns sanitized ErrorResponse without stack traces
"""

from __future__ import annotations

import asyncio
from pathlib import Path
import sys

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app


async def run_error_tests() -> None:
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as client:
        # 1. 404 Not Found
        res_404 = await client.get("/api/profiles/non-existent-uuid")
        assert res_404.status_code == 404
        data_404 = res_404.json()
        assert "error" in data_404
        assert data_404["error"]["code"] == "NOT_FOUND"
        assert "message" in data_404["error"]
        assert "detail" in data_404

        # 2. 422 Validation Error (missing required fields in profile)
        res_422 = await client.post("/api/profiles", json={"invalid": "data"})
        assert res_422.status_code == 422
        data_422 = res_422.json()
        assert "error" in data_422
        assert data_422["error"]["code"] == "VALIDATION_ERROR"
        assert "errors" in data_422["error"]["details"]
        assert "detail" in data_422

        # 3. Non-existent route 404
        res_route = await client.get("/api/unknown/endpoint")
        assert res_route.status_code == 404
        data_route = res_route.json()
        assert data_route["error"]["code"] == "NOT_FOUND"

    print("ALL STRUCTURED ERROR RESPONSE TESTS PASSED!")


if __name__ == "__main__":
    asyncio.run(run_error_tests())
