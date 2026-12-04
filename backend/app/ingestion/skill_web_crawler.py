"""
SkillBridge Lanka AI — Strict Profile-Aware Web Job Crawler & Skill Matcher

Analyzes a learner's profile (existing_skills, career_interests, career_goal,
education_level, district) to derive targeted search queries, crawls public
HTTPS job sources (plus AllowedCrawlerProvider seeds if configured), validates
every URL via validate_public_https_url (SSRF protection), and returns ONLY
opportunities that directly match that learner's specific skills and goal.
"""

from __future__ import annotations

import asyncio
import hashlib
import re
from datetime import datetime, timezone
from typing import List, Optional, Set, Tuple
from urllib.parse import quote_plus

import httpx

from app.ingestion.crawler_provider import AllowedCrawlerProvider
from app.ingestion.pasted_provider import KNOWN_SKILLS
from app.ingestion.validator import (
    extract_clean_text_from_html,
    validate_public_https_url,
)
from app.models.schemas import (
    OpportunityRecord,
    ProfileRead,
    SourceStatus,
    SourceType,
)

REMOTIVE_API_URL = "https://remotive.com/api/remote-jobs"
ARBEITNOW_API_URL = "https://www.arbeitnow.com/api/job-board-api"
WEB_CRAWL_TIMEOUT_SECONDS = 6.0

_STOP_WORDS = {
    "and", "the", "for", "with", "from", "into", "that", "this", "have",
    "learn", "land", "want", "local", "find", "work", "job", "jobs", "role",
    "roles", "become", "get", "start", "career", "basic", "simple", "junior",
    "intern", "internship", "trainee", "assistant", "sri", "lanka", "shops",
}

_SKILL_SYNONYM_GROUPS: List[Set[str]] = [
    {"python"},
    {"sql", "mysql", "postgresql", "postgres", "database"},
    {"data cleaning", "data analytics", "data analysis", "data analyst", "etl", "csv", "retail kpi calculation", "kpi"},
    {"daily cashbook recording", "bookkeeping", "cashbook", "accounting", "accounts", "ledger", "profit & loss", "simple profit & loss calculation", "expense categorization"},
    {"spreadsheets", "excel", "google sheets", "mobile spreadsheet basics"},
    {"react", "frontend", "javascript", "typescript", "web development"},
    {"fastapi", "backend", "rest api", "api", "api input validation", "debugging"},
    {"customer communication", "customer support", "order tracking"},
    {"graphic design", "ui", "ux", "figma", "canva"},
    {"digital marketing", "seo", "social media"},
]


def _normalize_skill_tokens(skills: List[str]) -> Set[str]:
    """Expand user skills into canonical matching tokens (excluding generic 'basic arithmetic' unless paired with commerce)."""
    expanded: Set[str] = set()
    raw_lower = {s.strip().lower() for s in skills if s.strip()}

    for s in raw_lower:
        if s == "basic arithmetic":
            continue
        expanded.add(s)
        for group in _SKILL_SYNONYM_GROUPS:
            if s in group or any(g in s for g in group):
                expanded.update(group)
    return expanded


def _extract_goal_and_interest_tokens(profile: ProfileRead, career_goal: Optional[str] = None) -> Set[str]:
    goal_text = f"{career_goal or profile.career_goal} {' '.join(profile.career_interests)}".lower()
    tokens: Set[str] = set()

    for group in _SKILL_SYNONYM_GROUPS:
        if any(g in goal_text for g in group):
            tokens.update(group)

    for word in re.split(r"\W+", goal_text):
        if len(word) >= 3 and word not in _STOP_WORDS:
            tokens.add(word)
    return tokens


