import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Search, 
  Filter, 
  Building2, 
  ExternalLink, 
  CheckCircle2,
  Clock,
  ChevronRight,
  RefreshCw,
  Download
} from 'lucide-react';
import { noticeRepository, buildingRepository } from '../repositories';
import { exportToCSV } from '../utils/csvExport';
import type { NoticeRecord, NoticeSeverity, NoticeStatus } from '../types/notice';
import { NoticeDetailModal } from '../components/notices/NoticeDetailModal';
import { TableSkeleton } from '../components/common/Skeletons';

export const NoticesPage: React.FC = () => {
  const [notices, setNotices] = useState<NoticeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [selectedNotice, setSelectedNotice] = useState<NoticeRecord | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const loadNotices = async () => {
    setLoading(true);
    try {
      // Run portfolio evaluation to capture any overdue audits without duplicates
      const buildings = await buildingRepository.getAll();
      await noticeRepository.evaluatePortfolio(buildings);
      const all = await noticeRepository.getAll();
      setNotices(all);
    } catch (err) {
      console.error('Failed to load notices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handleExportCSV = () => {
    exportToCSV(
      'building-dna-compliance-notices',
      filteredNotices,
      [
        { header: 'Notice ID', accessor: (n: NoticeRecord) => n.id },
        { header: 'Building ID', accessor: (n: NoticeRecord) => n.buildingId },
        { header: 'Building Name', accessor: (n: NoticeRecord) => n.buildingName },
        { header: 'Severity', accessor: (n: NoticeRecord) => n.severity },
        { header: 'Title', accessor: (n: NoticeRecord) => n.title },
        { header: 'Description', accessor: (n: NoticeRecord) => n.description },
        { header: 'Trigger Source', accessor: (n: NoticeRecord) => n.triggerSource },
        { header: 'Status', accessor: (n: NoticeRecord) => n.status },
        { header: 'Detected Date', accessor: (n: NoticeRecord) => new Date(n.createdAt).toLocaleDateString('en-IN') },
        { header: 'Due Date', accessor: (n: NoticeRecord) => n.dueDate || 'N/A' },
        { header: 'Assigned Officer', accessor: (n: NoticeRecord) => n.assignedTo || 'Unassigned' },
        { header: 'Resolution Note', accessor: (n: NoticeRecord) => n.resolutionNotes || '' },
        { header: 'Resolved At', accessor: (n: NoticeRecord) => n.resolvedAt ? new Date(n.resolvedAt).toLocaleDateString('en-IN') : '' }
      ]
    );
  };

  const filteredNotices = notices.filter(n => {
    if (statusFilter !== 'All' && n.status !== statusFilter) return false;
    if (severityFilter !== 'All' && n.severity !== severityFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        n.id.toLowerCase().includes(q) ||
        n.buildingId.toLowerCase().includes(q) ||
        n.buildingName.toLowerCase().includes(q) ||
        n.title.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openCount = notices.filter(n => n.status === 'Open').length;
  const criticalCount = notices.filter(n => n.severity === 'Critical' && n.status !== 'Resolved').length;
  const inProgressCount = notices.filter(n => n.status === 'In Progress' || n.status === 'Acknowledged').length;
  const resolvedCount = notices.filter(n => n.status === 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Compliance & Anomaly Notices
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time statutory audit discrepancies, sensor threshold breaches, and mandatory remediation tracking
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-2xs transition-colors shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={loadNotices}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-2xs transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Run Check & Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-2xs">
          <div className="text-[11px] text-slate-400 font-medium">Open Attention</div>
          <div className="text-xl font-bold font-mono text-slate-900 mt-0.5">{openCount}</div>
        </div>
        <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-2xs">
          <div className="text-[11px] text-rose-600 font-medium">Critical Findings</div>
          <div className="text-xl font-bold font-mono text-rose-700 mt-0.5">{criticalCount}</div>
        </div>
        <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-2xs">
          <div className="text-[11px] text-blue-600 font-medium">In Remediation</div>
          <div className="text-xl font-bold font-mono text-blue-700 mt-0.5">{inProgressCount}</div>
        </div>
        <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-2xs">
          <div className="text-[11px] text-emerald-600 font-medium">Resolved</div>
          <div className="text-xl font-bold font-mono text-emerald-700 mt-0.5">{resolvedCount}</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by building, issue, or ref..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded focus:bg-white text-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-xs text-slate-700 font-medium"
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-xs text-slate-700 font-medium"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="Attention">Attention</option>
          </select>
        </div>
      </div>

      {/* Notices Table */}
      {loading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-4">Severity</th>
                  <th className="py-2.5 px-4">Building</th>
                  <th className="py-2.5 px-4">Issue / Title</th>
                  <th className="py-2.5 px-4">Trigger Source</th>
                  <th className="py-2.5 px-4">Date Detected</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredNotices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 italic">
                      No notices found matching current filter parameters.
                    </td>
                  </tr>
                ) : (
                  filteredNotices.map(notice => (
                    <tr 
                      key={notice.id} 
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                      onClick={() => {
                        setSelectedNotice(notice);
                        setIsDetailOpen(true);
                      }}
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded ${
                          notice.severity === 'Critical' 
                            ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {notice.severity === 'Critical' ? <ShieldAlert className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                          <span>{notice.severity}</span>
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-blue-700 text-[11px]">{notice.buildingId}</span>
                          <span className="text-slate-800 truncate max-w-[140px] sm:max-w-[200px]">{notice.buildingName}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-slate-900 font-semibold">{notice.title}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-xs">{notice.description}</div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-slate-500 text-[11px]">
                        {notice.triggerSource}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-500 text-[11px]">
                        {new Date(notice.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          notice.status === 'Resolved' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : notice.status === 'In Progress'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : notice.status === 'Acknowledged'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}>
                          {notice.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedNotice(notice);
                            setIsDetailOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded group-hover:border-slate-300 transition-colors"
                        >
                          <span>Review</span>
                          <ChevronRight className="w-3 h-3 text-slate-400" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Notice Detail Modal */}
      <NoticeDetailModal
        notice={selectedNotice}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onNoticeUpdated={loadNotices}
      />
    </div>
  );
};
