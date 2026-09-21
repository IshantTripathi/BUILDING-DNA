import React from 'react';
import { X, FileText, CheckCircle2, ShieldCheck, Download, Calendar, Building, Stamp } from 'lucide-react';
import { DigitalDocument, BuildingRecord } from '../../types/building';

interface DocumentViewerModalProps {
  document: DigitalDocument | null;
  building: BuildingRecord;
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  document,
  building,
  isOpen,
  onClose
}) => {
  if (!isOpen || !document) return null;

  const docTitle = document.title || document.name;

  const handleSimulateDownload = () => {
    alert(`Downloading sample specimen: ${docTitle} (${document.referenceNumber}). Fictional demonstration file.`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Top Bar */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-blue-100 text-blue-700 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                {docTitle}
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                Ref: {document.referenceNumber}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Specimen Sheet Preview */}
        <div className="p-6 bg-slate-100/60">
          <div className="bg-white border-2 border-slate-300 p-8 rounded shadow-sm relative font-sans">
            {/* Specimen watermark */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
              <span className="text-6xl font-black text-slate-900 rotate-[-25deg] select-none">
                SPECIMEN PROTOTYPE
              </span>
            </div>

            {/* Document Header */}
            <div className="border-b pb-4 mb-6 text-center">
              <div className="text-xs tracking-wider text-slate-500 uppercase font-bold">
                {document.issuingAuthority}
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1 uppercase">
                {document.type}
              </h2>
              <div className="text-xs text-slate-500 mt-1">
                Civil Infrastructure & Regulatory Record Registry
              </div>
            </div>

            {/* Document Details Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs mb-6 bg-slate-50 p-4 rounded border border-slate-200">
              <div>
                <span className="text-slate-500 block">Building Identifier:</span>
                <span className="font-mono font-bold text-slate-900">{building.id}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Property / Facility:</span>
                <span className="font-semibold text-slate-900">{building.name}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Document Issue Date:</span>
                <span className="font-medium text-slate-800">{document.issueDate}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Reference Sanction No:</span>
                <span className="font-mono font-medium text-slate-800">{document.referenceNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Address Location:</span>
                <span className="font-medium text-slate-800">{building.address}, {building.location}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Verification Status:</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Registry Verified
                </span>
              </div>
            </div>

            {/* Simulated Clauses / Text */}
            <div className="space-y-3 text-xs text-slate-700 leading-relaxed border-t pt-4">
              <p>
                This document confirms that the subject property, registered under Building DNA unique reference <span className="font-mono font-semibold">{building.id}</span>, complies with standard municipal structural parameters, life safety guidelines, and statutory building bylaws applicable in this jurisdiction.
              </p>
              <p>
                The digital checksum and metadata hash for this record have been filed within the civic property lifecycle ledger. Any structural modification or change in occupancy class requires re-audit and fresh sanction.
              </p>
            </div>

            {/* Seal & Signature Row */}
            <div className="mt-8 pt-4 border-t flex items-end justify-between text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-blue-600 flex items-center justify-center text-blue-700 font-bold text-[9px] text-center p-1 uppercase">
                  Civic Registry Seal
                </div>
                <div className="text-[10px] text-slate-500">
                  Digitally Stamped<br/>
                  Verified Node
                </div>
              </div>

              <div className="text-right">
                <div className="font-serif italic text-slate-800 font-semibold mb-1">
                  Er. P. K. Mathur
                </div>
                <div className="text-[10px] text-slate-500">
                  Authorized Municipal Attestation Officer
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Prototype Disclaimer & Action Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            <span className="font-medium text-slate-700">Demonstration Placeholder:</span> Simulated document preview for prototype evaluation.
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleSimulateDownload}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Specimen PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2 text-xs font-medium text-white bg-slate-800 hover:bg-slate-900 rounded transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
