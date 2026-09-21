import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Search, 
  Plus, 
  Filter, 
  Eye, 
  Building2, 
  ShieldCheck, 
  ExternalLink,
  Shield,
  Download
} from 'lucide-react';
import { documentRepository, buildingRepository } from '../repositories';
import { exportToCSV } from '../utils/csvExport';
import type { DigitalDocument, DocumentType, BuildingRecord } from '../types/building';
import { DocumentViewerModal } from '../components/common/DocumentViewerModal';

const DOC_TYPES: DocumentType[] = [
  'Approval',
  'Completion',
  'Occupancy',
  'Inspection',
  'Maintenance',
  'Other'
];

export const DocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<DigitalDocument[]>([]);
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [visibilityFilter, setVisibilityFilter] = useState<string>('All');

  // Modal
  const [selectedDoc, setSelectedDoc] = useState<DigitalDocument | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingRecord | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  // Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadBuildingId, setUploadBuildingId] = useState('');
  const [uploadName, setUploadName] = useState('');
  const [uploadType, setUploadType] = useState<DocumentType>('Approval');
  const [uploadAuthority, setUploadAuthority] = useState('');
  const [uploadRef, setUploadRef] = useState('');
  const [uploadVisibility, setUploadVisibility] = useState<'Public' | 'Internal'>('Public');

  const loadData = async () => {
    try {
      const [docs, bList] = await Promise.all([
        documentRepository.getAll(),
        buildingRepository.getAll()
      ]);
      setDocuments(docs);
      setBuildings(bList);
      if (bList.length > 0 && !uploadBuildingId) {
        setUploadBuildingId(bList[0].id);
      }
    } catch (err) {
      console.error('Error loading documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleExportCSV = () => {
    exportToCSV(
      'building-dna-documents',
      filtered,
      [
        { header: 'Document ID', accessor: (d: DigitalDocument) => d.id },
        { header: 'Document Title', accessor: (d: DigitalDocument) => d.name },
        { header: 'Building ID', accessor: (d: DigitalDocument) => d.buildingId },
        { header: 'Building Name', accessor: (d: DigitalDocument) => d.buildingName || '' },
        { header: 'Category', accessor: (d: DigitalDocument) => d.type },
        { header: 'Issue Date', accessor: (d: DigitalDocument) => d.issueDate },
        { header: 'Issuing Authority', accessor: (d: DigitalDocument) => d.issuingAuthority },
        { header: 'Reference No', accessor: (d: DigitalDocument) => d.referenceNumber },
        { header: 'Visibility', accessor: (d: DigitalDocument) => d.visibility },
        { header: 'File Size', accessor: (d: DigitalDocument) => d.fileSize },
        { header: 'Verified', accessor: (d: DigitalDocument) => d.verified ? 'Yes' : 'No' }
      ]
    );
  };

  const filtered = useMemo(() => {
    return documents.filter(d => {
      const q = query.trim().toLowerCase();
      const matchesQ = !q || (
        d.name.toLowerCase().includes(q) ||
        d.referenceNumber.toLowerCase().includes(q) ||
        d.issuingAuthority.toLowerCase().includes(q) ||
        (d.buildingName && d.buildingName.toLowerCase().includes(q)) ||
        (d.buildingId && d.buildingId.toLowerCase().includes(q))
      );

      const matchesType = typeFilter === 'All' || d.type === typeFilter;
      const matchesVis = visibilityFilter === 'All' || d.visibility === visibilityFilter;

      return matchesQ && matchesType && matchesVis;
    });
  }, [documents, query, typeFilter, visibilityFilter]);

  const handleOpenDoc = (doc: DigitalDocument) => {
    setSelectedDoc(doc);
    const b = buildings.find(item => item.id.toUpperCase() === doc.buildingId.toUpperCase());
    setSelectedBuilding(b || null);
    setIsViewerOpen(true);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadName.trim() || !uploadBuildingId) return;

    documentRepository.create(uploadBuildingId, {
      name: uploadName.trim(),
      type: uploadType,
      issueDate: new Date().toISOString().split('T')[0],
      issuingAuthority: uploadAuthority.trim() || 'Municipal Authority',
      referenceNumber: uploadRef.trim() || `DOC-${Date.now().toString().slice(-4)}`,
      fileSize: '1.8 MB',
      visibility: uploadVisibility,
      verified: true
    });

    setIsUploadOpen(false);
    setUploadName('');
    setUploadRef('');
    setUploadAuthority('');
    loadData();
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Digital Documents Repository
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Statutory sanctions, occupancy permits, completion certificates, and structural audit reports
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded shadow-2xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setIsUploadOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Upload Document Record</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by document title, reference number, authority, or building..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-1 focus:ring-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
          >
            <option value="All">All Categories</option>
            {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>

          <select
            value={visibilityFilter}
            onChange={e => setVisibilityFilter(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-700 font-medium focus:outline-none"
          >
            <option value="All">All Visibility</option>
            <option value="Public">Public (QR Visible)</option>
            <option value="Internal">Internal (Admin Only)</option>
          </select>

          {(query || typeFilter !== 'All' || visibilityFilter !== 'All') && (
            <button
              onClick={() => { setQuery(''); setTypeFilter('All'); setVisibilityFilter('All'); }}
              className="text-slate-500 hover:text-slate-800 underline px-1 py-1"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Documents Table (Section 20 from Prompt) */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-2.5 bg-slate-50/60 border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Displaying <strong className="text-slate-800 font-mono">{filtered.length}</strong> archived digital documents</span>
          <span>Regulatory archive</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th scope="col" className="px-5 py-2.5">Document Title</th>
                <th scope="col" className="px-4 py-2.5">Building</th>
                <th scope="col" className="px-4 py-2.5">Category</th>
                <th scope="col" className="px-4 py-2.5">Issue Date</th>
                <th scope="col" className="px-4 py-2.5">Issuing Authority</th>
                <th scope="col" className="px-4 py-2.5">Reference No</th>
                <th scope="col" className="px-4 py-2.5">Visibility</th>
                <th scope="col" className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-400 italic">
                    No documents match the current search filters.
                  </td>
                </tr>
              ) : (
                filtered.map(doc => (
                  <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3 font-semibold text-slate-900">
                      <div className="flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                        <span>{doc.name}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <Link to={`/building/${doc.buildingId}`} className="font-medium text-slate-700 hover:text-blue-700">
                        {doc.buildingName || doc.buildingId}
                      </Link>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-800">
                      {doc.type}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap font-mono text-slate-700">
                      {doc.issueDate}
                    </td>

                    <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                      {doc.issuingAuthority}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap font-mono text-slate-500">
                      {doc.referenceNumber}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        doc.visibility === 'Public' 
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {doc.visibility}
                      </span>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <button
                        onClick={() => handleOpenDoc(doc)}
                        className="text-blue-700 hover:text-blue-900 font-semibold text-[11px] inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Specimen Viewer Modal */}
      {selectedDoc && selectedBuilding && (
        <DocumentViewerModal
          document={selectedDoc}
          building={selectedBuilding}
          isOpen={isViewerOpen}
          onClose={() => setIsViewerOpen(false)}
        />
      )}

      {/* Upload Document Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full p-6 text-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Upload Digital Document Record</h3>
            <form onSubmit={handleUploadSubmit} className="space-y-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Target Building</label>
                <select
                  value={uploadBuildingId}
                  onChange={e => setUploadBuildingId(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                >
                  {buildings.map(b => (
                    <option key={b.id} value={b.id}>{b.id} — {b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Document Title</label>
                <input
                  type="text"
                  placeholder="e.g. Electrical Safety NOC"
                  value={uploadName}
                  onChange={e => setUploadName(e.target.value)}
                  required
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={uploadType}
                    onChange={e => setUploadType(e.target.value as DocumentType)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  >
                    {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Visibility</label>
                  <select
                    value={uploadVisibility}
                    onChange={e => setUploadVisibility(e.target.value as 'Public' | 'Internal')}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  >
                    <option value="Public">Public (QR Visible)</option>
                    <option value="Internal">Internal (Admin Only)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Issuing Authority</label>
                <input
                  type="text"
                  placeholder="e.g. Directorate of Electrical Safety"
                  value={uploadAuthority}
                  onChange={e => setUploadAuthority(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Reference / Sanction No</label>
                <input
                  type="text"
                  placeholder="e.g. NOC/2026/EL-094"
                  value={uploadRef}
                  onChange={e => setUploadRef(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded shadow-xs"
                >
                  Save Document Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
