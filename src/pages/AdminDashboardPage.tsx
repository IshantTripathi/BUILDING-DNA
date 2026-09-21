import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  AlertTriangle, 
  ClipboardCheck, 
  Wrench, 
  Plus, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  ShieldAlert,
  FileSpreadsheet,
  RotateCcw,
  ExternalLink,
  Download
} from 'lucide-react';
import { storageService } from '../services/storage';
import { BuildingRecord } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';

export const AdminDashboardPage: React.FC = () => {
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);

  useEffect(() => {
    setBuildings(storageService.getBuildings());
  }, []);

  // Top Statistics
  const totalBuildings = buildings.length;
  
  const inspectionsDue = buildings.filter(b => 
    b.inspectionStatus === 'Due Soon' || b.inspectionStatus === 'Overdue'
  );

  const maintenanceRequired = buildings.filter(b => 
    b.maintenanceStatus === 'Needs Attention' || b.maintenance.some(m => m.status === 'In Progress' || m.status === 'Scheduled')
  );

  const buildingsNeedingAttention = buildings.filter(b => 
    b.status === 'Attention Required' || b.status === 'Critical'
  );

  const handleExport = () => {
    const jsonStr = storageService.exportRegistryJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `building-dna-registry-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 uppercase">
              Municipal Console
            </span>
            <span className="text-xs text-slate-500">Registry Version 1.0</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Building Infrastructure Administration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Monitor compliance alerts, schedule audits, manage digital identity issuance, and inspect records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-2xs transition-colors"
            title="Download full registry JSON data"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Registry Data</span>
          </button>

          <Link
            to="/admin/add-building"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Register New Building</span>
          </Link>
        </div>
      </div>

      {/* 4 TOP STATISTIC KPI CARDS (Section 15 from Prompt) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Buildings */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Total Registered Buildings</span>
            <Building2 className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black font-mono text-slate-900 mt-1">
            {totalBuildings}
          </div>
          <div className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>All nodes actively tracking lifecycle</span>
          </div>
        </div>

        {/* Inspections Due */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Inspections Due / Overdue</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-600 mt-1">
            {inspectionsDue.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-2">
            Requires statutory engineer audit
          </div>
        </div>

        {/* Maintenance Required */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Maintenance Required</span>
            <Wrench className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black font-mono text-slate-900 mt-1">
            {maintenanceRequired.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-2">
            Active repairs or flagged systems
          </div>
        </div>

        {/* Buildings Needing Attention */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Buildings Needing Attention</span>
            <ShieldAlert className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black font-mono text-rose-600 mt-1">
            {buildingsNeedingAttention.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-2">
            Critical or attention required ratings
          </div>
        </div>
      </div>

      {/* TWO ACTION ALERT SECTIONS: Inspection Alerts & Maintenance Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inspection Alerts Box */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Inspection Alerts & Overdue Audits
                </h3>
              </div>
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                {inspectionsDue.length} Action(s)
              </span>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Properties overdue for municipal structural audit or due within 60 days
            </p>

            <div className="space-y-3">
              {inspectionsDue.length === 0 ? (
                <div className="text-xs text-slate-400 italic py-4 text-center">
                  All property inspections are currently up to date.
                </div>
              ) : (
                inspectionsDue.map(b => (
                  <div key={b.id} className="p-3 bg-slate-50 rounded border border-slate-200 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-700">{b.id}</span>
                        <span className="font-bold text-slate-900">{b.name}</span>
                      </div>
                      <div className="text-slate-500 text-[11px] mt-0.5">
                        Status: <span className="font-semibold text-rose-700">{b.inspectionStatus}</span> • Last audit: {b.lastInspection}
                      </div>
                    </div>
                    <Link
                      to={`/building/${b.id}`}
                      className="px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded shrink-0"
                    >
                      Audit Record
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Maintenance Alerts Box */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Maintenance Alerts & Active Tickets
                </h3>
              </div>
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                {maintenanceRequired.length} Property(s)
              </span>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Properties with open structural, MEP, or fire safety maintenance notices
            </p>

            <div className="space-y-3">
              {maintenanceRequired.length === 0 ? (
                <div className="text-xs text-slate-400 italic py-4 text-center">
                  No pending maintenance tickets flagged.
                </div>
              ) : (
                maintenanceRequired.map(b => (
                  <div key={b.id} className="p-3 bg-slate-50 rounded border border-slate-200 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-700">{b.id}</span>
                        <span className="font-bold text-slate-900">{b.name}</span>
                      </div>
                      <div className="text-slate-500 text-[11px] mt-0.5">
                        Health Score: <span className="font-mono font-bold text-slate-800">{b.structuralHealthScore}/100</span> • Maintenance: <span className="font-semibold text-amber-700">{b.maintenanceStatus}</span>
                      </div>
                    </div>
                    <Link
                      to={`/building/${b.id}`}
                      className="px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded shrink-0"
                    >
                      View Log
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RECENT BUILDINGS TABLE (Section 15 from Prompt) */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Registered Building Catalog
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Comprehensive list of active properties with digital identity certificates
            </p>
          </div>
          <Link
            to="/buildings"
            className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1"
          >
            <span>Public Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th scope="col" className="px-6 py-3">Building ID</th>
                <th scope="col" className="px-6 py-3">Name</th>
                <th scope="col" className="px-6 py-3">Location</th>
                <th scope="col" className="px-6 py-3">Year</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3">Last Inspection</th>
                <th scope="col" className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {buildings.map((building) => (
                <tr key={building.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {building.id}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-900">
                    <Link to={`/building/${building.id}`} className="hover:text-blue-700">
                      {building.name}
                    </Link>
                    <div className="text-[11px] text-slate-400 font-normal mt-0.5">
                      {building.type} • {building.floors} floors
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 max-w-xs truncate">
                    {building.location}
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-700">
                    {building.constructionYear}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={building.status} size="sm" />
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-700 whitespace-nowrap">
                    {building.lastInspection}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                    <Link
                      to={`/admin/building/${building.id}`}
                      className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded transition-colors inline-block"
                    >
                      Manage
                    </Link>
                    <Link
                      to={`/building/${building.id}`}
                      className="px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded transition-colors inline-block"
                    >
                      Profile
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
