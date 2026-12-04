import React, { useRef, useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  LogIn,
  Mail,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import {
  SRI_LANKA_DISTRICTS,
  type DeviceType,
  type EducationLevel,
  type InternetAvailability,
  type Language,
  type OperatingMode,
  type ProfileCreate,
  type ProfileRead,
} from '../types/api';
import { useLanguage } from '../i18n/LanguageContext';
import { apiClient } from '../services/apiClient';
import { useVoiceInput } from '../hooks/useVoiceInput';

interface OnboardingPageProps {
  language?: Language;
  setLanguage?: (lang: Language) => void;
  operatingMode: OperatingMode;
  onProfileReady: (profile: ProfileRead, workflowId?: string) => void;
  defaultMode?: 'login' | 'register';
}

export const OnboardingPage: React.FC<OnboardingPageProps> = ({
  operatingMode,
  onProfileReady,
  defaultMode = 'register',
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { language, setLanguage, t } = useLanguage();

  // Determine active tab: query param ?mode= takes precedence
  const queryMode = searchParams.get('mode');
  const [authMode, setAuthMode] = useState<'login' | 'register'>(
    queryMode === 'login' ? 'login' : defaultMode
  );

  // Sync mode if query param changes
  useEffect(() => {
    if (queryMode === 'login' || queryMode === 'register') {
      setAuthMode(queryMode);
    }
  }, [queryMode]);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Registration form state
  const [form, setForm] = useState<ProfileCreate>({
    username: '',
    email: '',
    password: '',
    display_name: '',
    education_level: 'school_leaver',
    al_stream: 'Commerce',
    age_group: '18-20',
    district: 'Matara',
    preferred_language: language,
    available_device: 'smartphone',
    internet_availability: 'mobile_data_limited',
    weekly_hours: 6,
    existing_skills: [],
    career_interests: [],
    career_goal: '',
  });

  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [skillsText, setSkillsText] = useState('Basic Arithmetic');
  const [interestsText, setInterestsText] = useState('Business Administration, Bookkeeping');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live username availability check on blur
  const handleCheckUsername = async () => {
    const raw = form.username?.trim();
    if (!raw || raw.length < 3) {
      setUsernameStatus('idle');
      return;
    }
    setUsernameStatus('checking');
    try {
      const res = await apiClient.checkUsername(raw);
      setUsernameStatus(res.available ? 'available' : 'taken');
    } catch {
      setUsernameStatus('idle');
    }
  };

  // Reusable Voice Input Hook integration for Career Goal
  const baseGoalRef = useRef('');

  const voice = useVoiceInput({
    language,
    onTranscript: (spokenText) => {
      const base = baseGoalRef.current.trim();
      const updated = base ? `${base} ${spokenText}` : spokenText;
      setForm((prev) => ({ ...prev, career_goal: updated }));
    },
  });

  const handleToggleVoice = () => {
    if (!voice.isListening) {
      baseGoalRef.current = form.career_goal;
    }
    voice.toggleListening();
  };

  const handleResetVoice = () => {
    voice.resetVoiceState();
    baseGoalRef.current = '';
  };

  // Handle Login submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoggingIn(true);
    try {
      const auth = await apiClient.login({
        identifier: loginIdentifier.trim(),
        password: loginPassword,
      });

      // Fetch or compute opportunity analysis
      const analysis = await apiClient.analyzeOpportunities({
        profile_id: auth.profile.id,
        operating_mode: operatingMode,
      });

      setLanguage(auth.profile.preferred_language);
      onProfileReady(auth.profile, analysis.workflow_id);
      navigate('/dashboard', { state: { analysis } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials. Please verify and try again.');
    } finally {
      setLoggingIn(false);
    }
  };

  // Handle Registration submission
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (voice.isListening) {
      voice.stopListening();
    }
    setError(null);

    if (usernameStatus === 'taken') {
      setError('Please choose a different username; this one is already taken.');
      return;
    }

    setSubmitting(true);
    try {
      const payload: ProfileCreate = {
        ...form,
        username: form.username?.trim() || undefined,
        email: form.email?.trim() || undefined,
        password: form.password || undefined,
        preferred_language: language,
        existing_skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        career_interests: interestsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const auth = await apiClient.register(payload);
      const analysis = await apiClient.analyzeOpportunities({
        profile_id: auth.profile.id,
        operating_mode: operatingMode,
      });

      onProfileReady(auth.profile, analysis.workflow_id);
      navigate('/dashboard', { state: { analysis } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-2">
      {/* Header Banner */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#3977E8] text-xs font-bold border border-blue-200/80 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.onboardingBadge}</span>
        </div>
        <h1 className="text-3xl font-black text-[#172D50] tracking-tight">
          {authMode === 'login' ? 'Log In to SkillBridge' : t.onboardingTitle}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
          {authMode === 'login'
            ? 'Log in with your registered username or email to access your missions & passport.'
            : t.onboardingSubtitle}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex justify-center">
        <div className="bg-sky-50/80 p-1.5 rounded-full border border-sky-200/80 inline-flex shadow-inner">
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setError(null);
            }}
            className={`inline-flex items-center gap-2 px-6 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${authMode === 'login'
              ? 'bg-gradient-to-r from-[#3977E8] to-[#2563EB] text-white shadow-md shadow-blue-500/20 scale-102'
              : 'text-slate-600 hover:text-[#172D50]'
              }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Log In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('register');
              setError(null);
            }}
            className={`inline-flex items-center gap-2 px-6 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${authMode === 'register'
              ? 'bg-gradient-to-r from-[#3977E8] to-[#2563EB] text-white shadow-md shadow-blue-500/20 scale-102'
              : 'text-slate-600 hover:text-[#172D50]'
              }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Account / Register</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold shadow-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* LOGIN TAB                                                                 */}
      {/* ========================================================================= */}
      {authMode === 'login' ? (
        <form
          onSubmit={handleLoginSubmit}
          className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 shadow-[0_15px_40px_rgba(30,64,175,0.06)] space-y-6"
        >
          <div className="border-b border-sky-100 pb-4">
            <h2 className="text-xl font-bold text-[#172D50] flex items-center gap-2">
              <LogIn className="w-5 h-5 text-[#3977E8]" />
              <span>Log In to Your Journey</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              You can log in using either your unique username or your registered email address.
            </p>
          </div>

          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#3977E8]" />
                <span>Username or Email *</span>
              </span>
              <input
                required
                type="text"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="e.g. nimali_matara or nimali@example.com"
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#3977E8]" />
                <span>Password *</span>
              </span>
              <input
                required
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loggingIn}
            className="w-full inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 text-white font-extrabold px-6 py-4 rounded-full transition-all cursor-pointer min-h-[48px] shadow-lg shadow-blue-500/25 text-sm sm:text-base active:scale-98"
          >
            <LogIn className="w-5 h-5" />
            <span>{loggingIn ? 'Logging in...' : 'Log In to SkillBridge'}</span>
          </button>

          <div className="text-center pt-2">
            <span className="text-xs text-slate-500 font-medium">
              Don't have an account yet?{' '}
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setError(null);
                }}
                className="text-[#3977E8] hover:text-blue-700 font-bold underline cursor-pointer"
              >
                Register here
              </button>
            </span>
          </div>
        </form>
      ) : (
        /* ========================================================================= */
        /* REGISTER TAB                                                              */
        /* ========================================================================= */
        <form
          onSubmit={handleRegisterSubmit}
          className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 shadow-[0_15px_40px_rgba(30,64,175,0.06)] space-y-6"
        >
          {/* Section 1: Account Credentials */}
          <div className="p-5 rounded-2xl bg-sky-50/80 border border-sky-100 space-y-4">
            <div className="flex items-center justify-between border-b border-sky-200/60 pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#3977E8]" />
                <span className="text-sm font-bold text-[#172D50]">Account Sign-In Details</span>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#172D50]">Username *</span>
                  {usernameStatus === 'checking' && (
                    <span className="text-[10px] text-amber-600 font-bold animate-pulse">Checking...</span>
                  )}
                  {usernameStatus === 'available' && (
                    <span className="text-[10px] text-emerald-600 font-bold">Available</span>
                  )}
                  {usernameStatus === 'taken' && (
                    <span className="text-[10px] text-rose-600 font-bold">Taken</span>
                  )}
                </div>
                <input
                  required
                  type="text"
                  value={form.username || ''}
                  onChange={(e) => {
                    setForm({ ...form, username: e.target.value.toLowerCase().replace(/\s+/g, '_') });
                    setUsernameStatus('idle');
                  }}
                  onBlur={handleCheckUsername}
                  placeholder="e.g. nimali_matara"
                  className="w-full rounded-2xl bg-white border border-slate-200/90 px-4 py-2.5 text-sm text-[#172D50] placeholder-slate-400 focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#172D50] flex items-center gap-1">
                  <Mail className="w-3 h-3 text-slate-400" />
                  <span>Email (Optional)</span>
                </span>
                <input
                  type="email"
                  value={form.email || ''}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="nimali@example.com"
                  className="w-full rounded-2xl bg-white border border-slate-200/90 px-4 py-2.5 text-sm text-[#172D50] placeholder-slate-400 focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#172D50]">Password *</span>
                <input
                  required
                  type="password"
                  value={form.password || ''}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="At least 6 characters"
                  className="w-full rounded-2xl bg-white border border-slate-200/90 px-4 py-2.5 text-sm text-[#172D50] placeholder-slate-400 focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
                />
              </label>
            </div>
          </div>

          {/* Section 2: Personal Profile */}
          <div className="grid sm:grid-cols-2 gap-5">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50]">{t.labelDisplayName} *</span>
              <input
                required
                type="text"
                value={form.display_name}
                onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                placeholder={t.placeholderDisplayName}
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50]">{t.labelDistrict}</span>
              <select
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium cursor-pointer"
              >
                {SRI_LANKA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50]">{t.labelEducationLevel}</span>
              <select
                value={form.education_level}
                onChange={(e) =>
                  setForm({ ...form, education_level: e.target.value as EducationLevel })
                }
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium cursor-pointer"
              >
                <option value="ol_student">{t.eduOlStudent}</option>
                <option value="al_student">{t.eduAlStudent}</option>
                <option value="school_leaver">{t.eduSchoolLeaver}</option>
                <option value="nvq_vocational">{t.eduNvq}</option>
                <option value="undergraduate">{t.eduUndergrad}</option>
                <option value="fresh_graduate">{t.eduFreshGrad}</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50]">{t.labelAlStream}</span>
              <input
                type="text"
                value={form.al_stream || ''}
                onChange={(e) => setForm({ ...form, al_stream: e.target.value })}
                placeholder={t.placeholderAlStream}
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
              />
            </label>
          </div>

          {/* Section 3: Device & Connectivity Constraints */}
          <div className="grid sm:grid-cols-3 gap-5">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50]">{t.labelPrimaryDevice}</span>
              <select
                value={form.available_device}
                onChange={(e) =>
                  setForm({ ...form, available_device: e.target.value as DeviceType })
                }
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium cursor-pointer"
              >
                <option value="smartphone">{t.deviceSmartphone}</option>
                <option value="laptop">{t.deviceLaptop}</option>
                <option value="tablet">{t.deviceTablet}</option>
                <option value="shared_computer">{t.deviceSharedComputer}</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50]">{t.labelInternet}</span>
              <select
                value={form.internet_availability}
                onChange={(e) =>
                  setForm({
                    ...form,
                    internet_availability: e.target.value as InternetAvailability,
                  })
                }
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium cursor-pointer"
              >
                <option value="mobile_data_limited">{t.netMobileData}</option>
                <option value="reliable_broadband">{t.netBroadband}</option>
                <option value="intermittent">{t.netIntermittent}</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50]">{t.labelWeeklyHours}</span>
              <input
                type="number"
                min={1}
                max={60}
                value={form.weekly_hours}
                onChange={(e) =>
                  setForm({ ...form, weekly_hours: parseInt(e.target.value, 10) || 5 })
                }
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
              />
            </label>
          </div>

          {/* Section 4: Skills & Career Goal */}
          <div className="grid sm:grid-cols-2 gap-5">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50]">{t.labelExistingSkills}</span>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder={t.placeholderExistingSkills}
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#172D50]">{t.labelCareerInterests}</span>
              <input
                type="text"
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
                placeholder={t.placeholderCareerInterests}
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
              />
            </label>
          </div>

          {/* Career Goal with Voice Integration */}
          <div className="space-y-2.5 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="career-goal-textarea" className="text-xs font-bold text-[#172D50]">
                {t.labelCareerGoal}
              </label>

              {/* Trilingual Voice Input Trigger Pill */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  title={`${voice.isListening ? t.voiceStop : t.voiceStart} (${language.toUpperCase()})`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer min-h-[42px] ${voice.isListening
                    ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/30'
                    : 'bg-sky-50 text-[#3977E8] border border-sky-200 hover:bg-sky-100/80 shadow-sm'
                    }`}
                >
                  {voice.isListening ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>{t.voiceStop}</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-[#3977E8]" />
                      <span>{t.voiceStart}</span>
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-full bg-white text-[#3977E8] border border-sky-200 shadow-xs">
                        {language}
                      </span>
                    </>
                  )}
                </button>

                {(voice.transcript || voice.error) && (
                  <button
                    type="button"
                    onClick={handleResetVoice}
                    title={t.voiceReset}
                    aria-label={t.voiceReset}
                    className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full min-h-[42px] min-w-[42px] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Voice Listening / Processing / Success States */}
            {voice.isListening && (
              <div
                role="status"
                className="flex flex-wrap items-center gap-2 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 shadow-sm"
              >
                <div className="flex items-center gap-2 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                  <span>{t.voiceListening}</span>
                  <span className="text-[10px] font-mono uppercase bg-white px-2 py-0.5 rounded-full border border-rose-200">
                    {voice.activeLanguageCode}
                  </span>
                </div>
                {voice.interimTranscript && (
                  <div className="w-full text-slate-700 bg-white/90 p-2.5 rounded-xl border border-rose-100 italic truncate font-medium">
                    <span className="text-slate-400 font-normal mr-1">{t.voiceInterimLabel}:</span>
                    "{voice.interimTranscript}"
                  </div>
                )}
              </div>
            )}

            {voice.status === 'processing' && (
              <div role="status" className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold shadow-sm">
                {t.voiceProcessing}
              </div>
            )}

            {voice.status === 'success' && !voice.isListening && voice.transcript && (
              <div role="status" className="flex items-center gap-2 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold shadow-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.voiceComplete}</span>
              </div>
            )}

            {voice.error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 shadow-sm"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-500" />
                <div>
                  <p className="font-bold">{voice.error}</p>
                  <p className="text-[11px] text-rose-600 mt-0.5">{t.voiceTypeFallback}</p>
                </div>
              </div>
            )}

            <textarea
              id="career-goal-textarea"
              required
              rows={3}
              value={form.career_goal}
              onChange={(e) => setForm({ ...form, career_goal: e.target.value })}
              placeholder={t.placeholderCareerGoal}
              className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 px-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:ring-4 focus:ring-sky-100 focus:border-[#3977E8] transition-all font-medium leading-relaxed"
            />

            {/* Privacy & Fallback Disclosures */}
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500 pt-0.5 font-medium">
              <span className="leading-snug">{t.voicePrivacyNotice}</span>
              <span className="text-[#3977E8] font-bold">{t.voiceTypeFallback}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 text-white font-extrabold px-6 py-4 rounded-full transition-all cursor-pointer min-h-[48px] shadow-lg shadow-blue-500/25 text-sm sm:text-base active:scale-98"
          >
            <UserCheck className="w-5 h-5" />
            <span>{submitting ? t.createProfileSaving : t.createProfileBtn}</span>
          </button>

          <div className="text-center pt-2">
            <span className="text-xs text-slate-500 font-medium">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setError(null);
                }}
                className="text-[#3977E8] hover:text-blue-700 font-bold underline cursor-pointer"
              >
                Log In here
              </button>
            </span>
          </div>
        </form>
      )}
    </div>
  );
};
