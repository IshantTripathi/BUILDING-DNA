import React, { useState } from 'react';
import { 
  Radio, 
  CheckCircle2, 
  Activity, 
  Play, 
  Save, 
  X, 
  RotateCcw, 
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { sensorRepository } from '../../repositories';
import type { BuildingRecord, SensorSession } from '../../types/building';

interface SensorNodeWidgetProps {
  building: BuildingRecord;
  isOpen: boolean;
  onClose: () => void;
  onSessionSaved: (newSession: SensorSession) => void;
}

export const SensorNodeWidget: React.FC<SensorNodeWidgetProps> = ({
  building,
  isOpen,
  onClose,
  onSessionSaved
}) => {
  const [step, setStep] = useState<'ready' | 'connecting' | 'acquiring' | 'review' | 'completed'>('ready');
  const [deviceId, setDeviceId] = useState('PIN-001');
  const [operatorName, setOperatorName] = useState('Inspectorate Field Unit 4');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [progress, setProgress] = useState(0);
  const [capturedSession, setCapturedSession] = useState<SensorSession | null>(null);
  const [notes, setNotes] = useState('Baseline dynamic vibration and column tilt check.');

  if (!isOpen) return null;

  const handleStartAcquisition = () => {
    setStep('connecting');
    setTimeout(() => {
      setStep('acquiring');
      setProgress(15);

      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            // Generate session via repository (which applies centralized prototype thresholds)
            const session = sensorRepository.createSession({
              buildingId: building.id,
              buildingName: building.name,
              deviceId,
              durationMinutes,
              operatorName,
              notes
            });
            setCapturedSession(session);
            setStep('review');
            return 100;
          }
          return prev + 25;
        });
      }, 500);
    }, 800);
  };

  const handleConfirmSave = () => {
    if (!capturedSession) return;
    onSessionSaved(capturedSession);
    setStep('completed');
  };

  const handleReset = () => {
    setStep('ready');
    setProgress(0);
    setCapturedSession(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-xs">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-blue-700 text-white flex items-center justify-center">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Portable Inspection Node (PIN)
              </h3>
              <p className="text-[11px] text-slate-500 font-mono">
                Target: {building.id} — {building.name}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Ready / Configure */}
        {step === 'ready' && (
          <div className="p-6 space-y-4">
            <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-1">
              <div className="font-semibold text-slate-800">Hardware Node Setup</div>
              <p className="text-slate-500 text-[11px]">
                Attach magnetic or mechanical mounting bracket to load-bearing column or slab. The portable node will sample structural dynamic telemetry for the configured duration.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Device Hardware ID
                </label>
                <select
                  value={deviceId}
                  onChange={e => setDeviceId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-mono text-slate-900"
                >
                  <option value="PIN-001">PIN-001 (Portable Node - Demo Sensor)</option>
                  <option value="PIN-002">PIN-002 (Portable Node - Demo Sensor)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Run Duration
                </label>
                <select
                  value={durationMinutes}
                  onChange={e => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900"
                >
                  <option value={15}>15 Minutes Standard</option>
                  <option value={30}>30 Minutes Extended</option>
                  <option value={60}>60 Minutes Peak Traffic</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Field Operator / Inspector Name
              </label>
              <input
                type="text"
                value={operatorName}
                onChange={e => setOperatorName(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 font-medium"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Mount Location & Session Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartAcquisition}
                className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Connect & Start Acquisition</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 2 & 3: Connecting / Acquiring */}
        {(step === 'connecting' || step === 'acquiring') && (
          <div className="p-8 text-center space-y-4">
            <div className="inline-block p-3 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-900">
                {step === 'connecting' ? 'Establishing Serial Link with PIN-001...' : 'Acquiring Multi-channel Structural Telemetry...'}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                Streaming 3-axis vibration, dual-axis tilt, concrete strain, and thermal data.
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-sm mx-auto bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
              <div 
                className="bg-blue-700 h-2 transition-all duration-300 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="text-[10px] font-mono text-slate-400">
              Sampling frequency: 100 Hz • Packets verified: {Math.floor(progress * 12)}
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {step === 'review' && capturedSession && (
          <div className="p-6 space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded p-3 text-emerald-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold">Acquisition Complete ({capturedSession.durationMinutes} min)</span>
              </div>
              <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-emerald-200 font-bold">
                {capturedSession.sessionId}
              </span>
            </div>

            {/* Metrics preview */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 bg-slate-50 rounded border border-slate-200">
                <span className="text-[10px] text-slate-400 block">Peak Vibration</span>
                <span className="font-mono font-bold text-slate-900 text-xs">{capturedSession.summary.maxVibration} mm/s²</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded border border-slate-200">
                <span className="text-[10px] text-slate-400 block">Average Tilt</span>
                <span className="font-mono font-bold text-slate-900 text-xs">{capturedSession.summary.avgTilt}°</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded border border-slate-200">
                <span className="text-[10px] text-slate-400 block">Average Strain</span>
                <span className="font-mono font-bold text-slate-900 text-xs">{capturedSession.summary.avgStrain} µε</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded text-[11px] text-slate-600 space-y-1">
              <div>
                <span className="font-semibold text-slate-800">Threshold Compliance: </span>
                {capturedSession.statusMessage}
              </div>
              <p className="text-[10px] text-slate-400 italic">
                Notice: Sensor readings are indicative prototype metrics and do not replace a certified structural inspection.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Discard & Retest</span>
              </button>

              <button
                type="button"
                onClick={handleConfirmSave}
                className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save to Building History & Detach Node</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Completed & Node re-assignment notice */}
        {step === 'completed' && (
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div>
              <h4 className="text-base font-bold text-slate-900">
                Inspection Session Recorded
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Telemetry appended to {building.id}. The portable inspection device ({deviceId}) is now unlinked and ready to mount on another building.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
