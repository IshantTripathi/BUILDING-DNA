import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  Layers, 
  QrCode, 
  Printer, 
  ClipboardCheck, 
  Wrench, 
  FileText, 
  Radio, 
  BarChart3, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ShieldCheck, 
  ExternalLink,
  Edit,
  Activity,
  Plus
} from 'lucide-react';
import { buildingService } from '../services/buildingService';
import { sensorService } from '../services/sensorService';
import type { BuildingRecord, SensorSession, DigitalDocument } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';
import { QRCodeModal } from '../components/common/QRCodeModal';
import { AddInspectionModal } from '../components/building/AddInspectionModal';
import { AddMaintenanceModal } from '../components/building/AddMaintenanceModal';
import { SensorNodeWidget } from '../components/building/SensorNodeWidget';
import { SensorCharts } from '../components/sensor/SensorCharts';
import { DocumentViewerModal } from '../components/common/DocumentViewerModal';
import { noticeService } from '../services/noticeService';
import { BuildingProfileSkeleton } from '../components/common/Skeletons';
import { ErrorDisplay } from '../components/common/ErrorDisplay';

export const BuildingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [building, setBuilding] = useState<BuildingRecord | null>(null);
  const [loading, setLoading] = useState(true);

  // Active tab state
  const tabParam = searchParams.get('tab') as string | null;
  const validTabs = ['overview', 'lifecycle', 'inspections', 'maintenance', 'documents', 'sensors', 'reports'];
  const initialTab = tabParam && validTabs.includes(tabParam) ? tabParam : 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Modals state
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isInspectionModalOpen, setIsInspectionModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [isSensorNodeOpen, setIsSensorNodeOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DigitalDocument | null>(null);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);

  // Quick edit mode
  const [isEditing, setIsEditing] = useState(false);
  const [editOwner, setEditOwner] = useState('');
  const [editStatus, setEditStatus] = useState<BuildingRecord['status']>('Good');
  const [editCondition, setEditCondition] = useState<BuildingRecord['condition']>('Good');
  const [editDescription, setEditDescription] = useState('');

  const loadBuilding = () => {
    if (!id) return;
    const found = buildingService.getById(id);
    if (found) {
      setBuilding(found);
      setEditOwner(found.owner);
      setEditStatus(found.status);
      setEditCondition(found.condition);
      setEditDescription(found.description);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadBuilding();
  }, [id]);

  useEffect(() => {
    if (tabParam && validTabs.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!building) return;
    buildingService.update(building.id, {
      owner: editOwner.trim(),
      status: editStatus,
      condition: editCondition,
      description: editDescription.trim()
    });
    setIsEditing(false);
    loadBuilding();
  };

  if (loading) {
    return <BuildingProfileSkeleton />;
  }

  if (!building) {
    return (
      <ErrorDisplay
        title="Building Record Not Found"
        message={`No registered property found with identifier "${id}". Please verify the Building ID or consult the municipal registry.`}
        backToUrl="/buildings"
        backToLabel="Return to Buildings Directory"
      />
    );
  }

  const currentAge = new Date().getFullYear() - building.constructionYear;
  const buildingSessions = sensorService.getSessionsForBuilding(building.id);
  const buildingNotices = noticeService.getByBuildingId(building.id).filter(n => n.status !== 'Resolved');

  return (
    <div className="space-y-6">
      {/* Top Header Card: Product Infrastructure Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {building.id}
              </span>
              <span className="text-xs text-slate-600 font-medium px-2 py-0.5 bg-slate-100 rounded">
                {building.type}
              </span>
              <StatusBadge status={building.status} size="sm" />
              <Link
                to={`/p/${building.id}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-blue-700 ml-2"
                title="Open clean public verification record"
              >
                <span>Public Verification View</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {building.name}
            </h1>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{building.address}, {building.location}</span>
            </p>
          </div>

          {/* Action Buttons: Edit | QR Code | Add Inspection | Add Maintenance */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-xs"
            >
              <Edit className="w-3.5 h-3.5 text-slate-500" />
              <span>{isEditing ? 'Cancel Edit' : 'Edit'}</span>
            </button>

            <button
              onClick={() => setIsQrModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-xs"
            >
              <QrCode className="w-3.5 h-3.5 text-blue-700" />
              <span>QR Code</span>
            </button>

            <button
              onClick={() => setIsInspectionModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Add Inspection</span>
            </button>

            <button
              onClick={() => setIsMaintenanceModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded"
            >
              <Wrench className="w-3.5 h-3.5 text-slate-500" />
              <span>Add Maintenance</span>
            </button>
          </div>
        </div>

        {/* Inline Edit Form if toggled */}
        {isEditing && (
          <form onSubmit={handleSaveEdit} className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Owner / Authority</label>
              <input
                type="text"
                value={editOwner}
                onChange={e => setEditOwner(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Overall Status</label>
              <select
                value={editStatus}
                onChange={e => setEditStatus(e.target.value as any)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
              >
                <option value="Good">Good</option>
                <option value="Attention Required">Attention Required</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Condition</label>
              <select
                value={editCondition}
                onChange={e => setEditCondition(e.target.value as any)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
              >
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Poor">Poor</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div className="sm:col-span-4">
              <label className="block font-medium text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={editDescription}
                onChange={e => setEditDescription(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
              />
            </div>
            <div className="sm:col-span-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1 text-slate-600 hover:bg-slate-100 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1 font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs"
              >
                Save Record Changes
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Tabs Navigation Bar (Section 10 from Prompt) */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-6 text-xs font-medium overflow-x-auto">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'lifecycle', label: `Lifecycle (${building.lifecycle.length})` },
            { key: 'inspections', label: `Inspections (${building.inspections.length})` },
            { key: 'maintenance', label: `Maintenance (${building.maintenance.length})` },
            { key: 'documents', label: `Documents (${building.documents.length})` },
            { key: 'sensors', label: `Sensor Data (${buildingSessions.length})` },
            { key: 'reports', label: 'Reports' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-700 text-blue-700 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Open Notices Card (Section 25) */}
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-slate-500" />
                <span>Open Notices</span>
              </h3>
              {buildingNotices.length > 0 && (
                <Link to="/notices" className="text-[11px] font-semibold text-blue-700 hover:underline">
                  View in Notice Center →
                </Link>
              )}
            </div>

              {buildingNotices.length === 0 ? (
                <div className="p-3 bg-slate-50 rounded border border-slate-100 text-slate-600 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>No open notices</span>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded overflow-hidden">
                  {buildingNotices.map(n => (
                    <div key={n.id} className="p-3 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase ${
                          n.severity === 'Critical' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {n.severity}
                        </span>
                        <span className="font-semibold text-slate-900">{n.title}</span>
                        <span className="text-slate-400 text-[11px] hidden sm:inline">— {n.description}</span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[11px] font-mono text-slate-400">
                          {new Date(n.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        </span>
                        <Link to="/notices" className="text-[11px] font-semibold text-blue-700 hover:underline">
                          Review
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* General Specifications Table */}
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                Building Specifications
              </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Building ID</span>
                <span className="font-mono font-bold text-slate-800 block mt-0.5">{building.id}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Building Type</span>
                <span className="font-medium text-slate-800 block mt-0.5">{building.type}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Year Built</span>
                <span className="font-mono font-bold text-slate-800 block mt-0.5">{building.constructionYear} ({currentAge} yrs)</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Number of Floors</span>
                <span className="font-medium text-slate-800 block mt-0.5">G + {building.floors - 1} Storeys</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Sanctioning Authority</span>
                <span className="font-medium text-slate-800 block mt-0.5 truncate">{building.owner}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Last Inspection</span>
                <span className="font-mono font-medium text-slate-800 block mt-0.5">{building.lastInspection}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Last Maintenance</span>
                <span className="font-mono font-medium text-slate-800 block mt-0.5">{building.lastMaintenance || 'None logged'}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Current Status</span>
                <div className="mt-0.5">
                  <StatusBadge status={building.status} size="sm" />
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-800 block mb-1">Structural & Functional Description:</span>
              {building.description}
            </div>
          </div>

          {/* Compact Current Condition (Section 11 from Prompt) */}
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Current Condition & Indicators
                </h3>
                <p className="text-[11px] text-slate-400">
                  Latest recorded condition and prototype assessment
                </p>
              </div>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                Prototype Assessment
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-[11px] text-slate-500 font-medium">Structural Indicator</div>
                <div className="text-lg font-bold font-mono text-slate-900 mt-1">
                  {building.structuralHealthScore}/100
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">Composite audit score</div>
              </div>

              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-[11px] text-slate-500 font-medium">Maintenance Indicator</div>
                <div className="text-lg font-bold text-slate-900 mt-1">
                  {building.maintenanceStatus}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{building.maintenance.length} historical tickets</div>
              </div>

              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <div className="text-[11px] text-slate-500 font-medium">Inspection Status</div>
                <div className={`text-lg font-bold mt-1 ${building.inspectionStatus === 'Overdue' ? 'text-rose-600' : 'text-slate-900'}`}>
                  {building.inspectionStatus}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">Statutory audit schedule</div>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 flex items-start gap-1.5 pt-1">
              <AlertCircle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>Note: Indicator metrics reflect the latest logged field audits and do not represent scientifically certified structural failure prediction models.</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIFECYCLE TIMELINE (Section 12 from Prompt) */}
      {activeTab === 'lifecycle' && (
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Building Lifecycle Timeline
              </h3>
              <p className="text-[11px] text-slate-400">
                Chronological sequence from construction approval to active operational condition
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500">
              {building.lifecycle.length} recorded events
            </span>
          </div>

          <div className="relative pl-6 border-l-2 border-slate-200 space-y-6 ml-2 text-xs">
            {building.lifecycle.map((evt, idx) => (
              <div key={evt.id || idx} className="relative group">
                {/* Node marker */}
                <div className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-white border-2 border-slate-400 group-hover:border-blue-600 transition-colors" />

                <div className="bg-slate-50 p-3 rounded border border-slate-200 hover:border-slate-300 transition-colors space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-800 bg-white px-1.5 py-0.5 rounded border border-slate-200 text-[11px]">
                        {evt.year}
                      </span>
                      <span className="font-semibold text-slate-900 text-xs">
                        {evt.event}
                      </span>
                    </div>
                    {evt.referenceDoc && (
                      <span className="font-mono text-[10px] text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-100">
                        {evt.referenceDoc}
                      </span>
                    )}
                  </div>

                  <p className="text-slate-600 text-xs leading-relaxed">
                    {evt.description}
                  </p>

                  {evt.inspectorOrAuthority && (
                    <div className="text-[10px] text-slate-400 pt-1">
                      Recorded by: {evt.inspectorOrAuthority}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: INSPECTIONS */}
      {activeTab === 'inspections' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Inspection & Structural Audit Records
              </h3>
              <p className="text-[11px] text-slate-400">Complete historical record of engineering evaluations</p>
            </div>
            <button
              onClick={() => setIsInspectionModalOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Inspection</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th scope="col" className="px-5 py-2.5">Date</th>
                  <th scope="col" className="px-4 py-2.5">Audit Type</th>
                  <th scope="col" className="px-4 py-2.5">Inspector</th>
                  <th scope="col" className="px-4 py-2.5">Result</th>
                  <th scope="col" className="px-5 py-2.5">Observations & Action</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {building.inspections.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-400 italic">
                      No inspections logged for this building yet.
                    </td>
                  </tr>
                ) : (
                  building.inspections.map(i => (
                    <tr key={i.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3 whitespace-nowrap font-mono font-medium text-slate-800">
                        {i.date}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {i.type}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {i.inspector}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={i.result} size="sm" />
                      </td>
                      <td className="px-5 py-3 text-slate-700 max-w-sm">
                        <div>{i.observations}</div>
                        {i.actionRequired && i.actionRequired !== 'None' && (
                          <div className="text-[10px] text-amber-700 mt-0.5">
                            Action: {i.actionRequired}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <Link
                          to={`/inspections/${i.id}`}
                          className="text-blue-700 hover:text-blue-900 font-semibold text-[11px]"
                        >
                          View Report →
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: MAINTENANCE */}
      {activeTab === 'maintenance' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Maintenance History & Work Orders
              </h3>
              <p className="text-[11px] text-slate-400">Preventive servicing, structural rehabilitation, and costs</p>
            </div>
            <button
              onClick={() => setIsMaintenanceModalOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Maintenance</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th scope="col" className="px-5 py-2.5">Date</th>
                  <th scope="col" className="px-4 py-2.5">Category</th>
                  <th scope="col" className="px-5 py-2.5">Work Performed</th>
                  <th scope="col" className="px-4 py-2.5">Contractor</th>
                  <th scope="col" className="px-4 py-2.5">Cost</th>
                  <th scope="col" className="px-4 py-2.5">Status</th>
                  <th scope="col" className="px-4 py-2.5">Next Check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {building.maintenance.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-slate-400 italic">
                      No maintenance entries recorded.
                    </td>
                  </tr>
                ) : (
                  building.maintenance.map(m => (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3 font-mono text-slate-800 whitespace-nowrap">
                        {m.date}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {m.category}
                      </td>
                      <td className="px-5 py-3 text-slate-700 max-w-sm">
                        {m.description}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {m.contractor || 'Internal Facilities'}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-900 whitespace-nowrap">
                        {m.cost > 0 ? `₹${m.cost.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={m.status} size="sm" />
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-500 whitespace-nowrap">
                        {m.nextCheckDate}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: DOCUMENTS */}
      {activeTab === 'documents' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Digital Documents Archive
              </h3>
              <p className="text-[11px] text-slate-400">Official architectural approvals, occupancy certificates, and reports</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {building.documents.map(doc => (
              <div 
                key={doc.id}
                onClick={() => { setSelectedDoc(doc); setIsDocModalOpen(true); }}
                className="cursor-pointer p-3.5 bg-slate-50 hover:bg-slate-100/70 rounded border border-slate-200 flex items-start justify-between gap-3 text-xs transition-colors"
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded bg-white border border-slate-200 flex items-center justify-center text-blue-700 shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">{doc.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                      {doc.type} • Ref: {doc.referenceNumber} • {doc.fileSize}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Issued: {doc.issueDate} by {doc.issuingAuthority}
                    </div>
                  </div>
                </div>

                <span className="text-[10px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200 shrink-0">
                  {doc.visibility}
                </span>
              </div>
            ))}
          </div>

          <div className="p-3 bg-slate-50 rounded border border-slate-200 text-[11px] text-slate-500">
            Document preview and specimen viewing enabled. Documents marked "Public" appear on the public QR verification page.
          </div>
        </div>
      )}

      {/* TAB 6: SENSOR DATA (PORTABLE INSPECTION NODE WORKFLOW) */}
      {activeTab === 'sensors' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Portable Inspection Node (PIN)
                </h3>
              </div>
              <p className="text-[11px] text-slate-400">
                Attach portable diagnostic hardware to capture multi-axis structural vibration, tilt, strain, and thermal telemetry.
              </p>
            </div>

            <button
              onClick={() => setIsSensorNodeOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs self-start sm:self-auto"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Connect Inspection Node & Run Session</span>
            </button>
          </div>

          {buildingSessions.length === 0 ? (
            <div className="bg-white p-8 rounded-lg border border-slate-200 text-center text-xs text-slate-400">
              No portable node inspection sessions currently recorded for this building. Click above to connect a node and start sampling.
            </div>
          ) : (
            <div className="space-y-6">
              {buildingSessions.map((session) => (
                <SensorCharts key={session.sessionId} session={session} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: REPORTS */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Building Summary & Lifecycle Reports
              </h3>
              <p className="text-[11px] text-slate-400">Standardized printable documentation of structural records</p>
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-xs"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>Print Summary Report</span>
            </button>
          </div>

          <div className="p-4 bg-slate-50 rounded border border-slate-200 space-y-3 text-xs text-slate-700">
            <div className="font-bold text-sm text-slate-900">
              Official Building Lifecycle Dossier: {building.id}
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div><strong>Property:</strong> {building.name}</div>
              <div><strong>Type / Class:</strong> {building.type}</div>
              <div><strong>Authority:</strong> {building.owner}</div>
              <div><strong>Location:</strong> {building.address}, {building.location}</div>
              <div><strong>Total Historical Audits:</strong> {building.inspections.length}</div>
              <div><strong>Total Maintenance Records:</strong> {building.maintenance.length}</div>
              <div><strong>Sensor Telemetry Sessions:</strong> {buildingSessions.length}</div>
              <div><strong>Condition Rating:</strong> {building.condition} ({building.status})</div>
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      <QRCodeModal
        building={building}
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />

      <AddInspectionModal
        buildingId={building.id}
        isOpen={isInspectionModalOpen}
        onClose={() => setIsInspectionModalOpen(false)}
        onSuccess={loadBuilding}
      />

      <AddMaintenanceModal
        buildingId={building.id}
        isOpen={isMaintenanceModalOpen}
        onClose={() => setIsMaintenanceModalOpen(false)}
        onSuccess={loadBuilding}
      />

      <SensorNodeWidget
        building={building}
        isOpen={isSensorNodeOpen}
        onClose={() => setIsSensorNodeOpen(false)}
        onSessionSaved={() => {
          loadBuilding();
          setActiveTab('sensors');
        }}
      />

      <DocumentViewerModal
        document={selectedDoc}
        building={building}
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
      />
    </div>
  );
};
