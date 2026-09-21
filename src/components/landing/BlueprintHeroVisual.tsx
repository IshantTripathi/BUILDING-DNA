import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ShieldCheck, CheckCircle2, ArrowUpRight, Building2, MapPin, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export const BlueprintHeroVisual: React.FC = () => {
  return (
    <div className="relative w-full max-w-lg mx-auto">
      {/* Blueprint Grid Canvas Base */}
      <div className="relative bg-white rounded-lg border border-slate-300 shadow-sm overflow-hidden blueprint-grid p-6">
        {/* Top technical coordinates bar */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-4 text-[10px] font-mono text-slate-500">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-blue-600"></span>
            <span>ELEVATION A-A // SECTION 04</span>
          </div>
          <span>GRID: 28°40'N 77°25'E</span>
        </div>

        {/* Vector Architectural Blueprint Elevation */}
        <div className="relative h-44 w-full flex items-end justify-center pb-2 border-b border-dashed border-slate-300">
          <svg className="w-full h-full text-slate-400" viewBox="0 0 400 160" fill="none" stroke="currentColor">
            {/* Ground Line */}
            <line x1="10" y1="150" x2="390" y2="150" strokeWidth="2" stroke="#334155" />
            <line x1="20" y1="155" x2="30" y2="165" strokeWidth="1" stroke="#94a3b8" />
            <line x1="50" y1="155" x2="60" y2="165" strokeWidth="1" stroke="#94a3b8" />
            <line x1="80" y1="155" x2="90" y2="165" strokeWidth="1" stroke="#94a3b8" />
            <line x1="320" y1="155" x2="330" y2="165" strokeWidth="1" stroke="#94a3b8" />
            <line x1="350" y1="155" x2="360" y2="165" strokeWidth="1" stroke="#94a3b8" />

            {/* Central Building Structure */}
            <rect x="110" y="30" width="180" height="120" strokeWidth="1.5" stroke="#1e293b" fill="#f8fafc" />
            
            {/* Floor division lines */}
            <line x1="110" y1="70" x2="290" y2="70" strokeWidth="1" stroke="#64748b" strokeDasharray="3 2" />
            <line x1="110" y1="110" x2="290" y2="110" strokeWidth="1" stroke="#64748b" strokeDasharray="3 2" />

            {/* Architectural Entrance Portal */}
            <rect x="175" y="115" width="50" height="35" strokeWidth="1.5" stroke="#1d4ed8" fill="#eff6ff" />
            <line x1="200" y1="115" x2="200" y2="150" strokeWidth="1" stroke="#1d4ed8" />

            {/* Fenestration Grid (Windows) */}
            <rect x="125" y="42" width="25" height="18" strokeWidth="1" stroke="#475569" fill="#ffffff" />
            <rect x="165" y="42" width="25" height="18" strokeWidth="1" stroke="#475569" fill="#ffffff" />
            <rect x="210" y="42" width="25" height="18" strokeWidth="1" stroke="#475569" fill="#ffffff" />
            <rect x="250" y="42" width="25" height="18" strokeWidth="1" stroke="#475569" fill="#ffffff" />

            <rect x="125" y="82" width="25" height="18" strokeWidth="1" stroke="#475569" fill="#ffffff" />
            <rect x="165" y="82" width="25" height="18" strokeWidth="1" stroke="#475569" fill="#ffffff" />
            <rect x="210" y="82" width="25" height="18" strokeWidth="1" stroke="#475569" fill="#ffffff" />
            <rect x="250" y="82" width="25" height="18" strokeWidth="1" stroke="#475569" fill="#ffffff" />

            {/* Roof Parapet & Water Tank */}
            <rect x="170" y="15" width="60" height="15" strokeWidth="1.5" stroke="#1e293b" fill="#e2e8f0" />
            
            {/* Dimension Lines and Markers */}
            <line x1="90" y1="30" x2="90" y2="150" strokeWidth="1" stroke="#94a3b8" />
            <line x1="85" y1="30" x2="95" y2="30" strokeWidth="1" stroke="#94a3b8" />
            <line x1="85" y1="150" x2="95" y2="150" strokeWidth="1" stroke="#94a3b8" />
            <text x="55" y="95" fill="#64748b" fontSize="9" fontFamily="monospace">14.50 m</text>

            <line x1="110" y1="16" x2="290" y2="16" strokeWidth="1" stroke="#94a3b8" />
            <line x1="110" y1="12" x2="110" y2="20" strokeWidth="1" stroke="#94a3b8" />
            <line x1="290" y1="12" x2="290" y2="20" strokeWidth="1" stroke="#94a3b8" />
            <text x="180" y="12" fill="#64748b" fontSize="9" fontFamily="monospace">24.00 m</text>
          </svg>
        </div>

        {/* Digital Identity Card (Overlayed alongside the blueprint) */}
        <div className="mt-4 bg-white rounded border border-slate-200 p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  BLD-0001
                </span>
                <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  Verified Identity
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 leading-tight">
                Central Library & Civic Archive
              </h4>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                Ghaziabad, Uttar Pradesh
              </p>
            </div>

            {/* Live QR thumbnail */}
            <div className="p-1 bg-white border border-slate-200 rounded shrink-0">
              <QRCodeSVG
                value="https://buildingdna.civic/building/BLD-0001"
                size={56}
                level="M"
              />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 grid grid-cols-3 gap-2 text-[11px]">
            <div>
              <span className="text-slate-400 block text-[10px]">Built</span>
              <span className="font-semibold text-slate-800">1998</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Condition</span>
              <span className="font-semibold text-emerald-700">Good (92/100)</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Last Audit</span>
              <span className="font-semibold text-slate-800">Mar 2026</span>
            </div>
          </div>

          <Link
            to="/building/BLD-0001"
            className="mt-3 flex items-center justify-between px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50/70 hover:bg-blue-100 rounded border border-blue-200/80 transition-colors"
          >
            <span>Inspect Specimen Digital Record</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
