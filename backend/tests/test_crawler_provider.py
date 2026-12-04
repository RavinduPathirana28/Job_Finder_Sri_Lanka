"""AllowedCrawlerProvider tests: disabled by default, allowlist, robots.txt, delay, page cap, dedup."""

from __future__ import annotations

import asyncio
from datetime import datetime, timezone

import httpx
import pytest

from app.ingestion.crawler_provider import (
    MAX_PAGES_HARD_CAP,
    MIN_DELAY_SECONDS,
    AllowedCrawlerProvider,
    host_is_allowed,
    normalize_url,
)
from app.models.schemas import SourceStatus, SourceType

SITE = "93.184.216.34"
HTML = {"content-type": "text/html; charset=utf-8"}


def run(coro):
    return asyncio.run(coro)


class FakeTime:
    """Deterministic clock: sleeping advances time instantly."""

    def __init__(self) -> None:
        self.now = 0.0
        self.sleeps: list[float] = []

    def clock(self) -> float:
        return self.now

    async def sleep(self, seconds: float) -> None:
        self.sleeps.append(seconds)
        self.now += seconds


def job_html(title: str) -> str:
    return (
        f"<html><body><main><h1>{title}</h1><p>We need an IT undergraduate skilled in Python, "
        "SQL, and Data Cleaning for a hybrid internship in Colombo. Responsibilities include "
        "KPI reporting and weekly summaries.</p></main></body></html>"
    )


INDEX_HTML = """
<html><body><main><h1>Careers</h1>
<p>Browse our current career openings and internship programmes for students below.</p>
<a href="/careers/job-1">Data Analyst Intern</a>
<a href="/careers/job-1/">Data Analyst Intern (duplicate link)</a>
<a href="/careers/job-2">Retail Analytics Intern</a>
<a href="/private/jobs">Internal jobs</a>
<a href="https://evil.example.org/careers/x">Partner jobs</a>
<a href="http://93.184.216.34/careers/insecure">Insecure link</a>
<a href="/about">About us</a>
</main></body></html>
"""


def make_site(log: list[str], robots: str = "User-agent: *\nDisallow: /private/"):
    def handler(request: httpx.Request) -> httpx.Response:
        host, path = request.url.host, request.url.path
        log.append(f"{host}{path}")
        if host != SITE:
            return httpx.Response(200, headers=HTML, text=job_html("Should never be fetched"))
        if path == "/robots.txt":
            return httpx.Response(200, headers={"content-type": "text/plain"}, text=robots)
        if path == "/careers":
            return httpx.Response(200, headers=HTML, text=INDEX_HTML)
        if path == "/careers/job-1":
            return httpx.Response(200, headers=HTML, text=job_html("Data Analyst Intern - Colombo"))
        if path == "/careers/job-2":
            return httpx.Response(200, headers=HTML, text=job_html("Retail Analytics Intern - Colombo"))
        return httpx.Response(404, text="not found")

    return handler


def make_provider(log, ft, **overrides):
    kwargs = dict(
        allowed_domains=[SITE],
        seed_urls=[f"https://{SITE}/careers"],
        enabled=True,
        transport=httpx.MockTransport(make_site(log)),
        sleep=ft.sleep,
        clock=ft.clock,
    )
    kwargs.update(overrides)
    return AllowedCrawlerProvider(**kwargs)


def page_requests(log):
    return [entry for entry in log if not entry.endswith("/robots.txt")]


# ---------------------------------------------------------------- disabled by default

def test_crawler_disabled_by_default(monkeypatch):
    monkeypatch.delenv("ENABLE_CRAWLER", raising=False)
    assert AllowedCrawlerProvider().enabled is False


def test_crawler_enabled_flag_read_from_env(monkeypatch):
    monkeypatch.setenv("ENABLE_CRAWLER", "true")
    assert AllowedCrawlerProvider().enabled is True
    monkeypatch.setenv("ENABLE_CRAWLER", "false")
    assert AllowedCrawlerProvider().enabled is False


