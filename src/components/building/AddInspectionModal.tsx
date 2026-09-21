import React, { useState } from 'react';
import { X, ClipboardCheck, Calendar, User, AlertCircle, CheckSquare, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { InspectionType, InspectionResult } from '../../types/building';
import { inspectionRepository } from '../../repositories';

interface AddInspectionModalProps {
  buildingId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type ChecklistRating = 'Pass' | 'Attention' | 'Critical';

const STRUCTURAL_ITEMS = [
  'Visible cracks',
  'Column condition',
  'Beam condition',
  'Corrosion & Spalling',
  'Water seepage',
  'Floor deformation',
  'Unusual vibration'
];

const SAFETY_ITEMS = [
  'Fire safety & suppression',
  'Emergency exits',
  'Electrical & risers',
  'Staircase condition'
];

export const AddInspectionModal: React.FC<AddInspectionModalProps> = ({
  buildingId,
  isOpen,
  onClose,
  onSuccess
}) => {
  const today = new Date().toISOString().split('T')[0];
  const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [date, setDate] = useState(today);
  const [type, setType] = useState<InspectionType>('Structural Integrity');
  const [inspector, setInspector] = useState('');
  const [result, setResult] = useState<InspectionResult>('Passed');
  const [observations, setObservations] = useState('');
  const [actionRequired, setActionRequired] = useState('');
  const [nextInspectionDate, setNextInspectionDate] = useState(nextYear);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Structured Checklist State
  const [showChecklist, setShowChecklist] = useState(true);
  const [checklist, setChecklist] = useState<Record<string, ChecklistRating>>({
    'Visible cracks': 'Pass',
    'Column condition': 'Pass',
    'Beam condition': 'Pass',
    'Corrosion & Spalling': 'Pass',
    'Water seepage': 'Pass',
    'Floor deformation': 'Pass',
    'Unusual vibration': 'Pass',
    'Fire safety & suppression': 'Pass',
    'Emergency exits': 'Pass',
    'Electrical & risers': 'Pass',
    'Staircase condition': 'Pass'
  });

  if (!isOpen) return null;

  const handleChecklistChange = (item: string, rating: ChecklistRating) => {
    const updated = { ...checklist, [item]: rating };
    setChecklist(updated);

    // Auto-calculate suggested overall result
    const values = Object.values(updated);
    if (values.includes('Critical')) {
      setResult('Critical');
    } else if (values.includes('Attention')) {
      setResult('Attention Required');
    } else {
      setResult('Passed');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspector.trim()) {
      setError('Inspector name or agency is required.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // Compile checklist summary into observations if empty or append
      const checklistSummary = Object.entries(checklist)
        .map(([k, v]) => `${k}: ${v}`)
        .join('; ');

      const combinedObservations = observations.trim() 
        ? `${observations.trim()} [Checklist: ${checklistSummary}]`
        : `Inspection Checklist: ${checklistSummary}`;

      inspectionRepository.create(buildingId, {
        buildingId,
        date,
        type,
        inspector: inspector.trim(),
        result,
        observations: combinedObservations,
        actionRequired: actionRequired.trim() || (result === 'Passed' ? 'No immediate corrective action mandated.' : 'Mandatory rectification and follow-up audit required.'),
        nextInspectionDate
      });

      setIsSubmitting(false);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Failed to record inspection. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-blue-700" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Log Statutory Inspection
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                Building Reference: {buildingId}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Container with Scroll */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Inspection Date *
              </label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 text-slate-900"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Audit Category *
              </label>
              <select
                value={type}
                onChange={e => setType(e.target.value as InspectionType)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 text-slate-900"
              >
                <option value="Structural Integrity">Structural Integrity</option>
                <option value="Fire & Life Safety">Fire & Life Safety</option>
                <option value="Electrical & Systems">Electrical & Systems</option>
                <option value="Sanitary & Plumbing">Sanitary & Plumbing</option>
                <option value="Occupancy Audit">Occupancy Audit</option>
                <option value="Instrument Telemetry">Instrument Telemetry</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Inspector Name & Empanelled Agency *
            </label>
            <input
              type="text"
              placeholder="e.g. Er. Sunil Kumar (Municipal Structural Cell)"
              value={inspector}
              onChange={e => setInspector(e.target.value)}
              required
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 text-slate-900"
            />
          </div>

          {/* Structured Inspection Checklist */}
          <div className="border border-slate-200 rounded-md overflow-hidden bg-slate-50/50">
            <button
              type="button"
              onClick={() => setShowChecklist(!showChecklist)}
              className="w-full px-4 py-2.5 bg-slate-100 flex items-center justify-between text-xs font-bold text-slate-800 hover:bg-slate-200/70 transition-colors"
            >
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-blue-700" />
                <span>Structured Inspection Checklist</span>
              </div>
              {showChecklist ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showChecklist && (
              <div className="p-4 space-y-4 bg-white">
                {/* Structural Category */}
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2 uppercase tracking-wide text-[10px] text-slate-500">
                    A. Structural Conditions
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {STRUCTURAL_ITEMS.map(item => (
                      <div key={item} className="flex items-center justify-between p-2 rounded border border-slate-100 bg-slate-50">
                        <span className="text-slate-700 font-medium text-[11px] truncate mr-2">{item}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {(['Pass', 'Attention', 'Critical'] as ChecklistRating[]).map(rating => (
                            <button
                              type="button"
                              key={rating}
                              onClick={() => handleChecklistChange(item, rating)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                                checklist[item] === rating
                                  ? rating === 'Pass'
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : rating === 'Attention'
                                      ? 'bg-amber-600 text-white border-amber-600'
                                      : 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {rating}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Safety Category */}
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2 uppercase tracking-wide text-[10px] text-slate-500">
                    B. Life & Fire Safety
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SAFETY_ITEMS.map(item => (
                      <div key={item} className="flex items-center justify-between p-2 rounded border border-slate-100 bg-slate-50">
                        <span className="text-slate-700 font-medium text-[11px] truncate mr-2">{item}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {(['Pass', 'Attention', 'Critical'] as ChecklistRating[]).map(rating => (
                            <button
                              type="button"
                              key={rating}
                              onClick={() => handleChecklistChange(item, rating)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors ${
                                checklist[item] === rating
                                  ? rating === 'Pass'
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : rating === 'Attention'
                                      ? 'bg-amber-600 text-white border-amber-600'
                                      : 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {rating}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Audit Finding / Result *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Passed', 'Attention Required', 'Critical'] as InspectionResult[]).map(res => (
                <button
                  type="button"
                  key={res}
                  onClick={() => setResult(res)}
                  className={`py-2 px-3 text-center rounded border font-semibold transition-all ${
                    result === res
                      ? res === 'Passed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-500 ring-1 ring-emerald-500'
                        : res === 'Attention Required'
                          ? 'bg-amber-50 text-amber-800 border-amber-500 ring-1 ring-amber-500'
                          : 'bg-rose-50 text-rose-800 border-rose-500 ring-1 ring-rose-500'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Technical Observations & Notes
            </label>
            <textarea
              rows={2}
              placeholder="Additional engineering observations, ultrasound findings, or core test results..."
              value={observations}
              onChange={e => setObservations(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Action Required / Remedial Mandate
              </label>
              <input
                type="text"
                placeholder="e.g. Jacketing column C2 or routine clearance"
                value={actionRequired}
                onChange={e => setActionRequired(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 text-slate-900"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Next Mandatory Re-inspection Date
              </label>
              <input
                type="date"
                value={nextInspectionDate}
                onChange={e => setNextInspectionDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 text-slate-900"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors disabled:opacity-50 shadow-xs"
            >
              {isSubmitting ? 'Recording Audit...' : 'Save Inspection Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
