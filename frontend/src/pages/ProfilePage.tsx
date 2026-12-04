import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Cpu,
  Globe2,
  GraduationCap,
  HardDrive,
  Laptop,
  Lock,
  LogOut,
  Mail,
  MapPin,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  User,
  Wifi,
} from 'lucide-react';
import type { Language, OperatingMode, ProfileRead } from '../types/api';
import { useLanguage } from '../i18n/LanguageContext';

interface ProfilePageProps {
  language?: Language;
  operatingMode?: OperatingMode;
  profile: ProfileRead | null;
  onLogout: () => void;
}

const EDUCATION_LABELS: Record<string, string> = {
  ol_student: 'G.C.E. O/L Student',
  al_student: 'G.C.E. A/L Student',
  school_leaver: 'School Leaver (O/L or A/L)',
  nvq_vocational: 'NVQ / Vocational Trainee',
  undergraduate: 'University Undergraduate',
  fresh_graduate: 'Fresh Graduate',
};

const DEVICE_LABELS: Record<string, string> = {
  smartphone: 'Smartphone Only',
  laptop: 'Personal Laptop',
  tablet: 'Tablet',
  shared_computer: 'Shared Computer',
};

const INTERNET_LABELS: Record<string, string> = {
  mobile_data_limited: 'Mobile Data (Limited)',
  reliable_broadband: 'Reliable Broadband',
  intermittent: 'Intermittent Connection',
};

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  onLogout,
}) => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleLogoutClick = () => {
    onLogout();
    navigate('/');
  };

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-sky-50 border border-sky-100 text-[#3977E8] flex items-center justify-center mx-auto shadow-md">
          <User className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-[#172D50]">No Active Profile Found</h1>
          <p className="text-sm text-slate-500 max-w-md mx-auto font-medium">
            You are not currently logged in. Please log in or create an account to view your learner profile, missions, and skill passport.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/onboarding?mode=login"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 text-white font-extrabold px-6 py-3 rounded-full text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>Log In to Account</span>
          </Link>
          <Link
            to="/onboarding?mode=register"
            className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-[#172D50] font-bold px-6 py-3 rounded-full border border-sky-200/80 text-sm shadow-sm transition-all cursor-pointer"
          >
            <span>Create New Account</span>
          </Link>
        </div>
      </div>
    );
  }

  const initials = profile.display_name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  const joinedDate = profile.created_at
    ? new Date(profile.created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Active';

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-2">
      {/* Profile Header Hero Card */}
      <section className="relative rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 md:p-10 shadow-[0_15px_40px_rgba(30,64,175,0.06)] overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-sky-200/20 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Avatar Pill */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-[#3977E8] via-blue-600 to-indigo-700 text-white font-black text-2xl sm:text-3xl flex items-center justify-center shadow-lg shadow-sky-500/25 border-2 border-white shrink-0">
              {initials || <User className="w-10 h-10" />}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-[#172D50] tracking-tight">
                  {profile.display_name}
                </h1>
                {profile.username && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-50 text-[#3977E8] border border-blue-200">
                    @{profile.username}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 font-medium">
                {profile.email && (
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <Mail className="w-3.5 h-3.5 text-[#3977E8]" />
                    <span>{profile.email}</span>
                  </span>
                )}
                {profile.email && <span className="text-slate-300">•</span>}
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{profile.district}, Sri Lanka</span>
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Member since {joinedDate}</span>
                </span>
              </div>

              {profile.age_group && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-[#3977E8] border border-sky-200 font-mono">
                    {profile.age_group} yrs
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Action / Logout */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleLogoutClick}
              className="inline-flex items-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-extrabold px-4 py-2.5 rounded-full transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.logoutBtn || 'Log Out'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Details Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Education & Learning Context */}
        <section className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-7 shadow-[0_10px_30px_rgba(30,64,175,0.05)] space-y-4">
          <div className="flex items-center gap-2.5 border-b border-sky-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#3977E8] flex items-center justify-center border border-blue-200">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#172D50]">Education & Learning Context</h2>
              <p className="text-[11px] text-slate-500 font-medium">Academic background & localization</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#3977E8]" />
                <span>Education Level</span>
              </span>
              <span className="font-extrabold text-[#172D50]">
                {EDUCATION_LABELS[profile.education_level] || profile.education_level}
              </span>
            </div>

            {profile.al_stream && (
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-indigo-500" />
                  <span>A/L Stream</span>
                </span>
                <span className="font-extrabold text-[#172D50]">{profile.al_stream}</span>
              </div>
            )}

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 text-teal-600" />
                <span>Preferred Language</span>
              </span>
              <span className="font-extrabold text-[#172D50] uppercase font-mono">
                {profile.preferred_language === 'en'
                  ? 'English'
                  : profile.preferred_language === 'si'
                  ? 'Sinhala (සිංහල)'
                  : 'Tamil (தமிழ்)'}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                <span>District / Region</span>
              </span>
              <span className="font-extrabold text-[#172D50]">{profile.district}</span>
            </div>
          </div>
        </section>

        {/* Device & Connectivity Constraints */}
        <section className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-7 shadow-[0_10px_30px_rgba(30,64,175,0.05)] space-y-4">
          <div className="flex items-center gap-2.5 border-b border-sky-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-cyan-50 text-[#50BFE8] flex items-center justify-center border border-cyan-200">
              <Laptop className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#172D50]">Device & Connectivity</h2>
              <p className="text-[11px] text-slate-500 font-medium">Your learning device & study schedule</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[#3977E8]" />
                <span>Primary Device</span>
              </span>
              <span className="font-extrabold text-[#172D50]">
                {DEVICE_LABELS[profile.available_device] || profile.available_device}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                <span>Internet Access</span>
              </span>
              <span className="font-extrabold text-[#172D50]">
                {INTERNET_LABELS[profile.internet_availability] || profile.internet_availability}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                <span>Available Weekly Hours</span>
              </span>
              <span className="font-extrabold text-[#172D50]">{profile.weekly_hours} hrs / week</span>
            </div>
          </div>
        </section>
      </div>

      {/* Declared Skills & Career Interests */}
      <section className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 shadow-[0_10px_30px_rgba(30,64,175,0.05)] space-y-6">
        <div>
          <h2 className="text-base font-extrabold text-[#172D50] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#3977E8]" />
            <span>Declared Skills & Interests</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Initial baseline skills and target career disciplines.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Skills */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">Declared Skills</span>
            {profile.existing_skills && profile.existing_skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.existing_skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#3977E8] border border-blue-200"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>{s}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No existing skills declared yet.</p>
            )}
          </div>

          {/* Interests */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">Career Interests</span>
            {profile.career_interests && profile.career_interests.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.career_interests.map((ci) => (
                  <span
                    key={ci}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-cyan-50 text-[#50BFE8] border border-cyan-200"
                  >
                    <Target className="w-3 h-3 text-[#3977E8]" />
                    <span>{ci}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No career interests specified.</p>
            )}
          </div>
        </div>

        {/* Career Goal */}
        {profile.career_goal && (
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 space-y-1.5">
            <span className="text-xs font-extrabold text-[#3977E8] flex items-center gap-1.5 uppercase tracking-wide">
              <Compass className="w-3.5 h-3.5" />
              <span>Stated Career Goal</span>
            </span>
            <p className="text-sm text-[#172D50] leading-relaxed font-medium">"{profile.career_goal}"</p>
          </div>
        )}
      </section>

      {/* Navigation Quick Links */}
      <section className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 text-white font-extrabold px-6 py-3 rounded-full text-xs transition-all shadow-md shadow-blue-500/20 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Go to Dashboard</span>
          </Link>

          <Link
            to="/passport"
            className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-[#172D50] font-bold px-5 py-3 rounded-full border border-sky-200/80 text-xs shadow-sm transition-all cursor-pointer"
          >
            <Award className="w-4 h-4 text-[#3977E8]" />
            <span>View Skill Passport</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={handleLogoutClick}
          className="inline-flex items-center gap-2 text-slate-500 hover:text-rose-600 text-xs font-bold px-4 py-2.5 rounded-full hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out of Session</span>
        </button>
      </section>
    </div>
  );
};
