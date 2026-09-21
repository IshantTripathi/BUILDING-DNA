import React, { useState } from 'react';
import { 
  Settings, 
  RotateCcw, 
  Download, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Building2, 
  ShieldCheck,
  User
} from 'lucide-react';
import { storageService } from '../services/storage';

export const SettingsPage: React.FC = () => {
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [agencyName, setAgencyName] = useState('Municipal Infrastructure Inspectorate');
  const [inspectorName, setInspectorName] = useState('Er. Sunil Kumar');
  const [importJson, setImportJson] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const handleReset = () => {
    if (window.confirm('Reset all demo building data to baseline state? Custom records will be replaced with the 5 realistic demo buildings.')) {
      storageService.resetToDemoData();
      setSuccessMsg('Registry reset to default baseline demo records.');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  const handleExport = () => {
    const jsonStr = storageService.exportAllData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `building-dna-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSuccessMsg('Complete JSON backup downloaded.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importJson.trim()) return;

    const ok = storageService.importData(importJson.trim());
    if (ok) {
      setSuccessMsg('Data successfully imported. Reloading platform...');
      setIsImporting(false);
      setTimeout(() => window.location.reload(), 1000);
    } else {
      setErrorMsg('Failed to parse and import JSON. Please check formatting.');
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-xs">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Platform Settings & Administration
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure agency metadata, backup platform records, and manage offline data storage
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Inspector Profile */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <User className="w-4 h-4 text-slate-500" />
          <h3 className="text-sm font-bold text-slate-900">Operator Profile</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Inspector / Officer Name</label>
            <input
              type="text"
              value={inspectorName}
              onChange={e => setInspectorName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded text-slate-900 font-medium"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Sanctioning Agency / Cell</label>
            <input
              type="text"
              value={agencyName}
              onChange={e => setAgencyName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded text-slate-900 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Data Management: Export & Reset */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Settings className="w-4 h-4 text-slate-500" />
          <h3 className="text-sm font-bold text-slate-900">Data & Persistence Management</h3>
        </div>

        <p className="text-slate-600 leading-relaxed">
          The prototype currently stores all building profiles, lifecycle milestones, inspection logs, maintenance ledgers, and sensor telemetry sessions in browser LocalStorage. Use the actions below for data portability or to restore baseline demonstration records.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded shadow-2xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export Data (JSON)</span>
          </button>

          <button
            onClick={() => setIsImporting(!isImporting)}
            className="inline-flex items-center gap-2 px-4 py-2 font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-2xs transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-slate-600" />
            <span>Import Data (JSON)</span>
          </button>

          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2 font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
            <span>Reset Demo Records</span>
          </button>
        </div>

        {/* Import JSON textarea if toggled */}
        {isImporting && (
          <form onSubmit={handleImport} className="pt-4 border-t border-slate-100 space-y-3">
            <label className="block font-semibold text-slate-800">
              Paste JSON Export Payload
            </label>
            <textarea
              rows={5}
              placeholder="Paste JSON content here..."
              value={importJson}
              onChange={e => setImportJson(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded font-mono text-[11px]"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsImporting(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded"
              >
                Execute Import
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Architecture Disclaimer */}
      <div className="p-4 bg-slate-100 rounded border border-slate-200 text-slate-600 text-[11px] leading-relaxed">
        <strong>Enterprise Architecture Note:</strong> All data operations are isolated behind the platform service layer (`buildingService`, `inspectionService`, `maintenanceService`, `sensorService`, `documentService`). This prepares the application for direct backend integration (e.g. Supabase, Firebase, or municipal REST APIs) with zero UI rewrites.
      </div>
    </div>
  );
};
