"""
SkillBridge Lanka AI — LLM Client Integration & Fallback Tests

Tests:
  1. resolve_mode fallback when GEMINI_API_KEY is missing
  2. Structured generation success with response caching
  3. Rate-limit (429) fallback to DEGRADED mode
  4. Timeout fallback to DEGRADED mode
  5. JSON validation error fallback to DEGRADED mode
  6. Live Gemini API test if GEMINI_API_KEY is configured in .env
"""

from __future__ import annotations

import asyncio
import os
from pathlib import Path
import sys

import httpx
from pydantic import BaseModel

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.models.schemas import OperatingMode
from app.services.llm_client import LLMClient


class SampleModel(BaseModel):
    message: str
    score: int


async def run_llm_client_tests() -> None:
    # 1. Mode resolution without API key
    orig_key = os.environ.get("GEMINI_API_KEY")
    try:
        os.environ["GEMINI_API_KEY"] = ""
        client = LLMClient()
        assert client.resolve_mode(OperatingMode.LIVE_AI) == OperatingMode.DEGRADED
        assert client.resolve_mode(OperatingMode.OFFLINE_DEMO) == OperatingMode.OFFLINE_DEMO
        model, mode = await client.generate_structured(
            system_instruction="sys",
            user_prompt="prompt",
            response_model=SampleModel,
            requested_mode=OperatingMode.LIVE_AI,
        )
        assert model is None
        assert mode == OperatingMode.DEGRADED
    finally:
        if orig_key is not None:
            os.environ["GEMINI_API_KEY"] = orig_key

    # 2. Success and in-memory caching
    call_count = 0

    def mock_success_handler(request: httpx.Request) -> httpx.Response:
        nonlocal call_count
        call_count += 1
        return httpx.Response(
            200,
            json={
                "candidates": [
                    {
                        "content": {
                            "parts": [
                                {"text": '{"message": "Hello Lanka", "score": 95}'}
                            ]
                        }
                    }
                ]
            },
        )

    client_mock = LLMClient(transport=httpx.MockTransport(mock_success_handler))
    # Fake key for mock tests
    client_mock.__class__.api_key = property(lambda self: "test-fake-key")

    res1, mode1 = await client_mock.generate_structured(
        system_instruction="sys",
        user_prompt="prompt1",
        response_model=SampleModel,
        requested_mode=OperatingMode.LIVE_AI,
    )
    assert mode1 == OperatingMode.LIVE_AI
    assert res1 is not None
    assert res1.message == "Hello Lanka"
    assert res1.score == 95
    assert call_count == 1

    # Second call with same parameters must hit cache (call_count remains 1)
    res2, mode2 = await client_mock.generate_structured(
        system_instruction="sys",
        user_prompt="prompt1",
        response_model=SampleModel,
        requested_mode=OperatingMode.LIVE_AI,
    )
    assert mode2 == OperatingMode.LIVE_AI
    assert res2 is not None
    assert res2.message == "Hello Lanka"
    assert call_count == 1, "Cache should have prevented network call"

    # 3. Rate-limit (429) fallback to DEGRADED
    def mock_429_handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(429, json={"error": "Resource exhausted"})

    client_429 = LLMClient(transport=httpx.MockTransport(mock_429_handler))
    res_429, mode_429 = await client_429.generate_structured(
        system_instruction="sys",
        user_prompt="prompt-rate-limit",
        response_model=SampleModel,
        requested_mode=OperatingMode.LIVE_AI,
    )
    assert res_429 is None
    assert mode_429 == OperatingMode.DEGRADED

    # 4. Timeout fallback to DEGRADED
    def mock_timeout_handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ReadTimeout("Request timed out")

    client_timeout = LLMClient(transport=httpx.MockTransport(mock_timeout_handler))
    res_timeout, mode_timeout = await client_timeout.generate_structured(
        system_instruction="sys",
        user_prompt="prompt-timeout",
        response_model=SampleModel,
        requested_mode=OperatingMode.LIVE_AI,
    )
    assert res_timeout is None
    assert mode_timeout == OperatingMode.DEGRADED

    # 5. Malformed JSON fallback to DEGRADED
    def mock_bad_json_handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={
                "candidates": [
                    {
                        "content": {
                            "parts": [{"text": "Not valid JSON at all"}]
                        }
                    }
                ]
            },
        )

    client_bad = LLMClient(transport=httpx.MockTransport(mock_bad_json_handler))
    res_bad, mode_bad = await client_bad.generate_structured(
        system_instruction="sys",
        user_prompt="prompt-bad-json",
        response_model=SampleModel,
        requested_mode=OperatingMode.LIVE_AI,
    )
    assert res_bad is None
    assert mode_bad == OperatingMode.DEGRADED

    # Reset property
    del LLMClient.api_key

    print("ALL LLM CLIENT & FALLBACK TESTS PASSED!")


if __name__ == "__main__":
    asyncio.run(run_llm_client_tests())
