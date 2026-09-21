import React from 'react';
import { BuildingStatus, InspectionResult } from '../../types/building';

interface StatusBadgeProps {
  status: BuildingStatus | InspectionResult | string;
  type?: string;
  size?: 'sm' | 'md' | 'lg';
  showDot?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ 
  status, 
  size = 'md',
  showDot = true 
}) => {
  const normalized = status.toLowerCase();

  let colors = 'bg-slate-100 text-slate-700 border-slate-200';
  let dotColor = 'bg-slate-400';

  if (normalized === 'good' || normalized === 'passed' || normalized === 'completed' || normalized === 'low') {
    colors = 'bg-emerald-50 text-emerald-800 border-emerald-200';
    dotColor = 'bg-emerald-600';
  } else if (normalized === 'attention required' || normalized === 'in progress' || normalized === 'due soon' || normalized === 'moderate' || normalized === 'fair') {
    colors = 'bg-amber-50 text-amber-800 border-amber-200';
    dotColor = 'bg-amber-500';
  } else if (normalized === 'critical' || normalized === 'overdue' || normalized === 'elevated' || normalized === 'poor') {
    colors = 'bg-rose-50 text-rose-800 border-rose-200';
    dotColor = 'bg-rose-600';
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-1 font-medium',
    lg: 'text-sm px-3 py-1.5 font-semibold'
  }[size];

  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-full ${colors} ${sizeClasses}`}>
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />}
      <span>{status}</span>
    </span>
  );
};
