import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

export default function Kpi({ label, value, change, icon: Icon, hint, accent = 'accent' }) {
  const positive = change > 0;
  const flat = !change || change === 0;

  const accentClasses = {
    accent: 'bg-accent/10 text-accent',
    cyan: 'bg-cyan/10 text-cyan',
    success: 'bg-success/10 text-success',
    amber: 'bg-amber-100 text-amber-600',
  };

  return (
    <div className="rounded-xl2 border border-line bg-white p-5 shadow-card" title={hint}>
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-muted">{label}</span>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${accentClasses[accent]}`}>
          <Icon size={16} strokeWidth={2.25} />
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-[28px] font-bold tracking-tight text-ink">{value}</span>
      </div>
      <div className="mt-2 flex items-center gap-1 text-[12.5px]">
        {flat ? (
          <span className="flex items-center gap-1 font-medium text-muted">
            <Minus size={13} /> No change
          </span>
        ) : (
          <span className={`flex items-center gap-1 font-medium ${positive ? 'text-success' : 'text-rose-500'}`}>
            {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {Math.abs(change)}%
          </span>
        )}
        <span className="text-muted">vs. previous period</span>
      </div>
    </div>
  );
}
