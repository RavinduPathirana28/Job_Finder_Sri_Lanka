import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  Compass,
  LayoutDashboard,
  LogOut,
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
    <div className="min-h-screen flex flex-col bg-white text-[#191A23] relative overflow-x-hidden selection:bg-[#B9FF66] selection:text-[#191A23]">
      {/* Subtle Ambient Background Video Under Crisp White Veil */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          onCanPlay={() => setVideoLoaded(true)}
          onLoadedData={() => setVideoLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${videoLoaded ? 'opacity-10 grayscale' : 'opacity-0'
            }`}
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
          <source src="https://raw.githubusercontent.com/manthansubhash01/lab2_project/main/study.mp4" type="video/mp4" />
          <source src="https://raw.githubusercontent.com/vefforritun/vef1-2020-h2/main/videos/typing.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-white/92 pointer-events-none" />
      </div>

      {/* Positivus Clean Architectural Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#191A23]/15 transition-all">
        {/* Single-Row Desktop Header */}
        <div className="w-full px-4 sm:px-8 lg:px-12 py-4 sm:py-5 flex items-center justify-between gap-4 border-b border-[#191A23]/10 lg:border-b-0">
          <Link to="/" className="flex flex-col group shrink-0">
            <span
              className={`font-bold text-[#191A23] tracking-tight leading-tight ${
                isIndicLang ? 'text-lg sm:text-xl' : 'text-2xl sm:text-[26px]'
              }`}
            >
              {t.appName}
            </span>
            <span
              className={`inline-block self-start font-semibold text-[#191A23] bg-[#B9FF66] px-2 py-0.5 rounded-[6px] mt-1 ${
                isIndicLang ? 'text-[11px]' : 'text-xs'
              }`}
            >
              {t.tagline}
            </span>
          </Link>

          {/* Center: Inline Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-2 xl:gap-2.5 overflow-x-auto py-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2 rounded-[14px] font-bold transition-all whitespace-nowrap shrink-0 ${
                    isIndicLang ? 'px-3.5 py-2 text-[13.5px]' : 'px-4 py-2.5 text-[15px]'
                  } ${
                    active
                      ? 'bg-[#B9FF66] text-[#191A23] border border-[#191A23] shadow-[0_3px_0_0_#191A23]'
                      : 'text-[#191A23] hover:bg-[#F3F3F3] border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0 text-[#191A23]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Language Switcher & Auth Controls */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center bg-[#F3F3F3] rounded-[14px] p-1 border border-[#191A23]">
              {(['en', 'si', 'ta'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-3 py-1.5 font-bold rounded-[10px] transition-all cursor-pointer text-xs sm:text-[13px] ${
                    language === lang
                      ? 'bg-[#191A23] text-[#B9FF66]'
                      : 'text-[#191A23]/75 hover:text-[#191A23]'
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
                  className="inline-flex items-center gap-2 text-sm font-bold bg-[#F3F3F3] hover:bg-[#B9FF66] text-[#191A23] px-4 py-2.5 rounded-[14px] border border-[#191A23] transition-colors"
                  title="View Learner Profile"
                >
                  <User className="w-4 h-4 text-[#191A23] shrink-0" />
                  <span className="max-w-[120px] truncate">{profile.display_name}</span>
                </Link>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-white bg-[#191A23] hover:bg-[#2A2B35] border border-[#191A23] px-4 py-2.5 rounded-[14px] transition-colors cursor-pointer shrink-0"
                    title={t.logoutBtn || 'Log Out'}
                  >
                    <LogOut className="w-4 h-4 text-[#B9FF66] shrink-0" />
                    <span className="hidden sm:inline">{t.logoutBtn || 'Log Out'}</span>
                  </button>
                )}
              </div>
            ) : (
              <Link
                to="/onboarding?mode=login"
                className="inline-flex items-center gap-2 text-sm font-bold bg-[#191A23] hover:bg-[#2A2B35] text-white border border-[#191A23] px-5 py-2.5 rounded-[14px] transition-colors"
              >
                <span>Log In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile/Tablet Navigation Row (hidden on desktop where inline nav is shown) */}
        <div className="lg:hidden w-full px-4 sm:px-8">
          <nav
            className={`flex items-center justify-center overflow-x-auto py-3 ${
              isIndicLang ? 'gap-1.5 sm:gap-2' : 'gap-2 sm:gap-3'
            }`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-1.5 rounded-[12px] font-bold whitespace-nowrap shrink-0 px-3.5 py-2 text-sm ${
                    active
                      ? 'bg-[#B9FF66] text-[#191A23] border border-[#191A23] shadow-[0_2px_0_0_#191A23]'
                      : 'text-[#191A23] hover:bg-[#F3F3F3] border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Canvas */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-10 relative z-10">
        {children}
      </main>

      {/* Positivus Signature Dark Rounded-Top Footer */}
      <footer className="w-full px-4 sm:px-8 lg:px-12 pt-8 relative z-10">
        <div className="bg-[#191A23] text-white rounded-t-[45px] px-6 sm:px-12 py-10 space-y-6 border-t border-x border-[#191A23]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/15">
            <span className="text-lg font-bold tracking-tight text-white">
              {t.appName}
            </span>
            <span className="inline-block bg-[#B9FF66] text-[#191A23] text-xs font-bold px-3 py-1 rounded-[7px]">
              {t.footerTagline}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-white/75">
            <span>© {new Date().getFullYear()} SkillBridge Lanka AI · English · සිංහල · தமிழ்</span>
            <span>{t.footerDisclaimer}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
