import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Printer, 
  Building2, 
  FileText, 
  Calendar, 
  CheckCircle2, 
  Filter,
  Layers,
  Wrench,
  Radio,
  AlertTriangle
} from 'lucide-react';
import { buildingRepository, sensorRepository } from '../repositories';
import { STATUTORY_DISCLAIMER } from '../config/sensorThresholds';
import type { BuildingRecord, SensorSession } from '../types/building';

export const ReportsPage: React.FC = () => {
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');
  const [reportType, setReportType] = useState<'lifecycle' | 'inspections' | 'maintenance' | 'sensors' | 'summary'>('lifecycle');
  const [sessions, setSessions] = useState<SensorSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const list = buildingRepository.getAll();
    setBuildings(list);
    if (list.length > 0) {
      setSelectedBuildingId(list[0].id);
    }
    setLoading(false);
  }, []);

  const building = buildings.find(b => b.id.toUpperCase() === selectedBuildingId.toUpperCase()) || buildings[0];

  useEffect(() => {
    if (building) {
      setSessions(sensorRepository.getSessionsForBuilding(building.id));
    } else {
      setSessions([]);
    }
  }, [building?.id]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Controls (no-print) */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print text-xs">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900">
            Standardized Engineering & Lifecycle Reports
          </h2>
          <p className="text-slate-500 text-[11px]">
            Generate and export printable dossiers across portfolio assets
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Target Building Selector */}
          <select
            value={selectedBuildingId}
            onChange={e => setSelectedBuildingId(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-800 font-medium focus:outline-none"
          >
            {buildings.map(b => (
              <option key={b.id} value={b.id}>{b.id} — {b.name}</option>
            ))}
          </select>

          {/* Report Category */}
          <select
            value={reportType}
            onChange={e => setReportType(e.target.value as any)}
            className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-800 font-medium focus:outline-none"
          >
            <option value="lifecycle">Building Lifecycle Dossier</option>
            <option value="inspections">Inspection & Audit History</option>
            <option value="maintenance">Maintenance & Expenditure Log</option>
            <option value="sensors">Sensor Node Telemetry Report</option>
            <option value="summary">Complete Building Summary</option>
          </select>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Printable Report Document Card */}
      {building && (
        <div className="bg-white rounded-lg border border-slate-300 shadow-sm p-8 max-w-4xl mx-auto space-y-6 font-sans print:shadow-none print:border-0 print:p-0">
          {/* Report Header Strip */}
          <div className="border-b-2 border-slate-900 pb-4 flex items-start justify-between">
            <div>
              <div className="font-mono text-xs text-blue-700 font-bold uppercase tracking-wider">
                BUILDING DNA PLATFORM • INFRASTRUCTURE LIFECYCLE DOSSIER
              </div>
              <h1 className="text-2xl font-bold text-slate-900 mt-1 uppercase">
                {reportType === 'lifecycle' && 'Lifecycle Progression & Sanction Report'}
                {reportType === 'inspections' && 'Statutory Inspection & Audit Record'}
                {reportType === 'maintenance' && 'Maintenance & Repair Expenditure Log'}
                {reportType === 'sensors' && 'Portable Sensor Telemetry Evaluation'}
                {reportType === 'summary' && 'Comprehensive Building Lifecycle Summary'}
              </h1>
              <div className="text-xs text-slate-500 mt-0.5">
                Generated: {new Date().toLocaleDateString()} • Reference: {building.id}
              </div>
            </div>

            <div className="text-right font-mono text-xs text-slate-600">
              <span className="font-bold text-slate-900 block text-base">{building.id}</span>
              <span>Class: {building.type}</span>
            </div>
          </div>

          {/* Building Metadata Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Building Name</span>
              <span className="font-bold text-slate-900">{building.name}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Address / Location</span>
              <span className="text-slate-700">{building.address}, {building.location}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Construction Year</span>
              <span className="font-mono text-slate-800">{building.constructionYear} ({new Date().getFullYear() - building.constructionYear} yrs)</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Recorded Condition</span>
              <span className="font-semibold text-slate-800">{building.condition} ({building.status})</span>
            </div>
          </div>

          {/* REPORT CONTENT: Lifecycle Section */}
          {(reportType === 'lifecycle' || reportType === 'summary') && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b pb-1.5">
                1. Chronological Lifecycle Milestones
              </h3>
              <div className="space-y-2 text-xs">
                {building.lifecycle.map((evt, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded border border-slate-200 flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-800 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                          {evt.year}
                        </span>
                        <span className="font-bold text-slate-900">{evt.event}</span>
                        <span className="text-slate-400 text-[10px]">({evt.phase})</span>
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">{evt.description}</p>
                    </div>
                    {evt.referenceDoc && (
                      <span className="font-mono text-[10px] text-slate-400 bg-white px-1.5 py-0.5 rounded border shrink-0">
                        {evt.referenceDoc}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REPORT CONTENT: Inspections Section */}
          {(reportType === 'inspections' || reportType === 'summary') && (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b pb-1.5">
                2. Inspection & Structural Audit History
              </h3>
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Type</th>
                    <th className="py-2 px-3">Inspector</th>
                    <th className="py-2 px-3">Result</th>
                    <th className="py-2 px-3">Observations & Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {building.inspections.map(i => (
                    <tr key={i.id}>
                      <td className="py-2 px-3 font-mono">{i.date}</td>
                      <td className="py-2 px-3 font-medium">{i.type}</td>
                      <td className="py-2 px-3 text-slate-600">{i.inspector}</td>
                      <td className="py-2 px-3 font-semibold">{i.result}</td>
                      <td className="py-2 px-3 text-slate-600">{i.observations}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* REPORT CONTENT: Maintenance Section */}
          {(reportType === 'maintenance' || reportType === 'summary') && (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b pb-1.5">
                3. Maintenance Records & Servicing
              </h3>
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3">Work Performed</th>
                    <th className="py-2 px-3">Contractor</th>
                    <th className="py-2 px-3">Cost</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {building.maintenance.map(m => (
                    <tr key={m.id}>
                      <td className="py-2 px-3 font-mono">{m.date}</td>
                      <td className="py-2 px-3 font-medium">{m.category}</td>
                      <td className="py-2 px-3 text-slate-600">{m.description}</td>
                      <td className="py-2 px-3 text-slate-500">{m.contractor}</td>
                      <td className="py-2 px-3 font-mono">₹{m.cost.toLocaleString('en-IN')}</td>
                      <td className="py-2 px-3">{m.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* REPORT CONTENT: Sensor Telemetry Section */}
          {(reportType === 'sensors' || reportType === 'summary') && (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b pb-1.5">
                4. Portable Sensor Node (PIN) Telemetry Summary
              </h3>
              {sessions.length === 0 ? (
                <div className="text-slate-400 text-xs italic py-2">No sensor sessions recorded for this structure.</div>
              ) : (
                sessions.map(s => (
                  <div key={s.sessionId} className="p-3 bg-slate-50 rounded border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span><strong>Session:</strong> {s.sessionId} ({s.deviceId})</span>
                      <span><strong>Duration:</strong> {s.durationMinutes} min</span>
                      <span><strong>Status:</strong> {s.status}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                      <div className="p-1.5 bg-white rounded border">Peak Vibration: <strong>{s.summary.maxVibration} mm/s²</strong></div>
                      <div className="p-1.5 bg-white rounded border">Avg Tilt: <strong>{s.summary.avgTilt}°</strong></div>
                      <div className="p-1.5 bg-white rounded border">Avg Strain: <strong>{s.summary.avgStrain} µε</strong></div>
                      <div className="p-1.5 bg-white rounded border">Temp/Humidity: <strong>{s.summary.avgTemp}°C / {s.summary.avgHumidity}%</strong></div>
                    </div>
                    <div className="text-[10px] text-slate-500">{s.statusMessage}</div>
                  </div>
                ))
              )}
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded text-[10px] text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                <span><strong>Statutory Engineering Disclaimer:</strong> {STATUTORY_DISCLAIMER}</span>
              </div>
            </div>
          )}

          {/* Report Footer Attestation */}
          <div className="pt-6 border-t-2 border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <div>
              <span>Building DNA Infrastructure Management System</span>
            </div>
            <div className="text-right text-[11px]">
              <span>Generated from verified civic lifecycle ledger</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
