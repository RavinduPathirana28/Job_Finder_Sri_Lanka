import React from 'react';
import { Activity, Bot, CheckCircle2, Clock } from 'lucide-react';
import type { Language, SourceStatus, WorkflowEventRead, WorkflowStatus } from '../types/api';
import { TRANSLATIONS } from '../i18n/translations';

const SOURCE_STYLES: Record<SourceStatus, string> = {
  SAMPLE: 'bg-slate-100 text-slate-700 border-slate-200 shadow-sm',
  USER_PROVIDED: 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm',
  FETCHED_UNVERIFIED: 'bg-amber-50 text-amber-800 border-amber-200 shadow-sm',
  VERIFIED: 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm',
  EXPIRED: 'bg-rose-50 text-rose-700 border-rose-200 shadow-sm',
  UNAVAILABLE: 'bg-slate-100 text-slate-500 border-slate-200 shadow-sm',
};

export const ProvenanceBadge: React.FC<{ status: SourceStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border tracking-wide uppercase ${SOURCE_STYLES[status]}`}
  >
    {status.replace('_', ' ')}
  </span>
);

interface AgentActivityPanelProps {
  title: string;
  workflowId: string | null;
  currentState: WorkflowStatus | null;
  events: WorkflowEventRead[];
  language?: Language;
}

export const AgentActivityPanel: React.FC<AgentActivityPanelProps> = ({
  title,
  workflowId,
  currentState,
  events,
  language = 'en',
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="bg-white/90 backdrop-blur-xl rounded-3xl border border-sky-100/90 p-5 sm:p-6 shadow-[0_12px_35px_rgba(30,64,175,0.06)]">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#3977E8] to-[#50BFE8] text-white flex items-center justify-center shadow-md shadow-sky-500/20">
            <Activity className="w-4 h-4" />
          </div>
          <h3 className="font-extrabold text-[#172D50] text-base">{title}</h3>
        </div>
        {currentState && (
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-[#3977E8] border border-sky-200 font-mono tracking-wide">
            {currentState}
          </span>
        )}
      </div>

      {!workflowId || events.length === 0 ? (
        <div className="p-5 rounded-2xl bg-sky-50/50 border border-sky-100 text-center space-y-1">
          <p className="text-xs text-slate-600 font-semibold">{t.noEventsTitle}</p>
          <p className="text-[11px] text-slate-500">
            {t.noEventsDesc}
          </p>
        </div>
      ) : (
        <ol className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
          {events.map((evt) => (
            <li
              key={evt.id}
              className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100 hover:border-sky-300 hover:bg-sky-50/40 transition-all"
            >
              <div className="mt-0.5 text-[#3977E8] shrink-0">
                {evt.state === 'COMPLETED' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Bot className="w-4 h-4 text-[#3977E8]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-bold text-[#172D50]">{evt.agent_name}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="w-3 h-3" />
                    {new Date(evt.created_at).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed font-medium">{evt.message}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};
