"""Tests for POST /api/admin/crawler/run wiring with AllowedCrawlerProvider."""

from __future__ import annotations

import httpx
from fastapi.testclient import TestClient

from app.api.routes import passport as passport_routes
from app.ingestion.crawler_provider import AllowedCrawlerProvider
from app.main import app

SITE = "93.184.216.34"
HTML_HEADERS = {"content-type": "text/html; charset=utf-8"}

JOB_PAGE_HTML = (
    "<html><body><main><h1>Junior Data Analyst Intern</h1>"
    "<p>Looking for an undergraduate with Python, SQL, and Data Cleaning skills "
    "for a hybrid Colombo internship with weekly KPI reporting.</p></main></body></html>"
)


def _mock_transport() -> httpx.MockTransport:
    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.path == "/robots.txt":
            return httpx.Response(200, headers={"content-type": "text/plain"}, text="User-agent: *\nAllow: /")
        if request.url.path == "/careers/data-intern":
            return httpx.Response(200, headers=HTML_HEADERS, text=JOB_PAGE_HTML)
        return httpx.Response(404, text="not found")

    return httpx.MockTransport(handler)


def test_crawler_route_disabled_returns_403(monkeypatch):
    monkeypatch.setenv("ENABLE_CRAWLER", "false")
    with TestClient(app) as client:
        res = client.post("/api/admin/crawler/run")
    assert res.status_code == 403


def test_crawler_route_requires_valid_admin_token(monkeypatch):
    monkeypatch.setenv("ENABLE_CRAWLER", "true")
    monkeypatch.setenv("ADMIN_CRAWLER_TOKEN", "secret-token-123")
    with TestClient(app) as client:
        assert client.post("/api/admin/crawler/run").status_code == 401
        assert (
            client.post("/api/admin/crawler/run", headers={"X-Admin-Token": "wrong"}).status_code
            == 401
        )


def test_crawler_route_runs_provider_and_persists_opportunities(monkeypatch):
    monkeypatch.setenv("ENABLE_CRAWLER", "true")
    monkeypatch.setenv("ADMIN_CRAWLER_TOKEN", "secret-token-123")
    monkeypatch.setenv("CRAWLER_ALLOWED_DOMAINS", SITE)
    monkeypatch.setenv("CRAWLER_SEED_URLS", f"https://{SITE}/careers/data-intern")

    async def _no_sleep(_seconds: float) -> None:
        return None

    real_cls = AllowedCrawlerProvider

    def _patched_provider(**kwargs):
        return real_cls(transport=_mock_transport(), sleep=_no_sleep, **kwargs)

    monkeypatch.setattr(passport_routes, "AllowedCrawlerProvider", _patched_provider)

    with TestClient(app) as client:
        res = client.post(
            "/api/admin/crawler/run",
            headers={"X-Admin-Token": "secret-token-123"},
        )
        assert res.status_code == 200, res.text
        body = res.json()
        assert body["enabled"] is True
        assert body["pages_visited"] == 1
        assert body["opportunities_added"] + body["opportunities_updated"] == 1

        opps = client.get("/api/opportunities", params={"source_status": "FETCHED_UNVERIFIED"}).json()
        assert any(
            o["source_url"] == f"https://{SITE}/careers/data-intern"
            and o["source_type"] == "ALLOWLISTED_CRAWLER"
            for o in opps["items"]
        )
