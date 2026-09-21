import React, { useState } from 'react';
import { X, ClipboardCheck, Calendar, User, AlertCircle } from 'lucide-react';
import { InspectionType, InspectionResult } from '../../types/building';
import { storageService } from '../../services/storage';

interface AddInspectionModalProps {
  buildingId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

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

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspector.trim()) {
      setError('Inspector name or agency is required.');
      return;
    }
    if (!observations.trim()) {
      setError('Technical observations must be recorded.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      storageService.addInspection(buildingId, {
        date,
        type,
        inspector: inspector.trim(),
        result,
        observations: observations.trim(),
        actionRequired: actionRequired.trim() || 'No immediate corrective action mandated.',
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Inspection Date *
              </label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Audit Category *
              </label>
              <select
                value={type}
                onChange={e => setType(e.target.value as InspectionType)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
              >
                <option value="Structural Integrity">Structural Integrity</option>
                <option value="Fire & Life Safety">Fire & Life Safety</option>
                <option value="Electrical & Systems">Electrical & Systems</option>
                <option value="Sanitary & Plumbing">Sanitary & Plumbing</option>
                <option value="Occupancy Audit">Occupancy Audit</option>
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
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
            />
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
              Technical Observations *
            </label>
            <textarea
              rows={3}
              placeholder="Detail structural findings, concrete condition, cracks, load tests, or life safety non-conformities..."
              value={observations}
              onChange={e => setObservations(e.target.value)}
              required
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Action Required / Rectification Order
            </label>
            <input
              type="text"
              placeholder="e.g. Seal expansion joints, jacketing of column C2, or routine compliance."
              value={actionRequired}
              onChange={e => setActionRequired(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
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
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
            />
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
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Recording Audit...' : 'Save Inspection Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
