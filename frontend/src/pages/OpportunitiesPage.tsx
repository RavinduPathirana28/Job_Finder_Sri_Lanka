import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Mic,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import type {
  Language,
  MissionRead,
  OperatingMode,
  OpportunityAnalysisResponse,
  OpportunityRecord,
  ProfileRead,
} from '../types/api';
import { useLanguage } from '../i18n/LanguageContext';
import { apiClient } from '../services/apiClient';
import { useVoiceInput } from '../hooks/useVoiceInput';

interface OpportunitiesPageProps {
  language?: Language;
  operatingMode: OperatingMode;
  profile: ProfileRead | null;
  onWorkflowUpdated: (workflowId: string) => void;
  onMissionCreated: (mission: MissionRead) => void;
}

export const OpportunitiesPage: React.FC<OpportunitiesPageProps> = ({
  operatingMode,
  profile,
  onWorkflowUpdated,
  onMissionCreated,
}) => {
  const navigate = useNavigate();
  const { language, t } = useLanguage();

  const [opportunities, setOpportunities] = useState<OpportunityRecord[]>([]);
  const [crawlingWeb, setCrawlingWeb] = useState(false);
  const [pastedJD, setPastedJD] = useState('');
  const [analysis, setAnalysis] = useState<OpportunityAnalysisResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Stage 3 Tab & URL Import State
  const [activeInputTab, setActiveInputTab] = useState<'paste' | 'url'>('paste');
  const [importUrlInput, setImportUrlInput] = useState('');
  const [importingUrl, setImportingUrl] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [urlSuccessMessage, setUrlSuccessMessage] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  // Reusable Voice Input Hook integration for Job Description (Stage 2)
  const baseJDRef = useRef('');

  const voice = useVoiceInput({
    language,
    onTranscript: (spokenText) => {
      const base = baseJDRef.current.trim();
      const updated = base ? `${base} ${spokenText}` : spokenText;
      setPastedJD(updated);
    },
  });

  const handleToggleVoice = () => {
    if (!voice.isListening) {
      baseJDRef.current = pastedJD;
    }
    voice.toggleListening();
  };

  const handleResetVoice = () => {
    voice.resetVoiceState();
    baseJDRef.current = '';
  };

  const activeProfileId = profile?.id || localStorage.getItem('skillbridge_profile_id');

  const loadOpportunities = async (crawlWeb = true) => {
    if (!activeProfileId) {
      setOpportunities([]);
      return;
    }
    setCrawlingWeb(true);
    try {
      const res = await apiClient.listOpportunities({
        profile_id: activeProfileId,
        crawl_web: crawlWeb,
      });
      setOpportunities(res.items);
    } catch {
      // keep existing items on transient failure
    } finally {
      setCrawlingWeb(false);
    }
  };

  useEffect(() => {
    void loadOpportunities(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProfileId]);

  // Stage 3 — Public Job URL Import Handler
  const handleImportUrl = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setUrlError(null);
    setUrlSuccessMessage(null);
    setFallbackNotice(null);

    const trimmed = importUrlInput.trim();
    if (!trimmed) {
      setUrlError(t.importUrlInvalid);
      return;
    }

    // Validate URL syntax, HTTPS scheme and reject private/localhost addresses
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:') {
        setUrlError(t.httpsOnlyError);
        return;
      }

      const host = parsed.hostname.toLowerCase();
      const isLocalOrPrivate =
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '0.0.0.0' ||
        host === '::1' ||
        host.startsWith('192.168.') ||
        host.startsWith('10.') ||
        /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(host) ||
        host.endsWith('.local') ||
        host.endsWith('.internal') ||
        !host.includes('.');

      if (isLocalOrPrivate) {
        setUrlError(t.privateIpError);
        return;
      }
    } catch {
      setUrlError(t.importUrlInvalid);
      return;
    }

    setImportingUrl(true);
    try {
      const res = await apiClient.importUrl({
        url: trimmed,
        profile_id: profile?.id || null,
      });

      const extractedDesc = res?.opportunity?.description?.trim() || '';

      if (res.fallback_required || !res.success || !res.opportunity || !extractedDesc) {
        // Backend returned fallback_required or description was empty -> guide user to manual paste tab
        setFallbackNotice(
          res.message || (extractedDesc ? t.importUrlFallbackNotice : t.urlExtractionFailedFallback)
        );
        setActiveInputTab('paste');
      } else {
        // Successful extraction with non-empty description
        setPastedJD(extractedDesc);
        baseJDRef.current = extractedDesc;
        setUrlSuccessMessage(res.message || t.importUrlSuccess);
        // Switch to paste tab so learner can inspect & edit
        setActiveInputTab('paste');

        // Refresh opportunities list for this user
        await loadOpportunities(false);
      }
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : 'Failed to import URL');
    } finally {
      setImportingUrl(false);
    }
  };

  const handleAnalyze = async (opportunityId?: string) => {
    if (!profile) {
      navigate('/onboarding');
      return;
    }
    if (voice.isListening) {
      voice.stopListening();
    }
    setError(null);
    setBusy(true);
    try {
      const res = await apiClient.analyzeOpportunities({
        profile_id: profile.id,
        pasted_job_description: pastedJD.trim() || null,
        opportunity_id: opportunityId || null,
        operating_mode: operatingMode,
      });
      setAnalysis(res);
      onWorkflowUpdated(res.workflow_id);
      await loadOpportunities(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setBusy(false);
    }
  };

  const handleStartMission = async () => {
    if (!profile || !analysis) return;
    setBusy(true);
    try {
      const mission = await apiClient.generateMission({
        profile_id: profile.id,
        workflow_id: analysis.workflow_id,
        opportunity_id: analysis.matched_opportunities[0]?.id || null,
        target_skills: analysis.skill_gaps,
        operating_mode: operatingMode,
      });
      onMissionCreated(mission);
      navigate('/mission');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate mission');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8 py-2">
      <div>
        <h1 className="text-3xl font-black text-[#172D50] tracking-tight">
          {t.oppPageTitle}
        </h1>
        <p className="text-sm text-slate-500 font-medium mt-1">
          {t.oppPageSubtitle}
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold shadow-sm">
          {error}
        </div>
      )}

      {/* Main Opportunity Ingestion Card */}
      <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 shadow-[0_15px_45px_rgba(30,64,175,0.06)] space-y-6">
        {/* Input Method Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-5">
          <div className="inline-flex p-1 rounded-full bg-sky-50 border border-sky-200 shadow-inner">
            <button
              type="button"
              onClick={() => setActiveInputTab('paste')}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer min-h-[40px] ${activeInputTab === 'paste'
                ? 'bg-white text-[#172D50] border border-sky-100 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              <FileText className="w-3.5 h-3.5 text-[#3977E8]" />
              <span>{t.tabPasteJD}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveInputTab('url')}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer min-h-[40px] ${activeInputTab === 'url'
                ? 'bg-white text-[#172D50] border border-sky-100 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              <Globe className="w-3.5 h-3.5 text-[#3977E8]" />
              <span>{t.tabImportUrl}</span>
            </button>
          </div>

          {activeInputTab === 'paste' && (
            <div className="flex flex-wrap items-center gap-2">
              {/* Voice Input Toggle Button */}
              <button
                id="voice-jd-btn"
                type="button"
                onClick={handleToggleVoice}
                disabled={!voice.isSupported}
                aria-label={voice.isListening ? t.voiceStop : `${t.micBtn} (${voice.activeLanguageCode})`}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all min-h-[42px] cursor-pointer shadow-sm ${voice.isListening
                  ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse ring-4 ring-rose-200 shadow-md'
                  : 'bg-sky-50 hover:bg-sky-100 text-[#3977E8] border border-sky-200/80'
                  } ${!voice.isSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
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
          )}
        </div>

        {/* Success & Fallback Feedback Banners */}
        {urlSuccessMessage && (
          <div
            role="status"
            className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 font-semibold shadow-xs"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{urlSuccessMessage}</span>
          </div>
        )}

        {fallbackNotice && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-800 font-medium shadow-xs"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">{fallbackNotice}</p>
              <p className="text-[11px] text-amber-700 mt-0.5">{t.importUrlFallbackNotice}</p>
            </div>
          </div>
        )}

        {/* Option A: Paste Job Description */}
        {activeInputTab === 'paste' ? (
          <div className="space-y-4">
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
              id="job-description-textarea"
              rows={4}
              value={pastedJD}
              onChange={(e) => setPastedJD(e.target.value)}
              placeholder={t.placeholderJD}
              className="w-full rounded-2xl bg-slate-50/70 border border-slate-200 px-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:ring-4 focus:ring-sky-100 focus:border-[#3977E8] transition-all font-medium leading-relaxed"
            />

            {/* Privacy & Fallback Disclosures */}
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500 font-medium">
              <span className="leading-snug">{t.voicePrivacyNotice}</span>
              <span className="text-[#3977E8] font-bold">{t.voiceTypeFallback}</span>
            </div>

            <button
              type="button"
              disabled={busy || !pastedJD.trim()}
              onClick={() => handleAnalyze()}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 text-white font-extrabold px-8 py-3.5 rounded-full text-sm cursor-pointer min-h-[46px] shadow-lg shadow-blue-500/25 transition-all active:scale-98"
            >
              <Sparkles className="w-4 h-4" />
              <span>{busy ? t.analyzingBtn : t.analyzeBtn}</span>
            </button>
          </div>
        ) : (
          /* Option B: Import Public Job URL */
          <form onSubmit={handleImportUrl} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="import-url-input" className="text-xs font-bold text-[#172D50]">
                {t.importUrlLabel}
              </label>
              <input
                id="import-url-input"
                type="url"
                required
                value={importUrlInput}
                onChange={(e) => {
                  setImportUrlInput(e.target.value);
                  if (urlError) setUrlError(null);
                }}
                placeholder={t.importUrlPlaceholder}
                className="w-full rounded-2xl bg-slate-50/70 border border-slate-200 px-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:ring-4 focus:ring-sky-100 focus:border-[#3977E8] transition-all font-mono font-medium"
              />
            </div>

            {urlError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 shadow-sm"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-500" />
                <p className="font-bold">{urlError}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={importingUrl || !importUrlInput.trim()}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 text-white font-extrabold px-8 py-3.5 rounded-full text-sm cursor-pointer min-h-[46px] shadow-lg shadow-blue-500/25 transition-all active:scale-98"
              >
                {importingUrl ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t.importUrlLoading}</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4" />
                    <span>{t.importUrlBtn}</span>
                  </>
                )}
              </button>

              <span className="text-[11px] text-slate-500 font-medium leading-snug max-w-sm">
                {t.importUrlHttpsHint}
              </span>
            </div>
          </form>
        )}
      </div>

      {analysis && (
        <div className="rounded-3xl bg-white/95 backdrop-blur-xl border border-sky-200 p-6 sm:p-8 shadow-[0_15px_45px_rgba(30,64,175,0.08)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-black text-[#172D50] text-lg">{t.oppSummaryTitle}</h2>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleStartMission}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 text-white font-extrabold px-7 py-3 rounded-full text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all min-h-[44px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.generateMissionBtn}</span>
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-100 space-y-2">
              <div className="text-xs font-bold text-[#3977E8] uppercase tracking-wider mb-2">{t.skillGapsTitle}</div>
              <div className="flex flex-wrap gap-2">
                {analysis.skill_gaps.map((s) => (
                  <span
                    key={s}
                    className="px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold shadow-xs"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-100 space-y-2">
              <div className="text-xs font-bold text-[#3977E8] uppercase tracking-wider mb-2">
                {t.eligibilityTitle}
              </div>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 font-medium">
                {analysis.eligibility_explanations.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
                {analysis.missing_information.map((m, i) => (
                  <li key={`m-${i}`} className="text-amber-800 font-semibold">
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Personalized Web-Crawled & Matched Opportunities Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-black text-[#172D50] text-lg">
              <Briefcase className="w-5 h-5 text-[#3977E8]" />
              <span>
                {profile
                  ? `Recommended Jobs for ${profile.display_name}'s Skills (${opportunities.length})`
                  : `Skill-Matched Opportunities (${opportunities.length})`}
              </span>
            </div>
            {profile && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 font-medium">
                <span>Web-crawled & filtered strictly for your skills:</span>
                {profile.existing_skills.map((sk) => (
                  <span
                    key={sk}
                    className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold"
                  >
                    {sk}
                  </span>
                ))}
                <span className="text-slate-400">·</span>
                <span className="text-[#3977E8] font-bold">{profile.career_goal}</span>
              </div>
            )}
          </div>

          {activeProfileId && (
            <button
              type="button"
              disabled={crawlingWeb}
              onClick={() => void loadOpportunities(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-50 hover:bg-sky-100 text-[#3977E8] border border-sky-200 text-xs font-extrabold cursor-pointer min-h-[40px] transition-all shadow-xs disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${crawlingWeb ? 'animate-spin' : ''}`} />
              <span>{crawlingWeb ? 'Crawling Web for Your Skills...' : 'Re-Crawl Web for My Skills'}</span>
            </button>
          )}
        </div>

        {!activeProfileId && (
          <div className="rounded-3xl bg-white/90 border border-sky-100 p-8 text-center space-y-3">
            <p className="text-sm font-bold text-[#172D50]">
              Create or load your learner profile to crawl & view jobs matched to your specific skills.
            </p>
            <button
              type="button"
              onClick={() => navigate('/onboarding')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#3977E8] to-[#2563EB] text-white px-6 py-2.5 rounded-full font-extrabold text-xs cursor-pointer"
            >
              <span>Go to Onboarding</span>
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-5">
          {opportunities.map((opp) => {
            const userSkillsLower = new Set(
              (profile?.existing_skills || []).map((s) => s.toLowerCase())
            );
            return (
              <div
                key={opp.id}
                className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100 p-6 shadow-[0_10px_30px_rgba(30,64,175,0.05)] flex flex-col justify-between gap-4 hover:border-sky-300 hover:shadow-[0_16px_40px_rgba(30,64,175,0.1)] transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-[#172D50] text-base leading-snug">{opp.title}</h3>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#3977E8] font-bold">
                    <span>
                      {opp.organization || t.curatedOrg} · {opp.district_or_remote} · {opp.category}
                    </span>
                    {opp.source_url && (
                      <a
                        href={opp.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-emerald-700 hover:text-emerald-800 underline font-extrabold"
                      >
                        <span>Live Posting</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed font-medium">{opp.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {opp.required_skills.map((s) => {
                      const isMatched = userSkillsLower.has(s.toLowerCase());
                      return (
                        <span
                          key={s}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${isMatched
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold'
                            : 'bg-sky-50 text-slate-700 border-sky-100'
                            }`}
                        >
                          {isMatched ? `✓ ${s}` : s}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleAnalyze(opp.id)}
                  className="w-full py-2.5 rounded-full border border-sky-200 bg-sky-50 hover:bg-[#3977E8] hover:text-white text-[#3977E8] text-xs font-bold cursor-pointer min-h-[44px] transition-all shadow-xs"
                >
                  {t.analyzeAndBuildBtn}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
