import React, { useState } from 'react';
import { Info, RotateCcw, Check } from 'lucide-react';
import { storageService } from '../../services/storage';

export const DemoBanner: React.FC = () => {
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleReset = () => {
    if (window.confirm('Reset all demo building data to initial baseline records? Any new buildings created will be replaced by the default 5 demo buildings.')) {
      storageService.resetToDemoData();
      setResetSuccess(true);
      setTimeout(() => {
        window.location.reload();
      }, 700);
    }
  };

  return (
    <div className="bg-slate-900 text-slate-200 text-xs px-4 py-2 border-b border-slate-800 no-print">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono text-[10px] font-semibold tracking-wider border border-blue-400/30">
            DEMO MODE
          </span>
          <span className="text-slate-300">
            Building DNA is a prototype concept developed for demonstration purposes. Data shown is fictional.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors underline-offset-4 hover:underline"
            title="Restore default 5 fictional buildings"
          >
            {resetSuccess ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Reset Complete</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-3 h-3 text-slate-400" />
                <span>Reset Demo Records</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
