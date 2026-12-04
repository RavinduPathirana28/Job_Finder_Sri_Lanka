import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, CheckCircle2, Compass, Trash2 } from 'lucide-react';
import type {
  CareerProgressResponse,
  Language,
  ProfileRead,
  SkillPassportRead,
} from '../types/api';
import { useLanguage } from '../i18n/LanguageContext';
import { apiClient } from '../services/apiClient';

interface PassportPageProps {
  language?: Language;
  profile: ProfileRead | null;
  onProfileDeleted: () => void;
}

export const PassportPage: React.FC<PassportPageProps> = ({
  profile,
  onProfileDeleted,
}) => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [passport, setPassport] = useState<SkillPassportRead | null>(null);
  const [progress, setProgress] = useState<CareerProgressResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setLoading(true);
    Promise.all([apiClient.getPassport(profile.id), apiClient.getProgress(profile.id)])
      .then(([p, prog]) => {
        setPassport(p);
        setProgress(prog);
      })
      .finally(() => setLoading(false));
  }, [profile]);

  if (!profile) {
    return (
      <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100 p-8 sm:p-12 text-center space-y-4 shadow-[0_15px_45px_rgba(30,64,175,0.06)]">
        <h2 className="text-2xl font-black text-[#172D50]">{t.noPassportTitle}</h2>
        <Link
          to="/onboarding"
          className="inline-block bg-gradient-to-r from-[#3977E8] to-[#2563EB] text-white px-7 py-3.5 rounded-full font-extrabold text-sm shadow-lg shadow-blue-500/25 hover:from-blue-600 hover:to-blue-700 min-h-[46px]"
        >
          {t.createProfileBtnSmall}
        </Link>
      </div>
    );
  }

  const handleDelete = async () => {
    if (!window.confirm(t.deleteConfirm)) {
      return;
    }
    await apiClient.deleteProfile(profile.id);
    onProfileDeleted();
    navigate('/');
  };

  return (
    <div className="space-y-8 py-2">
      {/* Header Banner */}
      <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 shadow-[0_12px_35px_rgba(30,64,175,0.06)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-xs font-bold uppercase tracking-wider text-[#3977E8]">
            <Award className="w-3.5 h-3.5" />
            <span>{t.skillPassport}</span>
          </div>
          <h1 className="text-3xl font-black text-[#172D50] mt-2 tracking-tight">
            {profile.display_name} · {profile.district}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleDelete}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100/80 text-rose-700 text-xs font-bold cursor-pointer transition-colors min-h-[42px] shadow-xs"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{t.deleteProfile}</span>
        </button>
      </div>

      {loading && <div className="text-sm text-[#3977E8] font-bold animate-pulse">{t.loadingPortfolio}</div>}

      {passport && (
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Skill Passport Section */}
          <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 shadow-[0_12px_35px_rgba(30,64,175,0.06)] space-y-6">
            <div>
              <h2 className="font-black text-[#172D50] text-xl">{t.demonstratedTitle}</h2>
              <p className="text-sm text-slate-600 font-medium mt-1 leading-relaxed">{passport.portfolio_summary}</p>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#3977E8] mb-2">
                {t.demonstratedSkillsLabel}
              </div>
              <div className="flex flex-wrap gap-2">
                {passport.demonstrated_skills.length > 0 ? (
                  passport.demonstrated_skills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {sk}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic font-medium">{t.noneDemonstrated}</span>
                )}
              </div>
            </div>

            {passport.skills_needing_improvement.length > 0 && (
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
                  {t.skillsNeedingImprovement}
                </div>
                <div className="flex flex-wrap gap-2">
                  {passport.skills_needing_improvement.map((sk) => (
                    <span
                      key={sk}
                      className="px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold shadow-xs"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2.5 pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#3977E8]">
                {t.completedMissionsTitle} ({passport.completed_missions.length})
              </div>
              {passport.completed_missions.length > 0 ? (
                passport.completed_missions.map((m) => (
                  <div
                    key={`${m.mission_id}-${m.completed_at}`}
                    className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-between gap-3 text-sm hover:border-sky-300 hover:bg-sky-50/30 transition-all"
                  >
                    <div>
                      <div className="font-extrabold text-[#172D50]">{m.title}</div>
                      <div className="text-xs text-slate-500 font-medium mt-0.5">
                        {m.is_remedial ? 'Remedial' : m.difficulty} ·{' '}
                        {new Date(m.completed_at).toLocaleDateString()}
                      </div>
                    </div>
                    <span
                      className={`font-mono font-bold text-xs px-3 py-1 rounded-full border ${m.passed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                    >
                      {m.score}/100
                    </span>
                  </div>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic font-medium">{t.noCompletedMissions}</span>
              )}
            </div>

            <p className="text-[11px] text-slate-400 italic pt-2">{passport.disclaimer}</p>
          </div>

          {/* Career Progression Plan */}
          {progress && (
            <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 shadow-[0_12px_35px_rgba(30,64,175,0.06)] space-y-6">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#3977E8] to-[#50BFE8] text-white flex items-center justify-center shadow-md shadow-sky-500/20">
                  <Compass className="w-4 h-4" />
                </div>
                <h2 className="font-black text-[#172D50] text-xl">{t.careerProgression}</h2>
              </div>

              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sm text-[#172D50] leading-relaxed font-medium">
                <div className="text-[11px] font-black uppercase tracking-wider text-[#3977E8] mb-1">
                  {t.learningReadiness}
                </div>
                {progress.learning_readiness}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                {progress.career_preparation_summary}
              </p>

              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#3977E8]">{t.recommendedNextSteps}</div>
                {progress.recommended_next_steps.map((step) => (
                  <div
                    key={step.title}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-0.5"
                  >
                    <div className="font-extrabold text-sm text-[#172D50]">{step.title}</div>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium">{step.description}</p>
                  </div>
                ))}
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#3977E8] mb-2">
                  {t.educationPathways}
                </div>
                <ul className="text-xs text-slate-600 list-disc pl-5 space-y-1.5 leading-relaxed font-medium">
                  {progress.recommended_education_pathways.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#3977E8]">
                  {t.matchedOpportunities}
                </div>
                {progress.recommended_opportunities.map((opp) => (
                  <div
                    key={opp.id}
                    className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-extrabold text-xs sm:text-sm text-[#172D50]">{opp.title}</div>
                      <div className="text-[11px] text-slate-500 font-medium">{opp.district_or_remote}</div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-slate-400 italic pt-2">{progress.disclaimer}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
