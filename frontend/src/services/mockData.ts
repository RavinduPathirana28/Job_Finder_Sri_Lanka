/**
 * SkillBridge Lanka AI — Typed Frontend Mock Data (Phase 1)
 *
 * Allows Member 1 (Frontend) to build and test all 9 screens in parallel
 * before the live FastAPI backend is merged at Hour 4.
 */

import type {
  CareerProgressResponse,
  MissionRead,
  MissionSubmitResponse,
  OpportunityAnalysisResponse,
  ProfileCreate,
  SkillPassportRead,
  WorkflowEventsResponse,
} from '../types/api';

export const DEMO_A_PROFILE_PRESET: ProfileCreate = {
  username: 'nimali_demo',
  email: 'nimali@demo.lk',
  password: 'DemoPassword123!',
  display_name: 'නිමාලි (Nimali)',
  education_level: 'school_leaver',
  al_stream: 'Commerce',
  age_group: '18-20',
  district: 'Matara',
  preferred_language: 'si',
  available_device: 'smartphone',
  internet_availability: 'mobile_data_limited',
  weekly_hours: 6,
  existing_skills: ['Basic Arithmetic', 'Sinhala Typing'],
  career_interests: ['Business Administration', 'Bookkeeping'],
  career_goal:
    'ප්‍රායෝගික ගිණුම් තැබීමේ කුසලතා ඉගෙන ගෙන ව්‍යාපාර පරිපාලන ක්ෂේත්‍රයේ රැකියා මාර්ග සොයා ගැනීම',
};

export const DEMO_B_PROFILE_PRESET: ProfileCreate = {
  username: 'kasun_demo',
  email: 'kasun@demo.lk',
  password: 'DemoPassword123!',
  display_name: 'Kasun',
  education_level: 'undergraduate',
  al_stream: 'Physical Science',
  age_group: '21-24',
  district: 'Kandy',
  preferred_language: 'en',
  available_device: 'laptop',
  internet_availability: 'reliable_broadband',
  weekly_hours: 10,
  existing_skills: ['Python', 'SQL'],
  career_interests: ['Data Analytics', 'Business Intelligence'],
  career_goal: 'Land a Data Analyst internship in Sri Lanka',
};

export const DEMO_B_SAMPLE_JD =
  'Retail Data Analyst Intern (6 Months, Colombo / Hybrid). Looking for an IT or Statistics undergraduate with Python and SQL fundamentals. Responsibilities: clean weekly supermarket POS CSV exports, calculate revenue growth and basket size KPIs, identify slow-moving SKUs, and present a concise 3-bullet summary for store managers.';

export const MOCK_ANALYSIS_DEMO_B: OpportunityAnalysisResponse = {
  workflow_id: 'wf-demo-b-001',
  operating_mode: 'OFFLINE_DEMO',
  career_pathways: [
    {
      title: 'Junior Data Analyst / Retail BI Intern',
      fit_summary:
        'Strong Python and SQL foundation; needs applied retail KPI modeling and executive reporting practice.',
      education_pathway: 'BSc IT Industrial Training / Internship Track',
      estimated_readiness: 'developing',
    },
  ],
  required_skills: [
    'Python',
    'SQL',
    'Data Cleaning',
    'Retail KPI Calculation',
    'Executive Reporting',
  ],
  skill_gaps: ['Data Cleaning', 'Retail KPI Calculation', 'Executive Reporting'],
  matched_opportunities: [
    {
      id: 'opp-demo-b-pasted',
      title: 'Retail Data Analyst Intern',
      organization: 'User-Provided Listing',
      category: 'Internship',
      district_or_remote: 'Colombo / Hybrid',
      education_requirements: ['IT or Statistics Undergraduate'],
      required_skills: [
        'Python',
        'SQL',
        'Data Cleaning',
        'Retail KPI Calculation',
        'Executive Reporting',
      ],
      eligibility_constraints: ['Currently enrolled undergraduate'],
      description: DEMO_B_SAMPLE_JD,
      source_url: null,
      source_type: 'USER_PASTED',
      source_status: 'USER_PROVIDED',
      retrieved_at: '2026-11-21T10:10:00Z',
      last_verified_at: null,
      expires_at: null,
    },
  ],
  eligibility_explanations: [
    'Matches your IT undergraduate status and existing Python + SQL skills.',
  ],
  missing_information: [
    'Application deadline and stipend were not specified in the pasted description.',
  ],
  confidence_limitations:
    'Extracted from user-pasted text (USER_PROVIDED). Verify directly with the employer.',
};

