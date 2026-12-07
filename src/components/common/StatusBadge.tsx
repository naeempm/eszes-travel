import React from 'react';
import { CheckCircle2, Clock, AlertCircle, XCircle, Sparkles } from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const normalized = status.toLowerCase();

  let styles = 'bg-slate-100 text-slate-700 border-slate-200';
  let Icon = Sparkles;

  if (normalized === 'confirmed' || normalized === 'active' || normalized === 'completed' || normalized === 'approved') {
    styles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    Icon = CheckCircle2;
  } else if (normalized === 'upcoming' || normalized === 'scheduled' || normalized === 'in progress') {
    styles = 'bg-sky-50 text-sky-700 border-sky-200';
    Icon = Clock;
  } else if (normalized === 'pending' || normalized === 'review') {
    styles = 'bg-amber-50 text-amber-700 border-amber-200';
    Icon = AlertCircle;
  } else if (normalized === 'cancelled' || normalized === 'rejected') {
    styles = 'bg-rose-50 text-rose-700 border-rose-200';
    Icon = XCircle;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold border rounded-full ${styles} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};