def build_profile_search_queries(profile: ProfileRead, career_goal: Optional[str] = None) -> List[str]:
    """
    Generate 1-3 specific search queries from the user's skills, interests, and career goal.
    """
    goal = (career_goal or profile.career_goal or "").strip()
    queries: List[str] = []

    # 1. User's explicit technical/domain skills (most unique to the user)
    for skill in profile.existing_skills:
        clean = skill.strip()
        if clean and clean.lower() not in {"basic arithmetic"} and clean not in queries:
            queries.append(clean)

    # 2. User's career interests
    for interest in profile.career_interests:
        clean = interest.strip()
        if clean and clean not in queries:
            queries.append(clean)

    # 3. Domain keywords in career goal
    goal_lower = goal.lower()
    role_keywords = [
        ("data analyst", "data analyst"),
        ("data", "data analyst"),
        ("bookkeep", "bookkeeping"),
        ("account", "accounting"),
        ("cashbook", "accounting"),
        ("business admin", "business administration"),
        ("software", "software developer"),
        ("frontend", "frontend developer"),
        ("backend", "backend developer"),
        ("full-stack", "full stack developer"),
        ("react", "react"),
        ("python", "python"),
        ("sql", "sql"),
        ("qa", "qa engineer"),
        ("marketing", "digital marketing"),
        ("design", "graphic design"),
    ]
    for token, mapped in role_keywords:
        if token in goal_lower and mapped.lower() not in {q.lower() for q in queries}:
            queries.append(mapped)

    if not queries and goal:
        words = [w for w in re.split(r"\W+", goal) if len(w) > 2 and w.lower() not in _STOP_WORDS][:3]
        if words:
            queries.append(" ".join(words))

    return queries[:3] or ["junior"]


def _extract_skills_from_text(text: str, tags: Optional[List[str]] = None) -> List[str]:
    found: List[str] = []
    lower = text.lower()

    if tags:
        for tag in tags:
            clean_tag = tag.strip()
            if clean_tag and len(clean_tag) <= 32 and clean_tag not in found:
                found.append(clean_tag.title() if clean_tag.islower() else clean_tag)

    for canonical, patterns in KNOWN_SKILLS.items():
        if any(p in lower for p in patterns) and canonical not in found:
            found.append(canonical)

    extra_skill_map = {
        "Python": ("python",),
        "SQL": ("sql", "postgres", "mysql"),
        "Data Cleaning": ("data cleaning", "etl", "data preparation", "csv"),
        "Excel / Spreadsheets": ("excel", "spreadsheet", "google sheets"),
        "Daily Cashbook Recording": ("bookkeeping", "cashbook", "ledger", "invoicing"),
        "Expense Categorization": ("accounts payable", "expense", "reconciliation", "accounting"),
        "Financial Reporting": ("financial report", "p&l", "profit and loss", "balance sheet"),
        "React": ("react", "typescript", "javascript"),
        "REST APIs": ("rest api", "fastapi", "api"),
    }
    for skill_name, keywords in extra_skill_map.items():
        if any(k in lower for k in keywords) and skill_name not in found:
            found.append(skill_name)

    return found[:6] or ["Practical Problem Solving"]


def score_opportunity_for_profile(
    profile: ProfileRead,
    opp: OpportunityRecord,
    career_goal: Optional[str] = None,
) -> int:
    """
    Strictly score an opportunity against THIS user's specific skills and career goal.
    Returns 0 if the opportunity does not match the user's skills/domain so unrelated
    jobs are never shown.
    """
    skill_tokens = _normalize_skill_tokens(profile.existing_skills)
    goal_tokens = _extract_goal_and_interest_tokens(profile, career_goal)

    opp_skills_lower = [s.strip().lower() for s in opp.required_skills if s.strip()]
    opp_skills_text = " ".join(opp_skills_lower)
    title_and_cat = f"{opp.title} {opp.category}".lower()
    full_text = f"{title_and_cat} {opp_skills_text} {opp.description}".lower()

    # Count direct skill matches against opp.required_skills and title
    matched_skill_count = 0
    for opp_sk in opp_skills_lower:
        if opp_sk == "basic arithmetic":
            continue
        if opp_sk in skill_tokens or any(tok in opp_sk for tok in skill_tokens if len(tok) >= 3):
            matched_skill_count += 1

    # Also check if user's skill tokens appear directly in the job title/skills
    title_skill_hits = sum(
        1 for tok in skill_tokens if len(tok) >= 3 and (tok in title_and_cat or tok in opp_skills_text)
    )

    # Check if user's goal/interest tokens appear in the job title, category, or required skills
    goal_hits_in_title_or_skills = sum(
        1
        for tok in goal_tokens
        if len(tok) >= 3 and (tok in title_and_cat or tok in opp_skills_text)
    )

    # STRICT GATE: If neither the user's specific skills nor their specific career goal
    # match this job's title/category/required_skills, reject it completely (score = 0)!
    if matched_skill_count == 0 and title_skill_hits == 0 and goal_hits_in_title_or_skills == 0:
        return 0

    # If the user has explicit technical skills (e.g. Python, SQL, React), reject jobs
    # that don't match ANY of their skills unless the job title directly matches their career goal.
    if skill_tokens and matched_skill_count == 0 and title_skill_hits == 0 and goal_hits_in_title_or_skills < 2:
        return 0

    score = (
        matched_skill_count * 12
        + title_skill_hits * 6
        + goal_hits_in_title_or_skills * 5
    )

    # District match bonus (only for jobs that already passed the strict skill gate)
    opp_loc = opp.district_or_remote.lower()
    user_dist = profile.district.strip().lower()
    if user_dist and user_dist in opp_loc:
        score += 8
    elif "remote" in opp_loc or "hybrid" in opp_loc:
        score += 4
    else:
        # Different Sri Lankan district (e.g. Jaffna or Galle when user is in Matara or Kandy):
        # penalize so user doesn't see local on-site jobs from other districts unless skills strongly match
        score -= 5

    # Prefer live web-crawled or user-provided jobs when scores are close
    if opp.source_status == SourceStatus.FETCHED_UNVERIFIED:
        score += 5
    elif opp.source_status == SourceStatus.USER_PROVIDED:
        score += 6

    return max(0, score)


