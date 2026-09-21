import React from 'react';
import { 
  ClipboardCheck, 
  FileCheck, 
  Hammer, 
  Home, 
  Wrench, 
  Search, 
  Activity, 
  Clock, 
  CheckCircle2, 
  ArrowRight,
  FileText
} from 'lucide-react';
import { LifecycleEvent, LifecyclePhase } from '../../types/building';

interface LifecycleTimelineProps {
  events: LifecycleEvent[];
  currentStatus: string;
}

const PHASES_ORDER: LifecyclePhase[] = [
  'Planning',
  'Approved',
  'Constructed',
  'Occupied',
  'Renovated',
  'Inspected',
  'Current Status'
];

const PHASE_ICONS: Record<LifecyclePhase, React.ComponentType<{ className?: string }>> = {
  'Planning': Clock,
  'Approved': FileCheck,
  'Constructed': Hammer,
  'Occupied': Home,
  'Renovated': Wrench,
  'Inspected': Search,
  'Current Status': Activity
};

export const LifecycleTimeline: React.FC<LifecycleTimelineProps> = ({ events, currentStatus }) => {
  // Sort events chronologically if possible
  const sortedEvents = [...events].sort((a, b) => {
    const yearA = typeof a.year === 'number' ? a.year : parseInt(String(a.year), 10) || 0;
    const yearB = typeof b.year === 'number' ? b.year : parseInt(String(b.year), 10) || 0;
    return yearA - yearB;
  });

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-100 gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">
            Lifecycle & Structural Milestones
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified chronological record from architectural sanction to active operational state
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Milestones logged:</span>
          <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-slate-100 rounded text-slate-800">
            {events.length}
          </span>
        </div>
      </div>

      {/* Stepped phase indicator bar */}
      <div className="hidden lg:block mb-8 bg-slate-50 p-4 rounded-lg border border-slate-200">
        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Lifecycle Progression Standard
        </div>
        <div className="flex items-center justify-between relative">
          {/* Connector line */}
          <div className="absolute left-6 right-6 top-4 h-0.5 bg-slate-200 -z-0" />

          {PHASES_ORDER.map((phase, idx) => {
            const Icon = PHASE_ICONS[phase] || Activity;
            const hasPassed = events.some(e => e.phase === phase);
            const isCurrent = phase === 'Current Status';

            return (
              <div key={phase} className="flex flex-col items-center relative z-10 text-center px-1">
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    isCurrent 
                      ? 'bg-blue-700 text-white ring-4 ring-blue-100 shadow-sm'
                      : hasPassed 
                        ? 'bg-emerald-600 text-white' 
                        : 'bg-white border-2 border-slate-300 text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className={`text-[11px] mt-2 font-medium leading-tight max-w-[85px] ${
                  isCurrent ? 'font-bold text-blue-900' : hasPassed ? 'text-slate-800' : 'text-slate-400'
                }`}>
                  {phase}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Chronological Event Timeline */}
      <div className="relative pl-6 sm:pl-8 border-l-2 border-slate-200 space-y-8 ml-2 sm:ml-4 py-2">
        {sortedEvents.map((evt, index) => {
          const PhaseIcon = PHASE_ICONS[evt.phase] || Activity;
          const isLatest = index === sortedEvents.length - 1;

          return (
            <div key={evt.id || index} className="relative group">
              {/* Timeline Node Dot */}
              <div 
                className={`absolute -left-[31px] sm:-left-[39px] top-1 w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                  isLatest
                    ? 'bg-blue-700 border-white text-white shadow-sm ring-4 ring-blue-100'
                    : 'bg-white border-slate-400 text-slate-600 group-hover:border-blue-600 group-hover:text-blue-600'
                } transition-colors`}
              >
                <PhaseIcon className="w-3 h-3" />
              </div>

              {/* Event Content Card */}
              <div className="bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 rounded-lg p-4 transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
                      {evt.year}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      {evt.phase}
                    </span>
                  </div>

                  {evt.referenceDoc && (
                    <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      <FileText className="w-3 h-3 text-slate-400" />
                      <span>{evt.referenceDoc}</span>
                    </div>
                  )}
                </div>

                <h4 className="text-sm font-semibold text-slate-900 mb-1">
                  {evt.event}
                </h4>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {evt.description}
                </p>

                {evt.inspectorOrAuthority && (
                  <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Authority / Notary:</span>
                    <span className="font-medium text-slate-700">{evt.inspectorOrAuthority}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
