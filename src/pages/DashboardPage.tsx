import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Clock, 
  Wrench, 
  AlertTriangle, 
  ArrowRight, 
  Calendar, 
  CheckCircle2, 
  Plus, 
  Radio, 
  FileText,
  Activity as ActivityIcon
} from 'lucide-react';
import { buildingService } from '../services/buildingService';
import { inspectionService } from '../services/inspectionService';
import { maintenanceService } from '../services/maintenanceService';
import { activityService } from '../services/activityService';
import { noticeService } from '../services/noticeService';
import type { BuildingRecord, InspectionRecord, ActivityItem } from '../types/building';
import type { NoticeRecord } from '../types/notice';
import { StatusBadge } from '../components/common/StatusBadge';

export const DashboardPage: React.FC = () => {
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [notices, setNotices] = useState<NoticeRecord[]>([]);

  useEffect(() => {
    const list = buildingService.getAll();
    setBuildings(list);
    noticeService.evaluatePortfolio(list);
    setNotices(noticeService.getAll());
    setActivities(activityService.getRecent(8));
  }, []);

  const openNotices = notices.filter(n => n.status !== 'Resolved');
  const criticalNotices = openNotices.filter(n => n.severity === 'Critical');
  const attentionNotices = openNotices.filter(n => n.severity === 'Attention');

  // KPI calculations
  const totalBuildings = buildings.length;
  const inspectionsDue = buildings.filter(b => b.inspectionStatus === 'Due Soon' || b.inspectionStatus === 'Overdue');
  const maintenanceDue = buildings.filter(b => b.maintenanceStatus === 'Needs Attention' || b.maintenance.some(m => m.status === 'In Progress' || m.status === 'Scheduled'));
  const criticalAttention = buildings.filter(b => b.status === 'Attention Required' || b.status === 'Critical');

  // Portfolio Distribution
  const healthyCount = buildings.filter(b => b.status === 'Good').length;
  const attentionCount = buildings.filter(b => b.status === 'Attention Required').length;
  const criticalCount = buildings.filter(b => b.status === 'Critical').length;
  const total = Math.max(1, totalBuildings);

  const healthyPct = Math.round((healthyCount / total) * 100);
  const attentionPct = Math.round((attentionCount / total) * 100);
  const criticalPct = 100 - healthyPct - attentionPct;

  // Inspection Schedule Items
  const scheduledInspections = buildings.map(b => ({
    buildingId: b.id,
    buildingName: b.name,
    type: b.inspections[0]?.type || 'Statutory Structural Audit',
    dueDate: b.inspections[0]?.nextInspectionDate || '2026-12-31',
    status: b.inspectionStatus,
    overallStatus: b.status
  })).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 5);

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'building_registered': return Building2;
      case 'inspection_completed': return CheckCircle2;
      case 'maintenance_added': return Wrench;
      case 'document_uploaded': return FileText;
      case 'sensor_completed': return Radio;
      default: return ActivityIcon;
    }
  };

  return (
    <div className="space-y-6">
      {/* Attention Required Banner Section */}
      {openNotices.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                Attention Required
              </h2>
              <p className="text-xs text-amber-900 font-medium mt-0.5">
                {openNotices.length} open {openNotices.length === 1 ? 'notice' : 'notices'} ({criticalNotices.length} critical, {attentionNotices.length} attention)
              </p>
            </div>
          </div>
          <Link
            to="/notices"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 bg-amber-800 hover:bg-amber-900 text-white rounded text-xs font-semibold shadow-2xs transition-colors shrink-0"
          >
            <span>View Notices</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 4 Compact KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total Buildings</span>
            <Building2 className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {totalBuildings}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Active registered structures</div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Inspections Due</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-600 mt-1">
            {inspectionsDue.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Overdue or due within 60 days</div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Maintenance Due</span>
            <Wrench className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {maintenanceDue.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Active repair & servicing tickets</div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Requiring Attention</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-600 mt-1">
            {criticalAttention.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Condition flagged or critical</div>
        </div>
      </div>

      {/* Portfolio Status Section (Compact bar breakdown) */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Portfolio Status Distribution
            </h3>
            <p className="text-[11px] text-slate-400">
              Structural condition health categorization across all registered assets
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-1.5 text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Healthy ({healthyCount})
            </span>
            <span className="flex items-center gap-1.5 text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Attention ({attentionCount})
            </span>
            <span className="flex items-center gap-1.5 text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Critical ({criticalCount})
            </span>
          </div>
        </div>

        {/* Horizontal Stacked Bar */}
        <div className="h-3 w-full rounded-full bg-slate-100 flex overflow-hidden border border-slate-200">
          <div 
            className="bg-emerald-500 h-full transition-all" 
            style={{ width: `${healthyPct}%` }} 
            title={`Healthy: ${healthyCount} (${healthyPct}%)`}
          />
          <div 
            className="bg-amber-500 h-full transition-all" 
            style={{ width: `${attentionPct}%` }} 
            title={`Attention: ${attentionCount} (${attentionPct}%)`}
          />
          <div 
            className="bg-rose-500 h-full transition-all" 
            style={{ width: `${criticalPct}%` }} 
            title={`Critical: ${criticalCount} (${criticalPct}%)`}
          />
        </div>

        <div className="mt-3 flex justify-between text-[11px] text-slate-400">
          <span>{healthyPct}% Optimal Operational Integrity</span>
          <span>{criticalPct}% Remedial Work Mandated</span>
        </div>
      </div>

      {/* Main Grid: Inspection Schedule (2/3) + Recent Activity (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Inspection Schedule Table */}
        <div className="lg:col-span-8 bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Inspection Schedule
              </h3>
              <p className="text-[11px] text-slate-400">Upcoming and statutory due dates</p>
            </div>

            <Link
              to="/inspections"
              className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1"
            >
              <span>View All Inspections</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th scope="col" className="px-5 py-2.5">Building</th>
                  <th scope="col" className="px-5 py-2.5">Inspection Type</th>
                  <th scope="col" className="px-5 py-2.5">Due Date</th>
                  <th scope="col" className="px-5 py-2.5">Status</th>
                  <th scope="col" className="px-5 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scheduledInspections.map((item) => (
                  <tr key={item.buildingId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{item.buildingName}</div>
                      <div className="font-mono text-[10px] text-blue-700">{item.buildingId}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {item.type}
                    </td>
                    <td className="px-5 py-3 font-mono text-slate-700 whitespace-nowrap">
                      {item.dueDate}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        item.status === 'Overdue'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : item.status === 'Due Soon'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <Link
                        to={`/building/${item.buildingId}`}
                        className="px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded transition-colors"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-4 bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Recent Activity
              </h3>
              <p className="text-[11px] text-slate-400">Real-time audit log</p>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          </div>

          <div className="space-y-3.5 text-xs">
            {activities.length === 0 ? (
              <div className="text-slate-400 text-center py-4 italic">No logged activity.</div>
            ) : (
              activities.map(act => {
                const Icon = getActivityIcon(act.type);
                return (
                  <div key={act.id} className="flex items-start gap-2.5 pb-2.5 border-b border-slate-100 last:border-0 last:pb-0">
                    <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-slate-600 shrink-0 mt-0.5">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="space-y-0.5 flex-1 min-w-0">
                      <div className="text-slate-900 font-medium leading-snug">
                        {act.description}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center justify-between">
                        <span>{act.actor}</span>
                        <span>{new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
