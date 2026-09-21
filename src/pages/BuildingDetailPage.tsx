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
  Plus,
  AlertTriangle,
  FileCheck2
} from 'lucide-react';
import { 
  buildingRepository, 
  sensorRepository, 
  noticeRepository, 
  activityRepository 
} from '../repositories';
import type { BuildingRecord, SensorSession, DigitalDocument } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';
import { QRCodeModal } from '../components/common/QRCodeModal';
import { AddInspectionModal } from '../components/building/AddInspectionModal';
import { AddMaintenanceModal } from '../components/building/AddMaintenanceModal';
import { SensorNodeWidget } from '../components/building/SensorNodeWidget';
import { SensorCharts } from '../components/sensor/SensorCharts';
import { DocumentViewerModal } from '../components/common/DocumentViewerModal';
import { BuildingProfileSkeleton } from '../components/common/Skeletons';
import { ErrorDisplay } from '../components/common/ErrorDisplay';

export const BuildingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [building, setBuilding] = useState<BuildingRecord | null>(null);
  const [loading, setLoading] = useState(true);

  // Active tab state
  const tabParam = searchParams.get('tab') as string | null;
  const editParam = searchParams.get('edit') === 'true';
  const validTabs = ['overview', 'lifecycle', 'inspections', 'maintenance', 'sensors', 'documents', 'notices', 'activity'];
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
  const [isEditing, setIsEditing] = useState(editParam);
  const [editOwner, setEditOwner] = useState('');
  const [editStatus, setEditStatus] = useState<BuildingRecord['status']>('Good');
  const [editCondition, setEditCondition] = useState<BuildingRecord['condition']>('Good');
  const [editDescription, setEditDescription] = useState('');

  const loadBuilding = () => {
    if (!id) return;
    const found = buildingRepository.getById(id);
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

  useEffect(() => {
    if (editParam) {
      setIsEditing(true);
    }
  }, [editParam]);

  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!building) return;
    buildingRepository.update(building.id, {
      owner: editOwner.trim(),
      status: editStatus,
      condition: editCondition,
      description: editDescription.trim()
    });
    activityRepository.log({
      type: 'building_updated',
      buildingId: building.id,
      buildingName: building.name,
      description: `Building record details updated (Condition: ${editCondition}, Status: ${editStatus})`,
      actor: 'Municipal Administrator'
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
  const buildingSessions = sensorRepository.getSessionsForBuilding(building.id);
  const buildingNotices = noticeRepository.getByBuildingId(building.id);
  const openNotices = buildingNotices.filter(n => n.status !== 'Resolved');
  const buildingActivities = activityRepository.getByBuildingId(building.id);

  const nextInspDate = building.inspections[0]?.nextInspectionDate || '2027-01-15';
  const lastMntDate = building.maintenance[0]?.date || 'None recorded';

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
                className="text-xs text-blue-700 hover:underline inline-flex items-center gap-1 font-medium ml-1"
                title="Open Citizen Public Verification Record"
              >
                <span>Citizen View</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {building.name}
            </h1>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{building.address}, {building.location}</span>
            </p>
          </div>

          {/* Quick Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-2xs transition-colors"
            >
              <Edit className="w-3.5 h-3.5 text-slate-500" />
              <span>{isEditing ? 'Cancel Edit' : 'Edit'}</span>
            </button>

            <button
              onClick={() => setIsQrModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-2xs transition-colors"
            >
              <QrCode className="w-3.5 h-3.5 text-blue-700" />
              <span>Generate QR</span>
            </button>

            <button
              onClick={() => setIsInspectionModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-2xs transition-colors"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-slate-500" />
              <span>Add Inspection</span>
            </button>

            <button
              onClick={() => setIsMaintenanceModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-2xs transition-colors"
            >
              <Wrench className="w-3.5 h-3.5 text-slate-500" />
              <span>Add Maintenance</span>
            </button>

            <button
              onClick={() => setIsSensorNodeOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs transition-colors"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Start Sensor Inspection</span>
            </button>
          </div>
        </div>

        {/* Quick Edit Drawer */}
        {isEditing && (
          <form onSubmit={handleSaveEdit} className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-medium text-slate-700 mb-1">Owner / Department</label>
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

      {/* Tabs Navigation Bar (8 Standard Tabs) */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-6 text-xs font-medium overflow-x-auto">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'lifecycle', label: `Lifecycle (${building.lifecycle.length})` },
            { key: 'inspections', label: `Inspections (${building.inspections.length})` },
            { key: 'maintenance', label: `Maintenance (${building.maintenance.length})` },
            { key: 'sensors', label: `Sensor Data (${buildingSessions.length})` },
            { key: 'documents', label: `Documents (${building.documents.length})` },
            { key: 'notices', label: `Notices (${openNotices.length})` },
            { key: 'activity', label: `Activity (${buildingActivities.length})` }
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

      {/* =================================================================== */}
      {/* TAB 1: OVERVIEW                                                     */}
      {/* =================================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Section 16: Top Details Card */}
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Asset Identity & Record Metrics
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-mono">Building ID</span>
                <span className="font-bold text-slate-900 font-mono text-sm">{building.id}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Building Type</span>
                <span className="font-bold text-slate-900 text-sm">{building.type}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-mono">Constructed</span>
                <span className="font-bold text-slate-900 font-mono text-sm">{building.constructionYear} ({currentAge} yrs)</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Storeys / Floors</span>
                <span className="font-bold text-slate-900 text-sm">{building.floors} Floors</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Managing Owner</span>
                <span className="font-bold text-slate-900 text-sm truncate block">{building.owner}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-1">
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] text-slate-400 block">Last Statutory Audit</span>
                <span className="font-mono text-slate-800 font-bold">{building.lastInspection}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] text-slate-400 block">Next Mandatory Audit</span>
                <span className="font-mono text-slate-800 font-bold">{nextInspDate}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] text-slate-400 block">Last Maintenance</span>
                <span className="font-mono text-slate-800 font-bold">{lastMntDate}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] text-slate-400 block">Open Notices</span>
                <span className={`font-bold ${openNotices.length > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {openNotices.length} active {openNotices.length === 1 ? 'item' : 'items'}
                </span>
              </div>
            </div>
          </div>

          {/* Current Record Status (Compact Infrastructure Matrix) */}
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Current Record Status
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block">Inspection Status</span>
                  <span className="font-bold text-slate-900">{building.inspectionStatus}</span>
                </div>
                <StatusBadge status={building.inspectionStatus} type="inspection" />
              </div>

              <div className="p-3 rounded border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block">Maintenance Status</span>
                  <span className="font-bold text-slate-900">{building.maintenanceStatus}</span>
                </div>
                <StatusBadge status={building.maintenanceStatus} type="condition" />
              </div>

              <div className="p-3 rounded border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block">Sensor Telemetry</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {buildingSessions.length > 0 ? `${buildingSessions.length} recorded` : 'None logged'}
                  </span>
                </div>
                <Radio className="w-4 h-4 text-blue-700" />
              </div>

              <div className="p-3 rounded border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block">Compliance Notices</span>
                  <span className="font-bold text-slate-900">
                    {openNotices.length > 0 ? `${openNotices.length} Open` : 'No open notices'}
                  </span>
                </div>
                {openNotices.length > 0 ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
              </div>
            </div>
          </div>

          {/* Description Card */}
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-2 text-xs">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Engineering Description & Structure Notes
            </h3>
            <p className="text-slate-600 leading-relaxed font-normal">
              {building.description || 'RCC framed structure with foundation compliant with municipal building code specifications.'}
            </p>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: LIFECYCLE TIMELINE                                           */}
      {/* =================================================================== */}
      {activeTab === 'lifecycle' && (
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Building Lifecycle Chronology
              </h3>
              <p className="text-[11px] text-slate-500">Milestones from sanction and construction to modern inspections</p>
            </div>
          </div>

          <div className="relative border-l-2 border-slate-200 ml-4 space-y-6 pl-6 py-2">
            {building.lifecycle.map((event, index) => (
              <div key={event.id || index} className="relative">
                <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-blue-700 border-2 border-white shadow-xs" />
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-500 font-bold">{event.year}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200">
                      {event.phase}
                    </span>
                    <span className="font-bold text-slate-900">{event.event}</span>
                  </div>
                  <p className="text-slate-600 font-normal">{event.description}</p>
                  {event.inspectorOrAuthority && (
                    <div className="text-[10px] text-slate-400">Authority: {event.inspectorOrAuthority}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: INSPECTIONS                                                  */}
      {/* =================================================================== */}
      {activeTab === 'inspections' && (
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Historical Inspections</h3>
              <p className="text-[11px] text-slate-500">Statutory audits, checklist findings, and non-destructive evaluations</p>
            </div>
            <button
              onClick={() => setIsInspectionModalOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Inspection</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {building.inspections.map(insp => (
              <div key={insp.id} className="py-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-blue-700">{insp.id}</span>
                    <span className="font-semibold text-slate-900">{insp.type}</span>
                    <StatusBadge status={insp.result} type="inspection" />
                  </div>
                  <span className="font-mono text-slate-500">{insp.date}</span>
                </div>
                <p className="text-slate-600 font-normal">{insp.observations}</p>
                <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                  <span>Inspector: <strong>{insp.inspector}</strong></span>
                  <span>Next Mandatory Due: <strong className="font-mono">{insp.nextInspectionDate}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: MAINTENANCE                                                  */}
      {/* =================================================================== */}
      {activeTab === 'maintenance' && (
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Maintenance Ledger & Work Orders</h3>
              <p className="text-[11px] text-slate-500">Contractor records, expenditure, and scheduled checks</p>
            </div>
            <button
              onClick={() => setIsMaintenanceModalOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Maintenance</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {building.maintenance.map(mnt => (
              <div key={mnt.id} className="py-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-600">{mnt.id}</span>
                    <span className="font-semibold text-slate-900">{mnt.category}</span>
                    <StatusBadge status={mnt.status} type="maintenance" />
                  </div>
                  <span className="font-mono font-bold text-slate-900">₹{mnt.cost.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-slate-600 font-normal">{mnt.description}</p>
                <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                  <span>Contractor: <strong>{mnt.contractor || 'Internal Facilities'}</strong></span>
                  <span>Service Date: <strong className="font-mono">{mnt.date}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: SENSOR DATA (PIN-001)                                        */}
      {/* =================================================================== */}
      {activeTab === 'sensors' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Portable Inspection Node (PIN-001) Telemetry
                </h3>
                <p className="text-[11px] text-slate-500">
                  On-site spot-check dynamic vibration, tilt deviation, and structural strain data
                </p>
              </div>
              <button
                onClick={() => setIsSensorNodeOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Start Telemetry Spot-Check</span>
              </button>
            </div>

            {buildingSessions.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs italic">
                No sensor sessions recorded for this building. Click "Start Telemetry Spot-Check" to mount PIN-001.
              </div>
            ) : (
              <div className="space-y-6">
                {buildingSessions.map(s => (
                  <SensorCharts key={s.sessionId} session={s} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 6: DOCUMENTS                                                    */}
      {/* =================================================================== */}
      {activeTab === 'documents' && (
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Documents & Statutory Clearances</h3>
              <p className="text-[11px] text-slate-500">Sanctions, completion certificates, and structural audit reports</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {building.documents.map(doc => (
              <div key={doc.id} className="p-4 rounded border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 truncate block">{doc.name}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                    {doc.type}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500">Authority: {doc.issuingAuthority}</div>
                <div className="text-[10px] text-slate-400 font-mono">Ref: {doc.referenceNumber} • {doc.issueDate}</div>
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">{doc.fileSize}</span>
                  <button
                    onClick={() => {
                      setSelectedDoc(doc);
                      setIsDocModalOpen(true);
                    }}
                    className="text-blue-700 font-semibold text-xs hover:underline inline-flex items-center gap-1"
                  >
                    <span>View Specimen</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 7: NOTICES (NEW DEDICATED TAB)                                  */}
      {/* =================================================================== */}
      {activeTab === 'notices' && (
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Municipal Compliance Notices & Directives
              </h3>
              <p className="text-[11px] text-slate-500">
                Automated compliance triggers, inspection findings, and sensor threshold alerts
              </p>
            </div>
            <Link
              to="/notices"
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Open Notice Center →
            </Link>
          </div>

          {buildingNotices.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs italic flex flex-col items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              <span>No notices generated for this asset. All statutory parameters compliant.</span>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {buildingNotices.map(notice => (
                <div key={notice.id} className="py-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-500">{notice.id}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        notice.severity === 'Critical' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {notice.severity}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        notice.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {notice.status}
                      </span>
                      <span className="font-bold text-slate-900">{notice.title}</span>
                    </div>
                    <span className="font-mono text-slate-400 text-[11px]">
                      {new Date(notice.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-slate-600 font-normal">{notice.description}</p>

                  <div className="p-2.5 bg-slate-50 rounded text-[11px] text-slate-700 space-y-1">
                    <div><strong>Recommended Action:</strong> {notice.recommendedAction}</div>
                    {notice.assignedTo && <div><strong>Assigned Inspector:</strong> {notice.assignedTo}</div>}
                    {notice.resolutionNotes && (
                      <div className="text-emerald-800 font-medium">
                        <strong>Resolution:</strong> {notice.resolutionNotes} ({notice.resolvedAt ? new Date(notice.resolvedAt).toLocaleDateString() : 'Resolved'})
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 8: ACTIVITY (CIVIC AUDIT TRAIL)                                 */}
      {/* =================================================================== */}
      {activeTab === 'activity' && (
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Asset Audit Trail & Activity Log
              </h3>
              <p className="text-[11px] text-slate-500">Immutable civic record of inspections, work orders, telemetry, and notices</p>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">{buildingActivities.length} Events</span>
          </div>

          {buildingActivities.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs italic">
              No recent activity entries recorded for this building.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {buildingActivities.map(act => (
                <div key={act.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{act.description}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      <span>Logged by: <strong>{act.actor}</strong></span>
                      <span className="mx-2">•</span>
                      <span className="font-mono">{new Date(act.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono uppercase bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                    {act.type.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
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
