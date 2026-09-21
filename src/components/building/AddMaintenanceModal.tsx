import React, { useState } from 'react';
import { X, Wrench, AlertCircle, DollarSign, Calendar } from 'lucide-react';
import { MaintenanceCategory, MaintenanceStatus } from '../../types/building';
import { maintenanceRepository } from '../../repositories';

interface AddMaintenanceModalProps {
  buildingId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddMaintenanceModal: React.FC<AddMaintenanceModalProps> = ({
  buildingId,
  isOpen,
  onClose,
  onSuccess
}) => {
  const today = new Date().toISOString().split('T')[0];
  const sixMonthsLater = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [date, setDate] = useState(today);
  const [category, setCategory] = useState<MaintenanceCategory>('Structural');
  const [description, setDescription] = useState('');
  const [contractor, setContractor] = useState('');
  const [cost, setCost] = useState('');
  const [status, setStatus] = useState<MaintenanceStatus>('Completed');
  const [nextCheckDate, setNextCheckDate] = useState(sixMonthsLater);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Description of work performed is required.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      maintenanceRepository.create(buildingId, {
        buildingId,
        date,
        category,
        description: description.trim(),
        contractor: contractor.trim() || 'Internal Facilities Team',
        cost: Number(cost) || 0,
        status,
        nextCheckDate
      });

      setIsSubmitting(false);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Failed to record maintenance. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-blue-700" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Log Maintenance Work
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
                Date Completed / Scheduled *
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
                Category *
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as MaintenanceCategory)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
              >
                <option value="Structural">Structural</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Fire Safety">Fire Safety</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Work Performed Description *
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Polyurethane roof injection waterproofing, secondary valve replacements, elevator safety governor test..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Contractor / Vendor
              </label>
              <input
                type="text"
                placeholder="e.g. Otis Elevator Corp, PWD Division"
                value={contractor}
                onChange={e => setContractor(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Cost Incurred (₹ / $)
              </label>
              <input
                type="number"
                placeholder="e.g. 85000"
                value={cost}
                onChange={e => setCost(e.target.value)}
                min="0"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Work Status *
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as MaintenanceStatus)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
              >
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Scheduled">Scheduled</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Next Recommended Check
              </label>
              <input
                type="date"
                value={nextCheckDate}
                onChange={e => setNextCheckDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-900"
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
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Recording Log...' : 'Save Maintenance Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
