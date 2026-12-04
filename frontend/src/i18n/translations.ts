/**
 * Static trilingual UI dictionary (English, Sinhala, Tamil).
 * Zero runtime LLM calls for static navigation & labels.
 */

import type { Language } from '../types/api';

export interface UIStrings {
  // Navigation & Brand
  appName: string;
  tagline: string;
  navHome: string;
  navDashboard: string;
  navOpportunities: string;
  navMission: string;
  navPassport: string;
  navProfile: string;
  navLearningHub: string;
  logoutBtn: string;
  learningHubTitle: string;
  learningHubSubtitle: string;
  filterAll: string;
  filterVideos: string;
  filterPdfs: string;
  filterLessons: string;
  searchMaterialsPlaceholder: string;
  recommendedForYou: string;
  watchVideoBtn: string;
  readPdfBtn: string;
  startLessonBtn: string;
  studyMaterialsTitle: string;
  markAsDone: string;
  completed: string;
  materialsCompleted: string;
  footerTagline: string;
  footerDisclaimer: string;
  modeLive: string;
  modeDegraded: string;
  modeOffline: string;
  modeTooltip: string;

  // Initial Loader
  loaderTagline: string;

  // Landing Page Hero
  heroTitle: string;
  heroSubtitle: string;
  startCustom: string;
  instantDemosHint: string;
  exploreOppsBtn: string;
  skillVerifiedBadge: string;
  proofOfSkillAi: string;
  fourAiAgentsBadge: string;
  liveCollaborationBadge: string;

  // Landing Page Demo Cards
  oneClickDemosTitle: string;
  oneClickDemosSubtitle: string;
  launchDemoA: string;
  launchDemoB: string;
  demoATag: string;
  demoADesc: string;
  demoABtn: string;
  demoALaunching: string;
  demoBTag: string;
  demoBDesc: string;
  demoBBtn: string;
  demoBLaunching: string;

  // Landing Page Feature Cards
  step1Badge: string;
  step2Badge: string;
  step3Badge: string;
  step4Badge: string;
  pillar1Title: string;
  pillar1Desc: string;
  pillar2Title: string;
  pillar2Desc: string;
  feature3Title: string;
  feature3Desc: string;
  feature4Title: string;
  feature4Desc: string;
  designedForCompetenceBadge: string;
  designedForCompetenceTitle: string;
  designedForCompetenceSubtitle: string;

  // Landing Page 4 Collaborating AI Agents
  multiAgentBadge: string;
  collaboratingAgentsTitle: string;
  collaboratingAgentsSubtitle: string;
  agent1Name: string;
  agent1Role: string;
  agent1Desc: string;
  agent2Name: string;
  agent2Role: string;
  agent2Desc: string;
  agent3Name: string;
  agent3Role: string;
  agent3Desc: string;
  agent4Name: string;
  agent4Role: string;
  agent4Desc: string;

  // Landing Page Audiences
  audienceStudentsTitle: string;
  audienceStudentsDesc: string;
  audienceStudentsBullet1: string;
  audienceStudentsBullet2: string;
  audienceWorkersTitle: string;
  audienceWorkersDesc: string;
  audienceWorkersBullet1: string;
  audienceWorkersBullet2: string;

  // Landing Page Bottom CTA
  bottomCtaTitle: string;
  bottomCtaSubtitle: string;
  pillar3Title: string;
  pillar3Desc: string;
  backendErrorHint: string;

  // Onboarding Form
  onboardingBadge: string;
  onboardingTitle: string;
  onboardingSubtitle: string;
  fillDemoA: string;
  fillDemoB: string;
  labelDisplayName: string;
  placeholderDisplayName: string;
  labelDistrict: string;
  labelEducationLevel: string;
  labelAlStream: string;
  placeholderAlStream: string;
  labelPreferredLanguage: string;
  labelPrimaryDevice: string;
  labelInternet: string;
  labelWeeklyHours: string;
  labelExistingSkills: string;
  placeholderExistingSkills: string;
  labelCareerInterests: string;
  placeholderCareerInterests: string;
  labelCareerGoal: string;
  placeholderCareerGoal: string;
  createProfileBtn: string;
  createProfileSaving: string;

  // Education Options
  eduOlStudent: string;
  eduAlStudent: string;
  eduSchoolLeaver: string;
  eduNvq: string;
  eduUndergrad: string;
  eduFreshGrad: string;

  // Device Options
  deviceSmartphone: string;
  deviceLaptop: string;
  deviceTablet: string;
  deviceSharedComputer: string;

  // Internet Options
  netMobileData: string;
  netBroadband: string;
  netIntermittent: string;

  // Dashboard Page
  noProfileTitle: string;
  noProfileDesc: string;
  startOnboardingBtn: string;
  welcomeUser: string;
  careerGoalLabel: string;
  pasteJobBtn: string;
  generateMissionBtn: string;
  generatingMission: string;
  activeMissionRemedial: string;
  activeMissionStandard: string;
  difficultyLabel: string;
  openWorkspaceBtn: string;
  oppSummaryTitle: string;
  skillGapsToPractice: string;
  matchedOpportunities: string;
  viewFullPassport: string;
  firstMissionEncouragement: string;
  agentActivity: string;

  // Opportunities Page
  oppPageTitle: string;
  oppPageSubtitle: string;
  insertDemoBJD: string;
  placeholderJD: string;
  analyzeBtn: string;
  analyzingBtn: string;
  agent1Results: string;
  skillGapsTitle: string;
  eligibilityTitle: string;
  storedOppsTitle: string;
  curatedOrg: string;
  analyzeAndBuildBtn: string;
  httpsOnlyError: string;
  privateIpError: string;
  importUrlHttpsHint: string;
  importUrlLabel: string;
  urlExtractionFailedFallback: string;

  // Mission Page
  noMissionTitle: string;
  noMissionDesc: string;
  goToDashboard: string;
  remedialTag: string;
  scenarioContext: string;
  missionDeliverables: string;
  proofOfSkillSubtitle: string;
  answerPlaceholder: string;
  hintLabel: string;
  reasoningLabel: string;
  reasoningPlaceholder: string;
  submitWorkBtn: string;
  evaluatingBtn: string;
  scoreLabel: string;
  skillDemonstrated: string;
  needsPractice: string;
  rubricBreakdown: string;
  remedialBanner: string;
  weakSkillsPrefix: string;
  remedialExplanation: string;
  startRemedialBtn: string;
  viewUpdatedPassportBtn: string;

  // Skill Passport Page
  skillPassport: string;
  noPassportTitle: string;
  createProfileBtnSmall: string;
  deleteConfirm: string;
  deleteProfile: string;
  loadingPortfolio: string;
  demonstratedTitle: string;
  demonstratedSkillsLabel: string;
  noneDemonstrated: string;
  skillsNeedingImprovement: string;
  noneNeedingImprovement: string;
  completedMissionsTitle: string;
  noCompletedMissions: string;
  careerProgression: string;
  learningReadiness: string;
  recommendedNextSteps: string;
  educationPathways: string;
  profileIdLabel: string;

  // Provenance & Activity
  noEventsTitle: string;
  noEventsDesc: string;

  // Voice Input (Stage 2)
  micBtn: string;
  voiceStart: string;
  voiceStop: string;
  voiceReset: string;
  voiceListening: string;
  voiceProcessing: string;
  voiceComplete: string;
  voiceErrorPermission: string;
  voiceErrorUnavailable: string;
  voiceErrorNoSpeech: string;
  voicePrivacyNotice: string;
  voiceTypeFallback: string;
  voiceInterimLabel: string;

  // URL Import (Stage 3)
  tabPasteJD: string;
  tabImportUrl: string;
  importUrlPlaceholder: string;
  importUrlBtn: string;
  importUrlLoading: string;
  importUrlSuccess: string;
  importUrlInvalid: string;
  importUrlFallbackNotice: string;
}

