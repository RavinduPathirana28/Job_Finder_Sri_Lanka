"""
SkillBridge Lanka AI — Free-Tier LLM Client with Caching & Graceful Fallback

Owner: Member 2 (Backend & Orchestration).
- Primary provider: Google Gemini API free tier (configured via env vars).
- Strict timeouts, max 1 retry, in-memory prompt-hash cache, Pydantic validation.
- Never exposes API keys or logs private user submissions.
- Falls back cleanly to DEGRADED or OFFLINE_DEMO if the API is unavailable.
"""

from __future__ import annotations

import hashlib
import json
import os
from typing import Any, Dict, Optional, Tuple, Type, TypeVar

import httpx
from pydantic import BaseModel

from app.models.schemas import OperatingMode

T = TypeVar("T", bound=BaseModel)


class LLMClient:
    def __init__(self, transport: Optional[httpx.AsyncBaseTransport] = None) -> None:
        self._cache: Dict[str, str] = {}
        self.transport = transport

    @property
    def api_key(self) -> str:
        return os.getenv("GEMINI_API_KEY", "").strip()

    @property
    def model(self) -> str:
        return os.getenv("GEMINI_MODEL", "gemini-2.0-flash").strip()

    @property
    def timeout(self) -> float:
        try:
            return float(os.getenv("LLM_TIMEOUT_SECONDS", "15"))
        except ValueError:
            return 15.0

    @property
    def max_retries(self) -> int:
        try:
            return max(0, min(2, int(os.getenv("LLM_MAX_RETRIES", "1"))))
        except ValueError:
            return 1

    def resolve_mode(self, requested: Optional[OperatingMode] = None) -> OperatingMode:
        if requested:
            if requested == OperatingMode.LIVE_AI and not self.api_key:
                return OperatingMode.DEGRADED
            return requested

        env_mode = os.getenv("OPERATING_MODE", OperatingMode.OFFLINE_DEMO.value).strip()
        try:
            mode = OperatingMode(env_mode)
        except ValueError:
            mode = OperatingMode.OFFLINE_DEMO

        if mode == OperatingMode.LIVE_AI and not self.api_key:
            return OperatingMode.DEGRADED
        return mode

    async def generate_structured(
        self,
        *,
        system_instruction: str,
        user_prompt: str,
        response_model: Type[T],
        requested_mode: Optional[OperatingMode] = None,
    ) -> Tuple[Optional[T], OperatingMode]:
        """
        Attempt a structured Gemini JSON generation if in LIVE_AI mode.
        Returns (validated_model_or_None, actual_operating_mode).
        If LIVE_AI fails or is not active, returns (None, DEGRADED or OFFLINE_DEMO)
        so the calling agent uses its deterministic fallback.
        """
        mode = self.resolve_mode(requested_mode)
        if mode != OperatingMode.LIVE_AI:
            return None, mode

        cache_key = hashlib.sha256(
            f"{self.model}|{response_model.__name__}|{system_instruction}|{user_prompt}".encode("utf-8")
        ).hexdigest()

        if cache_key in self._cache:
            try:
                parsed = json.loads(self._cache[cache_key])
                return response_model.model_validate(parsed), OperatingMode.LIVE_AI
            except Exception:
                self._cache.pop(cache_key, None)

        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self.model}:generateContent"
        )
        payload: Dict[str, Any] = {
            "system_instruction": {"parts": [{"text": system_instruction}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json",
            },
        }

        attempts = self.max_retries + 1
        client_kwargs: Dict[str, Any] = {"timeout": self.timeout}
        if self.transport is not None:
            client_kwargs["transport"] = self.transport

        for _ in range(attempts):
            try:
                async with httpx.AsyncClient(**client_kwargs) as client:
                    resp = await client.post(
                        url,
                        params={"key": self.api_key},
                        json=payload,
                    )
                if resp.status_code == 429 or resp.status_code >= 500:
                    continue
                if resp.status_code != 200:
                    return None, OperatingMode.DEGRADED

                data = resp.json()
                text = (
                    data.get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [{}])[0]
                    .get("text", "")
                )
                cleaned = self._strip_json_fences(text)
                parsed_json = json.loads(cleaned)
                validated = response_model.model_validate(parsed_json)
                self._cache[cache_key] = cleaned
                return validated, OperatingMode.LIVE_AI
            except Exception:
                continue

        return None, OperatingMode.DEGRADED

    @staticmethod
    def _strip_json_fences(text: str) -> str:
        t = text.strip()
        if t.startswith("```"):
            lines = t.splitlines()
            if lines and lines[0].startswith("```"):
                lines = lines[1:]
            if lines and lines[-1].strip() == "```":
                lines = lines[:-1]
            return "\n".join(lines).strip()
        return t


llm_client = LLMClient()
