import React, { useState } from 'react';
import { RefreshCw, ChevronDown, ExternalLink } from 'lucide-react';
import { useDateRange, PRESETS } from '../lib/DateRangeContext';

export function triggerRefresh() {
  window.dispatchEvent(new CustomEvent('pulse:refresh'));
}

export default function Topbar({ title, subtitle, showDateRange = true }) {
  const { days, setDays, label } = useDateRange();
  const [open, setOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);

  function handleRefresh() {
    setSpinning(true);
    triggerRefresh();
    setTimeout(() => setSpinning(false), 600);
  }

  return (
    <div className="sticky top-0 z-20 border-b border-line bg-white/80 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 md:pl-8">
        <div className="pl-10 md:pl-0">
          <h1 className="text-[19px] font-bold tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="text-[13px] text-muted">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            ShopSphere Demo Store
          </div>

          {showDateRange && (
            <div className="relative">
              <button
                onClick={() => setOpen((o) => !o)}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink hover:bg-slate-50"
              >
                {label}
                <ChevronDown size={14} className="text-muted" />
              </button>
              {open && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
                  <div className="absolute right-0 z-40 mt-1.5 w-44 overflow-hidden rounded-lg border border-line bg-white shadow-card">
                    {PRESETS.map((p) => (
                      <button
                        key={p.days}
                        onClick={() => {
                          setDays(p.days);
                          setOpen(false);
                        }}
                        className={`block w-full px-3.5 py-2.5 text-left text-[13px] hover:bg-slate-50 ${
                          p.days === days ? 'font-semibold text-accent' : 'text-ink'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          <button
            onClick={handleRefresh}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink hover:bg-slate-50"
            aria-label="Refresh"
          >
            <RefreshCw size={16} className={spinning ? 'animate-spin' : ''} />
          </button>

          <a
            href="/demo/"
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-[13px] font-semibold text-white hover:bg-accent-dark lg:flex"
          >
            View demo site
            <ExternalLink size={13} />
          </a>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-[12px] font-semibold text-ink">
            PA
          </div>
        </div>
      </div>
    </div>
  );
}
