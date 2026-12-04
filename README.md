# SkillBridge Lanka AI

> **Learn → Practice → Prove → Earn**  
> An opportunity-driven, multi-agent education and career platform for Sri Lankan school leavers, university students, and fresh graduates.

**Hackathon Category:** Group B — Learn & Earn: Agents for Education and Careers  
**Current Version:** `v0.2.0` (Full P0–P2 vertical slice implemented across backend, multi-agent orchestration, ingestion, and trilingual frontend)

---

## Overview

SkillBridge Lanka AI starts from a real career goal, internship description, or earning opportunity and works backward to build personalized, practical learning missions—evaluating submissions against structured rubrics, adapting difficulty with remedial missions on weakness, and maintaining a persistent **Skill Passport**.

### Key Capabilities

- **4 Collaborating AI Agents** coordinated by a typed state-machine orchestrator (`WorkflowContext.transition()` enforced across all stages, returning `409 Conflict` on invalid transitions and recording persistent `workflow_events`):
  1. **Opportunity Intelligence Agent** (`opportunity_agent.py`) — analyzes learner profiles, pasted job descriptions, imported public URLs, curated local opportunities, and skill-matched web results with Sri Lankan skill synonym normalization and gap analysis.
  2. **Adaptive Learning Agent** (`learning_agent.py`) — generates device- and connectivity-aware, localized (English / Sinhala / Tamil) practical missions, study recommendations, and targeted remedial follow-up missions.
  3. **Proof-of-Skill Agent** (`proof_agent.py`) — grades submissions using deterministic objective checks (numeric/MCQ) plus bounded Gemini rubric critique with prompt-injection delimiters, generating verifiable `SkillEvidence` records.
  4. **Career Progression Agent** (`career_agent.py`) — provides `LIVE_AI` Gemini-enriched career roadmaps with deterministic fallback recommendations for NVQ/VTA/AAT vocational pathways, university programs, internships, and portfolio steps.
- **3 Operating Modes (All 4 Agents):** `LIVE_AI` (Google Gemini free tier via `GEMINI_API_KEY` with timeout, retry, in-memory prompt-hash caching, and Pydantic validation) → `DEGRADED` (deterministic rules/templates when the API is unavailable) → `OFFLINE_DEMO` (zero-key deterministic scenarios).
- **Learner Accounts & Authentication:** Username/email registration and login with salted **PBKDF2-SHA256** password hashing, username availability checks, and persistent learner profile management.
- **Learning Hub & Curated Study Resources:** Auto-seeded study materials filterable by type, language, and difficulty, personalized skill-gap recommendations, and synced completion tracking across the Learning Hub (`/learn`) and active Mission view.
- **Modular Opportunity Ingestion & Safe Web Discovery:**
  - **Source A (`SAMPLE`):** Auto-seeded curated Sri Lankan opportunity dataset (`local_provider.py`).
  - **Source B (`USER_PROVIDED`):** Learner-pasted job descriptions (`pasted_provider.py`).
  - **Source C (`PUBLIC_URL`):** HTTPS-only public job URL import with strict SSRF protection (blocks private/loopback/link-local/CGNAT IPs, unsafe redirects, and responses over 512 KB) and paste-text fallback (`url_provider.py` + `validator.py`).
  - **Profile-Aware Web Discovery:** Live skill-targeted web job crawling and strict per-profile relevance ranking (`skill_web_crawler.py`, triggered via `GET /api/opportunities?profile_id=...&crawl_web=true`).
  - **Admin Allowlisted Crawler:** Disabled by default (`ENABLE_CRAWLER=false`), enforces `robots.txt`, rate limits, page caps, allowlist filtering, and `X-Admin-Token` authentication (`crawler_provider.py` via `POST /api/admin/crawler/run`).
- **Dual Database Support & Migration:** SQLAlchemy via `DATABASE_URL` — defaults to local **SQLite** (`sqlite:///./skillbridge.db`) for zero-setup demos, and switches cleanly to **Supabase PostgreSQL** (`postgresql+psycopg://...`) with configurable connection pooling and a dedicated migration script (`backend/scripts/migrate_sqlite_to_supabase.py`).
- **Trilingual Sri Lankan Localization & Accessible UX:** Full English, Sinhala, and Tamil UI switching, all 25 Sri Lankan districts, device/connectivity-aware mission design, ambient hero video backdrop, and progressive **Web Speech API** voice input (onboarding, JD paste, and mission written reasoning) with editable text fallback and zero raw audio persistence.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Python 3.11+, FastAPI, Uvicorn, SQLAlchemy 2, Pydantic v2, HTTPX, BeautifulSoup4, `psycopg` / `psycopg2-binary` |
| **AI / LLM** | Google Gemini API (`gemini-2.0-flash` default) with structured JSON validation & deterministic offline fallback |
| **Database** | SQLite (default local) or Supabase PostgreSQL (`DATABASE_URL`) |
| **Frontend** | React 18, TypeScript 5, Vite 6, React Router 6, Tailwind CSS v4, Lucide React |
| **Testing** | Pytest (15 backend test modules covering agents, orchestrator state machine, auth, resources, URL/SSRF safety, and crawler routes) |

