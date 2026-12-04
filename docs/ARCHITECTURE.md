# SkillBridge Lanka AI — System Architecture

## 1. Architectural Review: Conflicts & Risk Mitigations

| Risk / Conflict | Root Cause | Resolution |
|---|---|---|
| **SQLite vs. Supabase PostgreSQL** | Local hackathon demo requires zero-setup offline SQLite, while a multi-device hosted web app needs cloud persistence that survives container restarts. | Use **SQLAlchemy 2.x** with a single `DATABASE_URL` env var. Default: `sqlite:///./skillbridge.db`. Cloud/multi-device: swap to Supabase `postgresql+psycopg://...` with zero code changes. |
| **Free-Tier LLM Rate Limits & Latency** | 4 sequential agent calls can exceed Gemini free-tier RPM or stall a live demo. | 1) Prompt/response cache keyed by hash. 2) Deterministic objective checks in Agent 3 before LLM calls. 3) Explicit 3-mode runtime (`LIVE_AI`, `DEGRADED`, `OFFLINE_DEMO`) visible in the UI. |
| **12-Hour Scope Creep (Crawler & Voice)** | Building a web crawler or custom Sinhala/Tamil speech model can derail the core MVP. | Strict P0/P1/P2 gating. Core 4-agent loop + adaptive remedial mission + Skill Passport are P0. Crawler is disabled by default (`ENABLE_CRAWLER=false`) and strictly P2. Voice uses browser Web Speech API with text fallback. |
| **4-Developer Merge Conflicts** | Parallel edits to shared schemas or routes break integration. | Freeze `backend/app/models/schemas.py`, `backend/app/models/database.py`, `backend/app/orchestration/workflow_state.py`, and `frontend/src/types/api.ts` in Phase 1. Enforce exclusive folder ownership per branch. |
| **Prompt Injection via Job Descriptions / URLs** | Untrusted job text or scraped HTML could manipulate LLM instructions. | Wrap all external text in explicit data delimiters, strip HTML/scripts in `validator.py`, validate all LLM outputs strictly with Pydantic, and never execute external actions automatically. |

---

## 2. Smallest Functional Vertical Slice (P0 Target — Hours 1–6)

Before adding URL import, voice input, or crawling, the team must deliver this complete end-to-end slice:

1. **Onboarding:** User creates a profile (or picks Demo A / Demo B preset) → persisted in DB (`POST /api/profiles`).
2. **Opportunity Analysis (Agent 1):** Analyze profile + optional pasted job description → returns pathways, required skills, skill gaps, and matched sample opportunities (`POST /api/opportunities/analyze`).
3. **Mission Generation (Agent 2):** Generate a practical, device- and language-adapted mission with rubric (`POST /api/missions/generate`).
4. **Submission & Evaluation (Agent 3):** User submits structured + open-ended response → objective checks + rubric scoring → creates `Evaluation` and `SkillEvidence` records (`POST /api/missions/{mission_id}/submit`).
5. **Adaptive Loop:**
   - If `recommendation == "RETRY_WITH_REMEDIAL"`, orchestrator transitions state to `NEEDS_PRACTICE` and invokes **Agent 2** to generate an easier targeted follow-up mission.
   - If `recommendation == "PROGRESS"`, orchestrator updates demonstrated skills and invokes **Agent 4** to update the career progression plan (`COMPLETED`).
6. **Persistent Skill Passport:** Refreshing the browser reloads all completed missions, evidence, and progression from the database (`GET /api/passport/{profile_id}`, `GET /api/progress/{profile_id}`).
7. **Real Workflow Events:** Frontend polls `GET /api/workflows/{workflow_id}/events` to display actual backend agent activity.

---

## 3. Four-Agent Architecture

A lightweight typed **Supervisor / Orchestrator** (`backend/app/orchestration/orchestrator.py`) coordinates exactly four primary agents. The supervisor manages state transitions, event logging, mode fallback, and DB persistence—it is not counted as a fifth agent.

