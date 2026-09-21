import React, { useState, useEffect } from 'react';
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
  ShieldAlert,
  UserCheck
} from 'lucide-react';
import type { NoticeRecord } from '../../types/notice';
import { noticeRepository, profileRepository, assignmentRepository, activityRepository } from '../../repositories';
import { useAuth } from '../../auth';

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
  const { user } = useAuth();
  const inspectors = profileRepository.getInspectors();

  const defaultDueDate = new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split('T')[0];
  const today = new Date().toISOString().split('T')[0];

  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolutionDate, setResolutionDate] = useState(today);
  const [resolvedBy, setResolvedBy] = useState(user ? user.fullName : 'Municipal Audit Officer');

  const [assigneeName, setAssigneeName] = useState(inspectors[0]?.fullName || 'Pooja Verma');
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [assignmentNotes, setAssignmentNotes] = useState('');

  const [showResolveInput, setShowResolveInput] = useState(false);
  const [showAssignInput, setShowAssignInput] = useState(false);

  useEffect(() => {
    if (user) {
      setResolvedBy(user.fullName);
    }
  }, [user]);

  if (!isOpen || !notice) return null;

  const handleAcknowledge = () => {
    noticeRepository.acknowledge(notice.id);
    activityRepository.log({
      type: 'notice_updated',
      buildingId: notice.buildingId,
      buildingName: notice.buildingName,
      description: `Notice ${notice.id} acknowledged by ${user ? user.fullName : 'Municipal Staff'}`,
      actor: user ? user.fullName : 'Municipal Staff'
    });
    onNoticeUpdated();
    onClose();
  };

  const handleMarkInProgress = () => {
    noticeRepository.update(notice.id, { status: 'In Progress' });
    activityRepository.log({
      type: 'notice_updated',
      buildingId: notice.buildingId,
      buildingName: notice.buildingName,
      description: `Notice ${notice.id} status transitioned to In Progress`,
      actor: user ? user.fullName : 'Municipal Staff'
    });
    onNoticeUpdated();
    onClose();
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigneeName.trim()) return;

    noticeRepository.assign(notice.id, assigneeName.trim());

    // Record formal assignment in repository
    assignmentRepository.create({
      noticeId: notice.id,
      buildingId: notice.buildingId,
      buildingName: notice.buildingName,
      assignedTo: assigneeName.trim(),
      assignedBy: user ? user.fullName : 'Administrator',
      dueDate,
      status: 'Pending',
      notes: assignmentNotes.trim() || undefined
    });

    setShowAssignInput(false);
    onNoticeUpdated();
    onClose();
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolutionNotes.trim()) return;

    noticeRepository.resolve(notice.id, resolutionNotes.trim());

    // Complete any pending assignments for this notice
    const assignments = assignmentRepository.getByNoticeId(notice.id);
    assignments.forEach(asg => {
      assignmentRepository.updateStatus(asg.id, 'Completed');
    });

    // Record audit log entry
    activityRepository.log({
      type: 'notice_resolved',
      buildingId: notice.buildingId,
      buildingName: notice.buildingName,
      description: `Notice ${notice.id} resolved on ${resolutionDate}: "${resolutionNotes.trim()}"`,
      actor: resolvedBy.trim() || 'Municipal Auditor'
    });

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
          {/* Building Identification */}
          <div className="p-3 bg-slate-50 rounded border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-700" />
              <div>
                <span className="font-bold text-slate-900 block">{notice.buildingName}</span>
                <span className="font-mono text-[10px] text-slate-500">{notice.buildingId}</span>
              </div>
            </div>
            <Link
              to={`/building/${notice.buildingId}`}
              className="text-[11px] font-semibold text-blue-700 hover:underline flex items-center gap-1"
            >
              <span>View Asset</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          {/* Trigger Context */}
          <div className="grid grid-cols-2 gap-3 text-[11px]">
            <div>
              <span className="text-slate-400 block">Trigger Source</span>
              <span className="font-semibold text-slate-800">{notice.triggerSource}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Created Timestamp</span>
              <span className="font-mono text-slate-800">
                {new Date(notice.createdAt).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <span className="font-semibold text-slate-700 block mb-1">Issue Description</span>
            <div className="p-3 bg-slate-50 rounded border border-slate-200 text-slate-800 leading-relaxed font-normal">
              {notice.description}
            </div>
          </div>

          {/* Recommended Action */}
          <div>
            <span className="font-semibold text-slate-700 block mb-1">Recommended Municipal Directive</span>
            <div className="p-3 bg-blue-50/50 rounded border border-blue-200 text-blue-900 leading-relaxed font-normal">
              {notice.recommendedAction}
            </div>
          </div>

          {/* Current Assignee */}
          {notice.assignedTo && (
            <div className="p-2.5 bg-slate-50 rounded border border-slate-200 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-slate-500" />
                <span className="text-slate-600">Assigned Inspector:</span>
                <span className="font-semibold text-slate-900">{notice.assignedTo}</span>
              </div>
            </div>
          )}

          {/* Resolution Record */}
          {notice.status === 'Resolved' && notice.resolutionNotes && (
            <div className="p-3 bg-emerald-50 rounded border border-emerald-200 space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-800 font-semibold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Resolved & Certified</span>
              </div>
              <p className="text-emerald-900 text-xs">{notice.resolutionNotes}</p>
              {notice.resolvedAt && (
                <div className="text-[10px] text-emerald-700 font-mono pt-1">
                  Resolved on {new Date(notice.resolvedAt).toLocaleDateString()}
                </div>
              )}
            </div>
          )}

          {/* Assign Inspector Input Drawer */}
          {showAssignInput && (
            <form onSubmit={handleAssignSubmit} className="p-3.5 bg-slate-50 rounded border border-slate-300 space-y-3">
              <h4 className="font-bold text-slate-800 text-xs">Assign Inspector & Directive</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                    Select Empanelled Inspector *
                  </label>
                  <select
                    value={assigneeName}
                    onChange={e => setAssigneeName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900 font-medium"
                  >
                    {inspectors.map(insp => (
                      <option key={insp.id} value={insp.fullName}>
                        {insp.fullName} ({insp.organization})
                      </option>
                    ))}
                    <option value="Er. Sunil Kumar">Er. Sunil Kumar (Municipal Structural Cell)</option>
                    <option value="Capt. R. Deshmukh">Capt. R. Deshmukh (Fire Safety Unit)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                    Due Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                  Assignment Instructions / Directives
                </label>
                <input
                  type="text"
                  placeholder="e.g. Conduct non-destructive ultrasound scan and check shear core"
                  value={assignmentNotes}
                  onChange={e => setAssignmentNotes(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAssignInput(false)}
                  className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded text-xs font-medium hover:bg-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-700 text-white rounded font-semibold text-xs hover:bg-blue-800 shadow-xs"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          )}

          {/* Resolve Notes Input Drawer */}
          {showResolveInput && (
            <form onSubmit={handleResolveSubmit} className="p-3.5 bg-slate-50 rounded border border-slate-300 space-y-3">
              <h4 className="font-bold text-slate-800 text-xs">Record Notice Resolution</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                    Resolution Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={resolutionDate}
                    onChange={e => setResolutionDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                    Resolved By (Authorized Officer) *
                  </label>
                  <input
                    type="text"
                    required
                    value={resolvedBy}
                    onChange={e => setResolvedBy(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                  Resolution & Remedial Action Notes *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Document remedial work executed, re-inspection clearance date, or verified permit clearance..."
                  value={resolutionNotes}
                  onChange={e => setResolutionNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowResolveInput(false)}
                  className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded text-xs font-medium hover:bg-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-700 text-white rounded font-semibold text-xs hover:bg-emerald-800 shadow-xs"
                >
                  Confirm Resolution
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-400">
            Status: <strong>{notice.status}</strong>
          </div>

          <div className="flex items-center gap-2">
            {notice.status === 'Open' && (
              <button
                onClick={handleAcknowledge}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded text-slate-700 font-semibold text-xs shadow-2xs"
              >
                Acknowledge
              </button>
            )}

            {notice.status !== 'Resolved' && (
              <>
                <button
                  onClick={() => {
                    setShowAssignInput(true);
                    setShowResolveInput(false);
                  }}
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded text-slate-700 font-semibold text-xs shadow-2xs"
                >
                  Assign Inspector
                </button>

                {notice.status !== 'In Progress' && (
                  <button
                    onClick={handleMarkInProgress}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded text-slate-700 font-semibold text-xs shadow-2xs"
                  >
                    Mark In Progress
                  </button>
                )}

                <button
                  onClick={() => {
                    setShowResolveInput(true);
                    setShowAssignInput(false);
                  }}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-semibold text-xs shadow-xs"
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
