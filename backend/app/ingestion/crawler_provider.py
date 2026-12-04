"""
Source D — AllowedCrawlerProvider (P2, optional, DISABLED BY DEFAULT)

A small, polite, allowlisted crawler for explicitly approved public career pages.

Safety rules enforced here:
  - Disabled unless ENABLE_CRAWLER=true.
  - Fail-closed domain allowlist (CRAWLER_ALLOWED_DOMAINS); checked for seeds, links AND every redirect hop.
  - HTTPS only; every URL passes validate_public_https_url (SSRF / private-IP protection).
  - robots.txt is fetched once per domain. A missing file (404/410) means allowed. Any other failure
    (401/403/5xx/network error) is treated as "disallowed".
  - Minimum 2 seconds between requests to the same domain (longer if robots.txt Crawl-delay says so).
  - Hard cap of 10 pages per run, depth 1 by default (seed pages + links found on them).
  - 512 KB per page, 8s timeout, HTML/plain text only.
  - Never bypasses 401/403/429, CAPTCHAs, or anti-bot gates; 429 stops crawling that domain.
  - Extracted records are FETCHED_UNVERIFIED, never VERIFIED. Existing VERIFIED records are not downgraded.
  - Page text is treated as untrusted data.

Configuration (environment variables):
  ENABLE_CRAWLER=true
  CRAWLER_ALLOWED_DOMAINS=example.lk,jobs.example.lk
  CRAWLER_SEED_URLS=https://example.lk/careers
"""

from __future__ import annotations

import asyncio
import hashlib
import os
import time
from collections import deque
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import TYPE_CHECKING, Awaitable, Callable, Deque, Dict, List, Optional, Set, Tuple
from urllib.parse import urljoin, urlparse, urlunparse
from urllib.robotparser import RobotFileParser

import httpx
from bs4 import BeautifulSoup

from app.ingestion.base_provider import IngestionResult, OpportunityProvider
from app.ingestion.pasted_provider import PastedDescriptionProvider
from app.ingestion.url_provider import BLOCKED_MARKERS, USER_AGENT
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
from app.models.schemas import (
    CrawlerRunResponse,
    OpportunityRecord,
    SourceStatus,
    SourceType,
)

if TYPE_CHECKING:  # avoid a runtime import cycle with the database layer
    from app.database.repository import Repository

ROBOTS_TOKEN = "SkillBridgeLankaAI"
MAX_PAGES_HARD_CAP = 10
MIN_DELAY_SECONDS = 2.0
MAX_ROBOTS_CRAWL_DELAY = 30.0
ROBOTS_MAX_BYTES = 64 * 1024
DEFAULT_LINK_KEYWORDS = (
    "job", "career", "intern", "vacanc", "opening", "opportunit", "training", "traineeship", "apprentice",
)


# ----------------------------------------------------------------------
# Small helpers
# ----------------------------------------------------------------------

def _env_flag(name: str) -> bool:
    return os.getenv(name, "false").strip().lower() in {"1", "true", "yes", "on"}


def _env_list(name: str) -> List[str]:
    return [part.strip() for part in os.getenv(name, "").split(",") if part.strip()]


def host_is_allowed(host: str, allowed_domains: List[str]) -> bool:
    """True if host equals an allowed domain or is a true subdomain of it."""
    host = (host or "").lower().rstrip(".")
    if not host:
        return False
    for domain in allowed_domains:
        domain = domain.lower().strip().rstrip(".")
        if domain and (host == domain or host.endswith("." + domain)):
            return True
    return False


