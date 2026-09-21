import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Menu, 
  Search, 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { noticeRepository } from '../../repositories';
import type { NoticeRecord } from '../../types/notice';
import { useAuth } from '../../auth/AuthProvider';
import { GlobalSearchModal } from '../common/GlobalSearchModal';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const location = useLocation();
  const { user } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [openNotices, setOpenNotices] = useState<NoticeRecord[]>([]);

  useEffect(() => {
    setOpenNotices(noticeRepository.getOpen());
  }, [location.pathname]);

  // Compute clean breadcrumb/title from path
  const getTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return { title: 'Portfolio Overview', subtitle: 'Building lifecycle status and operational alerts' };
    if (path === '/buildings') return { title: 'Buildings Directory', subtitle: 'Centralized registry of structural profiles and digital IDs' };
    if (path === '/buildings/new') return { title: 'Register Building', subtitle: 'Issue digital identity and initialize lifecycle records' };
    if (path.startsWith('/building/')) return { title: 'Building Lifecycle Profile', subtitle: 'Digital infrastructure record and telemetry history' };
    if (path === '/inspections') return { title: 'Inspections & Audits', subtitle: 'Statutory safety checks and non-destructive evaluations' };
    if (path.startsWith('/inspections/')) return { title: 'Inspection Report Detail', subtitle: 'Audit findings and physical instrument telemetry' };
    if (path === '/maintenance') return { title: 'Maintenance Ledger', subtitle: 'Preventive servicing, contractor records, and repair costs' };
    if (path === '/documents') return { title: 'Digital Documents', subtitle: 'Archived statutory clearances, approvals, and certificates' };
    if (path === '/reports') return { title: 'Reports & Analytics', subtitle: 'Standardized printable lifecycle and audit reports' };
    if (path === '/settings') return { title: 'Platform Settings', subtitle: 'Data administration, backups, and demo state management' };
    if (path === '/notices') return { title: 'Compliance & Anomaly Notices', subtitle: 'Automated statutory triggers and remediation work orders' };
    if (path === '/profile') return { title: 'Officer Profile', subtitle: 'Municipal credentials and assigned security clearances' };
    if (path === '/about') return { title: 'About Building DNA', subtitle: 'Operational framework and SDG 9 infrastructure context' };
    return { title: 'Building DNA', subtitle: 'Building lifecycle and inspection management' };
  };

  const current = getTitle();

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 select-none">
        {/* Left: Mobile menu toggle + Page title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {current.title}
            </h1>
            <p className="hidden sm:block text-[11px] text-slate-400 font-normal">
              {current.subtitle}
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Global Search Bar Trigger */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-500 transition-colors w-36 sm:w-64 justify-between"
          >
            <div className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span className="truncate">Search records...</span>
            </div>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-mono text-slate-400 bg-white border border-slate-200 rounded">
              Ctrl+K
            </kbd>
          </button>

          {/* Notification Bell (Displays unread notice count) */}
          <div className="relative">
            <button
              onClick={() => setIsAlertsOpen(!isAlertsOpen)}
              className="p-2 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 relative transition-colors flex items-center"
              title="Notices & Alerts"
            >
              <Bell className="w-4 h-4" />
              {openNotices.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                  {openNotices.length}
                </span>
              )}
            </button>

            {isAlertsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-lg border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Active Notices & Anomalies</span>
                  <span className="text-[10px] font-mono text-slate-500 font-semibold">
                    {openNotices.length} open
                  </span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
                  {openNotices.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 italic text-[11px]">
                      No active critical or overdue compliance alerts.
                    </div>
                  ) : (
                    openNotices.slice(0, 5).map(notice => (
                      <Link
                        key={notice.id}
                        to="/notices"
                        onClick={() => setIsAlertsOpen(false)}
                        className="p-3 hover:bg-slate-50 block transition-colors"
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-mono font-bold text-blue-700 text-[11px]">{notice.buildingId}</span>
                          <span className={`text-[9px] font-semibold px-1.5 py-0.2 rounded uppercase ${
                            notice.severity === 'Critical' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {notice.severity}
                          </span>
                        </div>
                        <div className="font-semibold text-slate-900 truncate">{notice.title}</div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">{notice.description}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{notice.triggerSource} • {new Date(notice.createdAt).toLocaleDateString('en-IN')}</div>
                      </Link>
                    ))
                  )}
                </div>
                <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-center flex items-center justify-between text-[11px]">
                  <Link
                    to="/notices"
                    onClick={() => setIsAlertsOpen(false)}
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    View All Notices in Center →
                  </Link>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsAlertsOpen(false)}
                    className="text-slate-500 hover:text-slate-800"
                  >
                    Dashboard
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Pill */}
          {user && (
            <Link
              to="/profile"
              className="flex items-center gap-2 pl-2 border-l border-slate-200 hover:opacity-80 transition-opacity"
              title="View Officer Profile"
            >
              <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center font-mono">
                {user.fullName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
              </div>
              <div className="hidden lg:block text-left">
                <div className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[120px]">
                  {user.fullName}
                </div>
                <div className="text-[10px] text-slate-400 leading-none">
                  {user.role}
                </div>
              </div>
            </Link>
          )}

          {/* Public Portal link */}
          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 px-2 py-1 rounded hover:bg-slate-50 border border-slate-200 transition-colors"
            title="Switch to Public Entry"
          >
            <span>Public Entry</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </Link>
        </div>
      </header>

      {/* Global Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
};
