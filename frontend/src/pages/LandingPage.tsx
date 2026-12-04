import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Brain,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Minus,
  Plus,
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
  const [expandedStep, setExpandedStep] = useState<number>(0);

  const featureCards = [
    {
      icon: GraduationCap,
      number: '01',
      badge: t.step1Badge,
      title: t.pillar1Title,
      desc: t.pillar1Desc,
      variant: 'grey' as const,
      route: '/opportunities',
    },
    {
      icon: Brain,
      number: '02',
      badge: t.step2Badge,
      title: t.pillar2Title,
      desc: t.pillar2Desc,
      variant: 'lime' as const,
      route: '/mission',
    },
    {
      icon: Target,
      number: '03',
      badge: t.step3Badge,
      title: t.feature3Title,
      desc: t.feature3Desc,
      variant: 'dark' as const,
      route: '/learn',
    },
    {
      icon: Award,
      number: '04',
      badge: t.step4Badge,
      title: t.feature4Title,
      desc: t.feature4Desc,
      variant: 'grey' as const,
      route: '/passport',
    },
  ];

  const getCardClasses = (variant: 'grey' | 'lime' | 'dark') => {
    if (variant === 'lime') {
      return {
        card: 'bg-[#B9FF66] text-[#191A23]',
        titleBg: 'bg-white text-[#191A23]',
        iconCircle: 'bg-[#191A23] text-[#B9FF66]',
        desc: 'text-[#191A23]/85',
        linkText: 'text-[#191A23]',
      };
    }
    if (variant === 'dark') {
      return {
        card: 'bg-[#191A23] text-white',
        titleBg: 'bg-[#B9FF66] text-[#191A23]',
        iconCircle: 'bg-[#B9FF66] text-[#191A23]',
        desc: 'text-white/80',
        linkText: 'text-white',
      };
    }
    return {
      card: 'bg-[#F3F3F3] text-[#191A23]',
      titleBg: 'bg-[#B9FF66] text-[#191A23]',
      iconCircle: 'bg-[#191A23] text-[#B9FF66]',
      desc: 'text-[#191A23]/80',
      linkText: 'text-[#191A23]',
    };
  };

  return (
    <div className="space-y-20 py-2">
      {/* Positivus Split Hero Section */}
      <section className="grid lg:grid-cols-12 gap-10 items-center">
        {/* Left Column: Editorial Headline & Tactile CTAs */}
        <div className="lg:col-span-7 space-y-7">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F3F3F3] border border-[#191A23] text-xs font-bold text-[#191A23]">
            <Sparkles className="w-3.5 h-3.5 text-[#191A23]" />
            <span>Sri Lanka · English · සිංහල · தமிழ்</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold text-[#191A23] tracking-tight leading-[1.08] space-y-1">
            <span className="block">
              {language === 'en' ? 'Learn.' : language === 'si' ? 'ඉගෙනගන්න.' : 'கற்றுக்கொள்.'}
            </span>
            <span className="inline-block bg-[#B9FF66] text-[#191A23] px-3 py-0.5 rounded-[10px] border border-[#191A23] shadow-[0_4px_0_0_#191A23]">
              {language === 'en' ? 'Practice.' : language === 'si' ? 'පුහුණුවන්න.' : 'பயிற்சி செய்.'}
            </span>
            <span className="block pt-1">
              {language === 'en' ? 'Prove. Earn.' : language === 'si' ? 'ඔප්පු කරන්න. උපයන්න.' : 'நிரூபி. சம்பாதி.'}
            </span>
          </h1>

          <p className="text-[#191A23]/80 text-base sm:text-lg leading-relaxed max-w-xl font-normal">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => navigate('/onboarding?mode=register')}
              className="inline-flex items-center gap-2.5 bg-[#191A23] hover:bg-[#2A2B35] text-white font-semibold px-8 py-4 rounded-[14px] border border-[#191A23] shadow-[0_4px_0_0_#B9FF66] transition-all cursor-pointer active:translate-y-0.5 text-sm sm:text-base"
            >
              <span>{t.startCustom}</span>
              <ArrowRight className="w-4 h-4 text-[#B9FF66]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/opportunities')}
              className="inline-flex items-center gap-2 bg-white hover:bg-[#F3F3F3] text-[#191A23] font-semibold px-7 py-4 rounded-[14px] border border-[#191A23] transition-colors cursor-pointer text-sm sm:text-base"
            >
              <Briefcase className="w-4 h-4 text-[#191A23]" />
              <span>{t.exploreOppsBtn}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Positivus Geometric Visual Stage */}
        <div className="lg:col-span-5 relative flex items-center justify-center min-h-[360px]">
          <div className="relative w-full max-w-[400px] h-[360px] rounded-[45px] bg-[#F3F3F3] border border-[#191A23] shadow-[0_6px_0_0_#191A23] flex items-center justify-center overflow-hidden p-6">
            {/* Subtle orbital rings */}
            <div className="absolute w-72 h-72 rounded-full border border-dashed border-[#191A23]/25" />
            <div className="absolute w-52 h-52 rounded-full border border-[#191A23]/15 bg-white/70" />

            {/* Geometric Bar Towers (Positivus Ink & Lime) */}
            <div className="relative z-10 flex items-end justify-center gap-3 pt-10 animate-float">
              <div className="w-10 h-28 rounded-t-2xl bg-white border border-[#191A23] shadow-[3px_3px_0_0_#191A23] flex flex-col items-center pt-2.5">
                <div className="w-3.5 h-3.5 rounded-full bg-[#191A23]" />
              </div>
              <div className="w-12 h-44 rounded-t-2xl bg-[#191A23] border border-[#191A23] shadow-[3px_3px_0_0_#B9FF66] flex flex-col items-center pt-3">
                <div className="w-4 h-4 rounded-full bg-[#B9FF66]" />
                <div className="w-1.5 h-16 bg-[#B9FF66]/40 rounded-full mt-3" />
              </div>
              <div className="w-11 h-36 rounded-t-2xl bg-[#B9FF66] border border-[#191A23] shadow-[3px_3px_0_0_#191A23] flex flex-col items-center pt-2.5">
                <div className="w-3.5 h-3.5 rounded-full bg-[#191A23]" />
              </div>
              <div className="w-9 h-24 rounded-t-2xl bg-white border border-[#191A23] shadow-[3px_3px_0_0_#191A23] flex flex-col items-center pt-2">
                <div className="w-3 h-3 rounded-full bg-[#B9FF66] border border-[#191A23]" />
              </div>
            </div>

            {/* Floating Positivus Badge 1: Verified Skill */}
            <div className="absolute top-5 left-5 z-20 animate-float bg-white rounded-2xl px-3.5 py-2.5 border border-[#191A23] shadow-[0_4px_0_0_#191A23] flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#B9FF66] border border-[#191A23] text-[#191A23] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#191A23]">{t.skillVerifiedBadge}</div>
                <div className="text-[10px] font-semibold text-[#191A23]/70">{t.proofOfSkillAi}</div>
              </div>
            </div>

            {/* Floating Positivus Badge 2: Skill Passport */}
            <div className="absolute bottom-5 right-5 z-20 animate-float-reverse bg-[#191A23] text-white rounded-2xl px-4 py-2.5 border border-[#191A23] shadow-[0_4px_0_0_#B9FF66] flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#B9FF66] text-[#191A23] flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">{t.skillPassport}</div>
                <div className="text-[10px] font-semibold text-[#B9FF66]">{t.tagline}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Positivus Section Heading + 2x2 Alternating Service Cards */}
      <section className="space-y-10">
        <div className="flex flex-col md:flex-row md:items-center gap-5 md:gap-10">
          <h2 className="inline-block bg-[#B9FF66] text-[#191A23] text-2xl sm:text-3xl font-bold px-3 py-1 rounded-[7px] shrink-0 self-start">
            {t.designedForCompetenceTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#191A23]/80 max-w-xl leading-relaxed">
            {t.designedForCompetenceSubtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-7">
          {featureCards.map((feat) => {
            const Icon = feat.icon;
            const styles = getCardClasses(feat.variant);
            return (
              <div
                key={feat.title}
                onClick={() => navigate(feat.route)}
                className={`rounded-[38px] border border-[#191A23] shadow-[0_5px_0_0_#191A23] hover:-translate-y-1 hover:shadow-[0_8px_0_0_#191A23] transition-all p-8 flex flex-col justify-between gap-6 cursor-pointer group ${styles.card}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3">
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-current opacity-80">
                      {feat.badge}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold leading-snug">
                      <span className={`px-2 py-0.5 rounded-[7px] box-decoration-clone ${styles.titleBg}`}>
                        {feat.title}
                      </span>
                    </h3>
                  </div>
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border border-[#191A23] ${styles.iconCircle}`}>
                    <Icon className="w-7 h-7" />
                  </div>
                </div>

                <p className={`text-sm leading-relaxed ${styles.desc}`}>
                  {feat.desc}
                </p>

                <div className={`inline-flex items-center gap-2.5 text-sm font-bold ${styles.linkText}`}>
                  <span className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform group-hover:rotate-12 ${styles.iconCircle}`}>
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                  <span>{t.exploreOppsBtn}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Positivus Signature Interactive Working Process Accordion */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center gap-5 md:gap-10">
          <h2 className="inline-block bg-[#B9FF66] text-[#191A23] text-2xl sm:text-3xl font-bold px-3 py-1 rounded-[7px] shrink-0 self-start">
            {t.designedForCompetenceBadge}
          </h2>
          <p className="text-sm sm:text-base text-[#191A23]/80 max-w-lg">
            {t.tagline}
          </p>
        </div>

        <div className="space-y-4">
          {featureCards.map((step, index) => {
            const isOpen = expandedStep === index;
            return (
              <div
                key={step.number}
                onClick={() => setExpandedStep(isOpen ? -1 : index)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setExpandedStep(isOpen ? -1 : index);
                  }
                }}
                className={`rounded-[34px] border border-[#191A23] shadow-[0_5px_0_0_#191A23] px-6 sm:px-10 py-6 transition-colors duration-200 cursor-pointer ${
                  isOpen ? 'bg-[#B9FF66]' : 'bg-[#F3F3F3] hover:bg-[#EAEAEA]'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 sm:gap-6">
                    <span className="text-3xl sm:text-5xl font-bold text-[#191A23] tabular-nums">
                      {step.number}
                    </span>
                    <span className="text-lg sm:text-2xl font-bold text-[#191A23]">
                      {step.title}
                    </span>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#F3F3F3] border border-[#191A23] flex items-center justify-center shrink-0 text-[#191A23]">
                    {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                  </div>
                </div>
                {isOpen && (
                  <div className="pt-5 mt-5 border-t border-[#191A23] text-sm sm:text-base text-[#191A23] leading-relaxed">
                    {step.desc}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Audience Split Cards — Grey & Dark Positivus Contrast */}
      <section className="grid md:grid-cols-2 gap-7">
        {/* For University Students */}
        <div className="rounded-[38px] bg-[#F3F3F3] border border-[#191A23] shadow-[0_5px_0_0_#191A23] p-8 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#B9FF66] text-[#191A23] flex items-center justify-center border border-[#191A23]">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-[#191A23]">{t.audienceStudentsTitle}</h3>
          <p className="text-sm text-[#191A23]/80 leading-relaxed">
            {t.audienceStudentsDesc}
          </p>
          <ul className="text-xs sm:text-sm text-[#191A23] font-semibold space-y-2.5 pt-1">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#191A23] shrink-0" />
              <span>{t.audienceStudentsBullet1}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#191A23] shrink-0" />
              <span>{t.audienceStudentsBullet2}</span>
            </li>
          </ul>
        </div>

        {/* For Working Professionals & School Leavers */}
        <div className="rounded-[38px] bg-[#191A23] text-white border border-[#191A23] shadow-[0_5px_0_0_#000000] p-8 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#B9FF66] text-[#191A23] flex items-center justify-center">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-white">{t.audienceWorkersTitle}</h3>
          <p className="text-sm text-white/80 leading-relaxed">
            {t.audienceWorkersDesc}
          </p>
          <ul className="text-xs sm:text-sm text-white/95 font-semibold space-y-2.5 pt-1">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#B9FF66] shrink-0" />
              <span>{t.audienceWorkersBullet1}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#B9FF66] shrink-0" />
              <span>{t.audienceWorkersBullet2}</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Bottom Positivus CTA Banner */}
      <section className="rounded-[45px] bg-[#F3F3F3] border border-[#191A23] shadow-[0_5px_0_0_#191A23] p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-3 max-w-xl">
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#191A23]">
            {t.bottomCtaTitle}
          </h3>
          <p className="text-sm sm:text-base text-[#191A23]/80">
            {t.bottomCtaSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/onboarding')}
          className="inline-flex items-center gap-2.5 bg-[#191A23] hover:bg-[#2A2B35] text-white font-semibold px-8 py-4 rounded-[14px] border border-[#191A23] shadow-[0_4px_0_0_#B9FF66] transition-all cursor-pointer text-sm sm:text-base shrink-0 active:translate-y-0.5"
        >
          <span>{t.startCustom}</span>
          <ArrowRight className="w-4 h-4 text-[#B9FF66]" />
        </button>
      </section>
    </div>
  );
};
