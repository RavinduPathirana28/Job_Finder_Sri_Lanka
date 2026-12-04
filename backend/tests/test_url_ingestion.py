"""
SkillBridge Lanka AI — PublicURLProvider & URL Validator Tests

Tests:
  1. Rejects non-HTTPS, localhost, and private-IP URLs (URLSecurityError)
  2. Extracts clean HTML into OpportunityRecord with source_status = FETCHED_UNVERIFIED
  3. Blocks redirect hops pointing to private/loopback IPs (SSRF protection)
  4. Returns graceful fallback_required=True on HTTP 403 or CAPTCHA/anti-bot pages
  5. Rejects non-HTML content types cleanly with fallback_required=True
"""

from __future__ import annotations

import asyncio
from pathlib import Path
import sys

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.ingestion.url_provider import PublicURLProvider  # noqa: E402
from app.ingestion.validator import URLSecurityError, validate_public_https_url  # noqa: E402
from app.models.schemas import SourceStatus, SourceType  # noqa: E402


async def run_url_tests() -> None:
    # 1. Validator security checks
    for bad in [
        "http://example.com/job",
        "https://localhost/admin",
        "https://127.0.0.1/secret",
        "https://192.168.1.1/router",
        "https://10.0.0.5/internal",
        "https://169.254.169.254/latest/meta-data",
        "https://user:pass@example.com/job",
    ]:
        try:
            validate_public_https_url(bad)
            raise AssertionError(f"Expected URLSecurityError for {bad}")
        except URLSecurityError:
            pass

    # 2. Valid public HTML extraction (using public IP literal 93.184.216.34 + MockTransport)
    def ok_handler(request: httpx.Request) -> httpx.Response:
        html = """
        <html>
          <head><title>Ignored Title</title><script>alert('xss')</script></head>
          <body>
            <main>
              <h1>Junior Data Analyst Intern - Colombo</h1>
              <p>We are looking for an IT undergraduate skilled in Python, SQL, and Data Cleaning
              for a 6-month hybrid internship in Colombo. Responsibilities include supermarket POS
              KPI reporting and executive summary slides.</p>
            </main>
          </body>
        </html>
        """
        return httpx.Response(
            200,
            headers={"content-type": "text/html; charset=utf-8"},
            text=html,
        )

    provider_ok = PublicURLProvider(transport=httpx.MockTransport(ok_handler))
    res_ok = await provider_ok.fetch(url="https://93.184.216.34/careers/intern")
    assert res_ok.fallback_required is False
    assert len(res_ok.opportunities) == 1
    opp = res_ok.opportunities[0]
    assert opp.source_type == SourceType.PUBLIC_URL
    assert opp.source_status == SourceStatus.FETCHED_UNVERIFIED
    assert opp.last_verified_at is None
    assert "Junior Data Analyst Intern" in opp.title
    assert "Python" in opp.required_skills
    assert "SQL" in opp.required_skills
    assert "alert('xss')" not in opp.description

    # 3. Redirect to private IP must raise URLSecurityError
    def redirect_ssrf_handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(302, headers={"location": "https://127.0.0.1/internal"})

    provider_ssrf = PublicURLProvider(transport=httpx.MockTransport(redirect_ssrf_handler))
    try:
        await provider_ssrf.fetch(url="https://93.184.216.34/redirect")
        raise AssertionError("Expected URLSecurityError on redirect to 127.0.0.1")
    except URLSecurityError:
        pass

    # 4. HTTP 403 returns graceful fallback_required=True
    provider_403 = PublicURLProvider(
        transport=httpx.MockTransport(lambda req: httpx.Response(403, text="Forbidden"))
    )
    res_403 = await provider_403.fetch(url="https://93.184.216.34/protected")
    assert res_403.fallback_required is True
    assert res_403.opportunities == []

    # 5. CAPTCHA / anti-bot gate returns graceful fallback_required=True
    provider_bot = PublicURLProvider(
        transport=httpx.MockTransport(
            lambda req: httpx.Response(
                200,
                headers={"content-type": "text/html"},
                text="<html><body>Please verify you are human (CAPTCHA)</body></html>",
            )
        )
    )
    res_bot = await provider_bot.fetch(url="https://93.184.216.34/gated")
    assert res_bot.fallback_required is True
    assert res_bot.opportunities == []

    # 6. Non-HTML content-type returns graceful fallback_required=True
    provider_pdf = PublicURLProvider(
        transport=httpx.MockTransport(
            lambda req: httpx.Response(
                200,
                headers={"content-type": "application/pdf"},
                content=b"%PDF-1.4 binary",
            )
        )
    )
    res_pdf = await provider_pdf.fetch(url="https://93.184.216.34/jd.pdf")
    assert res_pdf.fallback_required is True

    print("ALL URL VALIDATOR & PublicURLProvider TESTS PASSED!")


if __name__ == "__main__":
    asyncio.run(run_url_tests())
