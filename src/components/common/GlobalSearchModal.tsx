import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Building2, ClipboardCheck, Wrench, X, ArrowRight, AlertTriangle } from 'lucide-react';
import { 
  buildingRepository, 
  inspectionRepository, 
  maintenanceRepository, 
  noticeRepository 
} from '../../repositories';
import type { BuildingRecord, InspectionRecord, MaintenanceRecord } from '../../types/building';
import type { NoticeRecord } from '../../types/notice';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  const [inspections, setInspections] = useState<InspectionRecord[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>([]);
  const [notices, setNotices] = useState<NoticeRecord[]>([]);

  useEffect(() => {
    if (isOpen) {
      Promise.all([
        buildingRepository.getAll(),
        inspectionRepository.getAll(),
        maintenanceRepository.getAll(),
        noticeRepository.getAll()
      ]).then(([b, i, m, n]) => {
        setBuildings(b);
        setInspections(i);
        setMaintenance(m);
        setNotices(n);
      });
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const matchingBuildings = q
    ? buildings.filter(b => 
        b.id.toLowerCase().includes(q) ||
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q) ||
        b.type.toLowerCase().includes(q)
      ).slice(0, 5)
    : [];

  const matchingNotices = q
    ? notices.filter(n =>
        n.id.toLowerCase().includes(q) ||
        n.buildingId.toLowerCase().includes(q) ||
        n.buildingName.toLowerCase().includes(q) ||
        n.title.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q)
      ).slice(0, 4)
    : [];

  const matchingInspections = q
    ? inspections.filter(i => 
        i.id.toLowerCase().includes(q) ||
        i.inspector.toLowerCase().includes(q) ||
        i.type.toLowerCase().includes(q) ||
        i.observations.toLowerCase().includes(q) ||
        (i.buildingName && i.buildingName.toLowerCase().includes(q))
      ).slice(0, 4)
    : [];

  const matchingMaintenance = q
    ? maintenance.filter(m => 
        m.id.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        (m.buildingName && m.buildingName.toLowerCase().includes(q))
      ).slice(0, 4)
    : [];

  const handleSelect = (path: string) => {
    onClose();
    navigate(path);
  };

  const totalResults = matchingBuildings.length + matchingNotices.length + matchingInspections.length + matchingMaintenance.length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 p-4">
      <div className="bg-white rounded-lg border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        {/* Input Bar */}
        <div className="p-3 border-b border-slate-200 flex items-center gap-3 bg-slate-50/70">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search buildings (e.g. BLD-0001, Central Library), inspections, or maintenance..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none font-medium"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-600 p-1">
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-white border border-slate-200 rounded">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-2 divide-y divide-slate-100 text-xs">
          {!q && (
            <div className="py-8 text-center text-slate-400 text-xs">
              Type to search across buildings, inspection records, and maintenance logs.
            </div>
          )}

          {q && totalResults === 0 && (
            <div className="py-8 text-center text-slate-500 text-xs">
              No matching records found for "{query}".
            </div>
          )}

          {/* Buildings Section */}
          {matchingBuildings.length > 0 && (
            <div className="py-2">
              <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Buildings ({matchingBuildings.length})
              </div>
              <div className="space-y-1">
                {matchingBuildings.map(b => (
                  <button
                    key={b.id}
                    onClick={() => handleSelect(`/building/${b.id}`)}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center justify-between group transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 border border-blue-100">
                        <Building2 className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span>{b.name}</span>
                          <span className="font-mono text-[10px] text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                            {b.id}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {b.type} • {b.location}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Compliance Notices Section */}
          {matchingNotices.length > 0 && (
            <div className="py-2">
              <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Compliance & Anomaly Notices ({matchingNotices.length})
              </div>
              <div className="space-y-1">
                {matchingNotices.map(n => (
                  <button
                    key={n.id}
                    onClick={() => handleSelect('/notices')}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center justify-between group transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded flex items-center justify-center shrink-0 border ${
                        n.severity === 'Critical' 
                          ? 'bg-rose-50 text-rose-700 border-rose-200' 
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span>{n.title}</span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                            n.severity === 'Critical' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-800'
                          }`}>
                            {n.severity}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {n.buildingId} • {n.buildingName} • Status: {n.status}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Inspections Section */}
          {matchingInspections.length > 0 && (
            <div className="py-2">
              <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Inspections ({matchingInspections.length})
              </div>
              <div className="space-y-1">
                {matchingInspections.map(i => (
                  <button
                    key={i.id}
                    onClick={() => handleSelect(`/inspections/${i.id}`)}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center justify-between group transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                        <ClipboardCheck className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span className="font-mono text-[11px] text-slate-800">{i.id}</span>
                          <span>• {i.type}</span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded ${i.result === 'Passed' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                            {i.result}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {i.buildingName || i.buildingId} • {i.date}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Maintenance Section */}
          {matchingMaintenance.length > 0 && (
            <div className="py-2">
              <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Maintenance ({matchingMaintenance.length})
              </div>
              <div className="space-y-1">
                {matchingMaintenance.map(m => (
                  <button
                    key={m.id}
                    onClick={() => handleSelect(`/building/${m.buildingId}`)}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center justify-between group transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-100">
                        <Wrench className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span className="font-mono text-[11px] text-slate-800">{m.id}</span>
                          <span>• {m.category}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-md">
                          {m.description}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Navigate using results to view building profiles or audit reports</span>
          <span>Building DNA Unified Registry</span>
        </div>
      </div>
    </div>
  );
};
