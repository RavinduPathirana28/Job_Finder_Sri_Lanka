# SkillBridge Lanka AI — Team Ownership, Branches & 12-Hour Plan

## 1. Strict File Ownership & Git Branches

Create four branches from `main` **after Phase 1 is approved and committed**:

| Member | Branch | Exclusive Ownership | Must NOT Modify |
|---|---|---|---|
| **Member 1** (Frontend & Voice) | `feature/frontend` | `frontend/` | Anything in `backend/` |
| **Member 2** (Backend & Orchestration — Contract Owner) | `feature/backend` | `backend/app/api/`, `backend/app/orchestration/`, `backend/app/models/`, `backend/app/database/`, `backend/app/services/llm_client.py`, `backend/app/main.py` | Member 3 & 4 agent internals / datasets (except contract fixes) |
| **Member 3** (Opportunity & Learning Agents) | `feature/learning-agents` | `backend/app/agents/opportunity_agent.py`, `backend/app/agents/learning_agent.py`, `backend/data/career_pathways.json`, `backend/data/mission_templates.json`, `backend/data/learning_resources.json` | `models/schemas.py`, `frontend/`, Member 4 files |
| **Member 4** (Proof, Career & Data Ingestion) | `feature/career-data` | `backend/app/agents/proof_agent.py`, `backend/app/agents/career_agent.py`, `backend/app/ingestion/`, `backend/data/opportunities.json` | `models/schemas.py`, `frontend/`, Member 3 files |

> **Rule:** Use separate Git worktrees or separate clones. Never run multiple coding agents against the same working directory.

---

## 2. Prioritized Implementation Checklist

### Priority P0 — Mandatory MVP (Hours 1–6)
- [ ] **M2:** FastAPI app bootstrap, CORS, SQLAlchemy init (`sqlite:///./skillbridge.db`), and `Repository` CRUD.
- [ ] **M2:** `llm_client.py` with Gemini free-tier integration, timeouts, caching, and `LIVE_AI` → `DEGRADED` → `OFFLINE_DEMO` fallback.
- [ ] **M2:** `orchestrator.py` connecting the 4 agents, state transitions, and `workflow_events` persistence.
- [ ] **M3:** `opportunity_agent.py` (profile + pasted job description + local dataset matching).
- [ ] **M3:** `learning_agent.py` (device-aware, localized missions + remedial follow-up generation).
- [ ] **M4:** `proof_agent.py` (objective answer checks + rubric scoring + `SkillEvidence` generation).
- [ ] **M4:** `career_agent.py` (readiness vs. demonstrated skill vs. eligibility + next steps).
- [ ] **M4:** Curated `backend/data/opportunities.json` with `SAMPLE` provenance labels.
- [ ] **M1:** Design system + responsive layout + Language switcher (`en`/`si`/`ta`) + Mode badge.
- [ ] **M1:** Landing page, Onboarding (with Demo A & Demo B quick-fill), Dashboard (with real Agent Activity panel).
- [ ] **M1:** Opportunity Explorer + Pasted Job Description Analyzer.
- [ ] **M1:** Mission Workspace + Submission/Evaluation screen + Remedial loop flow.
- [ ] **M1:** Persistent Skill Passport + Career Progression screen + Profile deletion.
- [ ] **All:** End-to-end verification of **Demo A** (Matara, A/L Commerce, Sinhala, Smartphone) & **Demo B** (Kandy, IT Undergrad, English, Laptop) in `OFFLINE_DEMO` and `LIVE_AI`.

### Priority P1 — After P0 Passes (Hours 6–8)
- [ ] **M4:** `PublicURLProvider` + `validator.py` (HTTPS-only, DNS/SSRF private IP blocking, redirect checks, HTML size/timeout limits, `FETCHED_UNVERIFIED` status, graceful fallback).
- [ ] **M1:** Browser Web Speech API voice input hook (`en`, best-effort `si`/`ta`) with editable transcript & fallback notice.
- [ ] **M1 & M3:** Full Sinhala & Tamil static UI dictionary + Unicode font verification (`Noto Sans Sinhala`, `Noto Sans Tamil`).
- [ ] **All:** Pytest suite covering all 17 required test cases.

### Priority P2 — Only If Time Remains (Hours 8–10)
- [ ] **M4:** `AllowedCrawlerProvider` (disabled by default, allowlist-only, robots.txt check, per-domain throttle, deduplication).
- [ ] **M2:** Admin-protected `POST /api/admin/crawler/run`.
- [ ] **All:** Optional Supabase PostgreSQL connection test via `DATABASE_URL`.

### Hours 10–12 — Demo Hardening
- [ ] Freeze architecture; bug fixes only.
- [ ] Verify page refresh preserves Skill Passport.
- [ ] Verify killing Gemini API key degrades cleanly without crashing.
- [ ] Mobile viewport check (Demo A smartphone flow).
- [ ] Rehearse Demo A & Demo B (`docs/DEMO_SCRIPT.md`).

---

## 3. Git Branching Workflow
```powershell
# After Phase 1 is committed to main:
git checkout -b feature/frontend         # Member 1
git checkout -b feature/backend          # Member 2
git checkout -b feature/learning-agents  # Member 3
git checkout -b feature/career-data      # Member 4
```
Merge order at Hour 4: `feature/backend` → `feature/learning-agents` & `feature/career-data` → `feature/frontend`.
