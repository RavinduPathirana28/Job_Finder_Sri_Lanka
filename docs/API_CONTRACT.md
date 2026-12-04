# SkillBridge Lanka AI — Frozen API Contract

**Base URL (Local):** `http://localhost:8000`  
**Content-Type:** `application/json`  
**Contract Owner:** Member 2 (Backend & Orchestration). Do not alter field names or types without approval.

---

## Common Enums

- `Language`: `"en" | "si" | "ta"`
- `EducationLevel`: `"ol_student" | "al_student" | "school_leaver" | "nvq_vocational" | "undergraduate" | "fresh_graduate"`
- `DeviceType`: `"smartphone" | "laptop" | "tablet" | "shared_computer"`
- `InternetAvailability`: `"reliable_broadband" | "mobile_data_limited" | "intermittent"`
- `OperatingMode`: `"LIVE_AI" | "DEGRADED" | "OFFLINE_DEMO"`
- `SourceType`: `"LOCAL_DATASET" | "USER_PASTED" | "PUBLIC_URL" | "ALLOWLISTED_CRAWLER"`
- `SourceStatus`: `"SAMPLE" | "USER_PROVIDED" | "FETCHED_UNVERIFIED" | "VERIFIED" | "EXPIRED" | "UNAVAILABLE"`
- `WorkflowStatus`: `"CREATED" | "ANALYZING" | "MISSION_READY" | "AWAITING_SUBMISSION" | "EVALUATING" | "NEEDS_PRACTICE" | "COMPLETED" | "ERROR"`
- `EvaluationRecommendation`: `"PROGRESS" | "RETRY_WITH_REMEDIAL"`

---