export const TRANSLATIONS: Record<Language, UIStrings> = {
  en: {
    // Navigation & Brand
    appName: 'SkillBridge Lanka AI',
    tagline: 'Learn → Practice → Prove → Earn',
    navHome: 'Home',
    navDashboard: 'Dashboard',
    navOpportunities: 'Opportunities',
    navMission: 'Mission',
    navPassport: 'Skill Passport',
    navProfile: 'My Profile',
    navLearningHub: 'Learning Hub',
    logoutBtn: 'Log Out',
    learningHubTitle: 'Curated Learning Hub',
    learningHubSubtitle:
      'Practical video tutorials, downloadable PDF guides, and interactive lessons tailored to Sri Lankan learners.',
    filterAll: 'All Materials',
    filterVideos: 'Videos',
    filterPdfs: 'PDF Guides',
    filterLessons: 'Interactive Lessons',
    searchMaterialsPlaceholder: 'Search by skill, topic, or keyword...',
    recommendedForYou: 'Recommended for Your Career Goal',
    watchVideoBtn: 'Watch Video',
    readPdfBtn: 'Download / Open PDF',
    startLessonBtn: 'Start Lesson',
    studyMaterialsTitle: 'Study Materials & Walkthroughs',
    markAsDone: 'Mark as Done',
    completed: 'Completed',
    materialsCompleted: 'materials completed',
    footerTagline: 'SkillBridge Lanka AI · Learn & Earn Architecture',
    footerDisclaimer: 'Evidence-based learning platform · Independent of accredited certification authorities',
    modeLive: 'Live AI (Gemini)',
    modeDegraded: 'Degraded Fallback',
    modeOffline: 'Offline Demo Mode',
    modeTooltip: 'Current backend AI operating mode',

    // Initial Loader
    loaderTagline: 'Connecting skills to opportunities.',

    // Landing Page Hero
    heroTitle: 'Start from a real career goal. Build proof of skill.',
    heroSubtitle:
      'Four collaborating AI agents turn Sri Lankan career goals and job descriptions into device-aware practical missions, rubric-graded evaluations, and a persistent Skill Passport.',
    startCustom: 'Start My Journey',
    instantDemosHint: 'Instant 1-Click Preset Demos Below ↓',
    exploreOppsBtn: 'Explore Opportunities',
    skillVerifiedBadge: 'Skill Verified',
    proofOfSkillAi: 'Proof-of-Skill AI',
    fourAiAgentsBadge: '4 AI Agents',
    liveCollaborationBadge: 'Live Collaboration',

    // Landing Page Demo Cards
    oneClickDemosTitle: 'One-Click Experience Demos',
    oneClickDemosSubtitle: 'Experience the multi-agent pipeline immediately with authentic Sri Lankan profiles.',
    launchDemoA: 'Demo A: Matara School Leaver (Sinhala)',
    launchDemoB: 'Demo B: Kandy IT Undergrad (English)',
    demoATag: 'School Leaver · Matara · Sinhala',
    demoADesc:
      'A/L Commerce school leaver using a smartphone. Demonstrates Sinhala bookkeeping mission, rubric grading, weakness detection, easier remedial mission, and NVQ/VTA pathways.',
    demoABtn: 'Launch Demo A',
    demoALaunching: 'Launching Demo A...',
    demoBTag: 'IT Undergraduate · Kandy · English',
    demoBDesc:
      'IT undergraduate with Python & SQL aiming for a Data Analyst internship. Demonstrates pasted JD analysis, retail POS KPI challenge, rubric scoring, and portfolio Skill Passport.',
    demoBBtn: 'Launch Demo B',
    demoBLaunching: 'Launching Demo B...',

    // Landing Page Feature Cards
    step1Badge: 'Step 1',
    step2Badge: 'Step 2',
    step3Badge: 'Step 3',
    step4Badge: 'Step 4',
    pillar1Title: 'Reverse Learning',
    pillar1Desc: 'Starts from a target career or pasted job description and works backward to missing skills.',
    pillar2Title: '4 Collaborating Agents',
    pillar2Desc: 'Opportunity, Adaptive Learning, Proof-of-Skill, and Career Progression agents with real logged events.',
    feature3Title: 'Proof-of-Skill Evaluation',
    feature3Desc: 'Hands-on practical missions with rubric scoring, weakness detection, and adaptive remedial loops.',
    feature4Title: 'Persistent Passport & Earning',
    feature4Desc: 'Verifiable SQLite skill evidence and vocational pathways connecting Sri Lankan youth to real earnings.',
    designedForCompetenceBadge: 'Learn → Practice → Prove → Earn',
    designedForCompetenceTitle: 'Designed for Practical Competence',
    designedForCompetenceSubtitle: 'Bridging the gap between Sri Lankan educational qualifications and actual workplace expectations.',

    // Landing Page 4 Collaborating AI Agents
    multiAgentBadge: 'Multi-Agent Orchestration',
    collaboratingAgentsTitle: 'Four Collaborating AI Agents',
    collaboratingAgentsSubtitle: 'Deterministic handoffs, verifiable state transitions, and persistent SQLite proof-of-work.',
    agent1Name: 'Opportunity Agent',
    agent1Role: 'Role & JD Intelligence',
    agent1Desc: 'Parses job requirements, public HTTPS URLs, and student goals to extract skill gaps.',
    agent2Name: 'Adaptive Learning Agent',
    agent2Role: 'Curriculum & Scaffolding',
    agent2Desc: 'Generates phone-friendly missions and personalized remedial practice loops for weak skills.',
    agent3Name: 'Proof-of-Skill Agent',
    agent3Role: 'Evaluation & Rubrics',
    agent3Desc: 'Evaluates practical deliverables against objective rubrics and confirms demonstrated mastery.',
    agent4Name: 'Career Progression Agent',
    agent4Role: 'Pathways & Next Steps',
    agent4Desc: 'Maps demonstrated skills to NVQ, VTA, university, and private-sector Sri Lankan employment.',

    // Landing Page Audiences
    audienceStudentsTitle: 'For University Students',
    audienceStudentsDesc:
      'Turn theoretical coursework into proven project deliverables. Paste job descriptions for internship opportunities, validate your Python/SQL/analytical capabilities, and build a digital Skill Passport ready for employer review.',
    audienceStudentsBullet1: 'Internship JD analysis & automated gap breakdown',
    audienceStudentsBullet2: 'Rubric-scored data and software deliverables',
    audienceWorkersTitle: 'For Professionals & School Leavers',
    audienceWorkersDesc:
      'Acquire device-aware vocational skills in Sinhala, Tamil, or English. Learn on your smartphone with guided remedial assistance, master bookkeeping or digital tasks, and connect directly to NVQ and VTA vocational credentials.',
    audienceWorkersBullet1: 'Device-aware learning missions (Smartphone / Shared PC)',
    audienceWorkersBullet2: 'Voice-enabled input in Sinhala, Tamil, and English',

    // Landing Page Bottom CTA
    bottomCtaTitle: 'Ready to prove your skills and accelerate your career?',
    bottomCtaSubtitle: 'Start with your career goal or paste a real job posting to generate your first mission.',
    pillar3Title: 'Honest Provenance & Privacy',
    pillar3Desc: 'Visible source badges (SAMPLE / USER PROVIDED), zero sensitive IDs, and persistent SQLite Skill Passport.',
    backendErrorHint: 'Make sure the FastAPI backend is running on http://localhost:8000.',

    // Onboarding Form
    onboardingBadge: 'Learner Profile Setup',
    onboardingTitle: 'Tell us about your learning journey',
    onboardingSubtitle: 'Privacy-first: zero NIC numbers, exact addresses, or birth dates stored.',
    fillDemoA: 'Fill Demo A',
    fillDemoB: 'Fill Demo B',
    labelDisplayName: 'Display Name *',
    placeholderDisplayName: 'e.g., Nimali or Kasun',
    labelDistrict: 'District (25 Districts) *',
    labelEducationLevel: 'Education Level *',
    labelAlStream: 'A/L Stream (Optional)',
    placeholderAlStream: 'Commerce / Physical Science / Tech / Arts',
    labelPreferredLanguage: 'Preferred Language',
    labelPrimaryDevice: 'Primary Device',
    labelInternet: 'Internet Availability',
    labelWeeklyHours: 'Weekly Learning Hours',
    labelExistingSkills: 'Existing Skills (comma-separated)',
    placeholderExistingSkills: 'e.g., Python, SQL or Basic Arithmetic',
    labelCareerInterests: 'Career Interests (comma-separated)',
    placeholderCareerInterests: 'e.g., Data Analytics, Bookkeeping',
    labelCareerGoal: 'Career / Earning Goal *',
    placeholderCareerGoal: 'What career, internship, or practical skill do you want to achieve? (Type or speak above)',
    createProfileBtn: 'Save Profile & Analyze Pathways',
    createProfileSaving: 'Saving & Analyzing...',

    // Education Options
    eduOlStudent: 'G.C.E. O/L Student',
    eduAlStudent: 'G.C.E. A/L Student',
    eduSchoolLeaver: 'School Leaver (O/L or A/L)',
    eduNvq: 'NVQ / Vocational Trainee',
    eduUndergrad: 'University Undergraduate',
    eduFreshGrad: 'Fresh Graduate',

    // Device Options
    deviceSmartphone: 'Smartphone Only',
    deviceLaptop: 'Laptop',
    deviceTablet: 'Tablet',
    deviceSharedComputer: 'Shared Computer',

    // Internet Options
    netMobileData: 'Mobile Data (Limited)',
    netBroadband: 'Reliable Broadband',
    netIntermittent: 'Intermittent',

    // Dashboard Page
    noProfileTitle: 'No active learner profile',
    noProfileDesc: 'Complete onboarding or launch Demo A / Demo B from the landing page to begin.',
    startOnboardingBtn: 'Start Onboarding',
    welcomeUser: 'Welcome',
    careerGoalLabel: 'Career Goal:',
    pasteJobBtn: 'Paste Job / Explore',
    generateMissionBtn: 'Generate Practical Mission',
    generatingMission: 'Generating Mission...',
    activeMissionRemedial: 'Active Remedial Mission',
    activeMissionStandard: 'Active Learning Mission',
    difficultyLabel: 'Difficulty',
    openWorkspaceBtn: 'Open Workspace',
    oppSummaryTitle: 'Opportunity Intelligence Summary',
    skillGapsToPractice: 'Identified Skill Gaps to Practice',
    matchedOpportunities: 'Matched Opportunities',
    viewFullPassport: 'View Full Passport →',
    firstMissionEncouragement: 'Complete your first mission to earn demonstrated skill evidence.',
    agentActivity: 'Live Multi-Agent Activity',

    // Opportunities Page
    oppPageTitle: 'Opportunity Explorer & Job Description Analyzer',
    oppPageSubtitle:
      'Paste any Sri Lankan job or internship description, import from a public posting URL, speak into your mic, or select a curated SAMPLE listing below.',
    insertDemoBJD: 'Insert Demo B Internship JD',
    placeholderJD: 'Paste or speak a job/internship description here, or import via URL above...',
    analyzeBtn: 'Analyze with Opportunity Agent',
    analyzingBtn: 'Analyzing...',
    agent1Results: 'Agent 1 Analysis Results',
    skillGapsTitle: 'Skill Gaps',
    eligibilityTitle: 'Eligibility & Missing Info',
    storedOppsTitle: 'Stored Opportunities',
    curatedOrg: 'Curated Organization',
    analyzeAndBuildBtn: 'Analyze Fit & Build Mission',
    httpsOnlyError: 'Only public HTTPS URLs are permitted (e.g. https://example.com/job).',
    privateIpError: 'Localhost and private network URLs are not allowed. Please enter a public job URL.',
    importUrlHttpsHint:
      'Validates HTTPS and security checks (SSRF protected). If a page cannot be retrieved, fallback to manual paste will be triggered automatically.',
    importUrlLabel: 'Public Job Posting URL (HTTPS)',
    urlExtractionFailedFallback:
      'Could not extract job description text from this URL. Please paste it manually.',

    // Mission Page
    noMissionTitle: 'No active mission yet',
    noMissionDesc: 'Generate a personalized learning mission from your Dashboard or Opportunities page.',
    goToDashboard: 'Go to Dashboard',
    remedialTag: 'Guided Remedial Mission',
    scenarioContext: 'Scenario Context',
    missionDeliverables: 'Your Mission Deliverables',
    proofOfSkillSubtitle: 'Agent 3 Proof-of-Skill Rubric Scoring',
    answerPlaceholder: 'Enter your exact answer...',
    hintLabel: 'Hint:',
    reasoningLabel: 'Explain your steps / reasoning *',
    reasoningPlaceholder: 'Write a brief explanation of how you computed or validated your answers...',
    submitWorkBtn: 'Submit to Proof-of-Skill Agent',
    evaluatingBtn: 'Evaluating with Proof-of-Skill Agent...',
    scoreLabel: 'Score:',
    skillDemonstrated: 'Skill Demonstrated',
    needsPractice: 'Needs Guided Practice',
    rubricBreakdown: 'Rubric Breakdown',
    remedialBanner: 'Adaptive Feedback Loop: Guided Remedial Mission Ready',
    weakSkillsPrefix: 'Weak skill(s):',
    remedialExplanation:
      'Complete this targeted guided exercise to master the concept and advance your Skill Passport.',
    startRemedialBtn: 'Start Remedial Mission',
    viewUpdatedPassportBtn: 'View Updated Skill Passport & Career Plan',

    // Skill Passport Page
    skillPassport: 'Skill Passport',
    noPassportTitle: 'No Skill Passport loaded',
    createProfileBtnSmall: 'Create Profile',
    deleteConfirm: 'Delete your profile and all stored learning records from the database?',
    deleteProfile: 'Delete Local Profile',
    loadingPortfolio: 'Loading persistent portfolio records...',
    demonstratedTitle: 'Demonstrated Skills & Portfolio Summary',
    demonstratedSkillsLabel: 'Demonstrated Skills',
    noneDemonstrated: 'None demonstrated yet.',
    skillsNeedingImprovement: 'Skills Requiring Practice',
    noneNeedingImprovement: 'None identified.',
    completedMissionsTitle: 'Completed Missions',
    noCompletedMissions: 'No completed missions yet.',
    careerProgression: 'Career Progression Plan',
    learningReadiness: 'Learning Readiness',
    recommendedNextSteps: 'Recommended Next Steps',
    educationPathways: 'Education & Vocational Pathways',
    profileIdLabel: 'Profile ID:',

    // Provenance & Activity
    noEventsTitle: 'No live multi-agent events logged yet.',
    noEventsDesc: 'Run an opportunity analysis or generate a mission to inspect real-time agent execution.',

    // Voice Input
    micBtn: 'Voice Input',
    voiceStart: 'Speak Goal / Description',
    voiceStop: 'Stop Listening',
    voiceReset: 'Reset Voice',
    voiceListening: 'Listening... Speak into your microphone',
    voiceProcessing: 'Processing speech...',
    voiceComplete: 'Voice captured. You can edit this text anytime.',
    voiceErrorPermission:
      'Microphone access was denied. Please allow microphone permissions in your browser or type manually.',
    voiceErrorUnavailable:
      'Speech recognition is not supported in this browser. Please type your text.',
    voiceErrorNoSpeech: 'No speech was detected. Please try speaking again.',
    voicePrivacyNotice:
      'Audio is processed ephemerally by your browser speech engine and is never stored or recorded on our servers.',
    voiceTypeFallback: 'Microphone optional — feel free to type manually at any time.',
    voiceInterimLabel: 'Listening live',

    // URL Import
    tabPasteJD: 'Paste Description',
    tabImportUrl: 'Import Public Job URL',
    importUrlPlaceholder: 'Enter public job posting URL (e.g. https://...)',
    importUrlBtn: 'Extract Job Description',
    importUrlLoading: 'Extracting job posting from URL...',
    importUrlSuccess: 'Job posting extracted successfully. You can review and edit it below.',
    importUrlInvalid: 'Please enter a valid HTTP or HTTPS URL.',
    importUrlFallbackNotice: 'URL extraction requires manual fallback. Please paste the description below.',
  },

  si: {
    // Navigation & Brand
    appName: 'SkillBridge Lanka AI',
    tagline: 'ඉගෙනගන්න → පුහුණුවන්න → ඔප්පු කරන්න → උපයන්න',
    navHome: 'මුල් පිටුව',
    navDashboard: 'උපකරණ පුවරුව',
    navOpportunities: 'අවස්ථා',
    navMission: 'අභ්‍යාසය',
    navPassport: 'කුසලතා ගමන් බලපත්‍රය',
    navProfile: 'මගේ පැතිකඩ',
    navLearningHub: 'අධ්‍යයන සම්පත්',
    logoutBtn: 'ඉවත් වන්න',
    learningHubTitle: 'තෝරාගත් අධ්‍යයන සම්පත් පද්ධතිය',
    learningHubSubtitle:
      'ශ්‍රී ලාංකීය සිසුන්ට ගැලපෙන ප්‍රායෝගික වීඩියෝ, PDF අත්පොත් සහ අන්තර්ක්‍රියාකාරී පාඩම්.',
    filterAll: 'සියලු සම්පත්',
    filterVideos: 'වීඩියෝ',
    filterPdfs: 'PDF අත්පොත්',
    filterLessons: 'අන්තර්ක්‍රියාකාරී පාඩම්',
    searchMaterialsPlaceholder: 'කුසලතාව, මාතෘකාව හෝ වචනයෙන් සොයන්න...',
    recommendedForYou: 'ඔබේ රැකියා ඉලක්කයට නිර්දේශිත සම්පත්',
    watchVideoBtn: 'වීඩියෝව නරඹන්න',
    readPdfBtn: 'PDF විවෘත කරන්න',
    startLessonBtn: 'පාඩම අරඹන්න',
    studyMaterialsTitle: 'අධ්‍යයන ද්‍රව්‍ය සහ මඟපෙන්වීම්',
    markAsDone: 'අවසන් කළ බව සටහන් කරන්න',
    completed: 'සම්පූර්ණයි',
    materialsCompleted: 'සම්පත් සම්පූර්ණ කර ඇත',
    footerTagline: 'SkillBridge Lanka AI · ඉගෙනුම් හා ඉපැයීම් පද්ධතිය',
    footerDisclaimer: 'සාක්ෂි පාදක ප්‍රායෝගික ඉගෙනුම් වේදිකාවකි · පිළිගත් සහතිකකරණ ආයතනවලින් ස්වාධීන වේ',
    modeLive: 'සජීවී AI (Gemini)',
    modeDegraded: 'සීමිත සහාය',
    modeOffline: 'නොබැඳි ආදර්ශනය',
    modeTooltip: 'පසුබිම් AI මෙහෙයුම් තත්ත්වය',

    // Initial Loader
    loaderTagline: 'කුසලතා සහ රැකියා අවස්ථා යා කරන පාලම.',

    // Landing Page Hero
    heroTitle: 'සැබෑ රැකියා ඉලක්කයකින් පටන් ගන්න. ඔබේ කුසලතා ඔප්පු කරන්න.',
    heroSubtitle:
      'සහයෝගී AI නියෝජිතයන් 4 දෙනෙකු ශ්‍රී ලාංකීය සිසුන්ගේ රැකියා ඉලක්ක සහ රැකියා විස්තර ප්‍රායෝගික අභ්‍යාස, රූබ්‍රික් ඇගයීම් සහ කුසලතා ගමන් බලපත්‍රයක් බවට පත් කරයි.',
    startCustom: 'මගේ ගමන අරඹන්න',
    instantDemosHint: 'තනි ක්ලික් කිරීමකින් ආදර්ශන අත්හදා බලන්න ↓',
    exploreOppsBtn: 'රැකියා අවස්ථා ගවේෂණය කරන්න',
    skillVerifiedBadge: 'කුසලතාව සනාථ විය',
    proofOfSkillAi: 'කුසලතා සනාථ කිරීමේ AI',
    fourAiAgentsBadge: 'AI නියෝජිතයන් 4',
    liveCollaborationBadge: 'සජීවී සහයෝගීතාව',

    // Landing Page Demo Cards
    oneClickDemosTitle: 'තනි ක්ලික් කිරීමකින් ආදර්ශන අත්හදා බලන්න',
    oneClickDemosSubtitle: 'ශ්‍රී ලාංකීය පැතිකඩ සමඟ බහු-නියෝජිත පද්ධතියේ ක්‍රියාකාරිත්වය වහාම අත්හදා බලන්න.',
    launchDemoA: 'Demo A: මාතර පාසල් හැරගිය සිසුවිය (සිංහල)',
    launchDemoB: 'Demo B: මහනුවර IT විශ්වවිද්‍යාල සිසුවා (English)',
    demoATag: 'පාසල් හැරගිය · මාතර · සිංහල',
    demoADesc:
      'ස්මාර්ට් ජංගම දුරකථනයක් භාවිතා කරන උසස් පෙළ වාණිජ සිසුවියකි. සිංහල පොත් තැබීමේ අභ්‍යාසය, රූබ්‍රික් ලකුණු, දුර්වලතා හඳුනාගැනීම, පුනරීක්ෂණ අභ්‍යාස සහ NVQ/VTA මාර්ග පෙන්වයි.',
    demoABtn: 'ආදර්ශනය A අරඹන්න',
    demoALaunching: 'ආදර්ශනය A ආරම්භ වෙමින්...',
    demoBTag: 'IT උපාධි අපේක්ෂක · මහනුවර · English',
    demoBDesc:
      'දත්ත විශ්ලේෂණ පුහුණු රැකියාවක් ඉලක්ක කරන Python සහ SQL සහිත IT සිසුවෙකි. රැකියා විස්තර විශ්ලේෂණය, POS KPI අභ්‍යාසය, ලකුණු ලබාදීම සහ කුසලතා ගමන් බලපත්‍රය පෙන්වයි.',
    demoBBtn: 'ආදර්ශනය B අරඹන්න',
    demoBLaunching: 'ආදර්ශනය B ආරම්භ වෙමින්...',

    // Landing Page Feature Cards
    step1Badge: 'පියවර 1',
    step2Badge: 'පියවර 2',
    step3Badge: 'පියවර 3',
    step4Badge: 'පියවර 4',
    pillar1Title: 'ප්‍රතිලෝම ඉගෙනුම',
    pillar1Desc: 'රැකියා ඉලක්කයෙන් හෝ දැන්වීමෙන් ආරම්භ කර ඔබට අවශ්‍ය නැතිවූ කුසලතා වෙත පසුපසට ගමන් කරයි.',
    pillar2Title: 'සහයෝගී AI නියෝජිතයන් 4 දෙනා',
    pillar2Desc: 'අවස්ථා, අනුවර්තී ඉගෙනුම්, කුසලතා සනාථ කිරීම සහ වෘත්තීය ඉදිරි සැලසුම් නියෝජිතයන් එකට වැඩ කරයි.',
    feature3Title: 'කුසලතා ප්‍රවීණතා ඇගයීම',
    feature3Desc: 'රූබ්‍රික් ලකුණු, දුර්වලතා හඳුනාගැනීම සහ අනුවර්තී පුනරීක්ෂණ අභ්‍යාස සහිත ප්‍රායෝගික අභියෝග.',
    feature4Title: 'කුසලතා ගමන් බලපත්‍රය සහ ඉපැයීම්',
    feature4Desc: 'ශ්‍රී ලාංකීය තරුණ ප්‍රජාව සැබෑ ඉපැයීම් වෙත සම්බන්ධ කරන සනාථ කළ හැකි කුසලතා සාක්ෂි සහ වෘත්තීය මාර්ග.',
    designedForCompetenceBadge: 'ඉගෙනගන්න → පුහුණුවන්න → ඔප්පු කරන්න → උපයන්න',
    designedForCompetenceTitle: 'ප්‍රායෝගික නිපුණතාව සඳහාම නිර්මාණය කර ඇත',
    designedForCompetenceSubtitle: 'ශ්‍රී ලංකාවේ අධ්‍යාපන සහතික සහ සැබෑ රැකියා ස්ථානයේ අපේක්ෂාවන් අතර පරතරය නැති කරයි.',

    // Landing Page 4 Collaborating AI Agents
    multiAgentBadge: 'බහු-නියෝජිත මෙහෙයුම් පද්ධතිය',
    collaboratingAgentsTitle: 'සහයෝගී AI නියෝජිතයන් 4 දෙනා',
    collaboratingAgentsSubtitle: 'පැහැදිලි පියවර, තහවුරු කළ හැකි තත්ත්ව මාරුවීම් සහ සුරක්ෂිත දත්ත ගබඩාව.',
    agent1Name: 'අවස්ථා නියෝජිතයා',
    agent1Role: 'රැකියා දැන්වීම් විශ්ලේෂණය',
    agent1Desc: 'රැකියා අවශ්‍යතා, වෙබ් සබැඳි සහ සිසුන්ගේ ඉලක්ක විශ්ලේෂණය කර කුසලතා පරතරයන් හඳුනාගනී.',
    agent2Name: 'අනුවර්තී ඉගෙනුම් නියෝජිතයා',
    agent2Role: 'අභ්‍යාස සහ මඟපෙන්වීම',
    agent2Desc: 'දුරකථනයට ගැළපෙන ප්‍රායෝගික අභ්‍යාස සහ දුර්වල කුසලතා සඳහා විශේෂ පුනරීක්ෂණ අභ්‍යාස සාදයි.',
    agent3Name: 'කුසලතා සනාථ කිරීමේ නියෝජිතයා',
    agent3Role: 'ඇගයීම් සහ රූබ්‍රික',
    agent3Desc: 'ප්‍රායෝගික පිළිතුරු රූබ්‍රික නිර්ණායක අනුව ඇගයීමට ලක් කර නිපුණතාව තහවුරු කරයි.',
    agent4Name: 'වෘත්තීය ඉදිරි සැලසුම් නියෝජිතයා',
    agent4Role: 'වෘත්තීය මාර්ග සහ මීළඟ පියවර',
    agent4Desc: 'ඔප්පු කළ කුසලතා NVQ, VTA, විශ්වවිද්‍යාල සහ පෞද්ගලික අංශයේ ශ්‍රී ලාංකීය රැකියා වෙත සම්බන්ධ කරයි.',

    // Landing Page Audiences
    audienceStudentsTitle: 'විශ්වවිද්‍යාල සිසුන් සඳහා',
    audienceStudentsDesc:
      'න්‍යායික දැනුම ප්‍රායෝගික ව්‍යාපෘති බවට පත් කරන්න. පුහුණු රැකියා දැන්වීම් අලවා Python, SQL හෝ විශ්ලේෂණ කුසලතා තහවුරු කර සේවායෝජකයන්ට පෙන්විය හැකි කුසලතා ගමන් බලපත්‍රයක් සකසන්න.',
    audienceStudentsBullet1: 'පුහුණු රැකියා දැන්වීම් විශ්ලේෂණය සහ කුසලතා පරතරය හඳුනාගැනීම',
    audienceStudentsBullet2: 'රූබ්‍රික් ලකුණු සහිත දත්ත සහ මෘදුකාංග ප්‍රායෝගික විසඳුම්',
    audienceWorkersTitle: 'වෘත්තිකයන් සහ පාසල් හැරගිය අය සඳහා',
    audienceWorkersDesc:
      'සිංහල, දෙමළ හෝ ඉංග්‍රීසි භාෂාවෙන් ඔබේ උපකරණයට ගැළපෙන වෘත්තීය කුසලතා ප්‍රගුණ කරන්න. ස්මාර්ට් ජංගම දුරකථනයෙන් ඉගෙනගන්න, පොත් තැබීම හෝ ඩිජිටල් කුසලතා පුහුණුවී NVQ සහ VTA වෘත්තීය සහතික වෙත යොමුවන්න.',
    audienceWorkersBullet1: 'උපකරණයට ගැළපෙන ඉගෙනුම් අභ්‍යාස (ස්මාර්ට්ෆෝන් / පොදු පරිගණක)',
    audienceWorkersBullet2: 'සිංහල, දෙමළ සහ ඉංග්‍රීසි හඬ ආදාන පහසුකම',

    // Landing Page Bottom CTA
    bottomCtaTitle: 'ඔබේ කුසලතා ඔප්පු කර වෘත්තීය ජීවිතය ඉදිරියට ගෙන යාමට සූදානම්ද?',
    bottomCtaSubtitle: 'ඔබේ රැකියා ඉලක්කයෙන් පටන් ගන්න හෝ සැබෑ රැකියා දැන්වීමක් අලවා පළමු අභ්‍යාසය සාදාගන්න.',
    pillar3Title: 'විනිවිදභාවය සහ පෞද්ගලිකත්වය',
    pillar3Desc: 'පැහැදිලි මූලාශ්‍ර ලේබල් (SAMPLE / USER PROVIDED), ජාතික හැඳුනුම්පත් අංක තොරතුරු රහිත සුරක්ෂිත දත්ත ගබඩාව.',
    backendErrorHint: 'කරුණාකර FastAPI පසුබිම් සේවාව http://localhost:8000 හි ක්‍රියාත්මක වන බව තහවුරු කරගන්න.',

    // Onboarding Form
    onboardingBadge: 'ඉගෙනුම් පැතිකඩ සැකසීම',
    onboardingTitle: 'ඔබේ අධ්‍යාපන හා රැකියා විස්තර',
    onboardingSubtitle: 'පෞද්ගලිකත්ව ආරක්ෂාව: ජාතික හැඳුනුම්පත් අංක, ලිපින හෝ උපන් දින කිසිසේත්ම ගබඩා නොකෙරේ.',
    fillDemoA: 'Demo A තොරතුරු පුරවන්න',
    fillDemoB: 'Demo B තොරතුරු පුරවන්න',
    labelDisplayName: 'නම / හැඳින්වීම *',
    placeholderDisplayName: 'උදා: නිමාලි හෝ කසුන්',
    labelDistrict: 'දිස්ත්‍රික්කය (දිස්ත්‍රික්ක 25) *',
    labelEducationLevel: 'අධ්‍යාපන මට්ටම *',
    labelAlStream: 'උසස් පෙළ විෂය ධාරාව (විකල්පයි)',
    placeholderAlStream: 'වාණිජ / විද්‍යා / තාක්ෂණවේදය / කලා',
    labelPreferredLanguage: 'කැමති භාෂාව',
    labelPrimaryDevice: 'භාවිතා කරන ප්‍රධාන උපකරණය',
    labelInternet: 'අන්තර්ජාල පහසුකම්',
    labelWeeklyHours: 'සතියකට ඉගෙනීමට වෙන්කළ හැකි පැය ගණන',
    labelExistingSkills: 'දැනට ඇති කුසලතා (කොමාවෙන් වෙන් කරන්න)',
    placeholderExistingSkills: 'උදා: Python, SQL හෝ මූලික ගණිතය',
    labelCareerInterests: 'කැමති ක්ෂේත්‍ර (කොමාවෙන් වෙන් කරන්න)',
    placeholderCareerInterests: 'උදා: දත්ත විශ්ලේෂණය, පොත් තැබීම',
    labelCareerGoal: 'රැකියා / ඉපැයීම් ඉලක්කය *',
    placeholderCareerGoal: 'ඔබට ළඟා කර ගැනීමට අවශ්‍ය රැකියාව හෝ ප්‍රායෝගික කුසලතාව කුමක්ද? (ටයිප් කරන්න හෝ කතා කරන්න)',
    createProfileBtn: 'පැතිකඩ සුරකින්න සහ විශ්ලේෂණය කරන්න',
    createProfileSaving: 'සුරකිමින් සහ විශ්ලේෂණය කරමින්...',

    // Education Options
    eduOlStudent: 'සාමාන්‍ය පෙළ (O/L) සිසුවෙක්/සිසුවියක්',
    eduAlStudent: 'උසස් පෙළ (A/L) සිසුවෙක්/සිසුවියක්',
    eduSchoolLeaver: 'පාසල් හැරගිය අයෙක් (O/L හෝ A/L)',
    eduNvq: 'NVQ / වෘත්තීය පුහුණුලාභියෙක්',
    eduUndergrad: 'විශ්වවිද්‍යාල උපාධි අපේක්ෂකයෙක්',
    eduFreshGrad: 'නවක උපාධිධාරියෙක්',

    // Device Options
    deviceSmartphone: 'ස්මාර්ට් ජංගම දුරකථනය පමණි',
    deviceLaptop: 'ලැප්ටොප් පරිගණකයක්',
    deviceTablet: 'ටැබ්ලට් පරිගණකයක්',
    deviceSharedComputer: 'පොදු පරිගණකයක්',

    // Internet Options
    netMobileData: 'සීමිත ජංගම දත්ත (Mobile Data)',
    netBroadband: 'විශ්වාසනීය බ්‍රෝඩ්බෑන්ඩ් (Wi-Fi)',
    netIntermittent: 'වරින් වර ඇනහිටින සබඳතාවක්',

    // Dashboard Page
    noProfileTitle: 'සක්‍රීය ඉගෙනුම් පැතිකඩක් නැත',
    noProfileDesc: 'ආරම්භ කිරීම සඳහා පැතිකඩ තොරතුරු ඇතුළත් කරන්න හෝ මුල් පිටුවෙන් Demo A / Demo B තෝරන්න.',
    startOnboardingBtn: 'පැතිකඩ සකසන්න',
    welcomeUser: 'ආයුබෝවන්',
    careerGoalLabel: 'රැකියා ඉලක්කය:',
    pasteJobBtn: 'රැකියා දැන්වීම් / සොයන්න',
    generateMissionBtn: 'ප්‍රායෝගික අභ්‍යාසය සාදන්න',
    generatingMission: 'අභ්‍යාසය සකසමින්...',
    activeMissionRemedial: 'සක්‍රීය පුනරීක්ෂණ අභ්‍යාසය',
    activeMissionStandard: 'සක්‍රීය ඉගෙනුම් අභ්‍යාසය',
    difficultyLabel: 'අපහසුතා මට්ටම',
    openWorkspaceBtn: 'අභ්‍යාසය අරඹන්න',
    oppSummaryTitle: 'රැකියා අවස්ථා විශ්ලේෂණ සාරාංශය',
    skillGapsToPractice: 'පුහුණු විය යුතු කුසලතා පරතරයන්',
    matchedOpportunities: 'ගැළපෙන රැකියා අවස්ථා',
    viewFullPassport: 'සම්පූර්ණ ගමන් බලපත්‍රය බලන්න →',
    firstMissionEncouragement: 'ඔබේ ප්‍රායෝගික කුසලතා සනාථ කරගැනීමට පළමු අභ්‍යාසය සම්පූර්ණ කරන්න.',
    agentActivity: 'සජීවී AI නියෝජිත ක්‍රියාකාරකම්',

    // Opportunities Page
    oppPageTitle: 'රැකියා අවස්ථා ගවේෂණය සහ දැන්වීම් විශ්ලේෂණය',
    oppPageSubtitle:
      'ශ්‍රී ලංකාවේ ඕනෑම රැකියා දැන්වීමක් අලවන්න, වෙබ් සබැඳියෙන් ලබාගන්න, මයික්‍රෆෝනයට කතා කරන්න, නැතහොත් පහත ඇති ආදර්ශන දැන්වීමක් තෝරන්න.',
    insertDemoBJD: 'Demo B රැකියා දැන්වීම ඇතුළත් කරන්න',
    placeholderJD: 'රැකියා විස්තරය මෙහි අලවන්න, කතා කරන්න හෝ ඉහතින් වෙබ් සබැඳිය ලබාදෙන්න...',
    analyzeBtn: 'අවස්ථා නියෝජිතයා සමඟ විශ්ලේෂණය කරන්න',
    analyzingBtn: 'විශ්ලේෂණය කරමින්...',
    agent1Results: 'නියෝජිත 1 විශ්ලේෂණ ප්‍රතිඵල',
    skillGapsTitle: 'අවශ්‍ය කුසලතා පරතරයන්',
    eligibilityTitle: 'සුදුසුකම් සහ නැතිවූ තොරතුරු',
    storedOppsTitle: 'ගබඩා කර ඇති රැකියා අවස්ථා',
    curatedOrg: 'තෝරාගත් ආයතනය',
    analyzeAndBuildBtn: 'විශ්ලේෂණය කර අභ්‍යාසය සාදන්න',
    httpsOnlyError: 'ප්‍රසිද්ධ HTTPS වෙබ් සබැඳි පමණක් ඇතුළත් කළ හැක (උදා: https://example.com/job).',
    privateIpError: 'පෞද්ගලික හෝ Localhost සබැඳි ඇතුළත් කළ නොහැක. ප්‍රසිද්ධ වෙබ් සබැඳියක් ලබාදෙන්න.',
    importUrlHttpsHint:
      'HTTPS සහ ආරක්ෂක පරීක්ෂාවන් සිදු කෙරේ. වෙබ් පිටුව ලබාගත නොහැකි නම් අතින් ඇතුළත් කිරීමේ ක්‍රමයට ස්වයංක්‍රීයව මාරු වේ.',
    importUrlLabel: 'ප්‍රසිද්ධ රැකියා දැන්වීම් වෙබ් සබැඳිය (HTTPS)',
    urlExtractionFailedFallback:
      'මෙම සබැඳියෙන් රැකියා විස්තර උපුටා ගැනීමට නොහැකි විය. කරුණාකර අතින් අලවන්න.',

    // Mission Page
    noMissionTitle: 'තවම සක්‍රීය අභ්‍යාසයක් නැත',
    noMissionDesc: 'උපකරණ පුවරුවෙන් හෝ අවස්ථා පිටුවෙන් ඔබට ගැළපෙන ප්‍රායෝගික අභ්‍යාසයක් සාදාගන්න.',
    goToDashboard: 'උපකරණ පුවරුවට යන්න',
    remedialTag: 'මඟපෙන්වන පුනරීක්ෂණ අභ්‍යාසය',
    scenarioContext: 'ප්‍රායෝගික පසුබිම් විස්තරය',
    missionDeliverables: 'ඔබේ අභ්‍යාසයේ පිළිතුරු',
    proofOfSkillSubtitle: 'නියෝජිත 3 කුසලතා ඇගයීම් රූබ්‍රිකය',
    answerPlaceholder: 'ඔබේ නිශ්චිත පිළිතුර ලියන්න...',
    hintLabel: 'ඉඟිය:',
    reasoningLabel: 'ඔබේ විසඳුම් පියවර / සාධාරණීකරණය පැහැදිලි කරන්න *',
    reasoningPlaceholder: 'ඔබ මෙම පිළිතුර ගණනය කළ හෝ තහවුරු කළ ආකාරය කෙටියෙන් ලියන්න...',
    submitWorkBtn: 'පිළිතුරු ඇගයීමට යොමු කරන්න',
    evaluatingBtn: 'නියෝජිතයා විසින් පිළිතුරු ඇගයෙමින් පවතී...',
    scoreLabel: 'ලකුණු:',
    skillDemonstrated: 'කුසලතාව ඔප්පු විය',
    needsPractice: 'තවදුරටත් පුහුණුව අවශ්‍යයි',
    rubricBreakdown: 'රූබ්‍රික් ලකුණු විග්‍රහය',
    remedialBanner: 'අනුවර්තී පුහුණුව: පහසු පුනරීක්ෂණ අභ්‍යාසය සූදානම්',
    weakSkillsPrefix: 'තවදුරටත් පුහුණු විය යුතු කුසලතා:',
    remedialExplanation:
      'මෙම සංකල්පය පහසුවෙන් ප්‍රගුණ කර ඔබේ කුසලතා ගමන් බලපත්‍රය යාවත්කාලීන කරගැනීමට මෙම අභ්‍යාසය සම්පූර්ණ කරන්න.',
    startRemedialBtn: 'පුනරීක්ෂණ අභ්‍යාසය අරඹන්න',
    viewUpdatedPassportBtn: 'යාවත්කාලීන කුසලතා ගමන් බලපත්‍රය බලන්න',

    // Skill Passport Page
    skillPassport: 'කුසලතා ගමන් බලපත්‍රය',
    noPassportTitle: 'කුසලතා ගමන් බලපත්‍රයක් හමු නොවීය',
    createProfileBtnSmall: 'පැතිකඩක් සාදන්න',
    deleteConfirm: 'ඔබේ පැතිකඩ සහ සියලුම ඉගෙනුම් වාර්තා පද්ධතියෙන් මකා දැමිය යුතුද?',
    deleteProfile: 'පැතිකඩ මකන්න',
    loadingPortfolio: 'තොරතුරු පූරණය වෙමින් පවතී...',
    demonstratedTitle: 'ඔප්පු කළ කුසලතා සහ කළඹ සාරාංශය',
    demonstratedSkillsLabel: 'ඔප්පු කළ කුසලතා',
    noneDemonstrated: 'තවම කිසිදු කුසලතාවක් ඔප්පු කර නැත.',
    skillsNeedingImprovement: 'තවදුරටත් පුහුණුව අවශ්‍ය කුසලතා',
    noneNeedingImprovement: 'හඳුනාගෙන නැත.',
    completedMissionsTitle: 'සම්පූර්ණ කරන ලද අභ්‍යාස',
    noCompletedMissions: 'තවම සම්පූර්ණ කළ අභ්‍යාස නැත.',
    careerProgression: 'වෘත්තීය ඉදිරි සැලැස්ම',
    learningReadiness: 'ඉගෙනුම් සූදානම',
    recommendedNextSteps: 'නිර්දේශිත මීළඟ පියවර',
    educationPathways: 'අධ්‍යාපනික සහ වෘත්තීය පුහුණු මාර්ග',
    profileIdLabel: 'පැතිකඩ අංකය:',

    // Provenance & Activity
    noEventsTitle: 'තවම නියෝජිත ක්‍රියාකාරකම් වාර්තා වී නැත.',
    noEventsDesc: 'සජීවී AI නියෝජිත ක්‍රියාකාරකම් බැලීමට අවස්ථා විශ්ලේෂණයක් හෝ අභ්‍යාසයක් අරඹන්න.',

    // Voice Input
    micBtn: 'හඬ ආදානය',
    voiceStart: 'හඬින් පවසන්න',
    voiceStop: 'සවන්දීම නවත්වන්න',
    voiceReset: 'හඬ ආදානය ඉවත් කරන්න',
    voiceListening: 'සවන් දෙමින්... මයික්‍රෆෝනයට පැහැදිලිව කතා කරන්න',
    voiceProcessing: 'හඬ සකසමින්...',
    voiceComplete: 'හඬ ආදානය සටහන් විය. පහතින් මෙය නිදහසේ සංස්කරණය කළ හැක.',
    voiceErrorPermission:
      'මයික්‍රෆෝනය භාවිතයට අවසර නැත. බ්‍රවුසරයේ සැකසුම් හරහා අවසර දෙන්න හෝ සාමාන්‍ය පරිදි ටයිප් කරන්න.',
    voiceErrorUnavailable:
      'මෙම බ්‍රවුසරයේ හඬ හඳුනාගැනීම සහාය නොදක්වයි. කරුණාකර අකුරු ලියන්න.',
    voiceErrorNoSpeech: 'කිසිදු කථාවක් හඳුනාගත නොහැකි විය. කරුණාකර නැවත කතා කරන්න.',
    voicePrivacyNotice:
      'හඬ ආදානය බ්‍රවුසරයේ සේවාව මඟින් සකසන අතර හඬ ගොනු කිසිසේත්ම සේවාදායකයේ සුරැකෙන්නේ නැත.',
    voiceTypeFallback: 'මයික්‍රෆෝනය විකල්පයකි — ඔබට ඕනෑම වේලාවක සාමාන්‍ය පරිදි ටයිප් කළ හැක.',
    voiceInterimLabel: 'ඇසෙමින් පවතී',

    // URL Import
    tabPasteJD: 'විස්තරය අලවන්න',
    tabImportUrl: 'වෙබ් සබැඳියෙන් ලබාගන්න',
    importUrlPlaceholder: 'ප්‍රසිද්ධ රැකියා දැන්වීම් වෙබ් සබැඳිය (https://...)',
    importUrlBtn: 'දැන්වීම් විස්තර ලබාගන්න',
    importUrlLoading: 'වෙබ් පිටුවෙන් රැකියා විස්තර ලබාගනිමින්...',
    importUrlSuccess: 'රැකියා විස්තර සාර්ථකව උපුටා ගන්නා ලදී. පහතින් එය පරීක්ෂා කර සංස්කරණය කළ හැක.',
    importUrlInvalid: 'කරුණාකර නිවැරදි HTTP හෝ HTTPS වෙබ් සබැඳියක් ඇතුළත් කරන්න.',
    importUrlFallbackNotice: 'වෙබ් සබැඳියෙන් සෘජුව ලබාගත නොහැකි විය. කරුණාකර රැකියා විස්තරය පහතින් අලවන්න.',
  },

  ta: {
    // Navigation & Brand
    appName: 'SkillBridge Lanka AI',
    tagline: 'கற்றுக்கொள் → பயிற்சி செய் → நிரூபி → சம்பாதி',
    navHome: 'முகப்பு',
    navDashboard: 'டாஷ்போர்டு',
    navOpportunities: 'வாய்ப்புகள்',
    navMission: 'பயிற்சி',
    navPassport: 'திறன் கடவுச்சீட்டு',
    navProfile: 'சுயவிவரம்',
    navLearningHub: 'கற்றல் வளங்கள்',
    logoutBtn: 'வெளியேறு',
    learningHubTitle: 'தேர்ந்தெடுக்கப்பட்ட கற்றல் மையம்',
    learningHubSubtitle:
      'இலங்கை மாணவர்களுக்கான செய்முறை வீடியோக்கள், பதிவிறக்கக்கூடிய PDF வழிகாட்டிகள் மற்றும் பயிற்சிகள்.',
    filterAll: 'அனைத்து வளங்களும்',
    filterVideos: 'வீடியோக்கள்',
    filterPdfs: 'PDF வழிகாட்டிகள்',
    filterLessons: 'ஊடாடும் பாடங்கள்',
    searchMaterialsPlaceholder: 'திறன் அல்லது தலைப்பின் அடிப்படையில் தேடுக...',
    recommendedForYou: 'உங்கள் வேலை இலக்கிற்கு பரிந்துரைக்கப்பட்ட வளங்கள்',
    watchVideoBtn: 'வீடியோவை பார்க்க',
    readPdfBtn: 'PDF திறக்க',
    startLessonBtn: 'பாடத்தை தொடங்கு',
    studyMaterialsTitle: 'கற்றல் பொருட்கள் மற்றும் வழிகாட்டல்கள்',
    markAsDone: 'முடிந்ததாகக் குறிக்கவும்',
    completed: 'முடிந்தது',
    materialsCompleted: 'வளங்கள் முடிக்கப்பட்டன',
    footerTagline: 'SkillBridge Lanka AI · கற்றல் மற்றும் வருமான வடிவமைப்பு',
    footerDisclaimer: 'சான்று அடிப்படையிலான கற்றல் தளம் · அங்கீகரிக்கப்பட்ட சான்றிதழ் நிறுவனங்களிலிருந்து சுயாதீனமானது',
    modeLive: 'நேரலை AI (Gemini)',
    modeDegraded: 'குறைந்த பயன்முறை',
    modeOffline: 'ஆஃப்லைன் செயல்முறை',
    modeTooltip: 'பின்னணி AI இயக்க நிலை',

    // Initial Loader
    loaderTagline: 'திறன்களையும் வேலை வாய்ப்புகளையும் இணைக்கிறது.',

    // Landing Page Hero
    heroTitle: 'உண்மையான தொழில் இலக்கிலிருந்து தொடங்குங்கள். திறனை நிரூபியுங்கள்.',
    heroSubtitle:
      'நான்கு கூட்டு AI முகவர்கள் இலங்கை மாணவர்களின் வேலை இலக்குகளை நடைமுறை பயிற்சிகள், மதிப்பீடுகள் மற்றும் திறன் கடவுச்சீட்டாக மாற்றுகின்றனர்.',
    startCustom: 'எனது பயணத்தை தொடங்கு',
    instantDemosHint: 'ஒரே கிளிக்கில் மாதிரி செயல்முறைகள் கீழே ↓',
    exploreOppsBtn: 'வேலை வாய்ப்புகளை ஆராய்க',
    skillVerifiedBadge: 'திறன் சரிபார்க்கப்பட்டது',
    proofOfSkillAi: 'திறன் சான்று AI',
    fourAiAgentsBadge: '4 AI முகவர்கள்',
    liveCollaborationBadge: 'நேரலை ஒத்துழைப்பு',

    // Landing Page Demo Cards
    oneClickDemosTitle: 'ஒரே கிளிக்கில் மாதிரி செயல்முறைகள்',
    oneClickDemosSubtitle: 'உண்மையான இலங்கை சுயவிவரங்களுடன் பல முகவர் அமைப்பை உடனடியாக அனுபவிக்கவும்.',
    launchDemoA: 'Demo A: மாத்தறை பாடசாலை மாணவி (Sinhala)',
    launchDemoB: 'Demo B: கண்டி IT பல்கலைக்கழக மாணவர் (English)',
    demoATag: 'பாடசாலை மாணவி · மாத்தறை · Sinhala',
    demoADesc:
      'ஸ்மார்ட்போன் பயன்படுத்தும் ஏ/எல் வர்த்தகப் பிரிவு மாணவி. சிங்கள கணக்குப்பதிவியல் பயிற்சி, மதிப்பீடு, பலவீனங்கள் அறிதல், மீள்பயிற்சி மற்றும் NVQ/VTA வழிகளை காட்டுகிறது.',
    demoABtn: 'Demo A தொடங்கு',
    demoALaunching: 'Demo A தொடங்குகிறது...',
    demoBTag: 'IT மாணவர் · கண்டி · English',
    demoBDesc:
      'Data Analyst பயிற்சி வேலையை இலக்காகக் கொண்ட Python & SQL தெரிந்த மாணவர். வேலைவாய்ப்பு விவர பகுப்பாய்வு, POS KPI சவால், மதிப்பெண் மற்றும் திறன் கடவுச்சீட்டை காட்டுகிறது.',
    demoBBtn: 'Demo B தொடங்கு',
    demoBLaunching: 'Demo B தொடங்குகிறது...',

    // Landing Page Feature Cards
    step1Badge: 'படி 1',
    step2Badge: 'படி 2',
    step3Badge: 'படி 3',
    step4Badge: 'படி 4',
    pillar1Title: 'தலைகீழ் கற்றல்',
    pillar1Desc: 'தொழில் இலக்கிலிருந்து தொடங்கி உங்களுக்கு தேவையான விடுபட்ட திறன்களை நோக்கி வழிகாட்டுகிறது.',
    pillar2Title: '4 கூட்டு AI முகவர்கள்',
    pillar2Desc: 'வாய்ப்புகள், தகவமைப்புக் கற்றல், திறன் சரிபார்ப்பு மற்றும் தொழில் முன்னேற்ற முகவர்கள் இணைந்து செயல்படுகின்றன.',
    feature3Title: 'திறன் மதிப்பீடு',
    feature3Desc: 'மதிப்பீட்டு அளவுகோல், பலவீனங்களை அறிதல் மற்றும் மீள்பயிற்சி கொண்ட நடைமுறை சவால்கள்.',
    feature4Title: 'திறன் கடவுச்சீட்டு மற்றும் வருமானம்',
    feature4Desc: 'இலங்கை இளைஞர்களை உண்மையான வருமானத்துடன் இணைக்கும் சரிபார்க்கக்கூடிய திறன் சான்றுகள் மற்றும் தொழில் வழிகள்.',
    designedForCompetenceBadge: 'கற்றுக்கொள் → பயிற்சி செய் → நிரூபி → சம்பாதி',
    designedForCompetenceTitle: 'நடைமுறைத் திறனுக்காக வடிவமைக்கப்பட்டது',
    designedForCompetenceSubtitle: 'கல்வித் தகுதிகளுக்கும் உண்மையான பணியிட எதிர்பார்ப்புகளுக்கும் இடையிலான இடைவெளியைக் குறைக்கிறது.',

    // Landing Page 4 Collaborating AI Agents
    multiAgentBadge: 'பல முகவர் ஒருங்கிணைப்பு',
    collaboratingAgentsTitle: 'நான்கு கூட்டு AI முகவர்கள்',
    collaboratingAgentsSubtitle: 'தெளிவான செயல்முறை, சரிபார்க்கக்கூடிய நிலை மாற்றங்கள் மற்றும் பாதுகாப்பான தரவுத்தளம்.',
    agent1Name: 'வாய்ப்பு முகவர்',
    agent1Role: 'வேலை விவர நுண்ணறிவு',
    agent1Desc: 'வேலை தேவைகள், வலை முகவரிகள் மற்றும் மாணவர் இலக்குகளை ஆராய்ந்து திறன் இடைவெளிகளை கண்டறிகிறது.',
    agent2Name: 'தகவமைப்புக் கற்றல் முகவர்',
    agent2Role: 'பாடத்திட்டம் மற்றும் வழிகாட்டல்',
    agent2Desc: 'ஸ்மார்ட்போனுக்கு ஏற்ற பயிற்சிகள் மற்றும் பலவீனமான திறன்களுக்கான சிறப்பு மீள்பயிற்சிகளை உருவாக்குகிறது.',
    agent3Name: 'திறன் சான்று முகவர்',
    agent3Role: 'மதிப்பீடு மற்றும் அளவுகோல்',
    agent3Desc: 'நடைமுறை பதில்களை மதிப்பீட்டு அளவுகோல்களின்படி மதிப்பிட்டு திறனை உறுதிப்படுத்துகிறது.',
    agent4Name: 'தொழில் முன்னேற்ற முகவர்',
    agent4Role: 'வழிகள் மற்றும் அடுத்த படிகள்',
    agent4Desc: 'நிரூபிக்கப்பட்ட திறன்களை NVQ, VTA, பல்கலைக்கழகம் மற்றும் தனியார் துறை வேலைகளுடன் இணைக்கிறது.',

    // Landing Page Audiences
    audienceStudentsTitle: 'பல்கலைக்கழக மாணவர்களுக்கு',
    audienceStudentsDesc:
      'கோட்பாட்டு அறிவை நடைமுறை திட்டங்களாக மாற்றவும். பயிற்சி வேலை விவரங்களை ஒட்டி Python, SQL அல்லது பகுப்பாய்வு திறன்களை சரிபார்த்து வேலை வழங்குனர்களுக்கான திறன் கடவுச்சீட்டை உருவாக்கவும்.',
    audienceStudentsBullet1: 'பயிற்சி வேலை விவர பகுப்பாய்வு மற்றும் திறன் இடைவெளி அறிதல்',
    audienceStudentsBullet2: 'மதிப்பெண் அளவுகோலுடன் கூடிய தரவு மற்றும் மென்பொருள் தீர்வுகள்',
    audienceWorkersTitle: 'தொழில்முறை நிபுணர்கள் மற்றும் மாணவர்களுக்கு',
    audienceWorkersDesc:
      'சிங்களம், தமிழ் அல்லது ஆங்கிலத்தில் சாதனத்திற்கு ஏற்ற தொழில் திறன்களைப் பெறுங்கள். கற்றுக்கொள்ளுங்கள், கணக்குப்பதிவியல் அல்லது டிஜிட்டல் திறன்களில் தேர்ச்சி பெற்று NVQ மற்றும் VTA சான்றிதழ்களுடன் இணையுங்கள்.',
    audienceWorkersBullet1: 'சாதனத்திற்கு ஏற்ற பயிற்சிகள் (ஸ்மார்ட்போன் / கணினி)',
    audienceWorkersBullet2: 'சிங்களம், தமிழ் மற்றும் ஆங்கில குரல் உள்ளீடு',

    // Landing Page Bottom CTA
    bottomCtaTitle: 'உங்கள் திறன்களை நிரூபித்து தொழில் வாழ்க்கையை முன்னெடுக்க தயாரா?',
    bottomCtaSubtitle: 'உங்கள் தொழில் இலக்குடன் தொடங்கவும் அல்லது உண்மையான வேலை விவரத்தை ஒட்டி முதல் பயிற்சியை உருவாக்கவும்.',
    pillar3Title: 'வெளிப்படைத்தன்மை & தனியுரிமை',
    pillar3Desc: 'தெளிவான மூல அடையாளங்கள் (SAMPLE / USER PROVIDED), தேசிய அடையாள அட்டை எண்கள் சேமிக்கப்படாத பாதுகாப்பு.',
    backendErrorHint: 'FastAPI சேவையகம் http://localhost:8000 இல் இயங்குவதை உறுதிப்படுத்தவும்.',

    // Onboarding Form
    onboardingBadge: 'கற்றல் சுயவிவர அமைப்பு',
    onboardingTitle: 'உங்கள் கல்வி மற்றும் தொழில் விவரங்கள்',
    onboardingSubtitle: 'தனியுரிமை பாதுகாப்பு: தேசிய அடையாள அட்டை எண், முகவரி அல்லது பிறந்த திகதி சேமிக்கப்படுவதில்லை.',
    fillDemoA: 'Demo A விவரங்களை நிரப்புக',
    fillDemoB: 'Demo B விவரங்களை நிரப்புக',
    labelDisplayName: 'பெயர் / அழைப்புப் பெயர் *',
    placeholderDisplayName: 'உதா: நிமாலி அல்லது கசுன்',
    labelDistrict: 'மாவட்டம் (25 மாவட்டங்கள்) *',
    labelEducationLevel: 'கல்வி நிலை *',
    labelAlStream: 'உயர்தரப் பிரிவு (விருப்பத்தேர்வு)',
    placeholderAlStream: 'வர்த்தகம் / விஞ்ஞானம் / தொழில்நுட்பம் / கலை',
    labelPreferredLanguage: 'விருப்பமான மொழி',
    labelPrimaryDevice: 'பயன்படுத்தும் சாதனம்',
    labelInternet: 'இணைய வசதி',
    labelWeeklyHours: 'வாரத்திற்கு படிக்க ஒதுக்கும் நேரம் (மணித்தியாலங்கள்)',
    labelExistingSkills: 'தற்போதுள்ள திறன்கள் (காற்புள்ளியால் பிரிக்கவும்)',
    placeholderExistingSkills: 'உதா: Python, SQL அல்லது அடிப்படை கணிதம்',
    labelCareerInterests: 'தொழில் ஆர்வங்கள் (காற்புள்ளியால் பிரிக்கவும்)',
    placeholderCareerInterests: 'உதா: தரவு பகுப்பாய்வு, கணக்குப்பதிவியல்',
    labelCareerGoal: 'தொழில் / வருமான இலக்கு *',
    placeholderCareerGoal: 'நீங்கள் அடைய விரும்பும் வேலை அல்லது நடைமுறை திறன் என்ன? (தட்டச்சு செய்யவும் அல்லது பேசவும்)',
    createProfileBtn: 'சுயவிவரத்தை சேமித்து பகுப்பாய்வு செய்',
    createProfileSaving: 'சேமித்து பகுப்பாய்வு செய்கிறது...',

    // Education Options
    eduOlStudent: 'சா/த (O/L) மாணவர்',
    eduAlStudent: 'உ/த (A/L) மாணவர்',
    eduSchoolLeaver: 'பாடசாலைக் கல்வி முடித்தவர் (O/L or A/L)',
    eduNvq: 'NVQ / தொழிற்பயிற்சி மாணவர்',
    eduUndergrad: 'பல்கலைக்கழக மாணவர்',
    eduFreshGrad: 'புதிய பட்டதாரி',

    // Device Options
    deviceSmartphone: 'ஸ்மார்ட்போன் மட்டும்',
    deviceLaptop: 'மடிக்கணினி (Laptop)',
    deviceTablet: 'டேப்லெட் (Tablet)',
    deviceSharedComputer: 'பகிரப்பட்ட கணினி',

    // Internet Options
    netMobileData: 'வரையறுக்கப்பட்ட மொபைல் டேட்டா',
    netBroadband: 'நம்பகமான பிராட்பேண்ட் (Wi-Fi)',
    netIntermittent: 'விட்டு விட்டு கிடைக்கும் இணையம்',

    // Dashboard Page
    noProfileTitle: 'சுயவிவரம் எதுவும் இல்லை',
    noProfileDesc: 'தொடங்குவதற்கு சுயவிவரத்தை உருவாக்கவும் அல்லது முகப்பிலிருந்து Demo A / Demo B ஐத் தேர்ந்தெடுக்கவும்.',
    startOnboardingBtn: 'சுயவிவரம் உருவாக்கு',
    welcomeUser: 'வணக்கம்',
    careerGoalLabel: 'தொழில் இலக்கு:',
    pasteJobBtn: 'வேலை விவரம் / தேடுக',
    generateMissionBtn: 'நடைமுறை பயிற்சியை உருவாக்கு',
    generatingMission: 'பயிற்சியை உருவாக்குகிறது...',
    activeMissionRemedial: 'செயலில் உள்ள மீள்பயிற்சி',
    activeMissionStandard: 'செயலில் உள்ள பயிற்சி',
    difficultyLabel: 'சிரம நிலை',
    openWorkspaceBtn: 'பயிற்சியைத் தொடங்கு',
    oppSummaryTitle: 'வேலைவாய்ப்பு நுண்ணறிவு சுருக்கம்',
    skillGapsToPractice: 'பயிற்சி செய்ய வேண்டிய திறன் இடைவெளிகள்',
    matchedOpportunities: 'பொருந்தும் வேலை வாய்ப்புகள்',
    viewFullPassport: 'முழு கடவுச்சீட்டைப் பார்க்க →',
    firstMissionEncouragement: 'உங்கள் நடைமுறைத் திறனை நிரூபிக்க முதல் பயிற்சியை முடிக்கவும்.',
    agentActivity: 'நேரலை AI முகவர் செயல்பாடுகள்',

    // Opportunities Page
    oppPageTitle: 'வேலைவாய்ப்பு தேடல் மற்றும் வேலை விவர பகுப்பாய்வு',
    oppPageSubtitle:
      'இலங்கையின் வேலை விவரத்தை ஒட்டவும், இணைய முகவரி மூலம் இறக்குமதி செய்யவும், மைக்ரோஃபோனில் பேசவும் அல்லது மாதிரி பட்டியலைத் தேர்ந்தெடுக்கவும்.',
    insertDemoBJD: 'Demo B வேலை விவரத்தை உள்ளிடவும்',
    placeholderJD: 'வேலை விவரத்தை இங்கே ஒட்டவும், பேசவும் அல்லது URL ஐ மேலே உள்ளிடவும்...',
    analyzeBtn: 'வாய்ப்பு முகவருடன் பகுப்பாய்வு செய்',
    analyzingBtn: 'பகுப்பாய்வு செய்கிறது...',
    agent1Results: 'முகவர் 1 பகுப்பாய்வு முடிவுகள்',
    skillGapsTitle: 'திறன் இடைவெளிகள்',
    eligibilityTitle: 'தகுதி மற்றும் விடுபட்ட தகவல்கள்',
    storedOppsTitle: 'சேமிக்கப்பட்ட வேலை வாய்ப்புகள்',
    curatedOrg: 'தேர்ந்தெடுக்கப்பட்ட நிறுவனம்',
    analyzeAndBuildBtn: 'பகுப்பாய்வு செய்து பயிற்சியை உருவாக்கு',
    httpsOnlyError: 'பொதுவான HTTPS URL கள் மட்டுமே அனுமதிக்கப்படுகின்றன (உதா: https://example.com/job).',
    privateIpError: 'தனியார் அல்லது Localhost URL கள் அனுமதிக்கப்படாது. பொதுவான URL ஐ உள்ளிடவும்.',
    importUrlHttpsHint:
      'HTTPS மற்றும் பாதுகாப்பு சோதனைகள் சரிபார்க்கப்படுகின்றன. பக்கத்தை எடுக்க முடியாவிட்டால் கைமுறை முறைக்கு மாறும்.',
    importUrlLabel: 'பொது வேலைவாய்ப்பு URL (HTTPS)',
    urlExtractionFailedFallback:
      'இந்த URL இலிருந்து விவரங்களைப் பெற முடியவில்லை. தயவுசெய்து கைமுறையாக ஒட்டவும்.',

    // Mission Page
    noMissionTitle: 'செயலில் பயிற்சி எதுவும் இல்லை',
    noMissionDesc: 'டாஷ்போர்டு அல்லது வாய்ப்புகள் பக்கத்திலிருந்து உங்கள் பயிற்சிகளை உருவாக்கவும்.',
    goToDashboard: 'டாஷ்போர்டுக்கு செல்',
    remedialTag: 'வழிகாட்டப்பட்ட மீள்பயிற்சி',
    scenarioContext: 'நடைமுறைச் சூழல் விவரிப்பு',
    missionDeliverables: 'உங்கள் பயிற்சியின் பதில்கள்',
    proofOfSkillSubtitle: 'முகவர் 3 திறன் சரிபார்ப்பு மதிப்பீட்டு அளவுகோல்',
    answerPlaceholder: 'உங்கள் பதிலை சரியாக உள்ளிடவும்...',
    hintLabel: 'குறிப்பு:',
    reasoningLabel: 'உங்கள் படிகள் / காரணத்தை விளக்குங்கள் *',
    reasoningPlaceholder: 'உங்கள் பதிலை எவ்வாறு கணக்கிட்டீர்கள் அல்லது சரிபார்த்தீர்கள் என்பதை சுருக்கமாக எழுதுங்கள்...',
    submitWorkBtn: 'மதிப்பீட்டிற்கு சமர்ப்பி',
    evaluatingBtn: 'முகவர் பதில்களை மதிப்பீடு செய்கிறார்...',
    scoreLabel: 'மதிப்பெண்:',
    skillDemonstrated: 'திறன் நிரூபிக்கப்பட்டது',
    needsPractice: 'மேலும் பயிற்சி தேவை',
    rubricBreakdown: 'மதிப்பீட்டு விபரம்',
    remedialBanner: 'தழுவல் பயிற்சி: எளிய மீள்பயிற்சி தயார்',
    weakSkillsPrefix: 'மேலும் பயிற்சி தேவைப்படும் திறன்கள்:',
    remedialExplanation:
      'கருத்தை எளிதில் தேர்ச்சி பெற்று உங்கள் திறன் கடவுச்சீட்டைப் புதுப்பிக்க இந்த இலக்கு பயிற்சியை முடிக்கவும்.',
    startRemedialBtn: 'மீள்பயிற்சியைத் தொடங்கு',
    viewUpdatedPassportBtn: 'புதுப்பிக்கப்பட்ட திறன் கடவுச்சீட்டைப் பார்க்க',

    // Skill Passport Page
    skillPassport: 'திறன் கடவுச்சீட்டு',
    noPassportTitle: 'திறன் கடவுச்சீட்டு கிடைக்கவில்லை',
    createProfileBtnSmall: 'சுயவிவரம் உருவாக்கு',
    deleteConfirm: 'உங்கள் சுயவிவரம் மற்றும் அனைத்து கற்றல் பதிவுகளையும் நீக்க விரும்புகிறீர்களா?',
    deleteProfile: 'சுயவிவரத்தை நீக்கு',
    loadingPortfolio: 'பதிவுகள் ஏற்றப்படுகின்றன...',
    demonstratedTitle: 'நிரூபிக்கப்பட்ட திறன்கள் & விவர சுருக்கம்',
    demonstratedSkillsLabel: 'நிரூபிக்கப்பட்ட திறன்கள்',
    noneDemonstrated: 'இதுவரை எதுவும் நிரூபிக்கப்படவில்லை.',
    skillsNeedingImprovement: 'பயிற்சி தேவைப்படும் திறன்கள்',
    noneNeedingImprovement: 'எதுவும் கண்டறியப்படவில்லை.',
    completedMissionsTitle: 'முடிக்கப்பட்ட பயிற்சிகள்',
    noCompletedMissions: 'முடிக்கப்பட்ட பயிற்சிகள் எதுவும் இல்லை.',
    careerProgression: 'தொழில் முன்னேற்றத் திட்டம்',
    learningReadiness: 'கற்றல் தயார்நிலை',
    recommendedNextSteps: 'பரிந்துரைக்கப்பட்ட அடுத்த படிகள்',
    educationPathways: 'கல்வி மற்றும் தொழிற்பயிற்சி வழிகள்',
    profileIdLabel: 'சுயவிவர ஐடி:',

    // Provenance & Activity
    noEventsTitle: 'முகவர் செயல்பாடுகள் எதுவும் இன்னும் பதிவு செய்யப்படவில்லை.',
    noEventsDesc: 'நேரலை AI முகவர் செயல்பாடுகளைப் பார்க்க பகுப்பாய்வு அல்லது பயிற்சியைத் தொடங்கவும்.',

    // Voice Input
    micBtn: 'குரல் உள்ளீடு',
    voiceStart: 'குரல் மூலம் பேசுங்கள்',
    voiceStop: 'கேட்பதை நிறுத்துக',
    voiceReset: 'குரலை நீக்குக',
    voiceListening: 'கேட்கிறது... மைக்ரோஃபோனில் தெளிவாகப் பேசுங்கள்',
    voiceProcessing: 'குரலை செயலாக்குகிறது...',
    voiceComplete: 'குரல் பதிவு செய்யப்பட்டது. கீழே உள்ள உரையை நீங்கள் திருத்தலாம்.',
    voiceErrorPermission:
      'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. பிரவுசர் அமைப்புகளில் அனுமதி வழங்கவும் அல்லது தட்டச்சு செய்யவும்.',
    voiceErrorUnavailable:
      'இந்த உலாவியில் குரல் அறிதல் ஆதரிக்கப்படவில்லை. தயவுசெய்து தட்டச்சு செய்யவும்.',
    voiceErrorNoSpeech: 'குரல் எதுவும் கண்டறியப்படவில்லை. மீண்டும் முயற்சிக்கவும்.',
    voicePrivacyNotice:
      'குரல் உள்ளீடு உலாவியால் மட்டுமே செயல்படுத்தப்படுகிறது, ஆடியோ கோப்புகள் சேமிக்கப்படுவதில்லை.',
    voiceTypeFallback: 'மைக்ரோஃபோன் விருப்பத்தேர்வு — நீங்கள் எப்போதும் நேரடியாக தட்டச்சு செய்யலாம்.',
    voiceInterimLabel: 'நேரலையாக கேட்கப்படுகிறது',

    // URL Import
    tabPasteJD: 'விவரத்தை ஒட்டவும்',
    tabImportUrl: 'வலைத்தள URL இறக்குமதி',
    importUrlPlaceholder: 'பொது வேலை வாய்ப்பு URL ஐ உள்ளிடவும் (https://...)',
    importUrlBtn: 'வேலை விவரங்களை பெறுக',
    importUrlLoading: 'பக்கத்தில் இருந்து வேலை விவரங்களைப் பெறுகிறது...',
    importUrlSuccess: 'வேலை விவரம் வெற்றிகரமாகப் பெறப்பட்டது. கீழே சரிபார்த்து திருத்தலாம்.',
    importUrlInvalid: 'தயவுசெய்து சரியான HTTP அல்லது HTTPS URL ஐ உள்ளிடவும்.',
    importUrlFallbackNotice: 'URL மூலம் பெற முடியவில்லை. வேலை விவரத்தை கீழே ஒட்டவும்.',
  },
};
