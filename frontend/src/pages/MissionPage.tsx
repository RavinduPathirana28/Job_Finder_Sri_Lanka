import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Mic,
  RefreshCw,
  RotateCcw,
  Send,
  Square,
  Video,
} from 'lucide-react';
import type {
  Language,
  MissionRead,
  MissionSubmitResponse,
  OperatingMode,
  ProfileRead,
} from '../types/api';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { useLanguage } from '../i18n/LanguageContext';
import { apiClient } from '../services/apiClient';

interface MissionPageProps {
  language?: Language;
  operatingMode: OperatingMode;
  profile: ProfileRead | null;
  mission: MissionRead | null;
  onMissionChange: (mission: MissionRead) => void;
}

export const MissionPage: React.FC<MissionPageProps> = ({
  operatingMode,
  profile,
  mission,
  onMissionChange,
}) => {
  const navigate = useNavigate();
  const { language, t } = useLanguage();

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [writtenResponse, setWrittenResponse] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<MissionSubmitResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Completed Study Materials tracking
  const [completedResourceIds, setCompletedResourceIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('skillbridge_completed_resources');
      return saved ? new Set<string>(JSON.parse(saved)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  useEffect(() => {
    if (!profile?.id) return;
    apiClient
      .getCompletedResources(profile.id)
      .then((res) => {
        setCompletedResourceIds((prev) => {
          const merged = new Set([...prev, ...res.completed_ids]);
          try {
            localStorage.setItem('skillbridge_completed_resources', JSON.stringify(Array.from(merged)));
          } catch {
            // ignore
          }
          return merged;
        });
      })
      .catch(() => {});
  }, [profile?.id]);

  const handleToggleResource = async (resourceKey: string, resourceId?: string) => {
    const isCompleted = completedResourceIds.has(resourceKey);
    const nextState = !isCompleted;

    setCompletedResourceIds((prev) => {
      const updated = new Set(prev);
      if (nextState) updated.add(resourceKey);
      else updated.delete(resourceKey);
      try {
        localStorage.setItem('skillbridge_completed_resources', JSON.stringify(Array.from(updated)));
      } catch {
        // ignore
      }
      return updated;
    });

    if (profile?.id && resourceId) {
      try {
        await apiClient.toggleResourceCompletion(resourceId, profile.id, nextState);
      } catch (err) {
        console.warn('Failed to toggle resource completion:', err);
      }
    }
  };

  // Voice input for the written explanation textarea only
  const baseResponseRef = useRef('');
  const voice = useVoiceInput({
    language,
    onTranscript: (spokenText) => {
      const base = baseResponseRef.current.trim();
      setWrittenResponse(base ? `${base} ${spokenText}` : spokenText);
    },
  });

  const handleToggleVoice = () => {
    if (!voice.isListening) {
      baseResponseRef.current = writtenResponse;
    }
    voice.toggleListening();
  };

  const handleResetVoice = () => {
    voice.resetVoiceState();
    baseResponseRef.current = '';
  };

  if (!profile || !mission) {
    return (
      <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100 p-8 sm:p-12 text-center space-y-4 shadow-[0_15px_45px_rgba(30,64,175,0.06)]">
        <h2 className="text-2xl font-black text-[#172D50]">{t.noMissionTitle}</h2>
        <p className="text-sm text-slate-500 font-medium max-w-md mx-auto">
          {t.noMissionDesc}
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#3977E8] to-[#2563EB] text-white px-7 py-3.5 rounded-full font-extrabold text-sm shadow-lg shadow-blue-500/25 hover:from-blue-600 hover:to-blue-700 transition-all min-h-[46px]"
        >
          <span>{t.goToDashboard}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (voice.isListening) {
      voice.stopListening();
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiClient.submitMission(mission.id, {
        profile_id: profile.id,
        answers,
        written_response: writtenResponse,
        operating_mode: operatingMode,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const startRemedial = () => {
    if (!result?.remedial_mission) return;
    voice.resetVoiceState();
    baseResponseRef.current = '';
    onMissionChange(result.remedial_mission);
    setAnswers({});
    setWrittenResponse('');
    setResult(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-2">
      {/* Mission Scenario Header Card */}
      <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 shadow-[0_15px_45px_rgba(30,64,175,0.06)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider border backdrop-blur-md ${mission.is_remedial
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
            >
              {mission.is_remedial ? t.remedialTag : `${t.difficultyLabel}: ${mission.difficulty}`}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-bold">
              <Clock className="w-3.5 h-3.5 text-[#3977E8]" /> ~{mission.estimated_minutes} min
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {mission.target_skills.map((s) => (
              <span
                key={s}
                className="px-3 py-1 rounded-full bg-sky-50 text-[#3977E8] text-xs font-bold border border-sky-200"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-[#172D50] tracking-tight">{mission.title}</h1>

        <div className="p-5 rounded-2xl bg-sky-50/70 border border-sky-200/80 text-sm text-slate-800 leading-relaxed space-y-1.5 font-medium">
          <div className="text-[11px] font-black uppercase tracking-wider text-[#3977E8]">{t.scenarioContext}</div>
          <p>{mission.scenario_context}</p>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">{mission.instructions}</p>
      </div>

      {/* Recommended Learning Resources / Study Guide */}
      {mission.resources && mission.resources.length > 0 && (
        <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-7 shadow-[0_10px_30px_rgba(30,64,175,0.04)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#3977E8] flex items-center justify-center border border-blue-200">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-black text-[#172D50]">{t.studyMaterialsTitle}</h2>
                <p className="text-xs text-slate-500 font-medium">Review these curated walkthroughs before completing the mission</p>
              </div>
            </div>
            <Link
              to="/learn"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3977E8] hover:text-blue-700 bg-sky-50 px-3 py-1.5 rounded-full border border-sky-200 transition-colors"
            >
              <span>Explore All Resources</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5 pt-1">
            {mission.resources.map((res, i) => {
              const isVideo = res.resource_type === 'video';
              const isPdf = res.resource_type === 'pdf';
              const resourceKey = res.id || res.title;
              const isCompleted = completedResourceIds.has(resourceKey) || (res.id ? completedResourceIds.has(res.id) : false);

              return (
                <div
                  key={i}
                  className={`rounded-2xl p-4 border transition-all flex flex-col justify-between gap-3 ${
                    isCompleted
                      ? 'bg-emerald-50/30 border-emerald-300 shadow-xs'
                      : 'bg-slate-50/80 border-slate-200/70 hover:border-sky-300'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full font-mono ${
                          isVideo
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : isPdf
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-blue-50 text-[#3977E8] border border-blue-200'
                        }`}
                      >
                        {isVideo ? <Video className="w-3 h-3" /> : isPdf ? <FileText className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />}
                        <span>{res.resource_type}</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                            <span>DONE</span>
                          </span>
                        )}
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-500 font-mono">
                          {res.language.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <h3 className="font-bold text-[#172D50] text-xs line-clamp-2">{res.title}</h3>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{res.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {res.url && (
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#3977E8] hover:text-blue-700 bg-white hover:bg-sky-50 py-1.5 px-3 rounded-full border border-sky-200 transition-colors cursor-pointer"
                      >
                        <span>{isVideo ? t.watchVideoBtn : isPdf ? t.readPdfBtn : t.startLessonBtn}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleResource(resourceKey, res.id)}
                      className={`inline-flex items-center justify-center gap-1.5 text-xs font-bold py-1.5 px-3 rounded-full border transition-all cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-300'
                          : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <CheckCircle2 className={`w-3 h-3 ${isCompleted ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <span>{isCompleted ? t.completed : t.markAsDone}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold shadow-sm">
          {error}
        </div>
      )}

      {!result ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 sm:p-8 shadow-[0_15px_45px_rgba(30,64,175,0.06)] space-y-6"
        >
          <div className="flex items-center justify-between border-b border-sky-100 pb-3">
            <h2 className="text-lg font-black text-[#172D50]">{t.missionDeliverables}</h2>
          </div>

          {mission.practice_material.map((q, idx) => (
            <div key={q.id} className="space-y-3 p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70">
              <label className="block text-sm font-bold text-[#172D50]">
                {idx + 1}. {q.prompt}
              </label>

              {q.question_type === 'multiple_choice' && q.options.length > 0 ? (
                <div className="space-y-2">
                  {q.options.map((opt) => (
                    <label
                      key={opt}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm cursor-pointer transition-all ${answers[q.id] === opt
                        ? 'bg-sky-50 border-[#3977E8] text-[#172D50] font-bold shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 font-medium'
                        }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        value={opt}
                        required
                        checked={answers[q.id] === opt}
                        onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                        className="accent-[#3977E8]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <input
                  required
                  type="text"
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                  placeholder={t.answerPlaceholder}
                  className="w-full rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
                />
              )}

              {q.hint && <p className="text-xs text-[#3977E8] font-bold italic">{t.hintLabel} {q.hint}</p>}
            </div>
          ))}

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="mission-written-response" className="text-sm font-bold text-[#172D50]">
                {t.reasoningLabel}
              </label>

              <div className="flex items-center gap-2">
                <button
                  id="voice-mission-response-btn"
                  type="button"
                  onClick={handleToggleVoice}
                  disabled={!voice.isSupported}
                  aria-label={voice.isListening ? t.voiceStop : `${t.micBtn} (${voice.activeLanguageCode})`}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all min-h-[44px] cursor-pointer shadow-sm ${voice.isListening
                    ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse ring-2 ring-rose-300'
                    : 'bg-sky-50 hover:bg-sky-100 text-[#3977E8] border border-sky-200'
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
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-full bg-white text-[#3977E8] border border-sky-200">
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
                    className="p-2 text-slate-500 hover:text-[#172D50] hover:bg-slate-100 rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {voice.isListening && (
              <div
                role="status"
                className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700"
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                  <span>{t.voiceListening}</span>
                  <span className="text-[10px] font-mono uppercase bg-white px-1.5 py-0.5 rounded border border-rose-200 text-rose-700">
                    {voice.activeLanguageCode}
                  </span>
                </div>
                {voice.interimTranscript && (
                  <div className="w-full text-slate-700 bg-white/80 p-2 rounded-xl border border-rose-200 italic truncate">
                    <span className="text-slate-500 font-normal mr-1">{t.voiceInterimLabel}:</span>
                    "{voice.interimTranscript}"
                  </div>
                )}
              </div>
            )}

            {voice.status === 'processing' && (
              <div role="status" className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">
                {t.voiceProcessing}
              </div>
            )}

            {voice.status === 'success' && !voice.isListening && voice.transcript && (
              <div role="status" className="flex items-center gap-1.5 p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.voiceComplete}</span>
              </div>
            )}

            {voice.error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
                <div>
                  <p className="font-semibold">{voice.error}</p>
                  <p className="text-[11px] text-rose-600/80 mt-0.5">{t.voiceTypeFallback}</p>
                </div>
              </div>
            )}
            <textarea
              id="mission-written-response"
              required
              minLength={5}
              rows={3}
              value={writtenResponse}
              onChange={(e) => setWrittenResponse(e.target.value)}
              placeholder={t.reasoningPlaceholder}
              className="w-full rounded-2xl bg-slate-50/70 border border-slate-200/90 p-4 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium leading-relaxed"
            />

            <p className="text-[11px] text-slate-500">
              {voice.isSupported ? voice.disclaimer : t.voiceTypeFallback}
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 text-white font-extrabold px-6 py-4 rounded-full transition-all cursor-pointer shadow-lg shadow-blue-500/25 min-h-[48px] text-sm sm:text-base active:scale-98"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? t.evaluatingBtn : t.submitWorkBtn}</span>
          </button>
        </form>
      ) : (
        <div className="rounded-3xl bg-white/95 backdrop-blur-xl border border-sky-200 p-6 sm:p-8 shadow-[0_15px_45px_rgba(30,64,175,0.08)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-100 pb-4">
            <div className="flex items-center gap-3.5">
              {result.evaluation.passed ? (
                <CheckCircle2 className="w-10 h-10 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-10 h-10 text-amber-600 shrink-0" />
              )}
              <div>
                <h2 className="text-2xl font-black text-[#172D50]">
                  {t.scoreLabel} {result.evaluation.overall_score}/100 —{' '}
                  <span className={result.evaluation.passed ? 'text-emerald-700' : 'text-amber-700'}>
                    {result.evaluation.passed ? t.skillDemonstrated : t.needsPractice}
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">{result.evaluation.feedback_summary}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#3977E8]">{t.rubricBreakdown}</div>
            {result.evaluation.rubric_scores.map((r) => (
              <div
                key={r.criterion}
                className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm"
              >
                <div>
                  <div className="font-extrabold text-[#172D50]">{r.criterion}</div>
                  <div className="text-xs text-slate-500 font-medium mt-0.5">{r.comment}</div>
                </div>
                <span className="font-mono font-bold text-[#172D50] text-base">
                  {r.score} / {r.max_score}
                </span>
              </div>
            ))}
          </div>

          {result.remedial_mission && (
            <div className="rounded-3xl bg-amber-50 border border-amber-200 p-6 space-y-3.5 text-amber-950">
              <div className="text-xs font-black uppercase tracking-wide text-amber-800">{t.remedialBanner}</div>
              <div className="font-black text-[#172D50] text-lg">{result.remedial_mission.title}</div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                {t.weakSkillsPrefix} <span className="text-amber-800 font-bold">{result.evaluation.weak_skills.join(', ')}</span>.
                {' '}{t.remedialExplanation}
              </p>
              <button
                type="button"
                onClick={startRemedial}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold px-6 py-3 rounded-full text-xs sm:text-sm shadow-md cursor-pointer transition-all min-h-[44px]"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t.startRemedialBtn}</span>
              </button>
            </div>
          )}

          {result.evaluation.passed && (
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/passport')}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold px-7 py-3.5 rounded-full text-sm cursor-pointer shadow-lg shadow-emerald-600/20 min-h-[46px] transition-all"
              >
                <Award className="w-4 h-4" />
                <span>{t.viewUpdatedPassportBtn}</span>
              </button>
            </div>
          )}

          <p className="text-[11px] text-slate-400 italic pt-2">{result.evaluation.disclaimer}</p>
        </div>
      )}
    </div>
  );
};
