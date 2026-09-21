import React from 'react';
import { Building2 } from 'lucide-react';

interface PageLoaderProps {
  label?: string;
}

export const PageLoader: React.FC<PageLoaderProps> = ({ label = 'Loading platform records...' }) => {
  return (
    <div className="min-h-[400px] flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-150">
      <div className="relative mb-4">
        <div className="w-12 h-12 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
          <Building2 className="w-6 h-6 animate-pulse" />
        </div>
        <div className="absolute -inset-1 rounded-xl border border-blue-300 animate-ping opacity-25 pointer-events-none"></div>
      </div>
      <p className="text-xs font-medium text-slate-500 tracking-wide">
        {label}
      </p>
    </div>
  );
};
