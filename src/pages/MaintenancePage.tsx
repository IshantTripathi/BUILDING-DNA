import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Wrench, 
  Search, 
  Plus, 
  Filter, 
  Building2, 
  RotateCcw,
  Calendar,
  Download
} from 'lucide-react';
import { maintenanceRepository, buildingRepository } from '../repositories';
import type { MaintenanceRecord, BuildingRecord, MaintenanceCategory, MaintenanceStatus } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';
import { AddMaintenanceModal } from '../components/building/AddMaintenanceModal';
import { exportToCSV } from '../utils/csvExport';

export const MaintenancePage: React.FC = () => {
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>([]);
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');

  const loadData = () => {
    setMaintenance(maintenanceRepository.getAll());
    const bList = buildingRepository.getAll();
    setBuildings(bList);
    if (bList.length > 0 && !selectedBuildingId) {
      setSelectedBuildingId(bList[0].id);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const today = new Date().toISOString().split('T')[0];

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

      let matchesStatus = true;
      if (statusFilter === 'Overdue') {
        matchesStatus = Boolean(m.nextCheckDate && m.nextCheckDate < today && m.status !== 'Completed');
      } else if (statusFilter !== 'All') {
        matchesStatus = m.status === statusFilter;
      }

      const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;

      return matchesQ && matchesStatus && matchesCategory;
    });
  }, [maintenance, query, statusFilter, categoryFilter, today]);

  const totalCost = filtered.reduce((sum, item) => sum + (item.cost || 0), 0);

  const handleExportCSV = () => {
    exportToCSV('maintenance_ledger', filtered, [
      { header: 'Order Code', accessor: m => m.id },
      { header: 'Building ID', accessor: m => m.buildingId },
      { header: 'Building Name', accessor: m => m.buildingName || '' },
      { header: 'Category', accessor: m => m.category },
      { header: 'Date', accessor: m => m.date },
      { header: 'Description', accessor: m => m.description },
      { header: 'Contractor', accessor: m => m.contractor || 'Internal' },
      { header: 'Cost (INR)', accessor: m => m.cost },
      { header: 'Status', accessor: m => m.status },
      { header: 'Next Scheduled Check', accessor: m => m.nextCheckDate || '' }
    ]);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Maintenance History & Ledgers
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log of preventative work orders, structural retrofits, and scheduled contractor visits
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-md shadow-2xs transition-colors"
            title="Download CSV report"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Maintenance Entry</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by order ID, building, description or contractor..."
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
            <option value="Overdue">Overdue Check</option>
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
              onClick={() => {
                setQuery('');
                setStatusFilter('All');
                setCategoryFilter('All');
              }}
              className="text-slate-500 hover:text-slate-800 underline px-1 py-1"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-2.5 bg-slate-50/60 border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Displaying <strong className="text-slate-800 font-mono">{filtered.length}</strong> work orders (Filtered Expenditure: <strong className="text-slate-900 font-mono">₹{totalCost.toLocaleString('en-IN')}</strong>)</span>
          <span>Municipal Works Ledger</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-2.5">Order ID</th>
                <th className="px-4 py-2.5">Building</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-5 py-2.5">Work Description</th>
                <th className="px-4 py-2.5">Contractor</th>
                <th className="px-4 py-2.5 font-mono">Cost (₹)</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-5 py-2.5">Scheduled / Next Check</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-400 italic">
                    No maintenance records found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3 font-mono font-bold text-slate-700">
                      {item.id}
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/building/${item.buildingId}`} className="font-semibold text-slate-900 hover:text-blue-700 block">
                        {item.buildingName || item.buildingId}
                      </Link>
                      <span className="font-mono text-[10px] text-slate-400">{item.buildingId}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-medium">
                      {item.category}
                    </td>
                    <td className="px-5 py-3 text-slate-600 max-w-sm">
                      {item.description}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {item.contractor || 'Internal Facilities'}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      ₹{item.cost.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={item.status} type="maintenance" />
                    </td>
                    <td className="px-5 py-3 font-mono text-slate-700 whitespace-nowrap">
                      <div>{item.date}</div>
                      {item.nextCheckDate && (
                        <div className="text-[10px] text-slate-400">
                          Next: {item.nextCheckDate}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Maintenance Modal */}
      {isAddModalOpen && (
        <AddMaintenanceModal
          buildingId={selectedBuildingId || (buildings[0]?.id ?? '')}
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};
