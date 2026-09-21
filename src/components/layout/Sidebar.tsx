import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Building2, 
  ClipboardCheck, 
  Wrench, 
  FileText, 
  BarChart3, 
  Settings, 
  Plus, 
  Radio, 
  AlertTriangle,
  LogOut,
  HelpCircle,
  User as UserIcon
} from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { noticeRepository } from '../../repositories';

interface SidebarProps {
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [openNoticeCount, setOpenNoticeCount] = useState<number>(0);

  useEffect(() => {
    const notices = noticeRepository.getOpen();
    setOpenNoticeCount(notices.length);
  }, [location.pathname]);

  const navItems = [
    { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Buildings', path: '/buildings', icon: Building2 },
    { label: 'Notices', path: '/notices', icon: AlertTriangle, badge: openNoticeCount },
    { label: 'Inspections', path: '/inspections', icon: ClipboardCheck },
    { label: 'Maintenance', path: '/maintenance', icon: Wrench },
    { label: 'Documents', path: '/documents', icon: FileText },
    { label: 'Reports', path: '/reports', icon: BarChart3 },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  const isActive = (path: string) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(path);
  };

  const handleSignOut = async () => {
    if (onCloseMobile) onCloseMobile();
    await logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between h-full select-none">
      <div>
        {/* Brand Header */}
        <div className="h-16 border-b border-slate-200 px-5 flex items-center justify-between">
          <Link 
            to="/dashboard" 
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 text-slate-900 group"
          >
            <div className="w-8 h-8 rounded bg-blue-700 text-white flex items-center justify-center font-bold text-sm shadow-xs group-hover:bg-blue-800 transition-colors">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight text-slate-900 block leading-tight">
                Building DNA
              </span>
              <span className="text-[10px] font-medium text-slate-400 block tracking-wide uppercase">
                Lifecycle Platform
              </span>
            </div>
          </Link>
        </div>

        {/* Quick Action Button */}
        <div className="p-4">
          <Link
            to="/buildings/new"
            onClick={onCloseMobile}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Building</span>
          </Link>
        </div>

        {/* Navigation List */}
        <nav className="px-3 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = isActive(item.path);
            const badgeCount = item.badge;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={`flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700 font-bold border-l-2 border-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-blue-700' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {badgeCount !== undefined && badgeCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-full flex items-center justify-center">
                    {badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Node Indicator */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/50 space-y-3">
        {/* Node device status indicator */}
        <div className="p-2 bg-white rounded border border-slate-200 text-[11px] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Radio className="w-3 h-3 text-emerald-600" />
            <span className="text-slate-600 font-medium">Portable Node: PIN-001</span>
          </div>
          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-mono font-medium" title="Portable inspection node reusable across buildings">
            Demo Sensor
          </span>
        </div>

        {/* User profile */}
        <div className="flex items-center justify-between pt-1">
          <Link
            to="/profile"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 hover:opacity-80 transition-opacity truncate mr-2"
            title="View Profile"
          >
            <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-100 flex items-center justify-center font-bold text-xs shrink-0 font-mono">
              {user ? user.fullName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() : 'AD'}
            </div>
            <div className="truncate">
              <div className="text-xs font-bold text-slate-900 leading-tight truncate">
                {user ? user.fullName : 'Inspectorate Cell'}
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                {user ? user.role : 'Municipal Authority'}
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={handleSignOut}
              title="Sign Out"
              className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
            <Link
              to="/about"
              onClick={onCloseMobile}
              title="About Platform"
              className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
};
