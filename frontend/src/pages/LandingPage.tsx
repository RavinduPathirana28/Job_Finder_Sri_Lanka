import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Brain,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Target,
} from 'lucide-react';
import type { Language, OperatingMode, ProfileRead } from '../types/api';
import { useLanguage } from '../i18n/LanguageContext';

interface LandingPageProps {
  language?: Language;
  setLanguage?: (lang: Language) => void;
  operatingMode: OperatingMode;
  onProfileReady: (profile: ProfileRead, workflowId?: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = () => {
  const navigate = useNavigate();
  const { language, t } = useLanguage();

  const featureCards = [
    {
      icon: GraduationCap,
      badge: t.step1Badge,
      title: t.pillar1Title,
      desc: t.pillar1Desc,
      gradient: 'from-blue-500 to-indigo-600',
    },
    {
      icon: Brain,
      badge: t.step2Badge,
      title: t.pillar2Title,
      desc: t.pillar2Desc,
      gradient: 'from-[#3977E8] to-[#50BFE8]',
    },
    {
      icon: Target,
      badge: t.step3Badge,
      title: t.feature3Title,
      desc: t.feature3Desc,
      gradient: 'from-teal-500 to-emerald-600',
    },
    {
      icon: Award,
      badge: t.step4Badge,
      title: t.feature4Title,
      desc: t.feature4Desc,
      gradient: 'from-indigo-500 to-purple-600',
    },
  ];

  return (
    <div className="space-y-16 py-4">
      {/* Hero Section — Translucent Glassmorphic Presentation over Full-Page Ambient Video */}
      <section className="relative rounded-3xl bg-white/30 backdrop-blur-xl border border-white/50 p-8 sm:p-12 md:p-14 shadow-[0_20px_50px_rgba(30,64,175,0.06)] overflow-hidden">
        {/* Soft Background Atmosphere Glows */}
        <div className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-gradient-to-br from-sky-400/15 via-[#3977E8]/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-gradient-to-tr from-cyan-400/20 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Headlines & Call to Actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 border border-sky-200/80 text-xs font-extrabold text-[#3977E8] shadow-sm backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-[#3977E8]" />
              <span>Sri Lanka · English · සිංහල · தமிழ்</span>
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-6xl font-black text-[#172D50] tracking-tight leading-[1.08]">
              <span className="block">{language === 'en' ? 'Learn.' : language === 'si' ? 'ඉගෙනගන්න.' : 'கற்றுக்கொள்.'}</span>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#3977E8] via-[#50BFE8] to-blue-700">
                {language === 'en' ? 'Practice.' : language === 'si' ? 'පුහුණුවන්න.' : 'பயிற்சி செய்.'}
              </span>
              <span className="block">{language === 'en' ? 'Prove. Earn.' : language === 'si' ? 'ඔප්පු කරන්න. උපයන්න.' : 'நிரூபி. சம்பாதி.'}</span>
            </h1>

            <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl font-medium">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('/onboarding?mode=register')}
                className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-[#1D4ED8] text-white font-extrabold px-8 py-4 rounded-full transition-all shadow-lg shadow-blue-500/25 cursor-pointer active:scale-95 text-sm sm:text-base"
              >
                <span>{t.startCustom}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/opportunities')}
                className="inline-flex items-center gap-2 bg-white/90 hover:bg-white text-[#172D50] font-bold px-6 py-4 rounded-full border border-sky-200/80 shadow-sm transition-all cursor-pointer text-sm"
              >
                <Briefcase className="w-4 h-4 text-[#3977E8]" />
                <span>{t.exploreOppsBtn}</span>
              </button>
            </div>
          </div>

          {/* Right Column: 3D Dimensional Visual Stage inspired by the reference image */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[360px]">
            {/* Multi-layered 3D Platform Pedestal */}
            <div className="relative w-full max-w-[380px] h-[360px] flex items-center justify-center">
              {/* Metallic Glass Base Ring */}
              <div className="absolute bottom-2 w-72 h-72 rounded-full bg-gradient-to-br from-white via-sky-100 to-sky-200/60 shadow-[0_20px_40px_rgba(57,119,232,0.18)] border-4 border-white/80" />
              <div className="absolute bottom-6 w-56 h-56 rounded-full bg-gradient-to-tr from-[#3977E8]/10 via-white/80 to-[#50BFE8]/20 shadow-inner border border-sky-200/50" />

              {/* 3D Vertical Towers & Columns */}
              <div className="absolute bottom-12 flex items-end justify-center gap-2.5 z-10 animate-float">
                <div className="w-9 h-32 rounded-t-2xl bg-gradient-to-t from-[#2563EB] to-sky-300 shadow-xl border-t border-sky-200 flex flex-col items-center justify-start pt-2">
                  <div className="w-4 h-4 rounded-full bg-white/60 blur-[1px]" />
                </div>
                <div className="w-11 h-48 rounded-t-2xl bg-gradient-to-t from-[#1D4ED8] via-[#3977E8] to-[#50BFE8] shadow-2xl border-t-2 border-white flex flex-col items-center justify-start pt-3">
                  <div className="w-5 h-5 rounded-full bg-white/80 shadow-md" />
                  <div className="w-1.5 h-16 bg-white/30 rounded-full mt-2" />
                </div>
                <div className="w-10 h-40 rounded-t-2xl bg-gradient-to-t from-sky-600 via-sky-400 to-cyan-200 shadow-xl border-t border-sky-100 flex flex-col items-center justify-start pt-2">
                  <div className="w-4 h-4 rounded-full bg-white/70" />
                </div>
                <div className="w-8 h-28 rounded-t-2xl bg-gradient-to-t from-teal-600 to-teal-300 shadow-lg border-t border-teal-100 flex flex-col items-center justify-start pt-2">
                  <div className="w-3.5 h-3.5 rounded-full bg-white/60" />
                </div>
              </div>

              {/* Floating 3D Badge 1: AI Verified Skill */}
              <div className="absolute top-4 -left-4 z-20 animate-float bg-white/90 backdrop-blur-xl rounded-2xl p-3 border border-white/90 shadow-[0_12px_30px_rgba(30,64,175,0.12)] flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-md">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-extrabold text-[#172D50]">{t.skillVerifiedBadge}</div>
                  <div className="text-[10px] font-bold text-emerald-600">{t.proofOfSkillAi}</div>
                </div>
              </div>

              {/* Floating 3D Badge 2: Skill Passport */}
              <div className="absolute bottom-16 -right-6 z-20 animate-float-reverse bg-white/90 backdrop-blur-xl rounded-2xl p-3.5 border border-white/90 shadow-[0_12px_30px_rgba(30,64,175,0.12)] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#3977E8] to-[#50BFE8] text-white flex items-center justify-center shadow-md">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-black text-[#172D50]">{t.skillPassport}</div>
                  <div className="text-[10px] font-bold text-[#3977E8]">{t.tagline}</div>
                </div>
              </div>

              {/* Floating Spheres */}
              <div className="absolute top-16 right-4 w-7 h-7 rounded-full bg-gradient-to-br from-white via-sky-300 to-[#3977E8] shadow-lg animate-float-reverse opacity-90 border border-white" />
              <div className="absolute bottom-4 left-6 w-5 h-5 rounded-full bg-gradient-to-tr from-cyan-300 to-white shadow-md animate-float opacity-80" />
            </div>
          </div>
        </div>
      </section>

      {/* 4 Feature Cards Section — High-Tech Glass Cards */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#3977E8] text-xs font-extrabold uppercase tracking-wider border border-blue-200">
            {t.designedForCompetenceBadge}
          </div>
          <h2 className="text-3xl font-black text-[#172D50] tracking-tight">
            {t.designedForCompetenceTitle}
          </h2>
          <p className="text-sm text-slate-600 font-medium">
            {t.designedForCompetenceSubtitle}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featureCards.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 shadow-[0_10px_30px_rgba(30,64,175,0.05)] hover:shadow-[0_16px_40px_rgba(30,64,175,0.1)] hover:border-sky-300 transition-all flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-11 h-11 rounded-2xl bg-gradient-to-tr ${feat.gradient} text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-[#172D50] text-base group-hover:text-[#3977E8] transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {feat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Audience Section: University Students & Working Professionals */}
      <section className="grid md:grid-cols-2 gap-6">
        {/* For University Students */}
        <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100 p-8 shadow-[0_12px_35px_rgba(30,64,175,0.06)] space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#3977E8] flex items-center justify-center border border-sky-200 font-bold shadow-sm">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-black text-[#172D50]">{t.audienceStudentsTitle}</h3>
          <p className="text-sm text-slate-600 leading-relaxed font-medium">
            {t.audienceStudentsDesc}
          </p>
          <ul className="text-xs text-slate-600 font-semibold space-y-2 pt-1">
            <li className="flex items-center gap-2 text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{t.audienceStudentsBullet1}</span>
            </li>
            <li className="flex items-center gap-2 text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{t.audienceStudentsBullet2}</span>
            </li>
          </ul>
        </div>

        {/* For Working Professionals & School Leavers */}
        <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100 p-8 shadow-[0_12px_35px_rgba(30,64,175,0.06)] space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-200 font-bold shadow-sm">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-black text-[#172D50]">{t.audienceWorkersTitle}</h3>
          <p className="text-sm text-slate-600 leading-relaxed font-medium">
            {t.audienceWorkersDesc}
          </p>
          <ul className="text-xs text-slate-600 font-semibold space-y-2 pt-1">
            <li className="flex items-center gap-2 text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{t.audienceWorkersBullet1}</span>
            </li>
            <li className="flex items-center gap-2 text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{t.audienceWorkersBullet2}</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#172D50] via-[#1E3A8A] to-[#0A1931] p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {t.bottomCtaTitle}
          </h3>
          <p className="text-sm text-sky-200 font-medium">
            {t.bottomCtaSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/onboarding')}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#50BFE8] to-[#3977E8] hover:from-cyan-400 hover:to-blue-600 text-slate-950 font-black px-8 py-4 rounded-full transition-all shadow-lg shadow-sky-500/30 cursor-pointer text-sm sm:text-base shrink-0 active:scale-95"
        >
          <span>{t.startCustom}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};
