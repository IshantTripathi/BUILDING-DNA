import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, Printer, ExternalLink, Copy, Check } from 'lucide-react';
import { BuildingRecord } from '../../types/building';

interface QRCodeModalProps {
  building: BuildingRecord;
  isOpen: boolean;
  onClose: () => void;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({ building, isOpen, onClose }) => {
  const [copied, setCopied] = React.useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  if (!isOpen) return null;

  const profileUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/building/${building.id}` 
    : `https://buildingdna.civic/building/${building.id}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPNG = () => {
    const svgElement = svgRef.current;
    if (!svgElement) return;

    const svgString = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    canvas.width = 600;
    canvas.height = 600;

    img.onload = () => {
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 50, 50, 500, 500);

      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `BUILDING-DNA-${building.id}-QR.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgString)));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      {/* Printable verification plaque wrapper (will be styled specifically for @media print) */}
      <div className="hidden print:block print-surface bg-white p-8 max-w-lg mx-auto border-4 border-slate-900 text-center font-sans">
        <div className="border-b-2 border-slate-900 pb-4 mb-6">
          <div className="text-2xl font-bold tracking-tight text-slate-900 uppercase">
            BUILDING DNA
          </div>
          <div className="text-xs tracking-widest text-slate-600 uppercase font-semibold">
            CIVIC DIGITAL INFRASTRUCTURE RECORD
          </div>
        </div>

        <div className="my-6 flex justify-center">
          <QRCodeSVG 
            value={profileUrl}
            size={240}
            level="H"
            includeMargin={true}
          />
        </div>

        <div className="space-y-1 mb-6">
          <div className="text-lg font-mono font-bold text-slate-900">
            Building ID: {building.id}
          </div>
          <div className="text-base font-semibold text-slate-800">
            {building.name}
          </div>
          <div className="text-xs text-slate-600">
            {building.address}, {building.location}
          </div>
        </div>

        <div className="border-t-2 border-slate-900 pt-4 text-xs text-slate-700">
          <p className="font-medium">Scan QR code to access structural approvals, inspection logs, and lifecycle records.</p>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">{profileUrl}</p>
        </div>
      </div>

      {/* Interactive on-screen modal */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full overflow-hidden no-print animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Building Digital Identity QR
            </h3>
            <p className="text-xs text-slate-500">
              Official QR code for public verification
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* QR Display Card */}
        <div className="p-6 text-center">
          <div className="inline-block p-4 bg-white rounded-lg border border-slate-200 shadow-sm mb-4">
            <QRCodeSVG 
              ref={svgRef}
              value={profileUrl}
              size={200}
              level="H"
              includeMargin={true}
            />
          </div>

          <div className="space-y-1 mb-4">
            <div className="font-mono text-sm font-bold text-blue-700 bg-blue-50 inline-block px-2.5 py-0.5 rounded border border-blue-200">
              {building.id}
            </div>
            <h4 className="text-sm font-semibold text-slate-900">
              {building.name}
            </h4>
            <p className="text-xs text-slate-500">
              Scan with any mobile camera to open this building's verified digital profile.
            </p>
          </div>

          {/* Copy link input */}
          <div className="flex items-center gap-1.5 p-1.5 bg-slate-50 rounded border border-slate-200 text-xs text-slate-600 mb-5">
            <span className="truncate flex-1 font-mono text-[11px] text-left px-2">
              {profileUrl}
            </span>
            <button
              onClick={handleCopyLink}
              className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded transition-colors flex items-center gap-1"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleDownloadPNG}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md transition-colors"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Download PNG</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md shadow-sm transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Plaque</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-center text-xs text-slate-500">
          Mountable QR plaques can be affixed at main entrance or reception.
        </div>
      </div>
    </div>
  );
};
