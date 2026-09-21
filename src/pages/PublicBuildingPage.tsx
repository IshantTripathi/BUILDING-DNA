import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  ShieldCheck, 
  QrCode, 
  FileText, 
  Clock,
  Printer,
  ExternalLink,
  Shield
} from 'lucide-react';
import { buildingService } from '../services/buildingService';
import type { BuildingRecord } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';

export const PublicBuildingPage: React.FC = () => {
  const { buildingId } = useParams<{ buildingId: string }>();
  const [building, setBuilding] = useState<BuildingRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (buildingId) {
      const found = buildingService.getById(buildingId);
      setBuilding(found || null);
    }
    setLoading(false);
  }, [buildingId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-xs text-slate-500 font-medium">Verifying digital building identity...</div>
      </div>
    );
  }

  if (!building) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-lg border border-slate-200 text-center max-w-md w-full shadow-xs">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h2 className="text-base font-bold text-slate-900">Record Not Found</h2>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            No public verification record found for ID "{buildingId}".
          </p>
          <Link to="/" className="text-xs font-semibold text-blue-700 hover:underline">
            Return to Public Directory
          </Link>
        </div>
      </div>
    );
  }

  const publicUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/p/${building.id}` 
    : `https://buildingdna.civic/p/${building.id}`;

  const currentAge = new Date().getFullYear() - building.constructionYear;
  const publicDocs = building.documents.filter(d => d.visibility === 'Public');

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Top Public Verification Bar */}
      <header className="bg-white border-b border-slate-200 py-4 px-6 sm:px-12 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-blue-700 text-white flex items-center justify-center font-bold text-sm">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-tight text-slate-900 block leading-tight">
              Building DNA
            </span>
            <span className="text-[10px] font-semibold text-emerald-700 block tracking-wider uppercase">
              Public Infrastructure Verification
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Print Plaque</span>
          </button>
          <Link
            to="/dashboard"
            className="text-xs text-blue-700 hover:underline font-semibold"
          >
            Inspector Console →
          </Link>
        </div>
      </header>

      {/* Main Verification Card */}
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Verification Banner */}
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-lg p-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <div className="font-bold text-emerald-950">
                Verified Civic Building Identity
              </div>
              <div className="text-emerald-800 text-[11px]">
                This digital identity record is actively maintained in the civic lifecycle registry.
              </div>
            </div>
          </div>
          <span className="font-mono text-xs font-bold text-emerald-900 bg-white px-2 py-0.5 rounded border border-emerald-200">
            {building.id}
          </span>
        </div>

        {/* Building Identity Block */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {building.id}
                </span>
                <span className="text-xs font-medium px-2 py-0.5 bg-slate-100 rounded text-slate-700">
                  {building.type}
                </span>
                <StatusBadge status={building.status} size="sm" />
              </div>

              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {building.name}
              </h1>

              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{building.address}, {building.location}</span>
              </p>

              <p className="text-xs text-slate-600 leading-relaxed pt-2">
                {building.description}
              </p>
            </div>

            {/* Public QR Plaque Card */}
            <div className="flex flex-col items-center text-center p-3 bg-slate-50 rounded-lg border border-slate-200 shrink-0">
              <div className="p-2 bg-white rounded border border-slate-200 mb-2">
                <QRCodeSVG
                  value={publicUrl}
                  size={120}
                  level="H"
                />
              </div>
              <span className="font-mono text-[11px] font-bold text-slate-800">{building.id}</span>
              <span className="text-[10px] text-slate-400">Scan to verify</span>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-slate-100 text-xs">
            <div className="p-3 bg-slate-50 rounded border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Year Built</span>
              <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">{building.constructionYear} ({currentAge} yrs)</span>
            </div>
            <div className="p-3 bg-slate-50 rounded border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Floors</span>
              <span className="font-semibold text-slate-800 text-sm mt-0.5 block">G + {building.floors - 1} Floors</span>
            </div>
            <div className="p-3 bg-slate-50 rounded border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Latest Audit</span>
              <span className="font-mono font-semibold text-slate-800 text-sm mt-0.5 block">{building.lastInspection}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Recorded Condition</span>
              <span className="font-semibold text-slate-800 text-sm mt-0.5 block">{building.condition}</span>
            </div>
          </div>
        </div>

        {/* Public Timeline Section */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Verified Lifecycle History
            </h2>
            <span className="text-[11px] text-slate-400">{building.lifecycle.length} recorded events</span>
          </div>

          <div className="relative pl-6 border-l-2 border-slate-200 space-y-4 ml-2 text-xs">
            {building.lifecycle.map((evt, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-[31px] top-0.5 w-3.5 h-3.5 rounded-full bg-white border-2 border-blue-600" />
                <div className="p-3 bg-slate-50 rounded border border-slate-100 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-900">{evt.year}</span>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">{evt.phase}</span>
                  </div>
                  <div className="font-bold text-slate-800 text-xs">{evt.event}</div>
                  <div className="text-slate-600 text-[11px] leading-relaxed">{evt.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Public Documents */}
        {publicDocs.length > 0 && (
          <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-3">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
              Publicly Disclosed Documents
            </h2>
            <div className="space-y-2 text-xs">
              {publicDocs.map(doc => (
                <div key={doc.id} className="p-3 bg-slate-50 rounded border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-blue-700 shrink-0" />
                    <div>
                      <div className="font-semibold text-slate-900">{doc.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {doc.type} • Ref: {doc.referenceNumber} • Issued: {doc.issueDate}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Verified Public
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quiet Prototype Notice */}
        <div className="p-4 bg-slate-100/70 rounded border border-slate-200 text-center text-xs text-slate-500">
          Building DNA is a digital building lifecycle and inspection management platform. Data shown in Demo Mode is fictional.
        </div>
      </main>
    </div>
  );
};
