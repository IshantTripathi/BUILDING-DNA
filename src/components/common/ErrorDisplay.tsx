import React from 'react';
import { AlertCircle, ArrowLeft, RefreshCw, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ErrorDisplayProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  backToUrl?: string;
  backToLabel?: string;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  title = 'Unable to Load Records',
  message = 'An unexpected error occurred while communicating with the data service. Please retry or return to directory.',
  onRetry,
  backToUrl = '/buildings',
  backToLabel = 'Return to Buildings'
}) => {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-8 text-center max-w-md mx-auto my-12 shadow-xs space-y-4">
      <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
        <AlertCircle className="w-6 h-6" />
      </div>

      <div className="space-y-1">
        <h2 className="text-base font-bold text-slate-900">
          {title}
        </h2>
        <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
          {message}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
        {onRetry && (
          <button
            onClick={onRetry}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
        )}

        <Link
          to={backToUrl}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backToLabel}</span>
        </Link>
      </div>
    </div>
  );
};