export const MOCK_MISSION_DEMO_B: MissionRead = {
  id: 'mission-demo-b-01',
  profile_id: 'profile-demo-b',
  workflow_id: 'wf-demo-b-001',
  opportunity_id: 'opp-demo-b-pasted',
  parent_mission_id: null,
  title: 'Kandy Supermarket Weekly POS Sales & KPI Analysis',
  language: 'en',
  difficulty: 'applied',
  is_remedial: false,
  target_skills: ['Data Cleaning', 'Retail KPI Calculation', 'Executive Reporting'],
  learning_objectives: [
    'Remove duplicate and null POS rows before revenue aggregation',
    'Compute Average Basket Value (ABV) and Week-over-Week growth',
    'Draft a concise manager insight brief',
  ],
  scenario_context:
    "A Kandy supermarket chain exports 5 POS transactions: T1=LKR 4,200 (Groceries), T2=LKR 1,800 (Dairy), T3=LKR 4,200 (EXACT DUPLICATE of T1), T4=LKR 6,000 (Groceries), T5=NULL amount (voided receipt). Last week's clean total revenue was LKR 10,000.",
  instructions:
    'Clean the 5 records, calculate the 3 KPIs below, and write a brief manager summary recommending one action.',
  practice_material: [
    {
      id: 'b1_clean_revenue',
      prompt: 'Clean total revenue after removing duplicate T3 and voided T5 (LKR):',
      question_type: 'numeric',
      options: [],
      hint: 'Sum T1 + T2 + T4.',
    },
    {
      id: 'b2_abv',
      prompt: 'Average Basket Value (Clean Revenue / Valid Transactions) in LKR:',
      question_type: 'numeric',
      options: [],
      hint: 'Divide clean revenue by 3 valid transactions.',
    },
    {
      id: 'b3_wow_growth',
      prompt: 'Week-over-Week revenue growth percentage vs. LKR 10,000:',
      question_type: 'numeric',
      options: [],
      hint: '((Clean Revenue - 10,000) / 10,000) * 100.',
    },
  ],
  expected_deliverables: [
    'Accurate KPI values',
    'Brief SQL/Python cleaning note and 2-3 bullet manager summary',
  ],
  rubric: [
    { criterion: 'Data Cleaning Accuracy', max_score: 35, description: 'Removes duplicate T3 and null T5.' },
    { criterion: 'KPI Computation', max_score: 35, description: 'Computes ABV and WoW growth accurately.' },
    { criterion: 'Executive Summary', max_score: 30, description: 'Clear manager takeaway.' },
  ],
  resources: [],
  estimated_minutes: 25,
  status: 'MISSION_READY',
  operating_mode: 'OFFLINE_DEMO',
  created_at: '2026-11-21T10:11:00Z',
};

export const MOCK_CAREER_PROGRESS_DEMO_B: CareerProgressResponse = {
  profile_id: 'profile-demo-b',
  operating_mode: 'OFFLINE_DEMO',
  learning_readiness: 'Ready for intermediate SQL/Python portfolio project',
  demonstrated_skills: ['Data Cleaning', 'Retail KPI Calculation', 'Executive Reporting'],
  skills_in_progress: ['Dashboard Visualization'],
  career_preparation_summary:
    'You have demonstrated core retail KPI calculation and POS data cleaning aligned with entry-level analyst internships.',
  recommended_next_steps: [
    {
      title: 'Publish POS KPI Notebook to Portfolio',
      category: 'portfolio',
      description: 'Turn your Kandy supermarket cleaning & KPI solution into a 1-page GitHub README.',
      priority: 'high',
    },
    {
      title: 'Practice Multi-Table SQL Joins',
      category: 'learning',
      description: 'Complete a mission joining store, SKU, and supplier tables.',
      priority: 'medium',
    },
  ],
  recommended_education_pathways: ['BSc IT Industrial Training Track', 'Free Google Data Analytics / SQL Practice'],
  recommended_opportunities: MOCK_ANALYSIS_DEMO_B.matched_opportunities,
  alternative_pathways: ['Operations Analyst Intern', 'Junior Reporting Specialist'],
  disclaimer:
    'Guidance only. SkillBridge Lanka AI does not guarantee employment, internship placement, or income.',
};

