/**
 * SkillBridge Lanka AI — Frozen Frontend API TypeScript Interfaces (Contract v1)
 *
 * Matches backend/app/models/schemas.py 1-to-1.
 * Do NOT rename fields without Member 2 (Backend Contract Owner) approval.
 */

export type Language = 'en' | 'si' | 'ta';

export type EducationLevel =
  | 'ol_student'
  | 'al_student'
  | 'school_leaver'
  | 'nvq_vocational'
  | 'undergraduate'
  | 'fresh_graduate';

export type DeviceType =
  | 'smartphone'
  | 'laptop'
  | 'tablet'
  | 'shared_computer';

export type InternetAvailability =
  | 'reliable_broadband'
  | 'mobile_data_limited'
  | 'intermittent';

export type OperatingMode = 'LIVE_AI' | 'DEGRADED' | 'OFFLINE_DEMO';

export type SourceType =
  | 'LOCAL_DATASET'
  | 'USER_PASTED'
  | 'PUBLIC_URL'
  | 'ALLOWLISTED_CRAWLER';

export type SourceStatus =
  | 'SAMPLE'
  | 'USER_PROVIDED'
  | 'FETCHED_UNVERIFIED'
  | 'VERIFIED'
  | 'EXPIRED'
  | 'UNAVAILABLE';

export type WorkflowStatus =
  | 'CREATED'
  | 'ANALYZING'
  | 'MISSION_READY'
  | 'AWAITING_SUBMISSION'
  | 'EVALUATING'
  | 'NEEDS_PRACTICE'
  | 'COMPLETED'
  | 'ERROR';

export type MissionDifficulty =
  | 'foundational'
  | 'beginner'
  | 'intermediate'
  | 'applied';

export type EvaluationRecommendation = 'PROGRESS' | 'RETRY_WITH_REMEDIAL';

export type SkillProficiency = 'needs_practice' | 'developing' | 'demonstrated';

export const SRI_LANKA_DISTRICTS: readonly string[] = [
  'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
  'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
  'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
  'Matale', 'Matara', 'Moneragala', 'Mullaitivu', 'Nuwara Eliya',
  'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya',
] as const;

// ---------------------------------------------------------------------------
// Health & Errors
// ---------------------------------------------------------------------------

export interface HealthResponse {
  status: string;
  operating_mode: OperatingMode;
  database: string;
  crawler_enabled: boolean;
  version: string;
}

export interface ErrorDetail {
  code: string;
  message: string;
  details: Record<string, unknown>;
}

export interface ErrorResponse {
  error: ErrorDetail;
}

// ---------------------------------------------------------------------------
// Student Profile & Authentication
// ---------------------------------------------------------------------------

export interface ProfileCreate {
  username?: string | null;
  email?: string | null;
  password?: string;
  display_name: string;
  education_level: EducationLevel;
  al_stream?: string | null;
  age_group?: string | null;
  district: string;
  preferred_language: Language;
  available_device: DeviceType;
  internet_availability: InternetAvailability;
  weekly_hours: number;
  existing_skills: string[];
  career_interests: string[];
  career_goal: string;
}

export interface ProfileRead {
  id: string;
  username?: string | null;
  email?: string | null;
  display_name: string;
  education_level: EducationLevel;
  al_stream?: string | null;
  age_group?: string | null;
  district: string;
  preferred_language: Language;
  available_device: DeviceType;
  internet_availability: InternetAvailability;
  weekly_hours: number;
  existing_skills: string[];
  career_interests: string[];
  career_goal: string;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  identifier: string; // username or email
  password: string;
}

export interface AuthResponse {
  profile: ProfileRead;
  token: string;
  message: string;
}

export interface ProfileDeleteResponse {
  deleted: boolean;
  profile_id: string;
}

// ---------------------------------------------------------------------------
// Opportunities
// ---------------------------------------------------------------------------

export interface OpportunityRecord {
  id: string;
  title: string;
  organization: string | null;
  category: string;
  district_or_remote: string;
  education_requirements: string[];
  required_skills: string[];
  eligibility_constraints: string[];
  description: string;
  source_url: string | null;
  source_type: SourceType;
  source_status: SourceStatus;
  retrieved_at: string;
  last_verified_at: string | null;
  expires_at: string | null;
}

export interface OpportunityListResponse {
  items: OpportunityRecord[];
  total: number;
}

export interface CareerPathwaySummary {
  title: string;
  fit_summary: string;
  education_pathway: string;
  estimated_readiness: string;
}

export interface OpportunityAnalyzeRequest {
  profile_id: string;
  career_goal?: string | null;
  pasted_job_description?: string | null;
  opportunity_id?: string | null;
  operating_mode?: OperatingMode | null;
}

export interface OpportunityAnalysisResponse {
  workflow_id: string;
  operating_mode: OperatingMode;
  career_pathways: CareerPathwaySummary[];
  required_skills: string[];
  skill_gaps: string[];
  matched_opportunities: OpportunityRecord[];
  eligibility_explanations: string[];
  missing_information: string[];
  confidence_limitations: string;
}

export interface ImportURLRequest {
  url: string;
  profile_id?: string | null;
}

