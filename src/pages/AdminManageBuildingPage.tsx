import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  ArrowLeft, 
  Save, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink,
  Plus,
  Wrench,
  ClipboardCheck
} from 'lucide-react';
import { storageService } from '../services/storage';
import { BuildingRecord, BuildingStatus, BuildingCondition } from '../types/building';
import { AddInspectionModal } from '../components/building/AddInspectionModal';
import { AddMaintenanceModal } from '../components/building/AddMaintenanceModal';

export const AdminManageBuildingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [building, setBuilding] = useState<BuildingRecord | null>(null);
  const [loading, setLoading] = useState(true);

  // Editable fields
  const [name, setName] = useState('');
  const [owner, setOwner] = useState('');
  const [status, setStatus] = useState<BuildingStatus>('Good');
  const [condition, setCondition] = useState<BuildingCondition>('Good');
  const [structuralHealthScore, setStructuralHealthScore] = useState<number>(90);
  const [description, setDescription] = useState('');

  // Modals
  const [isInspectionModalOpen, setIsInspectionModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);

  const loadData = () => {
    if (!id) return;
    const b = storageService.getBuildingById(id);
    if (b) {
      setBuilding(b);
      setName(b.name);
      setOwner(b.owner);
      setStatus(b.status);
      setCondition(b.condition);
      setStructuralHealthScore(b.structuralHealthScore);
      setDescription(b.description);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (loading) {
    return <div className="p-12 text-center text-xs text-slate-500">Loading admin record...</div>;
  }

  if (!building) {
    return (
      <div className="max-w-xl mx-auto py-12 px-4 text-center">
        <h2 className="text-lg font-bold text-slate-900">Record Not Found</h2>
        <Link to="/admin" className="text-xs text-blue-700 hover:underline mt-2 inline-block">
          Return to Admin Dashboard
        </Link>
      </div>
    );
  }

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!building) return;

    storageService.updateBuilding(building.id, {
      name: name.trim(),
      owner: owner.trim(),
      status,
      condition,
      structuralHealthScore: Number(structuralHealthScore),
      description: description.trim()
    });

    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
    loadData();
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${building.id} (${building.name})? This action cannot be undone.`)) {
      storageService.deleteBuilding(building.id);
      navigate('/admin');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link to="/admin" className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 font-medium">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Admin Console</span>
            </Link>
            <span className="text-slate-300">/</span>
            <span className="font-mono text-xs font-semibold text-blue-700">{building.id}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Manage Property Record: {building.id}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Modify registry status, record new inspections, and manage municipal records
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/building/${building.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded transition-colors"
          >
            <span>View Public Profile</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {savedMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded flex items-center gap-2 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Building profile parameters successfully updated in LocalStorage.</span>
        </div>
      )}

      {/* Quick Action Strip for Admin */}
      <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          <div className="font-semibold text-slate-800">Quick Operations</div>
          <div className="text-slate-500">Add an audit record or maintenance service directly</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsInspectionModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded shadow-2xs"
          >
            <ClipboardCheck className="w-3.5 h-3.5 text-blue-700" />
            <span>Add Inspection</span>
          </button>

          <button
            onClick={() => setIsMaintenanceModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded shadow-2xs"
          >
            <Wrench className="w-3.5 h-3.5 text-blue-700" />
            <span>Add Maintenance</span>
          </button>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleUpdate} className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6 text-xs">
        <h3 className="text-sm font-bold text-slate-900 border-b pb-2 uppercase tracking-wider text-blue-900">
          Core Registry Parameters
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Building Name
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-medium text-slate-900"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Owner / Authority
            </label>
            <input
              type="text"
              value={owner}
              onChange={e => setOwner(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-medium text-slate-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Overall Status
            </label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as BuildingStatus)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-medium text-slate-900"
            >
              <option value="Good">Good</option>
              <option value="Attention Required">Attention Required</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Physical Condition
            </label>
            <select
              value={condition}
              onChange={e => setCondition(e.target.value as BuildingCondition)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-medium text-slate-900"
            >
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Poor">Poor</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Structural Health Score (0 - 100)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={structuralHealthScore}
              onChange={e => setStructuralHealthScore(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono font-medium text-slate-900"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-800 mb-1">
            Description
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-medium text-slate-900"
          />
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Building from Registry</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-2xs transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Record Changes</span>
            </button>
          </div>
        </div>
      </form>

      {/* Modals */}
      <AddInspectionModal
        buildingId={building.id}
        isOpen={isInspectionModalOpen}
        onClose={() => setIsInspectionModalOpen(false)}
        onSuccess={loadData}
      />

      <AddMaintenanceModal
        buildingId={building.id}
        isOpen={isMaintenanceModalOpen}
        onClose={() => setIsMaintenanceModalOpen(false)}
        onSuccess={loadData}
      />
    </div>
  );
};
