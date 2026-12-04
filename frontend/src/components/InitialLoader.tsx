import React from 'react';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface InitialLoaderProps {
  isExiting?: boolean;
}

export const InitialLoader: React.FC<InitialLoaderProps> = ({ isExiting = false }) => {
  const { t } = useLanguage();
  return (
    <div
      role="status"
      aria-label="Loading SkillBridge Lanka AI"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F1F6FF] select-none transition-all duration-600 ease-out ${
        isExiting ? 'opacity-0 scale-98 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Luminous Ambient Background Glows */}
      <div className="absolute w-[500px] h-[500px] bg-gradient-to-tr from-sky-400/20 via-[#3977E8]/15 to-transparent rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow" />
      <div className="absolute w-[350px] h-[350px] bg-gradient-to-br from-cyan-300/25 to-transparent rounded-full blur-2xl pointer-events-none -z-10" />

      <div className="flex flex-col items-center text-center space-y-5 max-w-sm px-6">
        {/* Animated Brand Mark */}
        <div className="relative">
          {/* Luminous Pulsing Glow Ring */}
          <div className="absolute -inset-2.5 rounded-3xl bg-gradient-to-tr from-[#3977E8] to-[#50BFE8] opacity-35 blur-lg animate-pulse" />

          {/* Main 3D Brand Tile */}
          <div className="relative w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#3977E8] to-[#50BFE8] text-white flex items-center justify-center shadow-xl shadow-blue-500/30 border border-white/60 animate-float">
            <Sparkles className="w-8 h-8 text-white animate-pulse" />
          </div>
        </div>

        {/* Brand Typography */}
        <div className="space-y-1.5">
          <h1 className="text-2xl font-black text-[#172D50] tracking-tight">
            SkillBridge Lanka AI
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-[#3977E8] tracking-wide">
            {t.loaderTagline || 'Connecting skills to opportunities.'}
          </p>
        </div>

        {/* Subtle Animated Progress Track */}
        <div className="w-48 h-1.5 rounded-full bg-sky-100/90 overflow-hidden relative border border-sky-200/60 shadow-inner">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#3977E8] via-[#50BFE8] to-[#3977E8] animate-loader-slide" />
        </div>

        {/* Language Badge */}
        <div className="pt-2">
          <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase bg-white/70 px-3 py-1 rounded-full border border-sky-100 shadow-xs">
            English · සිංහල · தமிழ்
          </span>
        </div>
      </div>
    </div>
  );
};
