import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  X, 
  AlertCircle, 
  AlertTriangle, 
  Building2, 
  Calendar, 
  User, 
  CheckCircle2, 
  Clock, 
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import type { NoticeRecord } from '../../types/notice';
import { noticeService } from '../../services/noticeService';

interface NoticeDetailModalProps {
  notice: NoticeRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onNoticeUpdated: () => void;
}

export const NoticeDetailModal: React.FC<NoticeDetailModalProps> = ({
  notice,
  isOpen,
  onClose,
  onNoticeUpdated
}) => {
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [assigneeName, setAssigneeName] = useState('');
  const [showResolveInput, setShowResolveInput] = useState(false);
  const [showAssignInput, setShowAssignInput] = useState(false);

  if (!isOpen || !notice) return null;

  const handleAcknowledge = () => {
    noticeService.acknowledge(notice.id);
    onNoticeUpdated();
    onClose();
  };

  const handleMarkInProgress = () => {
    noticeService.markInProgress(notice.id);
    onNoticeUpdated();
    onClose();
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigneeName.trim()) return;
    noticeService.assign(notice.id, assigneeName.trim());
    setShowAssignInput(false);
    onNoticeUpdated();
    onClose();
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolutionNotes.trim()) return;
    noticeService.resolve(notice.id, resolutionNotes.trim());
    setShowResolveInput(false);
    onNoticeUpdated();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded flex items-center justify-center ${
              notice.severity === 'Critical' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {notice.severity === 'Critical' ? <ShieldAlert className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-500">{notice.id}</span>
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
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                {notice.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Associated Building */}
          <div className="p-3 bg-slate-50 rounded border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-500" />
              <div>
                <span className="font-semibold text-slate-900">{notice.buildingName}</span>
                <span className="text-[11px] font-mono text-slate-500 ml-2">({notice.buildingId})</span>
              </div>
            </div>
            <Link
              to={`/building/${notice.buildingId}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
            >
              <span>View Building</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          {/* Trigger & Timestamp Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-slate-500">
            <div>
              <span className="block text-slate-400">Trigger Source:</span>
              <span className="font-semibold text-slate-700">{notice.triggerSource}</span>
            </div>
            <div>
              <span className="block text-slate-400">Date Detected:</span>
              <span className="font-mono text-slate-700">{new Date(notice.createdAt).toLocaleDateString('en-IN')}</span>
            </div>
            <div>
              <span className="block text-slate-400">Assigned Inspector:</span>
              <span className="font-medium text-slate-700">{notice.assignedTo || 'Unassigned'}</span>
            </div>
          </div>

          {/* Detailed Observations */}
          <div>
            <span className="font-semibold text-slate-800 block mb-1">Issue Description</span>
            <div className="p-3 bg-white rounded border border-slate-200 text-slate-700 leading-relaxed">
              {notice.description}
            </div>
          </div>

          {/* Recommended Action */}
          <div>
            <span className="font-semibold text-slate-800 block mb-1">Recommended Municipal Action</span>
            <div className="p-3 bg-blue-50/50 rounded border border-blue-100 text-slate-700 leading-relaxed">
              {notice.recommendedAction}
            </div>
          </div>

          {/* Resolution info if resolved */}
          {notice.status === 'Resolved' && notice.resolutionNotes && (
            <div className="p-3 bg-emerald-50 rounded border border-emerald-200 text-emerald-900">
              <span className="font-bold block mb-1">Resolution Summary</span>
              <p className="text-slate-700">{notice.resolutionNotes}</p>
              {notice.resolvedAt && (
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Resolved on: {new Date(notice.resolvedAt).toLocaleString('en-IN')}
                </span>
              )}
            </div>
          )}

          {/* Assign Inspector Input Drawer */}
          {showAssignInput && (
            <form onSubmit={handleAssignSubmit} className="p-3 bg-slate-50 rounded border border-slate-300 space-y-2">
              <label className="block font-semibold text-slate-800 text-[11px]">
                Assign Inspector Name
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikram Sethi, Lead Auditor"
                  value={assigneeName}
                  onChange={e => setAssigneeName(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded text-xs"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-blue-700 text-white rounded font-semibold text-xs hover:bg-blue-800"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setShowAssignInput(false)}
                  className="px-2 py-1.5 bg-slate-200 text-slate-700 rounded text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Resolve Notes Input Drawer */}
          {showResolveInput && (
            <form onSubmit={handleResolveSubmit} className="p-3 bg-slate-50 rounded border border-slate-300 space-y-2">
              <label className="block font-semibold text-slate-800 text-[11px]">
                Resolution & Corrective Work Order Notes *
              </label>
              <textarea
                required
                rows={3}
                placeholder="Document remedial work executed, re-inspection clearance date, or verified permit clearance..."
                value={resolutionNotes}
                onChange={e => setResolutionNotes(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowResolveInput(false)}
                  className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-700 text-white rounded font-semibold text-xs hover:bg-emerald-800"
                >
                  Confirm Resolution
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="text-[11px] text-slate-400">
            Status: <strong>{notice.status}</strong>
          </div>

          <div className="flex items-center gap-2">
            {notice.status === 'Open' && (
              <button
                onClick={handleAcknowledge}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded text-slate-700 font-semibold text-xs"
              >
                Acknowledge
              </button>
            )}

            {notice.status !== 'Resolved' && (
              <>
                <button
                  onClick={() => setShowAssignInput(true)}
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded text-slate-700 font-semibold text-xs"
                >
                  Assign
                </button>

                {notice.status !== 'In Progress' && (
                  <button
                    onClick={handleMarkInProgress}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded text-slate-700 font-semibold text-xs"
                  >
                    Mark In Progress
                  </button>
                )}

                <button
                  onClick={() => setShowResolveInput(true)}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-semibold text-xs"
                >
                  Resolve Notice
                </button>
              </>
            )}

            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