## Standard Error Format
All non-2xx responses return:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable explanation",
    "details": {}
  }
}
```

---

## Endpoints

### 1. `GET /api/health`
Returns server status, database engine, active operating mode, and crawler flag.
```json
{
  "status": "ok",
  "operating_mode": "OFFLINE_DEMO",
  "database": "sqlite",
  "crawler_enabled": false,
  "version": "0.1.0"
}
```

---

### 2. `POST /api/profiles`
Creates a student profile (minimal privacy-safe fields only).

**Request:**
```json
{
  "display_name": "Nimali",
  "education_level": "school_leaver",
  "al_stream": "Commerce",
  "age_group": "18-20",
  "district": "Matara",
  "preferred_language": "si",
  "available_device": "smartphone",
  "internet_availability": "mobile_data_limited",
  "weekly_hours": 6,
  "existing_skills": ["Basic Sinhala Typing", "Basic Arithmetic"],
  "career_interests": ["Business Administration", "Bookkeeping"],
  "career_goal": "Learn practical bookkeeping skills for local business jobs"
}
```

**Response (`201 Created`):** Returns `ProfileRead` (same fields + `id`, `created_at`, `updated_at`).

---

### 3. `GET /api/profiles/{profile_id}`
Returns `ProfileRead` (`200 OK`) or `404 Not Found`.

---

### 4. `DELETE /api/profiles/{profile_id}`
Deletes profile and cascades all missions, submissions, evaluations, skill evidence, and workflow events.

**Response (`200 OK`):**
```json
{
  "deleted": true,
  "profile_id": "uuid-string"
}
```

---

### 5. `POST /api/opportunities/analyze`
Runs **Agent 1 (Opportunity Intelligence Agent)** on a profile plus optional pasted job description or opportunity ID.

**Request:**
```json
{
  "profile_id": "uuid-string",
  "career_goal": "Data analyst internship",
  "pasted_job_description": "Seeking an IT undergraduate skilled in Python, SQL, and Excel for a 6-month Retail Data Analyst Internship in Colombo/Hybrid...",
  "operating_mode": "OFFLINE_DEMO"
}
```

**Response (`200 OK`):**
```json
{
  "workflow_id": "wf-uuid",
  "operating_mode": "OFFLINE_DEMO",
  "career_pathways": [
    {
      "title": "Junior Data Analyst / BI Intern",
      "fit_summary": "Strong foundation in Python and SQL; needs applied retail KPI & dashboard storytelling practice.",
      "education_pathway": "BSc IT Internship Track",
      "estimated_readiness": "developing"
    }
  ],
  "required_skills": ["Python", "SQL", "Sales KPI Calculation", "Data Cleaning", "Executive Reporting"],
  "skill_gaps": ["Sales KPI Calculation", "Data Cleaning", "Executive Reporting"],
  "matched_opportunities": [
    {
      "id": "opp-demo-b-pasted",
      "title": "Retail Data Analyst Intern",
      "organization": "User-Provided Listing",
      "category": "Internship",
      "district_or_remote": "Colombo / Hybrid",
      "education_requirements": ["IT Undergraduate"],
      "required_skills": ["Python", "SQL", "Excel", "Sales KPI Calculation"],
      "eligibility_constraints": ["Currently enrolled undergraduate"],
      "description": "Analyze weekly retail sales...",
      "source_url": null,
      "source_type": "USER_PASTED",
      "source_status": "USER_PROVIDED",
      "retrieved_at": "2026-11-21T13:30:00Z",
      "last_verified_at": null,
      "expires_at": null
    }
  ],
  "eligibility_explanations": [
    "Matches your IT undergraduate status and existing Python/SQL skills."
  ],
  "missing_information": ["Exact stipend and application deadline were not stated in the pasted text."],
  "confidence_limitations": "Based on user-pasted text (USER_PROVIDED); verify directly with the employer."
}
```

---

### 6. `POST /api/opportunities/import-url`
Validates a public HTTPS URL (SSRF checks), fetches HTML safely, extracts normalized listing metadata, and stores as `FETCHED_UNVERIFIED`.

**Request:**
```json
{
  "url": "https://example.org/careers/intern-data-analyst",
  "profile_id": "uuid-string"
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "opportunity": { "...OpportunityRecord with source_status: FETCHED_UNVERIFIED..." },
  "fallback_required": false,
  "message": "Extracted public page metadata. Verify details at the original source."
}
```
If blocked/unreachable/invalid: returns `success: false`, `fallback_required: true`, and a clear message asking the user to paste the job description. Private/loopback URLs return `400 Bad Request`.

---

### 7. `GET /api/opportunities`
Query params: `?category=&district=&source_status=&search=`  
Returns `{ "items": OpportunityRecord[], "total": number }`.

---

### 8. `POST /api/missions/generate`
Runs **Agent 2 (Adaptive Learning Agent)** to create a practical mission (or remedial follow-up mission).

**Request:**
```json
{
  "profile_id": "uuid-string",
  "workflow_id": "wf-uuid",
  "opportunity_id": "opp-uuid-optional",
  "target_skills": ["Daily Cashbook Recording", "Expense Categorization"],
  "remedial_from_mission_id": null,
  "operating_mode": "OFFLINE_DEMO"
}
```

**Response (`201 Created`):** Returns `MissionRead` (includes `scenario_context`, `instructions`, `practice_material` with objective questions/tasks, `expected_deliverables`, `rubric`, `resources`, `estimated_minutes`, `is_remedial`).

---

### 9. `GET /api/missions/{mission_id}`
Returns `MissionRead` (`200 OK`) or `404 Not Found`.

---

### 10. `POST /api/missions/{mission_id}/submit`
Runs **Agent 3 (Proof-of-Skill Agent)**, persists `Submission`, `Evaluation`, and `SkillEvidence`, and triggers either:
- **Adaptive remedial mission** (Agent 2) if `recommendation == "RETRY_WITH_REMEDIAL"`, OR
- **Career progression update** (Agent 4) if `recommendation == "PROGRESS"`.

**Request:**
```json
{
  "profile_id": "uuid-string",
  "answers": {
    "q1_total_income": "15500",
    "q2_total_expenses": "6200",
    "q3_net_cash": "9300"
  },
  "written_response": "Calculated daily cash inflow and subtracted supplier and electricity expenses."
}
```

**Response (`200 OK`):**
```json
{
  "workflow_id": "wf-uuid",
  "workflow_status": "NEEDS_PRACTICE",
  "submission_id": "sub-uuid",
  "evaluation": {
    "id": "eval-uuid",
    "overall_score": 55,
    "passed": false,
    "recommendation": "RETRY_WITH_REMEDIAL",
    "rubric_scores": [
      { "criterion": "Income Calculation", "score": 30, "max_score": 30, "comment": "Accurate total income." },
      { "criterion": "Expense Categorization", "score": 10, "max_score": 40, "comment": "Missed distinguishing inventory vs. utility cost." },
      { "criterion": "Net Balance & Explanation", "score": 15, "max_score": 30, "comment": "Recheck net cash formula." }
    ],
    "demonstrated_skills": ["Basic Income Tallying"],
    "weak_skills": ["Expense Categorization"],
    "feedback_summary": "Good start on income tracking. Let's practice separating shop expenses before calculating net cash.",
    "actionable_steps": ["Separate daily stock purchases from utility bills.", "Verify Income - Expenses = Net Cash."],
    "disclaimer": "AI-assisted practice evaluation — not an accredited qualification or certification.",
    "operating_mode": "OFFLINE_DEMO",
    "evaluated_at": "2026-11-21T13:35:00Z"
  },
  "remedial_mission": { "...MissionRead (easier follow-up) or null..." },
  "career_progression": null
}
```

---

### 11. `GET /api/passport/{profile_id}`
Returns the persistent **Skill Passport** (`SkillPassportRead`) containing profile summary, completed missions, demonstrated skills, skills needing improvement, evidence items, and portfolio-ready summaries.

---

### 12. `GET /api/progress/{profile_id}`
Runs/retrieves **Agent 4 (Career Progression Agent)** recommendations (`CareerProgressResponse`), clearly separating `learning_readiness`, `demonstrated_skills`, `career_preparation_steps`, `recommended_education_pathways`, `recommended_opportunities`, and `disclaimer`.

---

### 13. `GET /api/workflows/{workflow_id}/events`
Returns actual backend execution events (`WorkflowEventsResponse`) ordered chronologically:
```json
{
  "workflow_id": "wf-uuid",
  "current_state": "EVALUATING",
  "events": [
    {
      "id": "evt-1",
      "workflow_id": "wf-uuid",
      "agent_name": "OpportunityIntelligenceAgent",
      "state": "ANALYZING",
      "message": "Analyzed profile and extracted 5 required skills.",
      "operating_mode": "OFFLINE_DEMO",
      "created_at": "2026-11-21T13:30:01Z"
    }
  ]
}
```

---

### 14. `POST /api/admin/crawler/run`
Disabled by default (`ENABLE_CRAWLER=false` → returns `403 Forbidden`). Requires `X-Admin-Token` matching `ADMIN_CRAWLER_TOKEN` when enabled. Runs only explicitly allowlisted domains with strict page/rate limits.
