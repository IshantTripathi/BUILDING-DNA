import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Wrench, 
  Search, 
  Plus, 
  Filter, 
  Building2, 
  RotateCcw,
  Calendar
} from 'lucide-react';
import { maintenanceService } from '../services/maintenanceService';
import { buildingService } from '../services/buildingService';
import type { MaintenanceRecord, BuildingRecord, MaintenanceCategory, MaintenanceStatus } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';
import { AddMaintenanceModal } from '../components/building/AddMaintenanceModal';

export const MaintenancePage: React.FC = () => {
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>([]);
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');

  const loadData = () => {
    setMaintenance(maintenanceService.getAll());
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
    return maintenance.filter(m => {
      const q = query.trim().toLowerCase();
      const matchesQ = !q || (
        m.id.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        (m.contractor && m.contractor.toLowerCase().includes(q)) ||
        (m.buildingName && m.buildingName.toLowerCase().includes(q)) ||
        (m.buildingId && m.buildingId.toLowerCase().includes(q))
      );

      const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
      const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;

      return matchesQ && matchesStatus && matchesCategory;
    });
  }, [maintenance, query, statusFilter, categoryFilter]);

  const totalCost = filtered.reduce((sum, item) => sum + (item.cost || 0), 0);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Maintenance History & Ledgers
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log of preventive repairs, structural retrofitting, contractor invoices, and servicing cycles
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md shadow-xs transition-colors self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Log Maintenance</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by work performed, contractor, category, or building..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-1 focus:ring-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="In Progress">In Progress</option>
            <option value="Scheduled">Scheduled</option>
          </select>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Structural">Structural</option>
            <option value="Electrical">Electrical</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Fire Safety">Fire Safety</option>
            <option value="General">General</option>
          </select>

          {(query || statusFilter !== 'All' || categoryFilter !== 'All') && (
            <button
              onClick={() => { setQuery(''); setStatusFilter('All'); setCategoryFilter('All'); }}
              className="text-slate-500 hover:text-slate-800 underline px-1 py-1"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Maintenance Table (Section 21 from Prompt) */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-2.5 bg-slate-50/60 border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Displaying <strong className="text-slate-800 font-mono">{filtered.length}</strong> work entries • Filtered cost: <strong className="font-mono text-slate-800">₹{totalCost.toLocaleString('en-IN')}</strong></span>
          <span>Preventive ledger view</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th scope="col" className="px-5 py-2.5">Building</th>
                <th scope="col" className="px-4 py-2.5">Category</th>
                <th scope="col" className="px-4 py-2.5">Date</th>
                <th scope="col" className="px-5 py-2.5">Work Performed Description</th>
                <th scope="col" className="px-4 py-2.5">Contractor</th>
                <th scope="col" className="px-4 py-2.5">Cost</th>
                <th scope="col" className="px-4 py-2.5">Status</th>
                <th scope="col" className="px-4 py-2.5">Next Check</th>
                <th scope="col" className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-8 text-center text-slate-400 italic">
                    No maintenance records match the active filters.
                  </td>
                </tr>
              ) : (
                filtered.map(m => (
                  <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3 whitespace-nowrap">
                      <Link to={`/building/${m.buildingId}`} className="font-bold text-slate-900 hover:text-blue-700">
                        {m.buildingName || m.buildingId}
                      </Link>
                      <span className="font-mono text-[10px] text-slate-400 block">{m.buildingId}</span>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap font-semibold text-slate-800">
                      {m.category}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap font-mono text-slate-700">
                      {m.date}
                    </td>

                    <td className="px-5 py-3 text-slate-700 max-w-sm">
                      {m.description}
                    </td>

                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {m.contractor || 'Internal Facilities'}
                    </td>

                    <td className="px-4 py-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                      {m.cost > 0 ? `₹${m.cost.toLocaleString('en-IN')}` : '—'}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={m.status} size="sm" />
                    </td>

                    <td className="px-4 py-3 font-mono text-slate-500 whitespace-nowrap">
                      {m.nextCheckDate}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <Link
                        to={`/building/${m.buildingId}?tab=maintenance`}
                        className="text-blue-700 hover:text-blue-900 font-semibold text-[11px]"
                      >
                        Profile →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {buildings.length > 0 && (
        <AddMaintenanceModal
          buildingId={selectedBuildingId || buildings[0].id}
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};
