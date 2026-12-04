"""
Source C — PublicURLProvider

Safely fetches a user-provided public HTTPS job URL:
  1. Validates URL scheme + DNS/IP against SSRF rules.
  2. Manually follows up to 3 redirects, re-validating every hop.
  3. Enforces text/html content-type, 512 KB size cap, and 8s timeout.
  4. Never bypasses auth, CAPTCHAs, or anti-bot restrictions.
  5. Normalizes extracted content into OpportunityRecord with source_status = FETCHED_UNVERIFIED.
"""

from __future__ import annotations

import hashlib
from datetime import datetime, timezone
from typing import Optional
from urllib.parse import urljoin

import httpx

from app.ingestion.base_provider import IngestionResult, OpportunityProvider
from app.ingestion.pasted_provider import PastedDescriptionProvider
from app.ingestion.validator import (
    FETCH_TIMEOUT_SECONDS,
    MAX_HTML_BYTES,
    MAX_REDIRECTS,
    URLResolutionError,
    URLSecurityError,
    extract_clean_text_from_html,
    is_allowed_content_type,
    validate_public_https_url,
)
from app.models.schemas import OpportunityRecord, SourceStatus, SourceType

USER_AGENT = "SkillBridgeLankaAI/0.2 (+https://github.com/InnoHack2026/team-ravindu-pathirana)"
BLOCKED_MARKERS = (
    "verify you are human",
    "captcha",
    "cf-turnstile",
    "access denied",
    "enable javascript and cookies",
    "sign in to view",
)


class PublicURLProvider(OpportunityProvider):
    source_type = SourceType.PUBLIC_URL

    def __init__(self, transport: Optional[httpx.AsyncBaseTransport] = None) -> None:
        self._transport = transport
        self._pasted_parser = PastedDescriptionProvider()

    async def fetch(
        self,
        *,
        query: Optional[str] = None,
        raw_text: Optional[str] = None,
        url: Optional[str] = None,
    ) -> IngestionResult:
        if not url or not url.strip():
            raise URLSecurityError("A public HTTPS URL is required.")

        current_url = validate_public_https_url(url)

        try:
            final_url, html_body = await self._safe_fetch_html(current_url)
        except URLSecurityError:
            raise
        except URLResolutionError as exc:
            return IngestionResult(
                opportunities=[],
                fallback_required=True,
                message=str(exc),
            )
        except ValueError as exc:
            return IngestionResult(
                opportunities=[],
                fallback_required=True,
                message=str(exc),
            )
        except httpx.HTTPError:
            return IngestionResult(
                opportunities=[],
                fallback_required=True,
                message="Could not retrieve the public web page within timeout. Please paste the job description text instead.",
            )

        lower_body = html_body.lower()
        if any(marker in lower_body for marker in BLOCKED_MARKERS):
            return IngestionResult(
                opportunities=[],
                fallback_required=True,
                message="This website restricts automated access (login/anti-bot gate). Please paste the job description text instead.",
            )

        page_title, clean_text = extract_clean_text_from_html(html_body)
        if len(clean_text) < 40:
            return IngestionResult(
                opportunities=[],
                fallback_required=True,
                message="No readable job description text could be extracted (the page may require JavaScript). Please paste the job description text instead.",
            )

        # Reuse normalized field extraction from PastedDescriptionProvider, then attach URL provenance
        parsed = await self._pasted_parser.fetch(raw_text=f"{page_title}\n{clean_text}")
        if not parsed.opportunities:
            return IngestionResult(
                opportunities=[],
                fallback_required=True,
                message="Could not structure opportunity details from this page. Please paste the job description text instead.",
            )

        base_rec = parsed.opportunities[0]
        url_id = f"opp-url-{hashlib.sha256(final_url.lower().encode('utf-8')).hexdigest()[:12]}"

        record = OpportunityRecord(
            id=url_id,
            title=page_title or base_rec.title,
            organization=None,
            category=base_rec.category,
            district_or_remote=base_rec.district_or_remote,
            education_requirements=base_rec.education_requirements,
            required_skills=base_rec.required_skills,
            eligibility_constraints=base_rec.eligibility_constraints,
            description=clean_text[:4500],
            source_url=final_url,
            source_type=SourceType.PUBLIC_URL,
            source_status=SourceStatus.FETCHED_UNVERIFIED,
            retrieved_at=datetime.now(timezone.utc),
            last_verified_at=None,
            expires_at=None,
        )

        return IngestionResult(
            opportunities=[record],
            fallback_required=False,
            warnings=parsed.warnings,
            message="Extracted public page details as FETCHED_UNVERIFIED. Verify directly at the original source.",
        )

    async def _safe_fetch_html(self, initial_url: str) -> tuple[str, str]:
        current_url = initial_url
        headers = {
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,text/plain;q=0.9",
        }

        async with httpx.AsyncClient(
            follow_redirects=False,
            timeout=FETCH_TIMEOUT_SECONDS,
            transport=self._transport,
        ) as client:
            for _ in range(MAX_REDIRECTS + 1):
                async with client.stream("GET", current_url, headers=headers) as resp:
                    if resp.status_code in {301, 302, 303, 307, 308}:
                        location = resp.headers.get("location")
                        if not location:
                            raise ValueError("Redirect response missing Location header.")
                        next_url = urljoin(current_url, location)
                        current_url = validate_public_https_url(next_url)
                        continue

                    if resp.status_code in {401, 403, 429}:
                        raise ValueError(
                            f"Website returned HTTP {resp.status_code} (access restricted). Please paste the job description text instead."
                        )

                    if resp.status_code != 200:
                        raise ValueError(
                            f"Website returned HTTP {resp.status_code}. Please paste the job description text instead."
                        )

                    content_type = resp.headers.get("content-type", "")
                    if not is_allowed_content_type(content_type):
                        raise ValueError(
                            "URL did not return an HTML or plain-text page. Please paste the job description text instead."
                        )

                    chunks: list[bytes] = []
                    total = 0
                    async for chunk in resp.aiter_bytes():
                        total += len(chunk)
                        if total > MAX_HTML_BYTES:
                            raise ValueError(
                                "Web page exceeded the 512 KB safety limit. Please paste the job description text instead."
                            )
                        chunks.append(chunk)

                    raw_bytes = b"".join(chunks)
                    encoding = resp.encoding or "utf-8"
                    return current_url, raw_bytes.decode(encoding, errors="replace")

        raise ValueError("Too many redirects while fetching URL. Please paste the job description text instead.")
