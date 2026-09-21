import React, { useState } from 'react';
import { Wrench, Plus, Tag, Calendar, DollarSign, CheckCircle, Clock, ShieldCheck } from 'lucide-react';
import { MaintenanceRecord, BuildingRecord } from '../../types/building';
import { StatusBadge } from '../common/StatusBadge';
import { AddMaintenanceModal } from './AddMaintenanceModal';

interface MaintenanceListProps {
  building: BuildingRecord;
  onMaintenanceAdded: () => void;
  isAdmin?: boolean;
}

export const MaintenanceList: React.FC<MaintenanceListProps> = ({
  building,
  onMaintenanceAdded,
  isAdmin = true
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Structural':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'Fire Safety':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'Electrical':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Plumbing':
        return 'bg-cyan-50 text-cyan-800 border-cyan-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">
            Maintenance History & Remedial Ledgers
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Documented repairs, preventive replacements, and contractor service reports
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors shadow-2xs self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Maintenance</span>
          </button>
        )}
      </div>

      {/* List / Cards */}
      <div className="divide-y divide-slate-100">
        {building.maintenance.length === 0 ? (
          <div className="px-6 py-8 text-center text-slate-400 text-xs italic">
            No maintenance records currently logged for this property.
          </div>
        ) : (
          building.maintenance.map((m) => (
            <div key={m.id} className="p-6 hover:bg-slate-50/60 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                    {m.date}
                  </span>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border ${getCategoryColor(m.category)}`}>
                    {m.category}
                  </span>
                  <StatusBadge status={m.status} size="sm" />
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 font-mono">
                  {m.cost > 0 && (
                    <span>Cost: ₹{m.cost.toLocaleString('en-IN')}</span>
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-800 font-medium leading-relaxed mt-1">
                {m.description}
              </p>

              <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
                <div>
                  <span className="text-slate-400">Servicing Vendor:</span>{' '}
                  <span className="font-medium text-slate-700">{m.contractor || 'Internal Facilities'}</span>
                </div>
                <div>
                  <span className="text-slate-400">Next Recommended Check:</span>{' '}
                  <span className="font-medium text-slate-700 font-mono">{m.nextCheckDate}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      <AddMaintenanceModal
        buildingId={building.id}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={onMaintenanceAdded}
      />
    </div>
  );
};
