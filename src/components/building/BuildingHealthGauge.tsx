import React from 'react';
import { Activity, AlertTriangle, CheckCircle, Clock, ShieldAlert, AlertCircle } from 'lucide-react';
import { BuildingRecord } from '../../types/building';

interface BuildingHealthGaugeProps {
  building: BuildingRecord;
}

export const BuildingHealthGauge: React.FC<BuildingHealthGaugeProps> = ({ building }) => {
  const score = building.structuralHealthScore || 85;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let strokeColor = '#10b981'; // emerald
  let statusTextColor = 'text-emerald-700';
  let badgeBg = 'bg-emerald-50 text-emerald-800 border-emerald-200';

  if (score < 70 || building.status === 'Critical') {
    strokeColor = '#e11d48'; // rose
    statusTextColor = 'text-rose-700';
    badgeBg = 'bg-rose-50 text-rose-800 border-rose-200';
  } else if (score < 85 || building.status === 'Attention Required') {
    strokeColor = '#f59e0b'; // amber
    statusTextColor = 'text-amber-700';
    badgeBg = 'bg-amber-50 text-amber-800 border-amber-200';
  }

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
      {/* Title & Clear Disclaimer Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Building Health & Risk Overview
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              Prototype Assessment
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Simulated condition metric composite based on logged audit history and maintenance status
          </p>
        </div>
      </div>

      {/* Main Grid: Gauge on Left, Metrics on Right */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
        {/* Ring Gauge for Structural Health */}
        <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-lg border border-slate-200/80 md:col-span-1 text-center">
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                className="text-slate-200"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
              />
              {/* Animated Progress circle */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                stroke={strokeColor}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
              />
            </svg>
            {/* Center Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-2xl font-black font-mono tracking-tight ${statusTextColor}`}>
                {score}
              </span>
              <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                / 100
              </span>
            </div>
          </div>
          <div className="text-xs font-semibold text-slate-900 mt-2">
            Structural Health
          </div>
          <div className="text-[11px] text-slate-500">
            {score >= 85 ? 'Optimal Integrity' : score >= 70 ? 'Moderate Wear' : 'Action Mandated'}
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:col-span-3">
          {/* Card 1: Maintenance Status */}
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
              <span>Maintenance Status</span>
              <Activity className="w-4 h-4 text-slate-400" />
            </div>
            <div className="text-lg font-bold text-slate-900 mt-1">
              {building.maintenanceStatus || 'Good'}
            </div>
            <div className="mt-2 text-[11px] text-slate-500">
              {building.maintenance.length > 0
                ? `${building.maintenance.length} logged maintenance service(s)`
                : 'No pending active maintenance tickets'}
            </div>
          </div>

          {/* Card 2: Inspection Status */}
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
              <span>Inspection Status</span>
              <Clock className="w-4 h-4 text-slate-400" />
            </div>
            <div className={`text-lg font-bold mt-1 ${
              building.inspectionStatus === 'Overdue' 
                ? 'text-rose-700' 
                : building.inspectionStatus === 'Due Soon' 
                  ? 'text-amber-700' 
                  : 'text-slate-900'
            }`}>
              {building.inspectionStatus || 'Up to Date'}
            </div>
            <div className="mt-2 text-[11px] text-slate-500">
              Last audited: {building.lastInspection || 'N/A'}
            </div>
          </div>

          {/* Card 3: Overall Risk */}
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
              <span>Overall Risk Rating</span>
              <ShieldAlert className="w-4 h-4 text-slate-400" />
            </div>
            <div className="text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-xs border ${badgeBg}`}>
                {building.riskRating || 'Low'} Risk
              </span>
            </div>
            <div className="mt-2 text-[11px] text-slate-500">
              Based on age ({new Date().getFullYear() - building.constructionYear} yrs) & condition
            </div>
          </div>
        </div>
      </div>

      {/* Mandatory Prototype Assessment Notice */}
      <div className="mt-4 p-3 bg-slate-50 rounded border border-slate-200/80 text-[11px] text-slate-500 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-700">Prototype Assessment Disclaimer:</span> These composite scores and indicators are generated for platform demonstration and conceptual risk modeling. They do not constitute certified structural engineering validations or legal safety clearances.
        </div>
      </div>
    </div>
  );
};