async def _crawl_remotive_by_query(
    client: httpx.AsyncClient, query: str
) -> List[OpportunityRecord]:
    url = f"{REMOTIVE_API_URL}?search={quote_plus(query)}&limit=8"
    try:
        await asyncio.to_thread(validate_public_https_url, url)
        resp = await client.get(url, headers={"Accept": "application/json"})
        if resp.status_code != 200:
            return []
        payload = resp.json()
        jobs = payload.get("jobs", [])[:8]
    except Exception:
        return []

    records: List[OpportunityRecord] = []
    now = datetime.now(timezone.utc)
    for job in jobs:
        title = str(job.get("title") or "").strip()
        job_url = str(job.get("url") or "").strip()
        company = str(job.get("company_name") or "Remote Employer").strip()
        category = str(job.get("category") or "Remote Opportunity").strip()
        location = str(job.get("candidate_required_location") or "Remote").strip()
        raw_html = str(job.get("description") or "")
        tags = [str(t) for t in (job.get("tags") or []) if t]

        if not title or not job_url.startswith("https://"):
            continue

        _, clean_desc = extract_clean_text_from_html(f"<html><body>{raw_html}</body></html>")
        if len(clean_desc) < 30:
            clean_desc = f"{title} at {company} ({category}). Skills: {', '.join(tags)}."

        skills = _extract_skills_from_text(f"{title} {clean_desc}", tags=tags)
        rec_id = f"opp-web-{hashlib.sha256(job_url.lower().encode('utf-8')).hexdigest()[:12]}"

        records.append(
            OpportunityRecord(
                id=rec_id,
                title=title[:190],
                organization=company[:140],
                category=category[:55],
                district_or_remote=f"Remote ({location})"[:95],
                education_requirements=["Skill-based / Portfolio Evidence"],
                required_skills=skills,
                eligibility_constraints=[
                    "Live web-crawled listing — verify geographic & eligibility details on the original posting."
                ],
                description=clean_desc[:1800],
                source_url=job_url,
                source_type=SourceType.ALLOWLISTED_CRAWLER,
                source_status=SourceStatus.FETCHED_UNVERIFIED,
                retrieved_at=now,
            )
        )
    return records


