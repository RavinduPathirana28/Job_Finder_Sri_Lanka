import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, Briefcase, Sparkles, Target } from 'lucide-react';
import type {
  Language,
  MissionRead,
  OperatingMode,
  OpportunityAnalysisResponse,
  ProfileRead,
  SkillPassportRead,
} from '../types/api';
import { useLanguage } from '../i18n/LanguageContext';
import { apiClient } from '../services/apiClient';

interface DashboardPageProps {
  language?: Language;
  operatingMode: OperatingMode;
  profile: ProfileRead | null;
  workflowId: string | null;
  activeMission: MissionRead | null;
  onMissionCreated: (mission: MissionRead) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  operatingMode,
  profile,
  activeMission,
  onMissionCreated,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const [analysis, setAnalysis] = useState<OpportunityAnalysisResponse | null>(
    (location.state as { analysis?: OpportunityAnalysisResponse } | null)?.analysis || null
  );
  const [passport, setPassport] = useState<SkillPassportRead | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    apiClient.getPassport(profile.id).then(setPassport).catch(() => { });
  }, [profile]);

  if (!profile) {
    return (
      <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100 p-8 sm:p-12 text-center space-y-4 shadow-[0_15px_45px_rgba(30,64,175,0.06)]">
        <h2 className="text-2xl font-black text-[#172D50]">{t.noProfileTitle}</h2>
        <p className="text-sm text-slate-500 font-medium max-w-md mx-auto">
          {t.noProfileDesc}
        </p>
        <Link
          to="/onboarding"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#3977E8] to-[#2563EB] text-white px-7 py-3.5 rounded-full font-extrabold text-sm shadow-lg shadow-blue-500/25 hover:from-blue-600 hover:to-blue-700 transition-all min-h-[46px]"
        >
          <span>{t.startOnboardingBtn}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const handleGenerateMission = async () => {
    setError(null);
    setGenerating(true);
    try {
      let currentAnalysis = analysis;
      if (!currentAnalysis) {
        currentAnalysis = await apiClient.analyzeOpportunities({
          profile_id: profile.id,
          operating_mode: operatingMode,
        });
        setAnalysis(currentAnalysis);
      }
      const mission = await apiClient.generateMission({
        profile_id: profile.id,
        workflow_id: currentAnalysis.workflow_id,
        opportunity_id: currentAnalysis.matched_opportunities[0]?.id || null,
        target_skills: currentAnalysis.skill_gaps,
        operating_mode: operatingMode,
      });
      onMissionCreated(mission);
      navigate('/mission');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate mission');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8 py-2">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 shadow-[0_12px_35px_rgba(30,64,175,0.06)] flex flex-wrap items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-xs font-bold uppercase tracking-wider text-[#3977E8]">
            {profile.education_level.replace('_', ' ')} · {profile.district} · {profile.available_device}
          </div>
          <h1 className="text-3xl font-black text-[#172D50] mt-2 tracking-tight">
            {t.welcomeUser}, {profile.display_name}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-xl font-medium">
            <span className="font-bold text-[#3977E8]">{t.careerGoalLabel}</span> {profile.career_goal}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/opportunities"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-sky-200 bg-white hover:bg-sky-50/50 text-sm font-bold text-[#172D50] shadow-xs transition-all min-h-[44px]"
          >
            <Briefcase className="w-4 h-4 text-[#3977E8]" />
            <span>{t.pasteJobBtn}</span>
          </Link>
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateMission}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 text-white text-sm font-extrabold shadow-md shadow-blue-500/25 cursor-pointer transition-all min-h-[44px]"
          >
            <Sparkles className="w-4 h-4" />
            <span>{generating ? t.generatingMission : t.generateMissionBtn}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold shadow-sm">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Active Mission Banner */}
        {activeMission && (
          <div className="rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50/70 to-cyan-50/70 backdrop-blur-xl border border-emerald-200 p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4 shadow-[0_10px_30px_rgba(16,185,129,0.08)]">
            <div className="space-y-1">
              <div className="text-xs font-black text-emerald-700 uppercase tracking-wide">
                {activeMission.is_remedial ? t.activeMissionRemedial : t.activeMissionStandard}
              </div>
              <h2 className="text-xl font-black text-[#172D50]">{activeMission.title}</h2>
              <p className="text-xs text-slate-600 font-medium">
                {t.difficultyLabel}: <span className="font-bold text-emerald-700">{activeMission.difficulty}</span> · ~{activeMission.estimated_minutes} min
              </p>
            </div>
            <Link
              to="/mission"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 text-white font-extrabold px-6 py-3 rounded-full text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all min-h-[44px]"
            >
              <Target className="w-4 h-4" />
              <span>{t.openWorkspaceBtn}</span>
            </Link>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Opportunity Intelligence Summary */}
          {analysis && (
            <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-7 shadow-[0_12px_35px_rgba(30,64,175,0.06)] space-y-5">
              <div>
                <h2 className="font-black text-[#172D50] text-lg">{t.oppSummaryTitle}</h2>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-bold text-[#3977E8] uppercase tracking-wider">
                    {t.skillGapsToPractice}
                  </div>
                  <Link
                    to="/learn"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3977E8] hover:underline"
                  >
                    <span>{t.navLearningHub} →</span>
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.skill_gaps.map((gap) => (
                    <span
                      key={gap}
                      className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 shadow-xs"
                    >
                      {gap}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-bold text-[#3977E8] uppercase tracking-wider">
                  {t.matchedOpportunities}
                </div>
                {analysis.matched_opportunities.slice(0, 2).map((opp) => (
                  <div
                    key={opp.id}
                    className="p-4 rounded-2xl border border-slate-100 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3 hover:border-sky-300 hover:bg-sky-50/30 transition-all"
                  >
                    <div>
                      <div className="font-extrabold text-sm text-[#172D50]">{opp.title}</div>
                      <div className="text-xs text-slate-500 font-medium mt-0.5">
                        {opp.district_or_remote} · {opp.category}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Persistent Skill Passport Overview */}
          {passport && (
            <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-7 shadow-[0_12px_35px_rgba(30,64,175,0.06)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#3977E8] to-[#50BFE8] text-white flex items-center justify-center shadow-md shadow-sky-500/20">
                    <Award className="w-4 h-4" />
                  </div>
                  <h2 className="font-black text-[#172D50] text-base sm:text-lg">{t.skillPassport}</h2>
                </div>
                <Link
                  to="/passport"
                  className="text-xs font-bold text-[#3977E8] hover:text-blue-700 transition-colors"
                >
                  {t.viewFullPassport}
                </Link>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed font-medium">{passport.portfolio_summary}</p>

              <div className="flex flex-wrap gap-2 pt-1">
                {passport.demonstrated_skills.length > 0 ? (
                  passport.demonstrated_skills.map((sk) => (
                    <span
                      key={sk}
                      className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200"
                    >
                      ✓ {sk}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic">
                    {t.firstMissionEncouragement}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
