import React, { useState } from 'react';
import { ClipboardList, Plus, Calendar, AlertCircle, CheckCircle2 } from 'lucide-react';
import { InspectionRecord, BuildingRecord } from '../../types/building';
import { StatusBadge } from '../common/StatusBadge';
import { AddInspectionModal } from './AddInspectionModal';

interface InspectionTableProps {
  building: BuildingRecord;
  onInspectionAdded: () => void;
  isAdmin?: boolean;
}

export const InspectionTable: React.FC<InspectionTableProps> = ({
  building,
  onInspectionAdded,
  isAdmin = true
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">
            Inspection History & Structural Audits
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Mandatory periodic municipal compliance, safety audits, and non-destructive evaluations
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors shadow-2xs self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Inspection</span>
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
          <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
            <tr>
              <th scope="col" className="px-6 py-3">Date</th>
              <th scope="col" className="px-6 py-3">Inspection Type</th>
              <th scope="col" className="px-6 py-3">Inspector / Agency</th>
              <th scope="col" className="px-6 py-3">Result</th>
              <th scope="col" className="px-6 py-3">Observations & Corrective Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {building.inspections.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-400 italic">
                  No previous inspections recorded for this building.
                </td>
              </tr>
            ) : (
              building.inspections.map((insp) => (
                <tr key={insp.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-mono text-slate-800 font-medium">
                    {insp.date}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {insp.type}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {insp.inspector}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={insp.result} size="sm" />
                  </td>
                  <td className="px-6 py-4 text-slate-700 max-w-xs sm:max-w-md">
                    <div className="font-medium text-slate-800 mb-0.5">
                      {insp.observations}
                    </div>
                    {insp.actionRequired && insp.actionRequired !== 'None' && (
                      <div className="text-[11px] text-amber-700 flex items-center gap-1 mt-1">
                        <span className="font-semibold uppercase tracking-wider text-[10px]">Action:</span>
                        <span>{insp.actionRequired}</span>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2">
        <span>Total historical inspections: {building.inspections.length}</span>
        <span className="font-mono text-[11px]">
          Next statutory check due: {building.inspections[0]?.nextInspectionDate || 'Scheduled 2027'}
        </span>
      </div>

      {/* Modal */}
      <AddInspectionModal
        buildingId={building.id}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={onInspectionAdded}
      />
    </div>
  );
};
