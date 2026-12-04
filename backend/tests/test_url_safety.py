"""URL validation + SSRF protection (invalid and private-network URL rejection)."""

from __future__ import annotations

import asyncio

import httpx
import pytest

from app.ingestion.url_provider import PublicURLProvider
from app.ingestion.validator import URLSecurityError, validate_public_https_url

BAD_URLS = [
    "http://example.com/job",
    "ftp://example.com/job",
    "not a url",
    "https://localhost/admin",
    "https://127.0.0.1/secret",
    "https://[::1]/",
    "https://0.0.0.0/",
    "https://192.168.1.1/router",
    "https://10.0.0.5/internal",
    "https://172.16.0.1/internal",
    "https://100.64.0.1/carrier-grade-nat",
    "https://169.254.169.254/latest/meta-data",
    "https://user:pass@example.com/job",
    "https://intranet.internal/page",
    "https://printer.local/page",
]


@pytest.mark.parametrize("bad_url", BAD_URLS)
def test_validator_rejects_invalid_and_private_urls(bad_url):
    with pytest.raises(URLSecurityError):
        validate_public_https_url(bad_url)


def test_public_ip_literal_is_accepted():
    assert validate_public_https_url("https://93.184.216.34/careers") == "https://93.184.216.34/careers"


def test_redirect_to_private_address_is_blocked():
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(302, headers={"location": "https://10.1.2.3/internal"})

    provider = PublicURLProvider(transport=httpx.MockTransport(handler))
    with pytest.raises(URLSecurityError):
        asyncio.run(provider.fetch(url="https://93.184.216.34/redirect"))