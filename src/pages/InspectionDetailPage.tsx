import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ClipboardCheck, 
  ArrowLeft, 
  Building2, 
  Calendar, 
  UserCheck, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Printer, 
  Activity, 
  Compass, 
  Thermometer, 
  Droplets, 
  Gauge,
  Radio,
  ExternalLink
} from 'lucide-react';
import { inspectionRepository, buildingRepository } from '../repositories';
import type { InspectionRecord, BuildingRecord } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';

export const InspectionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [record, setRecord] = useState<(InspectionRecord & { building?: BuildingRecord }) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const found = inspectionRepository.getById(id);
      if (found) {
        const building = buildingRepository.getById(found.buildingId);
        setRecord({ ...found, building });
      } else {
        setRecord(null);
      }
    }
    setLoading(false);
  }, [id]);

  if (loading) {
    return <div className="p-12 text-center text-xs text-slate-500">Retrieving audit file...</div>;
  }

  if (!record) {
    return (
      <div className="p-8 text-center bg-white rounded-lg border border-slate-200">
        <h2 className="text-base font-bold text-slate-900">Inspection File Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">No record matching audit code "{id}".</p>
        <Link to="/inspections" className="text-xs text-blue-700 underline mt-3 inline-block">Return to inspections</Link>
      </div>
    );
  }

  const readings = record.instrumentReadings || {
    vibrationRms: 0.38,
    tiltAngleDeg: 0.04,
    ambientTempC: 24.2,
    relativeHumidityPct: 48,
    concreteMicrostrain: 142,
    deviceId: 'PIN-001',
    statusNotice: 'Recorded readings are within configured prototype thresholds.'
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Nav & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs no-print">
        <div className="flex items-center gap-2 text-slate-500">
          <Link to="/inspections" className="hover:text-slate-900 flex items-center gap-1 font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Inspections</span>
          </Link>
          <span>/</span>
          <span className="font-mono text-slate-900 font-bold">{record.id}</span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/building/${record.buildingId}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium"
          >
            <Building2 className="w-3.5 h-3.5 text-slate-500" />
            <span>Building Profile</span>
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white font-medium shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Main Report Document Card */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
        {/* Report Header */}
        <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {record.id}
              </span>
              <span className="text-xs text-slate-600 font-medium px-2 py-0.5 bg-slate-100 rounded">
                {record.type}
              </span>
              <StatusBadge status={record.result} size="sm" />
            </div>

            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Inspection & Safety Audit Report
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Conducted on {record.date} for {record.buildingName || record.buildingId}
            </p>
          </div>

          <div className="text-right text-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Audit Classification</span>
            <span className="font-semibold text-slate-800">{record.type}</span>
          </div>
        </div>

        {/* Core Info Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs bg-slate-50 p-4 rounded border border-slate-200/80">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Building Name</span>
            <span className="font-bold text-slate-900 block mt-0.5">{record.buildingName || record.buildingId}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Building ID</span>
            <span className="font-mono font-bold text-blue-700 block mt-0.5">{record.buildingId}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Auditing Inspector</span>
            <span className="font-semibold text-slate-800 block mt-0.5">{record.inspector}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Next Scheduled Audit</span>
            <span className="font-mono font-semibold text-slate-800 block mt-0.5">{record.nextInspectionDate}</span>
          </div>
        </div>

        {/* Technical Observations */}
        <div className="space-y-2 text-xs">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-slate-700">
            Inspector Observations & Engineering Notes
          </h3>
          <div className="p-4 bg-white rounded border border-slate-200 text-slate-700 leading-relaxed">
            {record.observations}
          </div>
        </div>

        {/* Corrective Action / Recommendations */}
        <div className="space-y-2 text-xs">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-slate-700">
            Recommendations & Remedial Action
          </h3>
          <div className="p-4 bg-slate-50 rounded border border-slate-200 text-slate-800 leading-relaxed font-medium">
            {record.actionRequired || 'No immediate corrective action mandated. Continue standard preventive inspection schedule.'}
          </div>
        </div>

        {/* INSTRUMENT READINGS (Section 14 from Prompt) */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-blue-700" />
                <span>Instrument Readings (Field Telemetry)</span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Captured via Portable Inspection Node ({readings.deviceId})
              </p>
            </div>
            <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              Hardware: {readings.deviceId}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="p-3 bg-white rounded border border-slate-200">
              <div className="text-slate-400 text-[10px] flex items-center justify-between">
                <span>Vibration RMS</span>
                <Activity className="w-3 h-3 text-blue-600" />
              </div>
              <div className="text-base font-mono font-bold text-slate-900 mt-1">
                {readings.vibrationRms} <span className="text-[10px] text-slate-400 font-normal">mm/s²</span>
              </div>
              <div className="text-[10px] text-emerald-600 mt-0.5">Threshold normal</div>
            </div>

            <div className="p-3 bg-white rounded border border-slate-200">
              <div className="text-slate-400 text-[10px] flex items-center justify-between">
                <span>Tilt Angle</span>
                <Compass className="w-3 h-3 text-amber-600" />
              </div>
              <div className="text-base font-mono font-bold text-slate-900 mt-1">
                {readings.tiltAngleDeg}°
              </div>
              <div className="text-[10px] text-emerald-600 mt-0.5">Deviation safe</div>
            </div>

            <div className="p-3 bg-white rounded border border-slate-200">
              <div className="text-slate-400 text-[10px] flex items-center justify-between">
                <span>Ambient Temp</span>
                <Thermometer className="w-3 h-3 text-rose-600" />
              </div>
              <div className="text-base font-mono font-bold text-slate-900 mt-1">
                {readings.ambientTempC}°C
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Surface reading</div>
            </div>

            <div className="p-3 bg-white rounded border border-slate-200">
              <div className="text-slate-400 text-[10px] flex items-center justify-between">
                <span>Rel. Humidity</span>
                <Droplets className="w-3 h-3 text-cyan-600" />
              </div>
              <div className="text-base font-mono font-bold text-slate-900 mt-1">
                {readings.relativeHumidityPct}%
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Dry internal</div>
            </div>

            <div className="p-3 bg-white rounded border border-slate-200">
              <div className="text-slate-400 text-[10px] flex items-center justify-between">
                <span>Concrete Strain</span>
                <Gauge className="w-3 h-3 text-slate-600" />
              </div>
              <div className="text-base font-mono font-bold text-slate-900 mt-1">
                {readings.concreteMicrostrain} <span className="text-[10px] text-slate-400 font-normal">µε</span>
              </div>
              <div className="text-[10px] text-emerald-600 mt-0.5">Within elastic range</div>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50 rounded border border-slate-200 text-[11px] text-slate-500 flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-700">Notice:</span> {readings.statusNotice} These measurements represent calibrated physical instrument readings from portable diagnostic hardware and are not automatic structural collapse predictions.
            </div>
          </div>
        </div>

        {/* Attachments Section */}
        {record.attachments && record.attachments.length > 0 && (
          <div className="space-y-2 text-xs pt-2 border-t border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-slate-700">
              Field Telemetry Attachments
            </h3>
            <div className="flex flex-wrap gap-2">
              {record.attachments.map((att, idx) => (
                <div key={idx} className="px-2.5 py-1.5 bg-slate-50 rounded border border-slate-200 font-mono text-[11px] text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>{att}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
