import React from 'react';
import { useAuth } from '../auth/AuthProvider';
import { User, Shield, Building, Calendar, Clock, LogOut, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const UserProfilePage: React.FC = () => {
  const { user, logout, isDemoMode } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleSignOut = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Profile Card */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xl font-mono shadow-xs">
            {user.fullName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                {user.fullName}
              </h1>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider ${
                user.role === 'Administrator' ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
              }`}>
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">
              {user.email}
            </p>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Account Clearances & Metadata */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
          Officer & Department Credentials
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded border border-slate-200 space-y-1">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Building className="w-3.5 h-3.5 text-slate-400" />
              <span>Assigned Organization</span>
            </span>
            <span className="font-semibold text-slate-800 block text-sm">
              {user.organization}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded border border-slate-200 space-y-1">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              <span>Security Clearance Level</span>
            </span>
            <span className="font-semibold text-slate-800 block text-sm">
              {user.role === 'Administrator' ? 'Tier 1 — Full System Administration' : 'Tier 2 — Certified Field Auditor'}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded border border-slate-200 space-y-1">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Account Established</span>
            </span>
            <span className="font-mono text-slate-800 block">
              {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '2025-01-15'}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded border border-slate-200 space-y-1">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Last Active Session</span>
            </span>
            <span className="font-mono text-slate-800 block">
              {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString('en-IN') : 'Active now'}
            </span>
          </div>
        </div>
      </div>

      {/* Operational Role Guidance */}
      <div className="bg-slate-50 rounded-lg border border-slate-200 p-6 space-y-3">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-blue-900 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-blue-700" />
          <span>Operational Privileges Matrix</span>
        </h3>
        <ul className="text-xs text-slate-600 space-y-2">
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0"></span>
            <span><strong>Building Intake & Modifications:</strong> Permitted to register new municipal properties, revise condition classifications, and manage lifecycle events.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0"></span>
            <span><strong>Portable Inspection Node (PIN-001):</strong> Authorized to initiate non-destructive telemetry sessions and log physical structural evaluations.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0"></span>
            <span><strong>Compliance Notice Center:</strong> Authorized to review, assign, and mark structural compliance notices in progress or resolved.</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