```mermaid
flowchart LR
    P["Student Profile + Goal / Job Input"] --> ORCH["Lightweight Orchestrator (State + Events + Mode)"]
    ORCH --> A1["Agent 1: Opportunity Intelligence"]
    A1 --> A2["Agent 2: Adaptive Learning"]
    A2 --> M["Practical Mission"]
    M --> S["Learner Submission"]
    S --> A3["Agent 3: Proof-of-Skill"]
    A3 -->|Needs Practice| A2
    A3 -->|Passed| A4["Agent 4: Career Progression"]
    A4 --> SP["Persistent Skill Passport (SQLite / Postgres)"]
```

### Agent Contracts

| Agent | File | Primary Inputs | Structured Output Schema | Guardrails |
|---|---|---|---|---|
| **1. Opportunity Intelligence** | `agents/opportunity_agent.py` | `ProfileRead`, `career_goal`, optional pasted text/URL, `list[OpportunityRecord]` | `OpportunityAnalysisResponse` | Never invent vacancies or mark unverified listings `VERIFIED`. |
| **2. Adaptive Learning** | `agents/learning_agent.py` | `ProfileRead`, `skill_gaps`, optional `remedial_feedback`, target `OpportunityRecord` | `MissionRead` | Adapt difficulty to education stage, device (`smartphone` vs `laptop`), and language (`en`/`si`/`ta`). |
| **3. Proof-of-Skill** | `agents/proof_agent.py` | `MissionRead`, `SubmissionCreate` | `EvaluationRead` + `list[SkillEvidenceRead]` | Use deterministic objective checks first; never claim accredited certification. |
| **4. Career Progression** | `agents/career_agent.py` | `ProfileRead`, `SkillPassportRead`, `list[OpportunityRecord]` | `CareerProgressResponse` | Distinguish learning readiness vs. demonstrated skill vs. eligibility; never guarantee employment/income. |

---

## 4. Shared Workflow State Machine

Stored in `workflow_events` and tracked via `WorkflowStatus` in `backend/app/orchestration/workflow_state.py`:

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> ANALYZING: Start opportunity analysis
    ANALYZING --> MISSION_READY: Mission generated
    MISSION_READY --> AWAITING_SUBMISSION: Learner opens mission
    AWAITING_SUBMISSION --> EVALUATING: Learner submits work
    EVALUATING --> NEEDS_PRACTICE: Score below threshold / weak skill
    NEEDS_PRACTICE --> MISSION_READY: Remedial mission generated
    EVALUATING --> COMPLETED: Mastery threshold met & Career Agent updated
    CREATED --> ERROR
    ANALYZING --> ERROR
    MISSION_READY --> ERROR
    EVALUATING --> ERROR
