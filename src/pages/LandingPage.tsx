import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Search, 
  Plus, 
  ArrowRight, 
  LayoutDashboard, 
  QrCode, 
  FileText, 
  ShieldCheck,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { buildingService } from '../services/buildingService';
import { useAuth } from '../auth/AuthProvider';
import type { BuildingRecord } from '../types/building';
import { StatusBadge } from '../components/common/StatusBadge';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [query, setQuery] = useState('');
  const [recentBuildings, setRecentBuildings] = useState<BuildingRecord[]>([]);

  useEffect(() => {
    const list = buildingService.getAll();
    setRecentBuildings(list.slice(0, 5));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/buildings?q=${encodeURIComponent(query.trim())}`);
    } else {
      navigate('/buildings');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900 flex flex-col">
      {/* Top Quiet Header */}
      <header className="h-16 border-b border-slate-200 bg-white px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-blue-700 text-white flex items-center justify-center font-bold text-sm">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm text-slate-900 block leading-tight">Building DNA</span>
            <span className="text-[10px] text-slate-400 block tracking-wide uppercase">Civic Lifecycle Registry</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-2xs transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Open Dashboard</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded transition-colors"
              >
                <span>Sign In</span>
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors shadow-2xs"
              >
                <span>Create Account</span>
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-12 space-y-10">
        {/* Product Positioning & Search Entry */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Building lifecycle and inspection management.
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed font-normal">
              Maintain a structured digital record for construction history, municipal approvals, structural safety audits, maintenance ledgers, and instrument telemetry.
            </p>
          </div>

          {/* Direct Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch gap-2.5 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Enter building name, ID (e.g. BLD-0001), address, or location..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md shadow-2xs transition-colors shrink-0"
            >
              <span>Search a Building</span>
            </button>

            {!isAuthenticated ? (
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md transition-colors shrink-0"
              >
                <span>Sign In</span>
              </Link>
            ) : (
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md transition-colors shrink-0"
              >
                <span>Dashboard</span>
              </Link>
            )}
          </form>

          {/* Feature Highlights Bar */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="font-semibold text-slate-800 block">Single Digital Record</span>
              <span className="text-[11px] text-slate-400">One ID per structure</span>
            </div>
            <div>
              <span className="font-semibold text-slate-800 block">Verified QR Code</span>
              <span className="text-[11px] text-slate-400">Public physical plaques</span>
            </div>
            <div>
              <span className="font-semibold text-slate-800 block">Inspection Telemetry</span>
              <span className="text-[11px] text-slate-400">Portable node data</span>
            </div>
            <div>
              <span className="font-semibold text-slate-800 block">Maintenance History</span>
              <span className="text-[11px] text-slate-400">Full lifecycle ledger</span>
            </div>
          </div>
        </div>

        {/* Recent Registered Buildings Table */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Recent Building Records
              </h2>
              <p className="text-[11px] text-slate-400">
                Latest properties cataloged with digital identities
              </p>
            </div>

            <Link
              to="/buildings"
              className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1"
            >
              <span>View Directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th scope="col" className="px-6 py-3">Building ID</th>
                  <th scope="col" className="px-6 py-3">Building Name</th>
                  <th scope="col" className="px-6 py-3">Type</th>
                  <th scope="col" className="px-6 py-3">Location</th>
                  <th scope="col" className="px-6 py-3">Built</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {recentBuildings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-3.5 whitespace-nowrap font-mono font-bold text-blue-700">
                      {b.id}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-slate-900">
                      <Link to={`/building/${b.id}`} className="hover:text-blue-700">
                        {b.name}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {b.type}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 max-w-xs truncate">
                      {b.location}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-slate-700">
                      {b.constructionYear}
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <StatusBadge status={b.status} size="sm" />
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/p/${b.id}`}
                          className="text-slate-500 hover:text-slate-900 text-[11px] font-medium"
                          title="Public Verification View"
                        >
                          Public View
                        </Link>
                        <span className="text-slate-200">|</span>
                        <Link
                          to={`/building/${b.id}`}
                          className="text-blue-700 hover:text-blue-800 font-semibold text-[11px]"
                        >
                          Open Profile
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
        <div>Building DNA supports the broader goals of SDG 9 through digital infrastructure management and innovation.</div>
        <div className="flex items-center gap-4 text-slate-400">
          <Link to="/about" className="hover:text-slate-700">About Platform</Link>
          <Link to="/notices" className="hover:text-slate-700">Notice Center</Link>
          <Link to="/dashboard" className="hover:text-slate-700">Staff Dashboard</Link>
        </div>
      </footer>
    </div>
  );
};