def test_disabled_crawler_makes_no_requests():
    log: list[str] = []
    provider = make_provider(log, FakeTime(), enabled=False)
    result = run(provider.fetch())
    assert result.fallback_required is True
    assert result.opportunities == []
    assert log == []


# ---------------------------------------------------------------- happy path + politeness

def test_crawl_extracts_unverified_records_and_is_polite():
    log: list[str] = []
    ft = FakeTime()
    provider = make_provider(log, ft)
    result = run(provider.fetch())

    urls = {o.source_url for o in result.opportunities}
    assert f"https://{SITE}/careers/job-1" in urls
    assert f"https://{SITE}/careers/job-2" in urls
    for o in result.opportunities:
        assert o.source_type == SourceType.ALLOWLISTED_CRAWLER
        assert o.source_status == SourceStatus.FETCHED_UNVERIFIED  # never auto-VERIFIED
        assert o.last_verified_at is None

    assert provider.stats.pages_visited <= MAX_PAGES_HARD_CAP
    # duplicate link (/careers/job-1/) was recognised
    assert provider.stats.skipped_duplicates >= 1
    # robots.txt-disallowed and off-allowlist pages were never requested
    assert not any("/private/" in entry for entry in log)
    assert not any(entry.startswith("evil.example.org") for entry in log)
    assert provider.stats.skipped_by_robots >= 1
    # every request after the first to the same domain waited the full 2 seconds
    assert ft.sleeps and all(s == pytest.approx(MIN_DELAY_SECONDS) for s in ft.sleeps)


def test_minimum_delay_is_enforced():
    assert AllowedCrawlerProvider(delay_seconds=0, enabled=True).delay_seconds == MIN_DELAY_SECONDS


# ---------------------------------------------------------------- allowlist enforcement

def test_seed_outside_allowlist_is_never_fetched():
    log: list[str] = []
    provider = make_provider(
        log, FakeTime(), seed_urls=["https://93.184.216.35/careers"]
    )
    result = run(provider.fetch())
    assert result.opportunities == []
    assert log == []
    assert provider.stats.skipped_not_allowed == 1


def test_empty_allowlist_fails_closed():
    log: list[str] = []
    provider = make_provider(log, FakeTime(), allowed_domains=[])
    result = run(provider.fetch())
    assert result.fallback_required is True
    assert result.opportunities == []
    assert log == []


@pytest.mark.parametrize("target", ["https://8.8.8.8/x", "https://127.0.0.1/x"])
def test_redirect_to_disallowed_or_private_host_is_not_followed(target):
    log: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        log.append(f"{request.url.host}{request.url.path}")
        if request.url.path == "/robots.txt":
            return httpx.Response(404, text="")
        return httpx.Response(302, headers={"location": target})

    provider = make_provider(
        log, FakeTime(), transport=httpx.MockTransport(handler)
    )
    result = run(provider.fetch())
    assert result.opportunities == []
    assert not any(entry.startswith(("8.8.8.8", "127.0.0.1")) for entry in log)
    assert provider.stats.skipped_not_allowed >= 1


def test_host_is_allowed_matches_domain_and_subdomains_only():
    assert host_is_allowed("example.lk", ["example.lk"])
    assert host_is_allowed("jobs.example.lk", ["example.lk"])
    assert not host_is_allowed("evilexample.lk", ["example.lk"])
    assert not host_is_allowed("example.lk.evil.com", ["example.lk"])
    assert not host_is_allowed("example.lk", [])


def test_normalize_url_collapses_equivalent_urls():
    a = normalize_url("HTTPS://Example.LK/careers/#top")
    b = normalize_url("https://example.lk/careers")
    assert a == b == "https://example.lk/careers"
    # URLs with embedded credentials are left untouched so the validator rejects them
    assert "user:pass@" in normalize_url("https://user:pass@example.lk/x")