export interface ImportURLResponse {
  success: boolean;
  opportunity: OpportunityRecord | null;
  fallback_required: boolean;
  message: string;
}

// ---------------------------------------------------------------------------
// Adaptive Learning Missions
// ---------------------------------------------------------------------------

export interface MissionQuestion {
  id: string;
  prompt: string;
  question_type: 'numeric' | 'short_text' | 'multiple_choice' | string;
  options: string[];
  expected_answer?: string | null;
  hint?: string | null;
}

export interface RubricCriterion {
  criterion: string;
  max_score: number;
  description: string;
}

export interface LearningResource {
  id?: string;
  title: string;
  url: string | null;
  resource_type: string;
  language: Language;
  summary: string;
  skill_target?: string | null;
  duration_or_pages?: string | null;
  source_platform?: string | null;
  difficulty?: string;
  thumbnail_url?: string | null;
}

export interface LearningResourcesResponse {
  total: number;
  items: LearningResource[];
}

export interface MissionGenerateRequest {
  profile_id: string;
  workflow_id?: string | null;
  opportunity_id?: string | null;
  target_skills: string[];
  remedial_from_mission_id?: string | null;
  weak_skills?: string[];
  operating_mode?: OperatingMode | null;
}

export interface MissionRead {
  id: string;
  profile_id: string;
  workflow_id: string;
  opportunity_id: string | null;
  parent_mission_id: string | null;
  title: string;
  language: Language;
  difficulty: MissionDifficulty;
  is_remedial: boolean;
  target_skills: string[];
  learning_objectives: string[];
  scenario_context: string;
  instructions: string;
  practice_material: MissionQuestion[];
  expected_deliverables: string[];
  rubric: RubricCriterion[];
  resources: LearningResource[];
  estimated_minutes: number;
  status: WorkflowStatus;
  operating_mode: OperatingMode;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Submissions & Evaluation
// ---------------------------------------------------------------------------

export interface SubmissionCreate {
  profile_id: string;
  answers: Record<string, string>;
  written_response: string;
  operating_mode?: OperatingMode | null;
}

export interface RubricScore {
  criterion: string;
  score: number;
  max_score: number;
  comment: string;
}

export interface EvaluationRead {
  id: string;
  submission_id: string;
  mission_id: string;
  overall_score: number;
  passed: boolean;
  recommendation: EvaluationRecommendation;
  rubric_scores: RubricScore[];
  demonstrated_skills: string[];
  weak_skills: string[];
  feedback_summary: string;
  actionable_steps: string[];
  disclaimer: string;
  operating_mode: OperatingMode;
  evaluated_at: string;
}

// ---------------------------------------------------------------------------
// Skill Passport & Career Progression
// ---------------------------------------------------------------------------

export interface SkillEvidenceRead {
  id: string;
  mission_id: string;
  evaluation_id: string;
  skill_name: string;
  proficiency_level: SkillProficiency;
  evidence_summary: string;
  portfolio_snippet: string;
  created_at: string;
}

export interface CompletedMissionSummary {
  mission_id: string;
  title: string;
  difficulty: MissionDifficulty;
  is_remedial: boolean;
  score: number;
  passed: boolean;
  completed_at: string;
}

export interface SkillPassportRead {
  profile_id: string;
  display_name: string;
  education_level: EducationLevel;
  district: string;
  career_goal: string;
  completed_missions: CompletedMissionSummary[];
  demonstrated_skills: string[];
  skills_needing_improvement: ListOrArray<string>;
  evidence_records: SkillEvidenceRead[];
  portfolio_summary: string;
  disclaimer: string;
}

type ListOrArray<T> = T[];

export interface NextStepItem {
  title: string;
  category: 'learning' | 'education_pathway' | 'portfolio' | 'opportunity' | string;
  description: string;
  priority: 'high' | 'medium' | 'low' | string;
}

export interface CareerProgressResponse {
  profile_id: string;
  operating_mode: OperatingMode;
  learning_readiness: string;
  demonstrated_skills: string[];
  skills_in_progress: string[];
  career_preparation_summary: string;
  recommended_next_steps: NextStepItem[];
  recommended_education_pathways: string[];
  recommended_opportunities: OpportunityRecord[];
  alternative_pathways: string[];
  disclaimer: string;
}

export interface MissionSubmitResponse {
  workflow_id: string;
  workflow_status: WorkflowStatus;
  submission_id: string;
  evaluation: EvaluationRead;
  remedial_mission: MissionRead | null;
  career_progression: CareerProgressResponse | null;
}

// ---------------------------------------------------------------------------
// Workflow Events & Admin Crawler
// ---------------------------------------------------------------------------

export interface WorkflowEventRead {
  id: string;
  workflow_id: string;
  agent_name: string;
  state: WorkflowStatus;
  message: string;
  operating_mode: OperatingMode;
  created_at: string;
}

export interface WorkflowEventsResponse {
  workflow_id: string;
  current_state: WorkflowStatus;
  events: WorkflowEventRead[];
}

export interface CrawlerRunResponse {
  enabled: boolean;
  pages_visited: number;
  opportunities_added: number;
  opportunities_updated: number;
  skipped_duplicates: number;
  message: string;
}