async def _crawl_arbeitnow(
    client: httpx.AsyncClient, queries: List[str]
) -> List[OpportunityRecord]:
    try:
        await asyncio.to_thread(validate_public_https_url, ARBEITNOW_API_URL)
        resp = await client.get(ARBEITNOW_API_URL, headers={"Accept": "application/json"})
        if resp.status_code != 200:
            return []
        jobs = (resp.json().get("data") or [])[:50]
    except Exception:
        return []

    query_tokens = {
        tok.lower()
        for q in queries
        for tok in re.split(r"\W+", q)
        if len(tok) > 2 and tok.lower() not in _STOP_WORDS
    }
    records: List[OpportunityRecord] = []
    now = datetime.now(timezone.utc)

    for job in jobs:
        title = str(job.get("title") or "").strip()
        job_url = str(job.get("url") or "").strip()
        company = str(job.get("company_name") or "Global Employer").strip()
        location = str(job.get("location") or "Remote").strip()
        remote = bool(job.get("remote", False))
        raw_html = str(job.get("description") or "")
        tags = [str(t) for t in (job.get("tags") or []) if t]

        haystack = f"{title} {' '.join(tags)}".lower()
        if not query_tokens or not any(tok in haystack for tok in query_tokens):
            continue
        if not title or not job_url.startswith("https://"):
            continue

        _, clean_desc = extract_clean_text_from_html(f"<html><body>{raw_html}</body></html>")
        skills = _extract_skills_from_text(f"{title} {clean_desc}", tags=tags)
        rec_id = f"opp-web-{hashlib.sha256(job_url.lower().encode('utf-8')).hexdigest()[:12]}"

        records.append(
            OpportunityRecord(
                id=rec_id,
                title=title[:190],
                organization=company[:140],
                category=(tags[0] if tags else "Career Opportunity")[:55],
                district_or_remote=("Remote" if remote else location)[:95],
                education_requirements=["Skill-based / Portfolio Evidence"],
                required_skills=skills,
                eligibility_constraints=[
                    "Live web-crawled listing — confirm requirements directly with the employer."
                ],
                description=(clean_desc or title)[:1800],
                source_url=job_url,
                source_type=SourceType.ALLOWLISTED_CRAWLER,
                source_status=SourceStatus.FETCHED_UNVERIFIED,
                retrieved_at=now,
            )
        )
        if len(records) >= 6:
            break

    return records


async def crawl_jobs_for_profile(
    profile: ProfileRead,
    career_goal: Optional[str] = None,
) -> List[OpportunityRecord]:
    """
    Crawl live web job listings tailored specifically to THIS learner's skills and goal.
    """
    queries = build_profile_search_queries(profile, career_goal)
    collected: List[OpportunityRecord] = []
    seen_urls: Set[str] = set()

    # 1. AllowedCrawlerProvider (if enabled with seed URLs)
    crawler = AllowedCrawlerProvider()
    if crawler.enabled and crawler.allowed_domains and crawler.seed_urls:
        try:
            crawl_res = await crawler.fetch()
            for opp in crawl_res.opportunities:
                key = (opp.source_url or opp.id).lower()
                if key not in seen_urls:
                    seen_urls.add(key)
                    collected.append(opp)
        except Exception:
            pass

    # 2. Skill-targeted live web crawl
    try:
        async with httpx.AsyncClient(timeout=WEB_CRAWL_TIMEOUT_SECONDS) as client:
            tasks = [_crawl_remotive_by_query(client, q) for q in queries[:3]]
            tasks.append(_crawl_arbeitnow(client, queries))
            results = await asyncio.gather(*tasks, return_exceptions=True)
            for batch in results:
                if isinstance(batch, list):
                    for opp in batch:
                        key = (opp.source_url or opp.id).lower()
                        if key not in seen_urls:
                            seen_urls.add(key)
                            collected.append(opp)
    except Exception:
        pass

    scored: List[Tuple[int, OpportunityRecord]] = [
        (score_opportunity_for_profile(profile, opp, career_goal), opp)
        for opp in collected
    ]
    relevant = [(s, opp) for s, opp in scored if s >= 10]
    relevant.sort(key=lambda pair: pair[0], reverse=True)
    return [opp for _, opp in relevant[:6]]


def rank_and_filter_for_profile(
    profile: ProfileRead,
    opportunities: List[OpportunityRecord],
    career_goal: Optional[str] = None,
    limit: int = 5,
) -> List[OpportunityRecord]:
    """
    Return ONLY opportunities that strictly match this specific learner's skills
    and career goal (score >= 10). Never returns unrelated jobs.
    """
    scored = [
        (score_opportunity_for_profile(profile, opp, career_goal), opp)
        for opp in opportunities
    ]
    matched = [(s, opp) for s, opp in scored if s >= 10]
    matched.sort(
        key=lambda pair: (
            1 if pair[1].source_status == SourceStatus.FETCHED_UNVERIFIED else 0,
            pair[0],
        ),
        reverse=True,
    )
    return [opp for _, opp in matched[:limit]]
