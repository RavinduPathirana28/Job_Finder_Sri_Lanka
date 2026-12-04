import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  Compass,
  LayoutDashboard,
  LogOut,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import type { Language, OperatingMode, ProfileRead } from '../types/api';
import { useLanguage } from '../i18n/LanguageContext';

interface LayoutProps {
  language?: Language;
  setLanguage?: (lang: Language) => void;
  operatingMode: OperatingMode;
  profile: ProfileRead | null;
  onLogout?: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  profile,
  onLogout,
  children,
}) => {
  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();
  const [videoLoaded, setVideoLoaded] = React.useState(false);
  const isIndicLang = language === 'si' || language === 'ta';

  const navItems = [
    { to: '/', label: t.navHome, icon: Compass },
    { to: '/dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { to: '/opportunities', label: t.navOpportunities, icon: Briefcase },
    { to: '/mission', label: t.navMission, icon: Target },
    { to: '/learn', label: t.navLearningHub, icon: BookOpen },
    { to: '/passport', label: t.navPassport, icon: Award },
    ...(profile ? [{ to: '/profile', label: t.navProfile, icon: User }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#172D50] relative overflow-x-hidden selection:bg-sky-200 selection:text-sky-900">
      {/* Full-Page Ambient Background Video Across All Pages */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          onCanPlay={() => setVideoLoaded(true)}
          onLoadedData={() => setVideoLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
            videoLoaded ? 'opacity-65' : 'opacity-0'
          }`}
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
          <source src="https://raw.githubusercontent.com/manthansubhash01/lab2_project/main/study.mp4" type="video/mp4" />
          <source src="https://raw.githubusercontent.com/vefforritun/vef1-2020-h2/main/videos/typing.mp4" type="video/mp4" />
        </video>

        {/* Soft Drifting Mist Wisps (kept light so the video stays clearly visible) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-24 right-1/4 w-[650px] h-[500px] rounded-full bg-gradient-to-br from-white/35 via-sky-100/20 to-transparent blur-3xl animate-smoke-1 pointer-events-none mix-blend-screen" />
          <div className="absolute bottom-10 left-1/4 w-[700px] h-[480px] rounded-full bg-gradient-to-t from-white/40 via-sky-100/20 to-transparent blur-3xl animate-smoke-3 pointer-events-none mix-blend-screen" />
        </div>

        {/* Light Translucent Veil for Readable Cards While Keeping Video Crisp & Visible */}
        <div className="absolute inset-0 bg-[#F1F6FF]/20 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-[#F1F6FF]/55 pointer-events-none" />
      </div>

      {/* Translucent Frosted Glass Header (2-Row Layout) */}
      <header className="sticky top-0 z-30 bg-white/55 backdrop-blur-md border-b border-white/50 shadow-[0_4px_24px_rgba(23,45,80,0.06)] transition-all">
        {/* Row 1: Brand Logo & Top Utility Controls (Language, Profile, Logout) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 border-b border-white/40">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#3977E8] to-[#50BFE8] text-white flex items-center justify-center shadow-md shadow-sky-500/25 group-hover:scale-105 transition-all shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className={`font-extrabold text-[#172D50] tracking-tight leading-tight group-hover:text-[#3977E8] transition-colors ${isIndicLang ? 'text-base' : 'text-lg'}`}>
                {t.appName}
              </div>
              <div className={`font-bold text-[#2563EB] tracking-wide ${isIndicLang ? 'text-[11px]' : 'text-xs'}`}>{t.tagline}</div>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Language Switcher Capsule */}
            <div className="flex items-center bg-white/60 backdrop-blur-xs rounded-full p-1 border border-white/60 shadow-inner">
              {(['en', 'si', 'ta'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-0.5 font-extrabold rounded-full transition-all cursor-pointer ${
                    lang === 'en' ? 'text-xs' : 'text-[12px]'
                  } ${language === lang
                    ? 'bg-[#172D50] text-white shadow-sm'
                    : 'text-[#172D50]/75 hover:text-[#172D50]'
                    }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'si' ? 'සිං' : 'த'}
                </button>
              ))}
            </div>

            {profile ? (
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white/70 hover:bg-white text-[#172D50] px-3 py-1.5 rounded-full border border-white/60 shadow-xs transition-all backdrop-blur-xs"
                  title="View Learner Profile"
                >
                  <User className="w-3.5 h-3.5 text-[#3977E8] shrink-0" />
                  <span className="max-w-[120px] truncate">{profile.display_name}</span>
                  <span className="text-[#3977E8] text-[11px] hidden sm:inline">· {profile.district}</span>
                </Link>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-700 bg-rose-50/80 hover:bg-rose-100 border border-rose-200/70 px-3 py-1.5 rounded-full shadow-xs transition-all cursor-pointer shrink-0"
                    title={t.logoutBtn || 'Log Out'}
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.logoutBtn || 'Log Out'}</span>
                  </button>
                )}
              </div>
            ) : (
              <Link
                to="/onboarding?mode=login"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white/70 hover:bg-white text-[#172D50] border border-white/60 px-3.5 py-1.5 rounded-full shadow-xs transition-all"
              >
                <span>Log In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Row 2: Dedicated Full-Width Navigation Tabs Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <nav className={`flex items-center justify-center overflow-x-auto py-2 ${isIndicLang ? 'gap-1 sm:gap-2' : 'gap-1.5 sm:gap-2.5'}`}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-1.5 rounded-full font-extrabold transition-all whitespace-nowrap shrink-0 min-h-[36px] ${
                    isIndicLang ? 'px-3 py-1 text-[13px]' : 'px-3.5 py-1.5 text-sm'
                  } ${active
                    ? 'bg-gradient-to-r from-[#3977E8] to-[#2563EB] text-white shadow-md shadow-blue-500/25 border border-blue-600/20'
                    : 'text-[#172D50] hover:text-[#2563EB] hover:bg-white/60 border border-transparent'
                    }`}
                >
                  <Icon className={`shrink-0 ${isIndicLang ? 'w-3.5 h-3.5' : 'w-4 h-4'} ${active ? 'text-white' : 'text-[#3977E8]'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Canvas */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 relative z-10">{children}</main>

      {/* Modern Light Footer */}
      <footer className="border-t border-sky-200/80 bg-white/90 backdrop-blur-md py-6 text-center text-sm text-[#172D50]/80 relative z-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-bold text-[#172D50]">{t.footerTagline}</span>
          <span className="text-slate-600 text-xs font-medium">
            {t.footerDisclaimer}
          </span>
        </div>
      </footer>
    </div>
  );
};
