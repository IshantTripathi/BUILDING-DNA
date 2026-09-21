import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Shield, Globe, FileCheck2, QrCode } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm border-t border-slate-800 mt-auto no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5 text-white">
              <div className="w-8 h-8 rounded bg-blue-600 text-white flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="font-bold text-base tracking-tight text-white">
                Building DNA
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              A digital identity and lifecycle registry system for urban buildings. Unifying construction records, regulatory approvals, structural inspections, and maintenance ledgers.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-slate-400">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Civic Registry Node Active</span>
            </div>
          </div>

          {/* Quick Registry Links */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">
              Platform Registry
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/buildings" className="hover:text-white transition-colors">
                  Search Buildings Directory
                </Link>
              </li>
              <li>
                <Link to="/building/BLD-0001" className="hover:text-white transition-colors">
                  Sample Record (BLD-0001)
                </Link>
              </li>
              <li>
                <Link to="/admin/add-building" className="hover:text-white transition-colors">
                  Register New Building
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Municipal Admin Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Standards & SDGs */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">
              Civic Infrastructure
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  UN SDG 9: Industry & Infrastructure
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Structural Audit Standards
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Lifecycle Transparency
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  QR Plaque Verification
                </Link>
              </li>
            </ul>
          </div>

          {/* Prototype Notice */}
          <div className="bg-slate-800/60 p-4 rounded border border-slate-700/60 text-xs">
            <div className="flex items-center gap-1.5 text-slate-200 font-semibold mb-1.5">
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              <span>Demonstration Notice</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Building DNA is a prototype system developed for proof-of-concept testing. All municipal clearances, structural health ratings, and entity names shown are fictional specimens.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Building DNA Civic Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/about" className="hover:text-slate-400 transition-colors">About the Project</Link>
            <Link to="/buildings" className="hover:text-slate-400 transition-colors">Building Index</Link>
            <Link to="/admin" className="hover:text-slate-400 transition-colors">Admin Console</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
