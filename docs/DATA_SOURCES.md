# SkillBridge Lanka AI — Opportunity Data Sources & Provenance Policy

## 1. Four-Source Modular Architecture

All opportunity ingestion passes through the abstract interface `OpportunityProvider` (`backend/app/ingestion/base_provider.py`) and outputs normalized `OpportunityRecord` objects. The Opportunity Intelligence Agent never depends on any specific provider implementation.

| Source | Provider Class | Default `source_status` | Availability |
|---|---|---|---|
| **Source A** — Local Dataset | `LocalDatasetProvider` | `SAMPLE` | Always enabled (mandatory fallback) |
| **Source B** — User-Pasted JD | `PastedDescriptionProvider` | `USER_PROVIDED` | Always enabled |
| **Source C** — Public Job URL | `PublicURLProvider` | `FETCHED_UNVERIFIED` | P1 (safe HTTPS fetch + fallback) |
| **Source D** — Allowlisted Crawler | `AllowedCrawlerProvider` | `FETCHED_UNVERIFIED` | P2 (**disabled by default**: `ENABLE_CRAWLER=false`) |

---

## 2. Source Status Definitions & UI Provenance Rules

Every opportunity displayed in the UI **must** render a visible status badge:

- `SAMPLE` — Curated educational/hackathon sample listing (never claimed to be a live vacancy).
- `USER_PROVIDED` — Extracted from text pasted by the learner (not independently verified).
- `FETCHED_UNVERIFIED` — Retrieved from a public URL or allowlisted crawl; requires user/admin verification at the original source.
- `VERIFIED` — Explicitly checked against an official source with `last_verified_at` recorded. Never assigned automatically by a fetch or crawl.
- `EXPIRED` — Past `expires_at` date.
- `UNAVAILABLE` — Original URL no longer reachable.

---

## 3. URL Fetch & Crawler Safety Controls (`validator.py`)

Before any outbound HTTP request (`Source C` or `Source D`):
1. **Scheme check:** Allow `https://` only. Reject `http://`, `file://`, `ftp://`, etc.
2. **SSRF & DNS validation:** Resolve hostname via `socket.getaddrinfo()` and reject any private, loopback (`127.0.0.0/8`, `::1`), link-local (`169.254.0.0/16`, `fe80::/10`), multicast, or reserved IP ranges.
3. **Redirect validation:** Disable automatic redirects or re-validate every `Location` redirect hop against steps 1 & 2 (max 3 hops).
4. **Content & size limits:** Allow `text/html` or `text/plain` only; max response size `512 KB`; strict timeout (`8s`).
5. **No bypass:** Never bypass logins, paywalls, CAPTCHAs, or anti-bot gates. If blocked or HTTP 401/403/429, return `fallback_required: true` and prompt the user to paste the job description.
6. **Untrusted text isolation:** Strip `<script>`, `<style>`, and HTML tags; truncate to safe length; wrap in delimited data blocks so fetched text is never treated as LLM instructions.
7. **Crawler restrictions (Source D only):**
   - Disabled unless `ENABLE_CRAWLER=true` and valid `X-Admin-Token` is provided.
   - Strict domain allowlist via `CRAWLER_ALLOWED_DOMAINS`.
   - Respect `robots.txt`.
   - Max depth `1`, max `10` pages per run, minimum `2.0s` delay per domain.
   - Deduplicate by normalized URL hash; update existing records rather than duplicating.