---

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   │   ├── opportunity_agent.py   # Agent 1: Opportunity & skill-gap intelligence
│   │   │   ├── learning_agent.py      # Agent 2: Localized adaptive & remedial missions
│   │   │   ├── proof_agent.py         # Agent 3: Objective + rubric evaluation & evidence
│   │   │   └── career_agent.py        # Agent 4: Career pathways (Gemini + deterministic fallback)
│   │   ├── api/
│   │   │   ├── auth_utils.py          # PBKDF2-SHA256 hashing & session token helpers
│   │   │   └── routes/
│   │   │       ├── auth.py            # /api/auth/* (register, login, check-username)
│   │   │       ├── profiles.py        # /api/profiles/*
│   │   │       ├── opportunities.py   # /api/opportunities/* (list, analyze, import-url, web crawl)
│   │   │       ├── missions.py        # /api/missions/* (generate, get, submit)
│   │   │       ├── resources.py       # /api/resources/* (catalog, recommendations, completion)
│   │   │       └── passport.py        # /api/passport, /api/progress, /api/workflows, /api/admin/crawler/run
│   │   ├── database/
│   │   │   └── repository.py          # SQLAlchemy repository, seeding & passport builder
│   │   ├── ingestion/
│   │   │   ├── base.py                # Provider interface
│   │   │   ├── local_provider.py      # Source A: Curated Sri Lankan opportunities
│   │   │   ├── pasted_provider.py     # Source B: User-pasted JD parser
│   │   │   ├── url_provider.py        # Source C: Safe public URL importer
│   │   │   ├── validator.py           # HTTPS & SSRF validation
│   │   │   ├── crawler_provider.py    # Admin allowlisted robots.txt-compliant crawler
│   │   │   └── skill_web_crawler.py   # Profile-aware skill-targeted live web job crawler
│   │   ├── models/
│   │   │   ├── database.py            # SQLAlchemy engine, pooling & ORM tables
│   │   │   └── schemas.py             # Shared Pydantic request/response contracts
│   │   ├── orchestration/
│   │   │   ├── workflow_state.py      # Typed state machine & transition guards
│   │   │   └── orchestrator.py        # Multi-agent supervisor orchestrator
│   │   ├── services/
│   │   │   ├── llm_client.py          # Gemini client with caching, retry & fallback
│   │   │   ├── opportunity_service.py # Skill normalization & matching utilities
│   │   │   └── evaluation_service.py  # Deterministic scoring helpers
│   │   └── main.py                    # FastAPI entrypoint, CORS, error handlers & startup seeding
│   ├── data/                          # Curated opportunities & learning resource datasets
│   ├── scripts/
│   │   └── migrate_sqlite_to_supabase.py  # One-shot SQLite → Supabase PostgreSQL migration
│   ├── tests/                         # 15 Pytest test modules
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── videos/
│   │       └── hero-bg.mp4            # Ambient all-page hero background video
│   └── src/
│       ├── components/                # Layout (trilingual navbar + video backdrop), InitialLoader
│       ├── hooks/                     # useVoiceInput (Web Speech API)
│       ├── i18n/                      # LanguageContext & EN/SI/TA translations
│       ├── pages/                     # Landing, Onboarding/Login, Dashboard, Opportunities,
│       │                              # Mission, LearningHub, Passport, Profile
│       ├── services/                  # apiClient, voiceTranscription, typed mock helpers
│       └── types/                     # TypeScript interfaces matching backend schemas
└── docs/
    ├── ARCHITECTURE.md                # System design, 4-agent workflow, state machine, DB schema
    ├── API_CONTRACT.md                # REST API contract & JSON examples
    ├── DATA_SOURCES.md                # Source providers, SSRF safety & provenance rules
    └── TEAM_TASKS.md                  # Team ownership, branches & checklist
```

---

## API Overview

Interactive OpenAPI docs are available at `http://localhost:8000/docs` once the backend is running.

| Group | Endpoints |
|---|---|
| **Health** | `GET /api/health` |
| **Authentication** | `GET /api/auth/check-username`, `POST /api/auth/register`, `POST /api/auth/login` |
| **Profiles** | `POST /api/profiles`, `GET /api/profiles/{profile_id}`, `DELETE /api/profiles/{profile_id}` |
| **Opportunities** | `GET /api/opportunities` (supports `profile_id` & `crawl_web=true`), `POST /api/opportunities/analyze`, `POST /api/opportunities/import-url` |
| **Missions** | `POST /api/missions/generate`, `GET /api/missions/{mission_id}`, `POST /api/missions/{mission_id}/submit` |
| **Learning Resources** | `GET /api/resources`, `POST /api/resources`, `GET /api/resources/recommended/{profile_id}`, `GET /api/resources/completed/{profile_id}`, `POST /api/resources/{resource_id}/toggle-complete` |
| **Passport & Career** | `GET /api/passport/{profile_id}`, `GET /api/progress/{profile_id}`, `GET /api/workflows/{workflow_id}/events` |
| **Admin Crawler** | `POST /api/admin/crawler/run` (requires `ENABLE_CRAWLER=true` and `X-Admin-Token`) |

