import React, { useState } from 'react';
import { Inbox, Copy, Check, ExternalLink } from 'lucide-react';

const SNIPPET = `<script
  src="${typeof window !== 'undefined' ? window.location.origin : ''}/tracker.js"
  data-api-url="${typeof window !== 'undefined' ? window.location.origin : ''}/api/events">
</script>`;

export function NoTrackingData({ heading = 'No activity yet', description }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(SNIPPET).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div className="flex flex-col items-center rounded-xl2 border border-dashed border-line bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
        <Inbox size={22} />
      </div>
      <h3 className="mt-4 text-[16px] font-semibold text-ink">{heading}</h3>
      <p className="mt-1.5 max-w-sm text-[13.5px] text-muted">
        {description || 'This dashboard fills in automatically once visitors start interacting with a tracked website. Install the snippet below, or try the demo store to generate sample data in seconds.'}
      </p>

      <div className="mt-5 w-full max-w-md text-left">
        <div className="flex items-center justify-between rounded-t-lg border border-b-0 border-line bg-slate-50 px-3 py-1.5">
          <span className="text-[11.5px] font-medium text-muted">Tracking snippet</span>
          <button onClick={copy} className="flex items-center gap-1 text-[11.5px] font-medium text-accent hover:text-accent-dark">
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre className="overflow-x-auto rounded-b-lg border border-line bg-ink px-3 py-3 text-left text-[11.5px] leading-relaxed text-slate-200">
{SNIPPET}
        </pre>
      </div>

      <a
        href="/demo/"
        target="_blank"
        rel="noreferrer"
        className="mt-5 flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-accent-dark"
      >
        Open the ShopSphere demo store
        <ExternalLink size={14} />
      </a>
    </div>
  );
}

export default function EmptyState({ heading, description, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center rounded-xl2 border border-dashed border-line bg-white px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-muted">
        <Icon size={20} />
      </div>
      <h3 className="mt-3 text-[15px] font-semibold text-ink">{heading}</h3>
      {description && <p className="mt-1.5 max-w-sm text-[13px] text-muted">{description}</p>}
    </div>
  );
}
