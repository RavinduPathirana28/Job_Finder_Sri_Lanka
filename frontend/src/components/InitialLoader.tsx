import React from 'react';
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
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white select-none transition-all duration-600 ease-out ${
        isExiting ? 'opacity-0 scale-98 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div className="flex flex-col items-center text-center space-y-5 max-w-sm px-6">
        {/* Brand Typography */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[#191A23] tracking-tight">
            SkillBridge Lanka AI
          </h1>
          <p className="inline-block text-xs sm:text-sm font-semibold text-[#191A23] bg-[#B9FF66] px-3 py-0.5 rounded-[7px]">
            {t.loaderTagline || 'Connecting skills to opportunities.'}
          </p>
        </div>

        {/* Tactile Progress Track */}
        <div className="w-52 h-2.5 rounded-full bg-[#F3F3F3] overflow-hidden relative border border-[#191A23]">
          <div className="h-full w-1/2 rounded-full bg-[#191A23] animate-loader-slide" />
        </div>

        {/* Language Badge */}
        <div className="pt-1">
          <span className="text-[11px] font-bold text-[#191A23] tracking-wider uppercase bg-[#F3F3F3] px-3 py-1 rounded-full border border-[#191A23]">
            English · සිංහල · தமிழ்
          </span>
        </div>
      </div>
    </div>
  );
};
