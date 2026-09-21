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
  Activity as ActivityIcon,
  UserCheck,
  ClipboardCheck,
  ShieldAlert,
  ExternalLink
} from 'lucide-react';
import { 
  buildingRepository, 
  noticeRepository, 
  activityRepository, 
  assignmentRepository, 
  sensorRepository 
} from '../repositories';
import { useAuth } from '../auth';
import type { BuildingRecord, ActivityItem, SensorSession } from '../types/building';
import type { NoticeRecord } from '../types/notice';
import type { AssignmentRecord } from '../repositories/types';
import { StatusBadge } from '../components/common/StatusBadge';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [notices, setNotices] = useState<NoticeRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [recentSessions, setRecentSessions] = useState<SensorSession[]>([]);

  const isInspector = user?.role === 'Inspector';

  useEffect(() => {
    const list = buildingRepository.getAll();
    setBuildings(list);
    
    // Evaluate automatic compliance triggers
    noticeRepository.evaluatePortfolio(list);
    
    setNotices(noticeRepository.getAll());
    setActivities(activityRepository.getRecent(8));
    setRecentSessions(sensorRepository.getAllSessions().slice(0, 4));

    if (user) {
      setAssignments(assignmentRepository.getByInspector(user.fullName));
    } else {
      setAssignments(assignmentRepository.getAll());
    }
  }, [user]);

  const openNotices = notices.filter(n => n.status !== 'Resolved');
  const criticalNotices = openNotices.filter(n => n.severity === 'Critical');
  const attentionNotices = openNotices.filter(n => n.severity === 'Attention');

  // KPI calculations
  const totalBuildings = buildings.length;
  const inspectionsDue = buildings.filter(b => b.inspectionStatus === 'Due Soon' || b.inspectionStatus === 'Overdue');
  const maintenanceDue = buildings.filter(b => b.maintenanceStatus === 'Needs Attention' || b.maintenance.some(m => m.status === 'In Progress' || m.status === 'Scheduled'));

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
      case 'notice_generated': return AlertTriangle;
      case 'notice_resolved': return CheckCircle2;
      default: return ActivityIcon;
    }
  };

  return (
    <div className="space-y-6">
      {/* =================================================================== */}
      {/* ATTENTION REQUIRED COMPLIANCE BANNER                                */}
      {/* =================================================================== */}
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
                {openNotices.length} open {openNotices.length === 1 ? 'compliance notice' : 'compliance notices'} ({criticalNotices.length} critical, {attentionNotices.length} attention)
              </p>
            </div>
          </div>
          <Link
            to="/notices"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 bg-amber-800 hover:bg-amber-900 text-white rounded text-xs font-semibold shadow-2xs transition-colors shrink-0"
          >
            <span>View all notices</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* =================================================================== */}
      {/* PAGE HEADER                                                         */}
      {/* =================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {isInspector ? 'Inspector Workspace' : 'Overview'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isInspector 
              ? `Operational field console for Er. ${user?.fullName || 'Inspector'}. Manage assigned audits, sensor telemetry, and directives.` 
              : 'Building portfolio status, statutory compliance, and recent operational activity.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/buildings"
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded shadow-2xs transition-colors"
          >
            Asset Registry
          </Link>
          <Link
            to="/buildings/new"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Building</span>
          </Link>
        </div>
      </div>

      {/* =================================================================== */}
      {/* CONDITIONAL CONTENT: INSPECTOR WORKSPACE VS ADMIN PORTFOLIO        */}
      {/* =================================================================== */}
      {isInspector ? (
        /* INSPECTOR FOCUSED VIEW */
        <div className="space-y-6">
          {/* Inspector KPI row */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">My Active Tasks</span>
              <div className="text-2xl font-bold text-slate-900 mt-1">{assignments.filter(a => a.status !== 'Completed').length}</div>
              <span className="text-[10px] text-slate-400">Assigned directives</span>
            </div>
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Inspections Due</span>
              <div className="text-2xl font-bold text-amber-700 mt-1">{inspectionsDue.length}</div>
              <span className="text-[10px] text-slate-400">Scheduled audits</span>
            </div>
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Recent Node Runs</span>
              <div className="text-2xl font-bold text-blue-700 mt-1">{recentSessions.length}</div>
              <span className="text-[10px] text-slate-400">PIN-001 Spot telemetry</span>
            </div>
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Critical Alerts</span>
              <div className="text-2xl font-bold text-rose-700 mt-1">{criticalNotices.length}</div>
              <span className="text-[10px] text-slate-400">Requires urgent review</span>
            </div>
          </div>

          {/* Assigned Directives & Tasks */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-blue-700" />
                <h3 className="text-sm font-bold text-slate-900">My Assigned Directives & Notices</h3>
              </div>
              <Link to="/notices" className="text-xs font-semibold text-blue-700 hover:underline">
                All Notices →
              </Link>
            </div>

            {assignments.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2">No active assignments assigned to your profile.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-y border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Building</th>
                      <th className="py-2.5 px-3">Directive / Scope</th>
                      <th className="py-2.5 px-3">Due Date</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {assignments.map(asg => (
                      <tr key={asg.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          <Link to={`/building/${asg.buildingId}`} className="hover:underline text-blue-700">
                            {asg.buildingName || asg.buildingId}
                          </Link>
                          <span className="block font-mono text-[10px] text-slate-400">{asg.buildingId}</span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 max-w-xs truncate">
                          {asg.notes || 'Structural & safety compliance follow-up'}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">{asg.dueDate}</td>
                        <td className="py-2.5 px-3">
                          <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                            asg.status === 'Completed' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                          }`}>
                            {asg.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <Link
                            to={`/building/${asg.buildingId}`}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
                          >
                            <span>Inspect</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Upcoming Audits & Recent PIN Sessions side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Upcoming Audits */}
            <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-blue-700" />
                  <h3 className="text-sm font-bold text-slate-900">Upcoming Audits Requiring Action</h3>
                </div>
                <Link to="/inspections" className="text-xs font-semibold text-blue-700 hover:underline">
                  View Log →
                </Link>
              </div>

              <div className="divide-y divide-slate-100">
                {scheduledInspections.slice(0, 4).map(item => (
                  <div key={item.buildingId} className="py-2.5 flex items-center justify-between">
                    <div>
                      <Link to={`/building/${item.buildingId}`} className="font-semibold text-xs text-slate-900 hover:underline">
                        {item.buildingName}
                      </Link>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {item.type} • Due: {item.dueDate}
                      </div>
                    </div>
                    <StatusBadge status={item.status} type="inspection" />
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Portable Node Sessions */}
            <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-blue-700" />
                  <h3 className="text-sm font-bold text-slate-900">Recent Portable Node Sessions (PIN-001)</h3>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">Demo Sensor Calibrated</span>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                {recentSessions.map(session => (
                  <div key={session.sessionId} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">{session.buildingName || session.buildingId}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Vib: {session.summary.maxVibration} mm/s² • Tilt: {session.summary.avgTilt}° • {session.durationMinutes} min
                      </div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                      session.thresholdsOk ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                    }`}>
                      {session.thresholdsOk ? 'Within Thresholds' : 'Threshold Exceeded'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* PORTFOLIO-FOCUSED VIEW (ADMIN & MANAGER) */
        <div className="space-y-6">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Total Buildings</span>
                <div className="text-2xl font-bold text-slate-900 mt-1">{totalBuildings}</div>
                <span className="text-[10px] text-slate-400">Registered assets</span>
              </div>
              <div className="w-10 h-10 rounded bg-blue-50 text-blue-700 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Open Notices</span>
                <div className="text-2xl font-bold text-amber-700 mt-1">{openNotices.length}</div>
                <span className="text-[10px] text-slate-400">Compliance items</span>
              </div>
              <div className="w-10 h-10 rounded bg-amber-50 text-amber-700 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Inspections Due</span>
                <div className="text-2xl font-bold text-slate-900 mt-1">{inspectionsDue.length}</div>
                <span className="text-[10px] text-slate-400">Audits pending</span>
              </div>
              <div className="w-10 h-10 rounded bg-slate-50 text-slate-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Maintenance Due</span>
                <div className="text-2xl font-bold text-slate-900 mt-1">{maintenanceDue.length}</div>
                <span className="text-[10px] text-slate-400">Active work orders</span>
              </div>
              <div className="w-10 h-10 rounded bg-slate-50 text-slate-700 flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Portfolio Condition & Critical Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Condition Chart Card */}
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Portfolio Condition</h3>
                <span className="text-[11px] text-slate-400 font-mono">{totalBuildings} Total</span>
              </div>

              {/* Stacked Progress Bar */}
              <div className="space-y-1.5">
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  <div style={{ width: `${healthyPct}%` }} className="bg-emerald-600 h-full" title={`Healthy: ${healthyPct}%`} />
                  <div style={{ width: `${attentionPct}%` }} className="bg-amber-500 h-full" title={`Attention: ${attentionPct}%`} />
                  <div style={{ width: `${criticalPct}%` }} className="bg-rose-600 h-full" title={`Critical: ${criticalPct}%`} />
                </div>
                <div className="flex justify-between text-[11px] text-slate-500 pt-1 font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
                    Healthy ({healthyCount})
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                    Attention ({attentionCount})
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-600 inline-block" />
                    Critical ({criticalCount})
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed font-normal">
                {criticalCount > 0 
                  ? `${criticalCount} asset requires urgent structural intervention. Municipal notices dispatched.`
                  : 'Portfolio structural condition is stable across surveyed facilities.'}
              </div>
            </div>

            {/* Inspection Schedule Table */}
            <div className="lg:col-span-2 bg-white p-5 rounded-lg border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Upcoming Inspection Schedule</h3>
                <Link to="/inspections" className="text-xs font-semibold text-blue-700 hover:underline">
                  View Full Schedule →
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-y border-slate-200">
                    <tr>
                      <th className="py-2 px-3">Building</th>
                      <th className="py-2 px-3">Audit Scope</th>
                      <th className="py-2 px-3">Due Date</th>
                      <th className="py-2 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scheduledInspections.map(item => (
                      <tr key={item.buildingId} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-medium text-slate-900">
                          <Link to={`/building/${item.buildingId}`} className="hover:underline text-blue-700 font-semibold">
                            {item.buildingName}
                          </Link>
                          <span className="block font-mono text-[10px] text-slate-400">{item.buildingId}</span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{item.type}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">{item.dueDate}</td>
                        <td className="py-2.5 px-3 text-right">
                          <StatusBadge status={item.status} type="inspection" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* AUDIT LOG / RECENT ACTIVITY FEED                                    */}
      {/* =================================================================== */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ActivityIcon className="w-4 h-4 text-blue-700" />
            <h3 className="text-sm font-bold text-slate-900">Recent Operational Activity</h3>
          </div>
          <span className="text-[11px] text-slate-400">Civic Audit Trail</span>
        </div>

        <div className="divide-y divide-slate-100">
          {activities.map(act => {
            const Icon = getActivityIcon(act.type);
            return (
              <div key={act.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded bg-slate-100 text-slate-700 shrink-0 mt-0.5">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">
                      {act.description}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>{act.buildingName}</span>
                      <span>•</span>
                      <span className="font-medium text-slate-700">By {act.actor}</span>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 whitespace-nowrap font-mono shrink-0">
                  {new Date(act.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
