import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  ClipboardCheck, 
  Search, 
  Plus, 
  Eye, 
  Filter, 
  Building2, 
  RotateCcw,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { inspectionService } from '../services/inspectionService';
import { buildingService } from '../services/buildingService';
import type { InspectionRecord, BuildingRecord, InspectionResult, InspectionType } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';
import { AddInspectionModal } from '../components/building/AddInspectionModal';

export const InspectionsPage: React.FC = () => {
  const [inspections, setInspections] = useState<InspectionRecord[]>([]);
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  const [query, setQuery] = useState('');
  const [selectedResult, setSelectedResult] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');

  const loadData = () => {
    setInspections(inspectionService.getAll());
    const bList = buildingService.getAll();
    setBuildings(bList);
    if (bList.length > 0 && !selectedBuildingId) {
      setSelectedBuildingId(bList[0].id);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return inspections.filter(i => {
      const q = query.trim().toLowerCase();
      const matchesQ = !q || (
        i.id.toLowerCase().includes(q) ||
        i.inspector.toLowerCase().includes(q) ||
        i.type.toLowerCase().includes(q) ||
        i.observations.toLowerCase().includes(q) ||
        (i.buildingName && i.buildingName.toLowerCase().includes(q)) ||
        (i.buildingId && i.buildingId.toLowerCase().includes(q))
      );

      const matchesResult = selectedResult === 'All' || i.result === selectedResult;
      const matchesType = selectedType === 'All' || i.type === selectedType;

      return matchesQ && matchesResult && matchesType;
    });
  }, [inspections, query, selectedResult, selectedType]);

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Inspections & Structural Audits
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Central ledger of statutory engineering audits, life safety drills, and telemetry checks
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md shadow-xs transition-colors self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Inspection</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by inspection ID, building name, inspector or observation..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-1 focus:ring-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedResult}
            onChange={e => setSelectedResult(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
          >
            <option value="All">All Results</option>
            <option value="Passed">Passed</option>
            <option value="Attention Required">Attention Required</option>
            <option value="Critical">Critical</option>
          </select>

          <select
            value={selectedType}
            onChange={e => setSelectedType(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
          >
            <option value="All">All Audit Types</option>
            <option value="Structural Integrity">Structural Integrity</option>
            <option value="Fire & Life Safety">Fire & Life Safety</option>
            <option value="Electrical & Systems">Electrical & Systems</option>
            <option value="Sanitary & Plumbing">Sanitary & Plumbing</option>
            <option value="Occupancy Audit">Occupancy Audit</option>
          </select>

          {(query || selectedResult !== 'All' || selectedType !== 'All') && (
            <button
              onClick={() => { setQuery(''); setSelectedResult('All'); setSelectedType('All'); }}
              className="text-slate-500 hover:text-slate-800 underline px-1 py-1"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Inspections Table (Section 13 from Prompt) */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-2.5 bg-slate-50/60 border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Displaying <strong className="text-slate-800 font-mono">{filtered.length}</strong> recorded audits</span>
          <span>Full portfolio compliance ledger</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th scope="col" className="px-5 py-2.5">Building</th>
                <th scope="col" className="px-4 py-2.5">Inspection ID</th>
                <th scope="col" className="px-4 py-2.5">Date</th>
                <th scope="col" className="px-4 py-2.5">Inspector / Agency</th>
                <th scope="col" className="px-4 py-2.5">Type</th>
                <th scope="col" className="px-4 py-2.5">Result</th>
                <th scope="col" className="px-4 py-2.5">Next Audit</th>
                <th scope="col" className="px-5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-400 italic">
                    No inspections match the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map(insp => (
                  <tr key={insp.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3 whitespace-nowrap">
                      <Link to={`/building/${insp.buildingId}`} className="font-bold text-slate-900 hover:text-blue-700">
                        {insp.buildingName || insp.buildingId}
                      </Link>
                      <span className="font-mono text-[10px] text-slate-400 block">{insp.buildingId}</span>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap font-mono font-bold text-blue-700">
                      {insp.id}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap font-mono text-slate-800">
                      {insp.date}
                    </td>

                    <td className="px-4 py-3 text-slate-700">
                      {insp.inspector}
                    </td>

                    <td className="px-4 py-3 font-medium text-slate-800">
                      {insp.type}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={insp.result} size="sm" />
                    </td>

                    <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap">
                      {insp.nextInspectionDate}
                    </td>

                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <Link
                        to={`/inspections/${insp.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Detail</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal to Add Inspection */}
      {buildings.length > 0 && (
        <AddInspectionModal
          buildingId={selectedBuildingId || buildings[0].id}
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};
