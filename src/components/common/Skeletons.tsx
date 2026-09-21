import React from 'react';

export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({ rows = 5, columns = 5 }) => {
  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden animate-pulse">
      <div className="h-10 bg-slate-50 border-b border-slate-200 px-4 flex items-center gap-4">
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="h-3 bg-slate-200 rounded flex-1"></div>
        ))}
      </div>
      <div className="divide-y divide-slate-100 p-2">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="py-3 px-4 flex items-center gap-4">
            {Array.from({ length: columns }).map((_, c) => (
              <div
                key={c}
                className="h-3 bg-slate-100 rounded"
                style={{ width: `${Math.floor(60 + (c * 15) % 40)}%` }}
              ></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
          <div className="flex justify-between items-center">
            <div className="h-3 bg-slate-200 rounded w-20"></div>
            <div className="w-4 h-4 bg-slate-100 rounded"></div>
          </div>
          <div className="h-6 bg-slate-200 rounded w-12 mt-2"></div>
          <div className="h-2.5 bg-slate-100 rounded w-28"></div>
        </div>
      ))}
    </div>
  );
};

export const BuildingProfileSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Top Header Card */}
      <div className="bg-white p-6 rounded-lg border border-slate-200 space-y-4">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 rounded w-28"></div>
            <div className="h-7 bg-slate-300 rounded w-64"></div>
            <div className="h-3 bg-slate-200 rounded w-80"></div>
          </div>
          <div className="w-24 h-24 bg-slate-100 border border-slate-200 rounded-lg"></div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-slate-100">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 bg-slate-50 rounded p-2 space-y-1">
              <div className="h-2 bg-slate-200 rounded w-12"></div>
              <div className="h-3 bg-slate-300 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="h-10 bg-white border border-slate-200 rounded-lg flex items-center px-2 gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-6 bg-slate-100 rounded w-20"></div>
        ))}
      </div>

      {/* Tab Content Box */}
      <div className="h-80 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="h-4 bg-slate-200 rounded w-48"></div>
        <div className="h-3 bg-slate-100 rounded w-full"></div>
        <div className="h-3 bg-slate-100 rounded w-5/6"></div>
        <div className="h-3 bg-slate-100 rounded w-3/4"></div>
      </div>
    </div>
  );
};
