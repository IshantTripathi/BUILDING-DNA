import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  RotateCcw, 
  QrCode, 
  Eye, 
  Edit, 
  ClipboardCheck, 
  Download, 
  X,
  AlertTriangle
} from 'lucide-react';
import { buildingRepository, noticeRepository } from '../repositories';
import type { BuildingRecord, BuildingType } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';
import { QRCodeModal } from '../components/common/QRCodeModal';
import { exportToCSV } from '../utils/csvExport';

const BUILDING_TYPES: BuildingType[] = [
  'Residential',
  'Commercial',
  'Educational',
  'Healthcare',
  'Industrial',
  'Government'
];

export const BuildingsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);

  // Search & Filters
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [selectedInspectionStatus, setSelectedInspectionStatus] = useState<string>('All');
  const [yearFilter, setYearFilter] = useState<string>('All');
  const [noticeFilter, setNoticeFilter] = useState<string>('All');

  // QR Modal target
  const [qrModalBuilding, setQrModalBuilding] = useState<BuildingRecord | null>(null);

  useEffect(() => {
    setBuildings(buildingRepository.getAll());
  }, []);

  const getOpenNoticeCount = (buildingId: string) => {
    return noticeRepository.getByBuildingId(buildingId).filter(n => n.status !== 'Resolved').length;
  };

  const filtered = useMemo(() => {
    return buildings.filter(b => {
      const q = query.trim().toLowerCase();
      const matchesQ = !q || (
        b.id.toLowerCase().includes(q) ||
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q) ||
        b.type.toLowerCase().includes(q)
      );

      const matchesType = selectedType === 'All' || b.type === selectedType;
      const matchesCondition = selectedCondition === 'All' || b.condition === selectedCondition;
      const matchesInsp = selectedInspectionStatus === 'All' || b.inspectionStatus === selectedInspectionStatus;

      let matchesYear = true;
      if (yearFilter === 'pre-2000') matchesYear = b.constructionYear < 2000;
      else if (yearFilter === '2000-2015') matchesYear = b.constructionYear >= 2000 && b.constructionYear <= 2015;
      else if (yearFilter === 'post-2015') matchesYear = b.constructionYear > 2015;

      const noticeCount = getOpenNoticeCount(b.id);
      let matchesNotice = true;
      if (noticeFilter === 'has-notices') matchesNotice = noticeCount > 0;
      else if (noticeFilter === 'no-notices') matchesNotice = noticeCount === 0;

      return matchesQ && matchesType && matchesCondition && matchesInsp && matchesYear && matchesNotice;
    });
  }, [buildings, query, selectedType, selectedCondition, selectedInspectionStatus, yearFilter, noticeFilter]);

  const handleReset = () => {
    setQuery('');
    setSelectedType('All');
    setSelectedCondition('All');
    setSelectedInspectionStatus('All');
    setYearFilter('All');
    setNoticeFilter('All');
  };

  const handleExportCSV = () => {
    exportToCSV('buildings_registry', filtered, [
      { header: 'Building ID', accessor: b => b.id },
      { header: 'Building Name', accessor: b => b.name },
      { header: 'Asset Type', accessor: b => b.type },
      { header: 'Location', accessor: b => b.location },
      { header: 'Address', accessor: b => b.address },
      { header: 'Year Built', accessor: b => b.constructionYear },
      { header: 'Floors', accessor: b => b.floors },
      { header: 'Owner', accessor: b => b.owner },
      { header: 'Condition', accessor: b => b.condition },
      { header: 'Status', accessor: b => b.status },
      { header: 'Last Inspection', accessor: b => b.lastInspection },
      { header: 'Inspection Status', accessor: b => b.inspectionStatus },
      { header: 'Open Notices', accessor: b => getOpenNoticeCount(b.id) }
    ]);
  };

  const hasFilters = query.trim() !== '' || selectedType !== 'All' || selectedCondition !== 'All' || selectedInspectionStatus !== 'All' || yearFilter !== 'All' || noticeFilter !== 'All';

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Buildings
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Registered infrastructure assets with verified digital lifecycle records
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
          <Link
            to="/buildings/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Building</span>
          </Link>
        </div>
      </div>

      {/* Filter Control Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs space-y-3 text-xs">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by building name, ID, address or location..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-1 focus:ring-blue-600 focus:outline-none"
            />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
            >
              <option value="All">All Types</option>
              {BUILDING_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>

            <select
              value={selectedCondition}
              onChange={e => setSelectedCondition(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
            >
              <option value="All">Condition</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Poor">Poor</option>
              <option value="Critical">Critical</option>
            </select>

            <select
              value={selectedInspectionStatus}
              onChange={e => setSelectedInspectionStatus(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
            >
              <option value="All">Audit Status</option>
              <option value="Up to Date">Up to Date</option>
              <option value="Due Soon">Due Soon</option>
              <option value="Overdue">Overdue</option>
            </select>

            <select
              value={yearFilter}
              onChange={e => setYearFilter(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
            >
              <option value="All">All Years</option>
              <option value="pre-2000">Built &lt; 2000</option>
              <option value="2000-2015">2000 – 2015</option>
              <option value="post-2015">Post 2015</option>
            </select>

            <select
              value={noticeFilter}
              onChange={e => setNoticeFilter(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
            >
              <option value="All">All Notices</option>
              <option value="has-notices">Has Open Notices</option>
              <option value="no-notices">No Notices</option>
            </select>

            {hasFilters && (
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 underline px-1 py-1"
                title="Reset filters"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Enterprise Compact Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-2.5 bg-slate-50/60 border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Displaying <strong className="text-slate-800 font-mono">{filtered.length}</strong> of {buildings.length} building records</span>
          <span>Tabular registry view</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th scope="col" className="px-5 py-2.5">Building</th>
                <th scope="col" className="px-4 py-2.5">ID</th>
                <th scope="col" className="px-4 py-2.5">Type</th>
                <th scope="col" className="px-5 py-2.5">Location</th>
                <th scope="col" className="px-4 py-2.5">Year</th>
                <th scope="col" className="px-4 py-2.5">Condition</th>
                <th scope="col" className="px-5 py-2.5">Last Inspection</th>
                <th scope="col" className="px-4 py-2.5 text-center">Open Notices</th>
                <th scope="col" className="px-5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-8 text-center text-slate-400 italic">
                    No buildings match the current search and filter parameters.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => {
                  const openCount = getOpenNoticeCount(b.id);
                  return (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Building Name */}
                      <td className="px-5 py-3.5">
                        <Link to={`/building/${b.id}`} className="font-bold text-slate-900 hover:text-blue-700 block">
                          {b.name}
                        </Link>
                        <span className="text-[11px] text-slate-400 font-normal truncate block max-w-xs">
                          {b.address}
                        </span>
                      </td>

                      {/* ID */}
                      <td className="px-4 py-3.5 whitespace-nowrap font-mono font-bold text-blue-700">
                        {b.id}
                      </td>

                      {/* Type */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 font-medium">
                        {b.type}
                      </td>

                      {/* Location */}
                      <td className="px-5 py-3.5 text-slate-600 max-w-xs truncate">
                        {b.location}
                      </td>

                      {/* Year Built */}
                      <td className="px-4 py-3.5 font-mono text-slate-700 whitespace-nowrap">
                        {b.constructionYear}
                      </td>

                      {/* Condition */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                          b.condition === 'Good' 
                            ? 'bg-emerald-50 text-emerald-800' 
                            : b.condition === 'Fair'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-rose-50 text-rose-800'
                        }`}>
                          {b.condition}
                        </span>
                      </td>

                      {/* Last Inspection */}
                      <td className="px-5 py-3.5 font-mono text-slate-700 whitespace-nowrap">
                        <div>{b.lastInspection}</div>
                        <span className={`text-[10px] font-sans ${b.inspectionStatus === 'Overdue' ? 'text-rose-600 font-semibold' : 'text-slate-400'}`}>
                          {b.inspectionStatus}
                        </span>
                      </td>

                      {/* Open Notices */}
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        {openCount > 0 ? (
                          <Link 
                            to={`/notices?q=${b.id}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[11px] hover:bg-amber-200"
                            title="View open notices for this building"
                          >
                            <AlertTriangle className="w-3 h-3 text-amber-700" />
                            <span>{openCount}</span>
                          </Link>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-mono">0</span>
                        )}
                      </td>

                      {/* Actions: View | Edit | Inspect | QR */}
                      <td className="px-5 py-3.5 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1.5 text-slate-600">
                          <Link
                            to={`/building/${b.id}`}
                            className="p-1 rounded hover:bg-slate-100 text-slate-700"
                            title="View Building Profile"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>

                          <Link
                            to={`/building/${b.id}?edit=true`}
                            className="p-1 rounded hover:bg-slate-100 text-slate-700"
                            title="Edit Building Details"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Link>

                          <Link
                            to={`/building/${b.id}?tab=inspections`}
                            className="p-1 rounded hover:bg-slate-100 text-slate-700"
                            title="Record Inspection"
                          >
                            <ClipboardCheck className="w-3.5 h-3.5" />
                          </Link>

                          <button
                            onClick={() => setQrModalBuilding(b)}
                            className="p-1 rounded hover:bg-slate-100 text-blue-700"
                            title="QR Code & Verification Plaque"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Modal when clicked */}
      {qrModalBuilding && (
        <QRCodeModal
          building={qrModalBuilding}
          isOpen={true}
          onClose={() => setQrModalBuilding(null)}
        />
      )}
    </div>
  );
};
