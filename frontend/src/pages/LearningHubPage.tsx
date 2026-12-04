import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Video,
} from 'lucide-react';
import type { LearningResource, OperatingMode, ProfileRead } from '../types/api';
import { useLanguage } from '../i18n/LanguageContext';
import { apiClient } from '../services/apiClient';

interface LearningHubPageProps {
  operatingMode: OperatingMode;
  profile: ProfileRead | null;
}

export const LearningHubPage: React.FC<LearningHubPageProps> = ({
  profile,
}) => {
  const { language, t } = useLanguage();

  const [resources, setResources] = useState<LearningResource[]>([]);
  const [recommended, setRecommended] = useState<LearningResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Completion Tracking State
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('skillbridge_completed_resources');
      return saved ? new Set<string>(JSON.parse(saved)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  // Filters
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Fetch completion status from backend if profile is present
  useEffect(() => {
    if (!profile?.id) return;
    apiClient
      .getCompletedResources(profile.id)
      .then((res) => {
        setCompletedIds((prev) => {
          const merged = new Set([...prev, ...res.completed_ids]);
          try {
            localStorage.setItem('skillbridge_completed_resources', JSON.stringify(Array.from(merged)));
          } catch {
            // ignore
          }
          return merged;
        });
      })
      .catch((err) => {
        console.warn('Could not load completed resources from backend:', err);
      });
  }, [profile?.id]);

  const handleToggleComplete = async (resourceId: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const isCurrentlyCompleted = completedIds.has(resourceId);
    const nextCompleted = !isCurrentlyCompleted;

    setCompletedIds((prev) => {
      const updated = new Set(prev);
      if (nextCompleted) {
        updated.add(resourceId);
      } else {
        updated.delete(resourceId);
      }
      try {
        localStorage.setItem('skillbridge_completed_resources', JSON.stringify(Array.from(updated)));
      } catch {
        // ignore
      }
      return updated;
    });

    if (profile?.id) {
      try {
        await apiClient.toggleResourceCompletion(resourceId, profile.id, nextCompleted);
      } catch (err) {
        console.warn('Failed to sync completion state with backend:', err);
      }
    }
  };

  const fetchResources = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getResources({
        resource_type: selectedType !== 'all' ? selectedType : undefined,
        language: selectedLanguage !== 'all' ? selectedLanguage : undefined,
        difficulty: selectedDifficulty !== 'all' ? selectedDifficulty : undefined,
        search: searchQuery.trim() || undefined,
      });
      setResources(res.items);

      if (profile?.id) {
        const recRes = await apiClient.getRecommendedResources(profile.id, 4);
        setRecommended(recRes.items);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load learning resources');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [selectedType, selectedLanguage, selectedDifficulty, profile?.id]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResources();
  };

  const handleResetFilters = () => {
    setSelectedType('all');
    setSelectedLanguage('all');
    setSelectedDifficulty('all');
    setSearchQuery('');
  };

  const completedCount = resources.filter((r) => (r.id ? completedIds.has(r.id) : completedIds.has(r.title))).length;
  const totalCount = resources.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-10 py-4 max-w-6xl mx-auto">
      {/* Hero Header */}
      <section className="relative rounded-3xl bg-gradient-to-br from-white/95 via-[#f0f6ff]/90 to-[#e6f0fd]/90 border border-white/90 p-8 sm:p-10 shadow-[0_15px_40px_rgba(30,64,175,0.06)] overflow-hidden">
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-sky-300/20 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#3977E8] text-xs font-extrabold border border-blue-200/80">
            <Sparkles className="w-4 h-4 text-[#3977E8]" />
            <span>Sri Lanka · Curated Study Materials</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-[#172D50] tracking-tight">
            {t.learningHubTitle}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
            {t.learningHubSubtitle}
          </p>
        </div>
      </section>

      {/* Progress & Completion Tracking Banner */}
      <section className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-6 shadow-[0_10px_30px_rgba(30,64,175,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-[#172D50]">Materials Progress Tracker</h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {progressPercent}% Complete
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {completedCount} of {totalCount} {t.materialsCompleted}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2.5 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </section>

      {/* Personalized Recommendations Banner (If Logged In) */}
      {profile && recommended.length > 0 && (
        <section className="rounded-3xl bg-gradient-to-r from-blue-50/90 to-sky-50/90 border border-sky-200/80 p-6 sm:p-8 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#3977E8] to-[#50BFE8] text-white flex items-center justify-center shadow-md">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#172D50]">
                  {t.recommendedForYou}
                </h2>
                <p className="text-xs text-slate-600 font-medium">
                  Tailored for <span className="font-bold text-[#3977E8]">"{profile.career_goal}"</span> & your target skills.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-white text-[#3977E8] border border-sky-200">
              Personalized AI Match
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
            {recommended.map((rec) => {
              const resId = rec.id || rec.title;
              const isCompleted = completedIds.has(resId);
              return (
                <div
                  key={resId}
                  className={`rounded-2xl bg-white p-4 border transition-all flex flex-col justify-between gap-3 ${
                    isCompleted
                      ? 'border-emerald-300 shadow-sm bg-gradient-to-b from-white to-emerald-50/20'
                      : 'border-sky-100 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-[#3977E8] font-mono">
                        {rec.resource_type}
                      </span>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                          <span>DONE</span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">
                          {rec.duration_or_pages}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-[#172D50] text-xs line-clamp-2">
                      {rec.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {rec.summary}
                    </p>
                  </div>

                  <div className="space-y-2 pt-1">
                    {rec.url && (
                      <a
                        href={rec.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#3977E8] hover:text-blue-700 bg-sky-50 hover:bg-sky-100/80 py-1.5 px-3 rounded-full transition-colors cursor-pointer"
                      >
                        <span>Open Material</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={(e) => handleToggleComplete(resId, e)}
                      className={`w-full inline-flex items-center justify-center gap-1.5 text-[11px] font-bold py-1.5 px-3 rounded-full transition-all cursor-pointer border ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-300'
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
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
        </section>
      )}

      {/* Filter & Search Bar */}
      <section className="space-y-4">
        <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-100/90 p-5 shadow-[0_10px_30px_rgba(30,64,175,0.04)] space-y-4">
          {/* Top row: Search input + Submit */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchMaterialsPlaceholder}
                className="w-full rounded-2xl bg-slate-50 border border-slate-200/90 pl-11 pr-4 py-3 text-sm text-[#172D50] placeholder-slate-400 focus:bg-white focus:border-[#3977E8] focus:ring-4 focus:ring-sky-100 transition-all font-medium"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#3977E8] hover:bg-blue-600 text-white font-bold px-6 py-3 rounded-2xl text-sm transition-all cursor-pointer shadow-sm"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Search</span>
            </button>
            {(searchQuery || selectedType !== 'all' || selectedLanguage !== 'all' || selectedDifficulty !== 'all') && (
              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset Filters"
                className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-2xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </form>

          {/* Bottom row: Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1 border-t border-slate-100">
            {/* Resource Type Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: t.filterAll, icon: Layers },
                { id: 'video', label: t.filterVideos, icon: Video },
                { id: 'pdf', label: t.filterPdfs, icon: FileText },
                { id: 'lesson', label: t.filterLessons, icon: BookOpen },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = selectedType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedType(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#3977E8] to-[#2563EB] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Language & Difficulty Dropdowns */}
            <div className="flex items-center gap-2">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="rounded-full bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#172D50] cursor-pointer"
              >
                <option value="all">All Languages</option>
                <option value="en">English</option>
                <option value="si">සිංහල (Sinhala)</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>

              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="rounded-full bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#172D50] cursor-pointer"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Resource Cards Grid */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#3977E8] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500">Loading curated learning materials...</p>
        </div>
      ) : resources.length === 0 ? (
        <div className="rounded-3xl bg-white p-12 text-center space-y-4 border border-sky-100 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#3977E8] flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-[#172D50]">No Learning Materials Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No items matched your current search filters. Try selecting "All Materials" or clearing your search term.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 bg-[#3977E8] text-white text-xs font-bold px-5 py-2.5 rounded-full cursor-pointer hover:bg-blue-600 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map((item) => {
            const isVideo = item.resource_type === 'video';
            const isPdf = item.resource_type === 'pdf';
            const resId = item.id || item.title;
            const isCompleted = completedIds.has(resId);

            return (
              <div
                key={resId}
                className={`rounded-3xl bg-white/90 backdrop-blur-xl border p-6 transition-all flex flex-col justify-between gap-5 group ${
                  isCompleted
                    ? 'border-emerald-300 shadow-[0_10px_30px_rgba(16,185,129,0.08)] bg-gradient-to-b from-white to-emerald-50/15'
                    : 'border-sky-100/90 shadow-[0_10px_30px_rgba(30,64,175,0.05)] hover:shadow-[0_16px_40px_rgba(30,64,175,0.1)] hover:border-sky-300'
                }`}
              >
                <div className="space-y-3">
                  {/* Badge Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-3 py-1 rounded-full uppercase font-mono ${
                        isVideo
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : isPdf
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-blue-50 text-[#3977E8] border border-blue-200'
                      }`}
                    >
                      {isVideo ? <Video className="w-3 h-3" /> : isPdf ? <FileText className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />}
                      <span>{item.resource_type}</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                          <span>COMPLETED</span>
                        </span>
                      )}
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono">
                        {item.language.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Title & Summary */}
                  <div>
                    <h3 className="text-base font-black text-[#172D50] group-hover:text-[#3977E8] transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2 line-clamp-3">
                      {item.summary}
                    </p>
                  </div>

                  {/* Target Skill & Details */}
                  <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-500 font-medium">
                    {item.skill_target && (
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="font-bold text-[#172D50]">{item.skill_target}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{item.duration_or_pages || 'Free Access'}</span>
                      </span>
                      {item.source_platform && (
                        <span className="truncate max-w-[140px]" title={item.source_platform}>
                          {item.source_platform}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action CTAs */}
                <div className="pt-1 flex flex-col gap-2">
                  {item.url && (
                    <>
                      {isVideo ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-extrabold py-2.5 px-4 rounded-full text-xs shadow-md shadow-rose-500/20 transition-all cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{t.watchVideoBtn}</span>
                          <ExternalLink className="w-3.5 h-3.5 ml-0.5 opacity-80" />
                        </a>
                      ) : isPdf ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-extrabold py-2.5 px-4 rounded-full text-xs shadow-md shadow-amber-600/20 transition-all cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>{t.readPdfBtn}</span>
                          <ExternalLink className="w-3.5 h-3.5 ml-0.5 opacity-80" />
                        </a>
                      ) : (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#3977E8] to-[#2563EB] hover:from-blue-600 hover:to-blue-700 text-white font-extrabold py-2.5 px-4 rounded-full text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{t.startLessonBtn}</span>
                          <ExternalLink className="w-3.5 h-3.5 ml-0.5 opacity-80" />
                        </a>
                      )}
                    </>
                  )}

                  {/* Mark as Done / Completed Button */}
                  <button
                    type="button"
                    onClick={(e) => handleToggleComplete(resId, e)}
                    className={`w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-full text-xs font-extrabold transition-all cursor-pointer border ${
                      isCompleted
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-300 shadow-xs'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-[#3977E8] border-slate-200'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${isCompleted ? 'text-emerald-600' : 'text-slate-400'}`}
                    />
                    <span>{isCompleted ? t.completed : t.markAsDone}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