# ---------------------------------------------------------------- robots.txt

def test_robots_disallow_all_blocks_every_page():
    log: list[str] = []
    provider = make_provider(
        log,
        FakeTime(),
        transport=httpx.MockTransport(make_site(log, robots="User-agent: *\nDisallow: /")),
    )
    result = run(provider.fetch())
    assert result.opportunities == []
    assert page_requests(log) == []
    assert provider.stats.skipped_by_robots >= 1


def test_unreadable_robots_is_treated_as_disallow():
    log: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        log.append(f"{request.url.host}{request.url.path}")
        return httpx.Response(403, text="forbidden")

    provider = make_provider(log, FakeTime(), transport=httpx.MockTransport(handler))
    result = run(provider.fetch())
    assert result.opportunities == []
    assert page_requests(log) == []


# ---------------------------------------------------------------- page limits

def _many_links_site(log):
    links = "".join(f'<a href="/careers/job-{i}">Internship {i}</a>' for i in range(1, 31))
    index = f"<html><body><main><h1>Careers</h1><p>Open internship roles listed below for students.</p>{links}</main></body></html>"

    def handler(request: httpx.Request) -> httpx.Response:
        log.append(f"{request.url.host}{request.url.path}")
        path = request.url.path
        if path == "/robots.txt":
            return httpx.Response(404, text="")
        if path == "/careers":
            return httpx.Response(200, headers=HTML, text=index)
        return httpx.Response(200, headers=HTML, text=job_html(f"Intern role {path}"))

    return handler


def test_max_pages_limit_is_respected():
    log: list[str] = []
    provider = make_provider(
        log, FakeTime(), max_pages=3, transport=httpx.MockTransport(_many_links_site(log))
    )
    run(provider.fetch())
    assert provider.stats.pages_visited == 3
    assert len(page_requests(log)) <= 3


def test_hard_cap_of_ten_pages_cannot_be_exceeded():
    assert AllowedCrawlerProvider(max_pages=999, enabled=True).max_pages == 10
    log: list[str] = []
    provider = make_provider(
        log, FakeTime(), max_pages=999, transport=httpx.MockTransport(_many_links_site(log))
    )
    run(provider.fetch())
    assert len(page_requests(log)) <= 10


# ---------------------------------------------------------------- storage + dedup

def test_run_and_store_updates_instead_of_duplicating(repo_factory):
    repo, _ = repo_factory("crawler.db")

    first = run(make_provider([], FakeTime()).run_and_store(repo))
    assert first.enabled is True
    assert first.opportunities_added >= 2
    total_after_first = len(repo.list_opportunities())

    second = run(make_provider([], FakeTime()).run_and_store(repo))
    assert second.opportunities_added == 0
    assert second.opportunities_updated == first.opportunities_added
    assert len(repo.list_opportunities()) == total_after_first


def test_run_and_store_never_downgrades_a_verified_record(repo_factory):
    repo, _ = repo_factory("crawler_verified.db")
    run(make_provider([], FakeTime()).run_and_store(repo))

    target = next(o for o in repo.list_opportunities() if o.source_url.endswith("/job-1"))
    repo.upsert_opportunity(
        target.model_copy(
            update={
                "source_status": SourceStatus.VERIFIED,
                "last_verified_at": datetime.now(timezone.utc),
            }
        )
    )

    again = run(make_provider([], FakeTime()).run_and_store(repo))
    assert again.skipped_duplicates >= 1
    refreshed = repo.get_opportunity(target.id)
    assert refreshed.source_status == SourceStatus.VERIFIED


def test_run_and_store_when_disabled_does_nothing(repo_factory):
    repo, _ = repo_factory("crawler_off.db")
    response = run(make_provider([], FakeTime(), enabled=False).run_and_store(repo))
    assert response.enabled is False
    assert response.pages_visited == 0
    assert repo.list_opportunities() == []