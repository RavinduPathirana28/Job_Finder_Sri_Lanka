"""
SkillBridge Lanka AI — Frozen Shared Pydantic Schemas (Contract v1)

Owner: Member 2 (Backend & Orchestration).
Do NOT modify field names or types without updating:
  1. frontend/src/types/api.ts
  2. docs/API_CONTRACT.md
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
import uuid
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, Field


# ---------------------------------------------------------------------------
# Shared Enums
# ---------------------------------------------------------------------------

class Language(str, Enum):
    EN = "en"
    SI = "si"
    TA = "ta"


class EducationLevel(str, Enum):
    OL_STUDENT = "ol_student"
    AL_STUDENT = "al_student"
    SCHOOL_LEAVER = "school_leaver"
    NVQ_VOCATIONAL = "nvq_vocational"
    UNDERGRADUATE = "undergraduate"
    FRESH_GRADUATE = "fresh_graduate"


class DeviceType(str, Enum):
    SMARTPHONE = "smartphone"
    LAPTOP = "laptop"
    TABLET = "tablet"
    SHARED_COMPUTER = "shared_computer"


class InternetAvailability(str, Enum):
    RELIABLE_BROADBAND = "reliable_broadband"
    MOBILE_DATA_LIMITED = "mobile_data_limited"
    INTERMITTENT = "intermittent"


class OperatingMode(str, Enum):
    LIVE_AI = "LIVE_AI"
    DEGRADED = "DEGRADED"
    OFFLINE_DEMO = "OFFLINE_DEMO"


class SourceType(str, Enum):
    LOCAL_DATASET = "LOCAL_DATASET"
    USER_PASTED = "USER_PASTED"
    PUBLIC_URL = "PUBLIC_URL"
    ALLOWLISTED_CRAWLER = "ALLOWLISTED_CRAWLER"


class SourceStatus(str, Enum):
    SAMPLE = "SAMPLE"
    USER_PROVIDED = "USER_PROVIDED"
    FETCHED_UNVERIFIED = "FETCHED_UNVERIFIED"
    VERIFIED = "VERIFIED"
    EXPIRED = "EXPIRED"
    UNAVAILABLE = "UNAVAILABLE"


class WorkflowStatus(str, Enum):
    CREATED = "CREATED"
    ANALYZING = "ANALYZING"
    MISSION_READY = "MISSION_READY"
    AWAITING_SUBMISSION = "AWAITING_SUBMISSION"
    EVALUATING = "EVALUATING"
    NEEDS_PRACTICE = "NEEDS_PRACTICE"
    COMPLETED = "COMPLETED"
    ERROR = "ERROR"


class MissionDifficulty(str, Enum):
    FOUNDATIONAL = "foundational"
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    APPLIED = "applied"


class EvaluationRecommendation(str, Enum):
    PROGRESS = "PROGRESS"
    RETRY_WITH_REMEDIAL = "RETRY_WITH_REMEDIAL"


class SkillProficiency(str, Enum):
    NEEDS_PRACTICE = "needs_practice"
    DEVELOPING = "developing"
    DEMONSTRATED = "demonstrated"


SRI_LANKA_DISTRICTS: List[str] = [
    "Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo",
    "Galle", "Gampaha", "Hambantota", "Jaffna", "Kalutara",
    "Kandy", "Kegalle", "Kilinochchi", "Kurunegala", "Mannar",
    "Matale", "Matara", "Moneragala", "Mullaitivu", "Nuwara Eliya",
    "Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya",
]


# ---------------------------------------------------------------------------
# Health & Standard Error
# ---------------------------------------------------------------------------

class HealthResponse(BaseModel):
    status: str = "ok"
    operating_mode: OperatingMode
    database: str
    crawler_enabled: bool = False
    version: str = "0.1.0"


class ErrorDetail(BaseModel):
    code: str
    message: str
    details: Dict[str, Any] = Field(default_factory=dict)


class ErrorResponse(BaseModel):
    error: ErrorDetail


# ---------------------------------------------------------------------------
# Student Profile & Authentication
# ---------------------------------------------------------------------------

class ProfileBase(BaseModel):
    username: Optional[str] = Field(default=None, max_length=50)
    email: Optional[str] = Field(default=None, max_length=120)
    display_name: str = Field(..., min_length=1, max_length=80)
    education_level: EducationLevel
    al_stream: Optional[str] = Field(default=None, max_length=60)
    age_group: Optional[str] = Field(default=None, max_length=20)
    district: str = Field(..., min_length=2, max_length=40)
    preferred_language: Language = Language.EN
    available_device: DeviceType = DeviceType.SMARTPHONE
    internet_availability: InternetAvailability = InternetAvailability.MOBILE_DATA_LIMITED
    weekly_hours: int = Field(default=5, ge=1, le=60)
    existing_skills: List[str] = Field(default_factory=list, max_length=30)
    career_interests: List[str] = Field(default_factory=list, max_length=15)
    career_goal: str = Field(..., min_length=3, max_length=300)


class ProfileCreate(ProfileBase):
    password: Optional[str] = Field(default=None, min_length=6, description="Plaintext password, encrypted in DB")


class ProfileRead(ProfileBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    created_at: datetime
    updated_at: datetime


class LoginRequest(BaseModel):
    identifier: str = Field(..., min_length=1, max_length=120, description="Email or Username")
    password: str = Field(..., min_length=1)


class AuthResponse(BaseModel):
    profile: ProfileRead
    token: str
    message: str = "Authenticated successfully"


class ProfileDeleteResponse(BaseModel):
    deleted: bool
    profile_id: str


# ---------------------------------------------------------------------------
# Opportunities & Ingestion
# ---------------------------------------------------------------------------

class OpportunityRecord(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str = Field(..., min_length=2, max_length=200)
    organization: Optional[str] = Field(default=None, max_length=150)
    category: str = Field(..., max_length=60)
    district_or_remote: str = Field(..., max_length=100)
    education_requirements: List[str] = Field(default_factory=list)
    required_skills: List[str] = Field(default_factory=list)
    eligibility_constraints: List[str] = Field(default_factory=list)
    description: str = Field(..., max_length=5000)
    source_url: Optional[str] = Field(default=None, max_length=1000)
    source_type: SourceType
    source_status: SourceStatus
    retrieved_at: datetime
    last_verified_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None


class OpportunityListResponse(BaseModel):
    items: List[OpportunityRecord]
    total: int


class CareerPathwaySummary(BaseModel):
    title: str
    fit_summary: str
    education_pathway: str
    estimated_readiness: str


class OpportunityAnalyzeRequest(BaseModel):
    profile_id: str
    career_goal: Optional[str] = Field(default=None, max_length=300)
    pasted_job_description: Optional[str] = Field(default=None, max_length=8000)
    opportunity_id: Optional[str] = None
    operating_mode: Optional[OperatingMode] = None


class OpportunityAnalysisResponse(BaseModel):
    workflow_id: str
    operating_mode: OperatingMode
    career_pathways: List[CareerPathwaySummary]
    required_skills: List[str]
    skill_gaps: List[str]
    matched_opportunities: List[OpportunityRecord]
    eligibility_explanations: List[str]
    missing_information: List[str] = Field(default_factory=list)
    confidence_limitations: str


class ImportURLRequest(BaseModel):
    url: str = Field(..., min_length=8, max_length=1000)
    profile_id: Optional[str] = None


class ImportURLResponse(BaseModel):
    success: bool
    opportunity: Optional[OpportunityRecord] = None
    fallback_required: bool = False
    message: str


# ---------------------------------------------------------------------------
# Adaptive Learning Missions (Agent 2)
# ---------------------------------------------------------------------------

class MissionQuestion(BaseModel):
    id: str
    prompt: str
    question_type: str = Field(..., description="numeric | short_text | multiple_choice")
    options: List[str] = Field(default_factory=list)
    expected_answer: Optional[str] = Field(
        default=None,
        description="Internal answer key for objective grading; omitted or masked in client if desired",
    )
    hint: Optional[str] = None


class RubricCriterion(BaseModel):
    criterion: str
    max_score: int = Field(..., ge=1, le=100)
    description: str


class LearningResource(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    url: Optional[str] = None
    resource_type: str = "guide"  # "video", "pdf", "lesson", "guide", "cheatsheet"
    language: Language = Language.EN
    summary: str
    skill_target: Optional[str] = None
    duration_or_pages: Optional[str] = None
    source_platform: Optional[str] = None
    difficulty: str = "beginner"
    thumbnail_url: Optional[str] = None


class LearningResourcesResponse(BaseModel):
    total: int
    items: List[LearningResource]


class MissionGenerateRequest(BaseModel):
    profile_id: str
    workflow_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    target_skills: List[str] = Field(default_factory=list)
    remedial_from_mission_id: Optional[str] = None
    weak_skills: List[str] = Field(default_factory=list)
    operating_mode: Optional[OperatingMode] = None


class MissionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    profile_id: str
    workflow_id: str
    opportunity_id: Optional[str] = None
    parent_mission_id: Optional[str] = None
    title: str
    language: Language
    difficulty: MissionDifficulty
    is_remedial: bool = False
    target_skills: List[str]
    learning_objectives: List[str]
    scenario_context: str
    instructions: str
    practice_material: List[MissionQuestion]
    expected_deliverables: List[str]
    rubric: List[RubricCriterion]
    resources: List[LearningResource] = Field(default_factory=list)
    estimated_minutes: int = Field(..., ge=5, le=180)
    status: WorkflowStatus
    operating_mode: OperatingMode
    created_at: datetime


# ---------------------------------------------------------------------------
# Submissions & Proof-of-Skill Evaluation (Agent 3)
# ---------------------------------------------------------------------------

class SubmissionCreate(BaseModel):
    profile_id: str
    answers: Dict[str, str] = Field(default_factory=dict)
    written_response: str = Field(..., min_length=5, max_length=5000)
    operating_mode: Optional[OperatingMode] = None


class RubricScore(BaseModel):
    criterion: str
    score: int = Field(..., ge=0, le=100)
    max_score: int = Field(..., ge=1, le=100)
    comment: str


class EvaluationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    submission_id: str
    mission_id: str
    overall_score: int = Field(..., ge=0, le=100)
    passed: bool
    recommendation: EvaluationRecommendation
    rubric_scores: List[RubricScore]
    demonstrated_skills: List[str]
    weak_skills: List[str]
    feedback_summary: str
    actionable_steps: List[str]
    disclaimer: str = (
        "AI-assisted practice evaluation — not an accredited qualification or official certification."
    )
    operating_mode: OperatingMode
    evaluated_at: datetime


# ---------------------------------------------------------------------------
# Skill Passport & Career Progression (Agent 4)
# ---------------------------------------------------------------------------

class SkillEvidenceRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    mission_id: str
    evaluation_id: str
    skill_name: str
    proficiency_level: SkillProficiency
    evidence_summary: str
    portfolio_snippet: str
    created_at: datetime


class CompletedMissionSummary(BaseModel):
    mission_id: str
    title: str
    difficulty: MissionDifficulty
    is_remedial: bool
    score: int
    passed: bool
    completed_at: datetime


class SkillPassportRead(BaseModel):
    profile_id: str
    display_name: str
    education_level: EducationLevel
    district: str
    career_goal: str
    completed_missions: List[CompletedMissionSummary]
    demonstrated_skills: List[str]
    skills_needing_improvement: List[str]
    evidence_records: List[SkillEvidenceRead]
    portfolio_summary: str
    disclaimer: str = (
        "Evidence-based learning record generated by SkillBridge Lanka AI — not an accredited certificate."
    )


class NextStepItem(BaseModel):
    title: str
    category: str = Field(..., description="learning | education_pathway | portfolio | opportunity")
    description: str
    priority: str = Field(default="medium", description="high | medium | low")


class CareerProgressResponse(BaseModel):
    profile_id: str
    operating_mode: OperatingMode
    learning_readiness: str
    demonstrated_skills: List[str]
    skills_in_progress: List[str]
    career_preparation_summary: str
    recommended_next_steps: List[NextStepItem]
    recommended_education_pathways: List[str]
    recommended_opportunities: List[OpportunityRecord]
    alternative_pathways: List[str] = Field(default_factory=list)
    disclaimer: str = (
        "Guidance only. SkillBridge Lanka AI does not guarantee employment, internship placement, or income."
    )


class MissionSubmitResponse(BaseModel):
    workflow_id: str
    workflow_status: WorkflowStatus
    submission_id: str
    evaluation: EvaluationRead
    remedial_mission: Optional[MissionRead] = None
    career_progression: Optional[CareerProgressResponse] = None


# ---------------------------------------------------------------------------
# Workflow Events & Admin Crawler
# ---------------------------------------------------------------------------

class WorkflowEventRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    workflow_id: str
    agent_name: str
    state: WorkflowStatus
    message: str
    operating_mode: OperatingMode
    created_at: datetime


class WorkflowEventsResponse(BaseModel):
    workflow_id: str
    current_state: WorkflowStatus
    events: List[WorkflowEventRead]


class CrawlerRunResponse(BaseModel):
    enabled: bool
    pages_visited: int = 0
    opportunities_added: int = 0
    opportunities_updated: int = 0
    skipped_duplicates: int = 0
    message: str


# ---------------------------------------------------------------------------
# Standard Error Contract
# ---------------------------------------------------------------------------

class ErrorDetail(BaseModel):
    code: str
    message: str
    details: Dict[str, Any] = Field(default_factory=dict)


class ErrorResponse(BaseModel):
    detail: str
    error: ErrorDetail