```

Every transition appends an immutable row to `workflow_events` with `workflow_id`, `profile_id`, `agent_name`, `state`, `message`, `operating_mode`, and `created_at`. The frontend polls `GET /api/workflows/{workflow_id}/events` and renders only real recorded events.

---

## 5. Operating Modes & Fallback Strategy

| Mode | Trigger | Behavior | UI Badge |
|---|---|---|---|
| `LIVE_AI` | `OPERATING_MODE=LIVE_AI` and valid `GEMINI_API_KEY` | Calls Gemini free-tier API with strict timeouts (15s), max 1 retry, response caching, and Pydantic validation. | `Live AI (Gemini)` |
| `DEGRADED` | Live LLM timeout, rate limit (429), invalid JSON, or missing key in live mode | Falls back seamlessly to cached responses, deterministic skill matching, predefined mission templates, and objective rubric scoring. | `Degraded Mode (Rule-Based Fallback)` |
| `OFFLINE_DEMO` | `OPERATING_MODE=OFFLINE_DEMO` or user selects Demo Mode | Uses curated deterministic data (`backend/data/demo_scenarios.json`) for Demo A & Demo B end-to-end, while still persisting real records to SQLite. | `Offline Demo Mode` |

---

## 6. Database Schema (SQLAlchemy — SQLite Default / Supabase PostgreSQL Ready)

All primary keys are UUID strings (`String(36)`). All queries use SQLAlchemy parameterized bindings.

- **`profiles`**: `id`, `display_name`, `education_level`, `al_stream`, `age_group`, `district`, `preferred_language`, `available_device`, `internet_availability`, `weekly_hours`, `existing_skills_json`, `career_interests_json`, `career_goal`, `created_at`, `updated_at`. *(No NIC, exact address, DOB, or raw audio stored.)*
- **`opportunities`**: `id`, `title`, `organization`, `category`, `district_or_remote`, `education_requirements_json`, `required_skills_json`, `eligibility_constraints_json`, `description`, `source_url`, `normalized_url_hash`, `source_type`, `source_status`, `retrieved_at`, `last_verified_at`, `expires_at`.
- **`missions`**: `id`, `profile_id` (FK CASCADE), `workflow_id`, `opportunity_id` (nullable FK), `parent_mission_id` (nullable FK for remedial missions), `title`, `language`, `difficulty`, `is_remedial`, `target_skills_json`, `learning_objectives_json`, `scenario_context`, `instructions`, `practice_material_json`, `expected_deliverables_json`, `rubric_json`, `resources_json`, `estimated_minutes`, `status`, `operating_mode`, `created_at`.
- **`submissions`**: `id`, `mission_id` (FK CASCADE), `profile_id` (FK CASCADE), `answers_json`, `written_response`, `submitted_at`.
- **`evaluations`**: `id`, `submission_id` (FK CASCADE), `mission_id` (FK CASCADE), `profile_id` (FK CASCADE), `overall_score`, `passed`, `recommendation`, `rubric_scores_json`, `demonstrated_skills_json`, `weak_skills_json`, `feedback_summary`, `actionable_steps_json`, `operating_mode`, `evaluated_at`.
- **`skill_evidence`**: `id`, `profile_id` (FK CASCADE), `mission_id` (FK CASCADE), `evaluation_id` (FK CASCADE), `skill_name`, `proficiency_level`, `evidence_summary`, `portfolio_snippet`, `created_at`.
- **`workflow_events`**: `id`, `workflow_id`, `profile_id` (FK CASCADE), `agent_name`, `state`, `message`, `operating_mode`, `metadata_json`, `created_at`.

Deleting a profile (`DELETE /api/profiles/{profile_id}`) cascades and removes all associated missions, submissions, evaluations, skill evidence, and workflow events.

---

## 7. Integration Strategy (4 Parallel Developers)

1. **Contract Freeze (Phase 1):** `schemas.py`, `database.py`, `workflow_state.py`, `base_provider.py`, and `frontend/src/types/api.ts` are committed to `main` before parallel branching.
2. **Parallel Build (Hours 1–4):**
   - Member 1 builds all React screens against `frontend/src/services/mockData.ts`.
   - Member 2 builds FastAPI routes, SQLAlchemy repository, LLM client, and orchestrator (using stubbed agent calls initially).
   - Member 3 implements `opportunity_agent.py`, `learning_agent.py`, and educational datasets with unit tests.
   - Member 4 implements `proof_agent.py`, `career_agent.py`, ingestion providers, and `opportunities.json` with unit tests.
3. **Checkpoint Merge (Hour 4):** Member 2 merges `feature/backend` → `main`. Members 3 & 4 rebase and open PRs for agents → `main`. Member 1 switches `VITE_USE_MOCKS=false` to point at `http://localhost:8000`.
4. **End-to-End Verification (Hour 6):** Run Demo A & Demo B through the real backend and SQLite DB.
5. **No Silent Contract Changes:** Any schema change requires Member 2 approval and a simultaneous update to `schemas.py`, `types/api.ts`, and `docs/API_CONTRACT.md`.