export const MOCK_SUBMIT_RESPONSE_DEMO_B: MissionSubmitResponse = {
  workflow_id: 'wf-demo-b-001',
  workflow_status: 'COMPLETED',
  submission_id: 'sub-demo-b-01',
  evaluation: {
    id: 'eval-demo-b-01',
    submission_id: 'sub-demo-b-01',
    mission_id: 'mission-demo-b-01',
    overall_score: 92,
    passed: true,
    recommendation: 'PROGRESS',
    rubric_scores: [
      { criterion: 'Data Cleaning Accuracy', score: 35, max_score: 35, comment: 'Correctly removed duplicate T3 and voided T5.' },
      { criterion: 'KPI Computation', score: 35, max_score: 35, comment: 'ABV (LKR 4,000) and WoW (+20%) are exact.' },
      { criterion: 'Executive Summary', score: 22, max_score: 30, comment: 'Clear takeaway; add one note on category mix.' },
    ],
    demonstrated_skills: ['Data Cleaning', 'Retail KPI Calculation', 'Executive Reporting'],
    weak_skills: [],
    feedback_summary: 'Strong analytical execution. Ready to add this project to your Skill Passport.',
    actionable_steps: ['Highlight grocery vs. dairy contribution in your next executive brief.'],
    disclaimer: 'AI-assisted practice evaluation — not an accredited qualification or official certification.',
    operating_mode: 'OFFLINE_DEMO',
    evaluated_at: '2026-11-21T10:20:00Z',
  },
  remedial_mission: null,
  career_progression: MOCK_CAREER_PROGRESS_DEMO_B,
};

export const MOCK_PASSPORT_DEMO_B: SkillPassportRead = {
  profile_id: 'profile-demo-b',
  display_name: 'Kasun',
  education_level: 'undergraduate',
  district: 'Kandy',
  career_goal: 'Land a Data Analyst internship in Sri Lanka',
  completed_missions: [
    {
      mission_id: 'mission-demo-b-01',
      title: 'Kandy Supermarket Weekly POS Sales & KPI Analysis',
      difficulty: 'applied',
      is_remedial: false,
      score: 92,
      passed: true,
      completed_at: '2026-11-21T10:20:00Z',
    },
  ],
  demonstrated_skills: ['Data Cleaning', 'Retail KPI Calculation', 'Executive Reporting'],
  skills_needing_improvement: [],
  evidence_records: [
    {
      id: 'ev-demo-b-01',
      mission_id: 'mission-demo-b-01',
      evaluation_id: 'eval-demo-b-01',
      skill_name: 'Retail KPI Calculation',
      proficiency_level: 'demonstrated',
      evidence_summary: 'Cleaned 5-row POS export and accurately computed LKR 12,000 revenue, LKR 4,000 ABV, and +20% WoW growth.',
      portfolio_snippet: 'Built a retail POS cleaning and KPI calculation workflow computing ABV and WoW revenue growth.',
      created_at: '2026-11-21T10:20:00Z',
    },
  ],
  portfolio_summary: 'Demonstrated applied retail POS data cleaning and KPI analysis aligned with Data Analyst internship requirements.',
  disclaimer: 'Evidence-based learning record generated by SkillBridge Lanka AI — not an accredited certificate.',
};

export const MOCK_WORKFLOW_EVENTS: WorkflowEventsResponse = {
  workflow_id: 'wf-demo-b-001',
  current_state: 'COMPLETED',
  events: [
    {
      id: 'evt-1',
      workflow_id: 'wf-demo-b-001',
      agent_name: 'OpportunityIntelligenceAgent',
      state: 'ANALYZING',
      message: 'Parsed pasted internship description and identified 3 skill gaps.',
      operating_mode: 'OFFLINE_DEMO',
      created_at: '2026-11-21T10:10:01Z',
    },
    {
      id: 'evt-2',
      workflow_id: 'wf-demo-b-001',
      agent_name: 'AdaptiveLearningAgent',
      state: 'MISSION_READY',
      message: 'Generated laptop-adapted Retail POS KPI mission in English.',
      operating_mode: 'OFFLINE_DEMO',
      created_at: '2026-11-21T10:11:00Z',
    },
    {
      id: 'evt-3',
      workflow_id: 'wf-demo-b-001',
      agent_name: 'ProofOfSkillAgent',
      state: 'EVALUATING',
      message: 'Evaluated submission against rubric (score: 92/100).',
      operating_mode: 'OFFLINE_DEMO',
      created_at: '2026-11-21T10:20:00Z',
    },
    {
      id: 'evt-4',
      workflow_id: 'wf-demo-b-001',
      agent_name: 'CareerProgressionAgent',
      state: 'COMPLETED',
      message: 'Updated Skill Passport and recommended next portfolio steps.',
      operating_mode: 'OFFLINE_DEMO',
      created_at: '2026-11-21T10:20:02Z',
    },
  ],
};