def normalize_url(raw: str) -> str:
    """Lower-case scheme/host, drop fragment and default port, strip trailing slash."""
    raw = (raw or "").strip()
    parsed = urlparse(raw)
    if parsed.username or parsed.password:
        return raw  # leave untouched so the validator rejects embedded credentials
    scheme = parsed.scheme.lower()
    host = (parsed.hostname or "").lower().rstrip(".")
    try:
        port = parsed.port
    except ValueError:
        port = None
    if ":" in host:
        host = f"[{host}]"
    default_port = {"https": 443, "http": 80}.get(scheme)
    netloc = host if port in (None, default_port) else f"{host}:{port}"
    path = parsed.path or "/"
    if len(path) > 1 and path.endswith("/"):
        path = path.rstrip("/")
    return urlunparse((scheme, netloc, path, "", parsed.query, ""))


class _Skip(Exception):
    """Internal: a page was skipped for a known reason (never crashes the crawl)."""

    def __init__(self, reason: str, message: str = "") -> None:
        super().__init__(message or reason)
        self.reason = reason


@dataclass
class CrawlStats:
    pages_visited: int = 0
    skipped_duplicates: int = 0
    skipped_not_allowed: int = 0
    skipped_by_robots: int = 0
    skipped_restricted: int = 0
    skipped_non_listing: int = 0
    errors: int = 0


@dataclass
class _RobotsRules:
    parser: Optional[RobotFileParser]  # None means "disallow everything"
    crawl_delay: float = 0.0


# ----------------------------------------------------------------------
# Provider
# ----------------------------------------------------------------------

