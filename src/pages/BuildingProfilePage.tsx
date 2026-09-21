import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  Layers, 
  Download, 
  Printer, 
  FileText, 
  Clock, 
  CheckCircle2, 
  ArrowLeft, 
  AlertCircle, 
  Share2, 
  Plus,
  Shield,
  FileCheck,
  Building,
  UserCheck,
  ExternalLink,
  Edit,
  RotateCcw
} from 'lucide-react';
import { storageService } from '../services/storage';
import { BuildingRecord, DigitalDocument } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';
import { LifecycleTimeline } from '../components/building/LifecycleTimeline';
import { BuildingHealthGauge } from '../components/building/BuildingHealthGauge';
import { InspectionTable } from '../components/building/InspectionTable';
import { MaintenanceList } from '../components/building/MaintenanceList';
import { QRCodeModal } from '../components/common/QRCodeModal';
import { DocumentViewerModal } from '../components/common/DocumentViewerModal';

export const BuildingProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [building, setBuilding] = useState<BuildingRecord | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DigitalDocument | null>(null);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);

  // Active section tab
  const [activeTab, setActiveTab] = useState<'overview' | 'lifecycle' | 'inspections' | 'maintenance' | 'documents'>('overview');

  const qrCanvasRef = useRef<SVGSVGElement | null>(null);

  const loadBuildingData = () => {
    if (!id) return;
    const found = storageService.getBuildingById(id);
    if (found) {
      setBuilding(found);
    } else {
      setBuilding(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadBuildingData();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <div className="text-sm font-medium text-slate-600">Retrieving digital infrastructure record...</div>
      </div>
    );
  }

  if (!building) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="p-4 bg-rose-50 text-rose-800 rounded-lg border border-rose-200 mb-6 inline-block">
          <AlertCircle className="w-10 h-10 mx-auto mb-2 text-rose-600" />
          <h2 className="text-lg font-bold">Building Record Not Found</h2>
          <p className="text-xs text-rose-700 mt-1">
            No active record found for identifier "{id}". It may have been archived or entered incorrectly.
          </p>
        </div>
        <div>
          <Link
            to="/buildings"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded hover:bg-blue-800"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Buildings Registry</span>
          </Link>
        </div>
      </div>
    );
  }

  const profileUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/building/${building.id}` 
    : `https://buildingdna.civic/building/${building.id}`;

  const currentAge = new Date().getFullYear() - building.constructionYear;

  const handleDownloadQR = () => {
    setIsQrModalOpen(true);
  };

  const handleOpenDoc = (doc: DigitalDocument) => {
    setSelectedDoc(doc);
    setIsDocModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Breadcrumb & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs no-print">
        <div className="flex items-center gap-2 text-slate-500">
          <Link to="/buildings" className="hover:text-slate-900 flex items-center gap-1 font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Registry</span>
          </Link>
          <span>/</span>
          <span className="font-mono text-slate-900 font-bold">{building.id}</span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/admin/building/${building.id}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition-colors"
          >
            <Edit className="w-3.5 h-3.5 text-slate-500" />
            <span>Edit in Admin</span>
          </Link>

          <button
            onClick={() => setIsQrModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white font-medium shadow-2xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Plaque</span>
          </button>
        </div>
      </div>

      {/* TOP HEADER SECTION: Digital Infrastructure Record Card */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left info column */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                {building.id}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-700 border border-slate-200">
                {building.type}
              </span>
              <StatusBadge status={building.status} size="md" />
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-50 px-2.5 py-1 rounded border border-slate-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Verified Municipal Record
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {building.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 mt-1">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{building.address}, {building.location}</span>
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
              {building.description}
            </p>

            {/* Quick Metadata Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-xs">
              <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Sanctioned Authority</span>
                <span className="font-medium text-slate-800 truncate block mt-0.5" title={building.owner}>
                  {building.owner}
                </span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Construction Year</span>
                <span className="font-mono font-medium text-slate-800 block mt-0.5">
                  {building.constructionYear} ({currentAge} years)
                </span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Storeys / Floors</span>
                <span className="font-medium text-slate-800 block mt-0.5">
                  G + {building.floors - 1} Floors
                </span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Last Statutory Audit</span>
                <span className="font-mono font-medium text-slate-800 block mt-0.5">
                  {building.lastInspection}
                </span>
              </div>
            </div>
          </div>

          {/* Right QR Code Action Box */}
          <div className="lg:col-span-4 bg-slate-50 rounded-lg border border-slate-200 p-5 flex flex-col items-center text-center">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Official QR Identity
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-2xs mb-3">
              <QRCodeSVG
                value={profileUrl}
                size={140}
                level="H"
                includeMargin={false}
              />
            </div>

            <div className="font-mono text-xs font-bold text-slate-900 mb-1">
              {building.id}
            </div>
            <p className="text-[11px] text-slate-500 max-w-[200px] mb-4">
              Direct digital route for mobile inspection access
            </p>

            <div className="flex items-center gap-2 w-full">
              <button
                onClick={handleDownloadQR}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded shadow-2xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download QR</span>
              </button>
              <button
                onClick={() => setIsQrModalOpen(true)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-2xs transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Plaque</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs for Profile Sections */}
      <div className="border-b border-slate-200 no-print">
        <nav className="flex space-x-6 text-xs font-medium">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-blue-700 text-blue-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Building Overview & Health
          </button>
          <button
            onClick={() => setActiveTab('lifecycle')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'lifecycle'
                ? 'border-blue-700 text-blue-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Lifecycle Timeline ({building.lifecycle.length})
          </button>
          <button
            onClick={() => setActiveTab('inspections')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'inspections'
                ? 'border-blue-700 text-blue-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Inspection History ({building.inspections.length})
          </button>
          <button
            onClick={() => setActiveTab('maintenance')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'maintenance'
                ? 'border-blue-700 text-blue-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Maintenance Log ({building.maintenance.length})
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'documents'
                ? 'border-blue-700 text-blue-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Digital Documents ({building.documents.length})
          </button>
        </nav>
      </div>

      {/* TAB CONTENT: Building Overview */}
      {(activeTab === 'overview' || activeTab === 'lifecycle') && (
        <section className="space-y-8">
          {/* Health Dashboard Gauge */}
          <BuildingHealthGauge building={building} />

          {/* Building Overview Key Stats Matrix (Section 8 from Prompt) */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 tracking-tight mb-4">
              Structural & Administrative Overview
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Construction Year</span>
                <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">{building.constructionYear}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Approval Year</span>
                <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">{building.approvalYear}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Completion Year</span>
                <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">{building.completionYear}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Last Renovation</span>
                <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">
                  {building.lastRenovation ? building.lastRenovation : 'Original Structure'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Building Age</span>
                <span className="font-bold text-slate-800 text-sm mt-0.5 block">{currentAge} Years</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Number of Floors</span>
                <span className="font-bold text-slate-800 text-sm mt-0.5 block">{building.floors} Storeys</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Last Inspection Date</span>
                <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">{building.lastInspection}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Current Status</span>
                <div className="mt-0.5">
                  <StatusBadge status={building.status} size="sm" />
                </div>
              </div>
            </div>
          </div>

          {/* Stepped Lifecycle Timeline */}
          <LifecycleTimeline events={building.lifecycle} currentStatus={building.status} />
        </section>
      )}

      {/* TAB CONTENT: Inspections */}
      {activeTab === 'inspections' && (
        <section className="space-y-6">
          <InspectionTable 
            building={building} 
            onInspectionAdded={loadBuildingData} 
            isAdmin={true} 
          />
        </section>
      )}

      {/* TAB CONTENT: Maintenance */}
      {activeTab === 'maintenance' && (
        <section className="space-y-6">
          <MaintenanceList 
            building={building} 
            onMaintenanceAdded={loadBuildingData} 
            isAdmin={true} 
          />
        </section>
      )}

      {/* TAB CONTENT: Digital Documents (Section 13 from Prompt) */}
      {activeTab === 'documents' && (
        <section className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-slate-100 gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Statutory Digital Documents
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Clearances, municipal architectural sanctions, certificates of occupancy, and audit files
              </p>
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              Total archived documents: {building.documents.length}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {building.documents.map((doc) => (
              <div
                key={doc.id}
                onClick={() => handleOpenDoc(doc)}
                className="cursor-pointer group p-4 rounded-lg border border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-slate-50 transition-all flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded bg-white border border-slate-200 flex items-center justify-center text-blue-700 shrink-0 group-hover:bg-blue-50 transition-colors">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                      {doc.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 font-mono">
                      Ref: {doc.referenceNumber} • {doc.fileSize}
                    </p>
                    <div className="text-[10px] text-slate-400">
                      Issued: {doc.issueDate} by {doc.issuingAuthority}
                    </div>
                  </div>
                </div>

                <span className="text-xs font-semibold text-blue-700 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  Inspect Specimen
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-slate-50 rounded border border-slate-200 text-xs text-slate-500 flex items-start gap-2.5">
            <Shield className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-700">Prototype Specimen Archive Notice:</span> Document records displayed are simulated civic certificates created for platform evaluation. In a production municipal deployment, files are digitally signed PDF/A standard records.
            </div>
          </div>
        </section>
      )}

      {/* QR Code & Verification Plaque Modal */}
      <QRCodeModal
        building={building}
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />

      {/* Document Specimen Viewer Modal */}
      <DocumentViewerModal
        document={selectedDoc}
        building={building}
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
      />
    </div>
  );
};