### Frontend Routes

| Route | Page |
|---|---|
| `/` | `LandingPage` — overview and entry point |
| `/onboarding`, `/login` | `OnboardingPage` — learner registration (with voice input) & username/email login |
| `/dashboard` | `DashboardPage` — learner overview, workflow status, and active mission launch |
| `/opportunities` | `OpportunitiesPage` — skill-matched web crawl, curated listings, pasted JD (with voice), and public URL import |
| `/mission` | `MissionPage` — practical tasks, linked study materials, voice-enabled reasoning input, evaluation, and remedial loop |
| `/learn` | `LearningHubPage` — searchable, filterable study catalog with personalized recommendations and completion tracking |
| `/passport` | `PassportPage` — persistent Skill Passport, verified evidence, and career pathway recommendations |
| `/profile` | `ProfilePage` — learner profile summary and logout |

---

## Quick Start (Local Development)

### 1. Backend Setup

**Windows (PowerShell):**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Optional: set OPERATING_MODE=LIVE_AI and add GEMINI_API_KEY in .env
# (OFFLINE_DEMO works out of the box without any API key)
uvicorn app.main:app --reload --port 8000
```

**macOS / Linux:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

> **Note:** On startup, the backend automatically initializes database tables and seeds default Sri Lankan opportunities and learning resources.

### 2. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and connects to `http://localhost:8000` by default. To point it at a remote API, set `VITE_API_BASE_URL` in `frontend/.env`.

### 3. Running Tests

```powershell
cd backend
pytest
```

The test suite (`backend/tests/`) covers:
- End-to-end P0 vertical slice & API error handling (`test_p0_vertical_slice.py`, `test_section21_api.py`, `test_error_handling.py`)
- Authentication & password hashing (`test_auth.py`)
- Multi-agent evaluation, career progression, LLM fallback, and orchestrator state transitions (`test_proof_agent.py`, `test_career_agent.py`, `test_llm_client.py`, `test_orchestrator_state.py`)
- Opportunity data, repository, learning resources, URL ingestion, SSRF safety, and admin crawler (`test_opportunity_data.py`, `test_repository_data.py`, `test_learning_resources.py`, `test_url_ingestion.py`, `test_url_safety.py`, `test_crawler_provider.py`, `test_crawler_route.py`)

### 4. Switching to Supabase PostgreSQL (Optional Multi-Device Web Mode)

1. In `backend/.env`, replace the SQLite `DATABASE_URL` with your Supabase PostgreSQL connection string:
   ```env
   DATABASE_URL=postgresql+psycopg://postgres:<PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres
   DB_POOL_SIZE=10
   DB_MAX_OVERFLOW=20
   DB_POOL_RECYCLE=300
   ```
2. *(Optional)* To migrate existing data from local SQLite (`backend/skillbridge.db`) to Supabase PostgreSQL (uses `DATABASE_URL` from `backend/.env`, or accepts `--sqlite-url`, `--supabase-url`, and `--dry-run`):
   ```powershell
   cd backend
   python scripts/migrate_sqlite_to_supabase.py
   ```

---

## Key Environment Variables (`backend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `OPERATING_MODE` | `OFFLINE_DEMO` | `LIVE_AI`, `DEGRADED`, or `OFFLINE_DEMO` |
| `GEMINI_API_KEY` | *(empty)* | Google Gemini API key for `LIVE_AI` mode |
| `GEMINI_MODEL` | `gemini-2.0-flash` | Gemini model name |
| `DATABASE_URL` | `sqlite:///./skillbridge.db` | SQLite or PostgreSQL connection string |
| `FRONTEND_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed CORS origins (comma-separated) |
| `ENABLE_CRAWLER` | `false` | Enables `POST /api/admin/crawler/run` when `true` |
| `ADMIN_CRAWLER_TOKEN` | *(empty)* | Secret token required in `X-Admin-Token` header for admin crawl runs |
| `CRAWLER_MAX_PAGES` | `10` | Max pages per admin crawl run (hard-capped) |
| `CRAWLER_DELAY_SECONDS` | `2.0` | Delay between admin crawl requests |

---

## Documentation

- [Architecture & State Machine](docs/ARCHITECTURE.md)
- [REST API Contract](docs/API_CONTRACT.md)
- [Data Sources & Provenance Policy](docs/DATA_SOURCES.md)
- [Team Ownership, Branches & Checklist](docs/TEAM_TASKS.md)