class AllowedCrawlerProvider(OpportunityProvider):
    source_type = SourceType.ALLOWLISTED_CRAWLER

    def __init__(
        self,
        *,
        allowed_domains: Optional[List[str]] = None,
        seed_urls: Optional[List[str]] = None,
        enabled: Optional[bool] = None,
        max_pages: int = MAX_PAGES_HARD_CAP,
        max_depth: int = 1,
        delay_seconds: float = MIN_DELAY_SECONDS,
        transport: Optional[httpx.AsyncBaseTransport] = None,
        sleep: Optional[Callable[[float], Awaitable[None]]] = None,
        clock: Optional[Callable[[], float]] = None,
        link_keywords: Tuple[str, ...] = DEFAULT_LINK_KEYWORDS,
    ) -> None:
        self.enabled = _env_flag("ENABLE_CRAWLER") if enabled is None else bool(enabled)
        raw_domains = allowed_domains if allowed_domains is not None else _env_list("CRAWLER_ALLOWED_DOMAINS")
        self.allowed_domains = [d.lower().strip().rstrip(".") for d in raw_domains if d and d.strip()]
        self.seed_urls = list(seed_urls) if seed_urls is not None else _env_list("CRAWLER_SEED_URLS")
        self.max_pages = max(1, min(int(max_pages), MAX_PAGES_HARD_CAP))
        self.max_depth = max(0, min(int(max_depth), 2))
        self.delay_seconds = max(MIN_DELAY_SECONDS, float(delay_seconds))
        self.link_keywords = tuple(k.lower() for k in link_keywords)

        self._transport = transport
        self._sleep = sleep or asyncio.sleep
        self._clock = clock or time.monotonic
        self._pasted_parser = PastedDescriptionProvider()

        self.stats = CrawlStats()
        self._reset_run_state()

    def _reset_run_state(self) -> None:
        self.stats = CrawlStats()
        self._robots: Dict[str, _RobotsRules] = {}
        self._robots_delay: Dict[str, float] = {}
        self._last_request: Dict[str, float] = {}
        self._blocked_domains: Set[str] = set()

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def fetch(
        self,
        *,
        query: Optional[str] = None,
        raw_text: Optional[str] = None,
        url: Optional[str] = None,
    ) -> IngestionResult:
        self._reset_run_state()

        if not self.enabled:
            return IngestionResult(
                opportunities=[],
                fallback_required=True,
                message="Crawler is disabled. Set ENABLE_CRAWLER=true only after approving sources.",
            )
        if not self.allowed_domains:
            return IngestionResult(
                opportunities=[],
                fallback_required=True,
                message="No allowed domains configured (CRAWLER_ALLOWED_DOMAINS). Crawler fails closed.",
            )
        seeds = [url] if url else self.seed_urls
        if not seeds:
            return IngestionResult(
                opportunities=[],
                fallback_required=True,
                message="No seed URLs configured (CRAWLER_SEED_URLS).",
            )

        records: List[OpportunityRecord] = []
        seen_record_urls: Set[str] = set()
        seen_keys: Set[Tuple[str, str]] = set()
        queued: Set[str] = set()
        queue: Deque[Tuple[str, int]] = deque()
        queue_limit = self.max_pages * 3

        for seed in seeds:
            norm = normalize_url(seed)
            if norm in queued:
                self.stats.skipped_duplicates += 1
                continue
            queued.add(norm)
            queue.append((norm, 0))

        async with httpx.AsyncClient(
            follow_redirects=False,
            timeout=FETCH_TIMEOUT_SECONDS,
            transport=self._transport,
        ) as client:
            while queue and self.stats.pages_visited < self.max_pages:
                current, depth = queue.popleft()
                try:
                    final_url, html = await self._fetch_page(client, current)
                except _Skip as skip:
                    self._count_skip(skip.reason)
                    if skip.reason == "budget":
                        break
                    continue

                final_norm = normalize_url(final_url)
                lowered = html.lower()
                if any(marker in lowered for marker in BLOCKED_MARKERS):
                    self.stats.skipped_restricted += 1
                    continue

                record = await self._build_record(final_norm, html)
                if record is None:
                    self.stats.skipped_non_listing += 1
                else:
                    host = urlparse(final_norm).hostname or ""
                    key = (record.title.strip().lower(), host)
                    if final_norm in seen_record_urls or key in seen_keys:
                        self.stats.skipped_duplicates += 1
                    else:
                        seen_record_urls.add(final_norm)
                        seen_keys.add(key)
                        records.append(record)

                if depth < self.max_depth:
                    for link in self._extract_links(final_norm, html):
                        if link in queued:
                            self.stats.skipped_duplicates += 1
                            continue
                        if len(queued) >= queue_limit:
                            break
                        queued.add(link)
                        queue.append((link, depth + 1))

        return IngestionResult(
            opportunities=records,
            fallback_required=False,
            warnings=self._warnings(),
            message=(
                f"Crawled {self.stats.pages_visited} page(s); extracted {len(records)} "
                "FETCHED_UNVERIFIED record(s). Verify each listing at its original source."
            ),
        )

    async def run_and_store(self, repo: "Repository") -> CrawlerRunResponse:
        """
        Run one crawl and upsert results. Returns the API response model.
        Intended for the admin route owned by Member 2:

            provider = AllowedCrawlerProvider()
            if not provider.enabled:
                raise HTTPException(403, ...)
            return await provider.run_and_store(repo)
        """
        if not self.enabled:
            return CrawlerRunResponse(
                enabled=False,
                message="Crawler is disabled. Set ENABLE_CRAWLER=true to allow manual runs.",
            )

        result = await self.fetch()
        existing_by_url = {
            o.source_url.strip().lower(): o
            for o in repo.list_opportunities()
            if o.source_url
        }

        added = updated = protected = 0
        for record in result.opportunities:
            existing = existing_by_url.get((record.source_url or "").strip().lower())
            if existing is not None and existing.source_status == SourceStatus.VERIFIED:
                protected += 1  # never downgrade a VERIFIED record to FETCHED_UNVERIFIED
                continue
            repo.upsert_opportunity(record)
            if existing is None:
                added += 1
            else:
                updated += 1

        return CrawlerRunResponse(
            enabled=True,
            pages_visited=self.stats.pages_visited,
            opportunities_added=added,
            opportunities_updated=updated,
            skipped_duplicates=self.stats.skipped_duplicates + protected,
            message=result.message,
        )

    # ------------------------------------------------------------------
    # Fetching
    # ------------------------------------------------------------------

    def _is_allowed(self, url: str) -> bool:
        parsed = urlparse(url)
        host = (parsed.hostname or "").lower()
        return (
            parsed.scheme == "https"
            and bool(host)
            and host not in self._blocked_domains
            and host_is_allowed(host, self.allowed_domains)
        )

    def _count_skip(self, reason: str) -> None:
        if reason == "not_allowed":
            self.stats.skipped_not_allowed += 1
        elif reason == "robots":
            self.stats.skipped_by_robots += 1
        elif reason == "restricted":
            self.stats.skipped_restricted += 1
        elif reason == "budget":
            return
        else:
            self.stats.errors += 1

    def _delay_for(self, host: str) -> float:
        return max(self.delay_seconds, self._robots_delay.get(host, 0.0))

    async def _throttle(self, host: str) -> None:
        last = self._last_request.get(host)
        if last is not None:
            wait = self._delay_for(host) - (self._clock() - last)
            if wait > 0:
                await self._sleep(wait)
        self._last_request[host] = self._clock()

    async def _fetch_page(self, client: httpx.AsyncClient, start_url: str) -> Tuple[str, str]:
        headers = {
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,text/plain;q=0.9",
        }
        current = start_url

        for _ in range(MAX_REDIRECTS + 1):
            if not self._is_allowed(current):
                raise _Skip("not_allowed", "URL is outside the crawler allowlist.")
            try:
                await asyncio.to_thread(validate_public_https_url, current)
            except URLSecurityError as exc:
                raise _Skip("not_allowed", str(exc)) from exc
            except URLResolutionError as exc:
                raise _Skip("error", str(exc)) from exc

            if not await self._robots_allows(client, current):
                raise _Skip("robots", "Blocked by robots.txt.")
            if self.stats.pages_visited >= self.max_pages:
                raise _Skip("budget", "Page budget exhausted.")

            host = (urlparse(current).hostname or "").lower()
            await self._throttle(host)
            self.stats.pages_visited += 1

            try:
                async with client.stream("GET", current, headers=headers) as resp:
                    if resp.status_code in {301, 302, 303, 307, 308}:
                        location = resp.headers.get("location")
                        if not location:
                            raise _Skip("error", "Redirect without Location header.")
                        current = normalize_url(urljoin(current, location))
                        continue
                    if resp.status_code == 429:
                        self._blocked_domains.add(host)
                        raise _Skip("restricted", "Rate limited; stopping this domain.")
                    if resp.status_code in {401, 403}:
                        raise _Skip("restricted", "Access restricted.")
                    if resp.status_code != 200:
                        raise _Skip("error", f"HTTP {resp.status_code}.")
                    if not is_allowed_content_type(resp.headers.get("content-type", "")):
                        raise _Skip("error", "Not an HTML/plain-text page.")

                    chunks: List[bytes] = []
                    total = 0
                    async for chunk in resp.aiter_bytes():
                        total += len(chunk)
                        if total > MAX_HTML_BYTES:
                            raise _Skip("error", "Page exceeded the size limit.")
                        chunks.append(chunk)
                    encoding = resp.encoding or "utf-8"
                    return current, b"".join(chunks).decode(encoding, errors="replace")
            except httpx.HTTPError as exc:
                raise _Skip("error", "Network error.") from exc

        raise _Skip("error", "Too many redirects.")

    # ------------------------------------------------------------------
    # robots.txt
    # ------------------------------------------------------------------

    async def _robots_allows(self, client: httpx.AsyncClient, url: str) -> bool:
        parsed = urlparse(url)
        origin = f"https://{parsed.netloc.lower()}"
        rules = self._robots.get(origin)
        if rules is None:
            rules = await self._load_robots(client, origin)
            self._robots[origin] = rules
        if rules.parser is None:
            return False
        return rules.parser.can_fetch(ROBOTS_TOKEN, url)

    async def _load_robots(self, client: httpx.AsyncClient, origin: str) -> _RobotsRules:
        host = (urlparse(origin).hostname or "").lower()
        status = 0
        body = b""
        try:
            await self._throttle(host)
            async with client.stream(
                "GET", f"{origin}/robots.txt", headers={"User-Agent": USER_AGENT}
            ) as resp:
                status = resp.status_code
                if status == 200:
                    chunks: List[bytes] = []
                    total = 0
                    async for chunk in resp.aiter_bytes():
                        total += len(chunk)
                        if total > ROBOTS_MAX_BYTES:
                            break
                        chunks.append(chunk)
                    body = b"".join(chunks)
        except httpx.HTTPError:
            return _RobotsRules(parser=None)

        parser = RobotFileParser()
        if status in (404, 410):
            parser.parse([])
            parser.allow_all = True
            return _RobotsRules(parser=parser)
        if status != 200:
            return _RobotsRules(parser=None)  # unreadable robots.txt -> be conservative

        parser.parse(body.decode("utf-8", errors="replace").splitlines())
        delay = parser.crawl_delay(ROBOTS_TOKEN)
        crawl_delay = min(float(delay), MAX_ROBOTS_CRAWL_DELAY) if delay else 0.0
        if crawl_delay:
            self._robots_delay[host] = crawl_delay
        return _RobotsRules(parser=parser, crawl_delay=crawl_delay)

    # ------------------------------------------------------------------
    # Extraction
    # ------------------------------------------------------------------

    def _extract_links(self, base_url: str, html: str) -> List[str]:
        soup = BeautifulSoup(html, "html.parser")
        links: List[str] = []
        for anchor in soup.find_all("a", href=True):
            href = anchor["href"].strip()
            if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
                continue
            candidate = normalize_url(urljoin(base_url, href))
            parsed = urlparse(candidate)
            if parsed.scheme != "https" or not self._is_allowed(candidate):
                continue
            haystack = f"{parsed.path} {anchor.get_text(' ', strip=True)}".lower()
            if not any(keyword in haystack for keyword in self.link_keywords):
                continue
            links.append(candidate)
        return links

    async def _build_record(self, final_url: str, html: str) -> Optional[OpportunityRecord]:
        page_title, clean_text = extract_clean_text_from_html(html)
        if len(clean_text) < 40:
            return None
        parsed = await self._pasted_parser.fetch(raw_text=f"{page_title}\n{clean_text}")
        if not parsed.opportunities:
            return None
        base = parsed.opportunities[0]
        if not base.required_skills:
            return None  # index/landing pages without recognisable skills are not listings

        record_id = f"opp-crawl-{hashlib.sha256(final_url.lower().encode('utf-8')).hexdigest()[:12]}"
        return OpportunityRecord(
            id=record_id,
            title=page_title or base.title,
            organization=None,
            category=base.category,
            district_or_remote=base.district_or_remote,
            education_requirements=base.education_requirements,
            required_skills=base.required_skills,
            eligibility_constraints=base.eligibility_constraints,
            description=clean_text[:4500],
            source_url=final_url,
            source_type=SourceType.ALLOWLISTED_CRAWLER,
            source_status=SourceStatus.FETCHED_UNVERIFIED,
            retrieved_at=datetime.now(timezone.utc),
            last_verified_at=None,
            expires_at=None,
        )

    def _warnings(self) -> List[str]:
        s = self.stats
        notes: List[str] = []
        if s.skipped_by_robots:
            notes.append(f"{s.skipped_by_robots} page(s) skipped: robots.txt disallows them or could not be read.")
        if s.skipped_not_allowed:
            notes.append(f"{s.skipped_not_allowed} URL(s) skipped: outside the allowlist or unsafe.")
        if s.skipped_restricted:
            notes.append(f"{s.skipped_restricted} page(s) skipped: access restricted or rate limited.")
        if s.skipped_non_listing:
            notes.append(f"{s.skipped_non_listing} page(s) skipped: no recognisable listing details.")
        if s.errors:
            notes.append(f"{s.errors} page(s) failed to load.")
        return notes