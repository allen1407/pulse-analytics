import React, { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import Topbar from '../components/Topbar';
import Card from '../components/Card';
import { api } from '../lib/api';
import useRefreshSignal from '../hooks/useRefreshSignal';

const PROJECT_NAME = 'ShopSphere Demo Store';
const PROJECT_ID = 'pulse_proj_demo001';

function snippet() {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://your-deployed-domain.com';
  return `<script\n  src="${origin}/tracker.js"\n  data-api-url="${origin}/api/events">\n</script>`;
}

function StatusDot({ ok }) {
  return <span className={`h-2 w-2 rounded-full ${ok ? 'bg-success' : 'bg-rose-500'}`} />;
}

export default function Settings() {
  const refreshTick = useRefreshSignal();
  const [copied, setCopied] = useState(false);
  const [health, setHealth] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    let active = true;
    setHealth((h) => ({ ...h, loading: true }));
    api
      .health()
      .then((data) => active && setHealth({ loading: false, data, error: null }))
      .catch((err) => active && setHealth({ loading: false, data: null, error: err.message }));
    return () => {
      active = false;
    };
  }, [refreshTick]);

  function copy() {
    navigator.clipboard.writeText(snippet()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div>
      <Topbar title="Settings" subtitle="Project details and tracking installation" showDateRange={false} />
      <div className="grid grid-cols-1 gap-5 px-6 py-6 md:px-8 lg:grid-cols-3">
        <Card title="Project" className="lg:col-span-1">
          <dl className="space-y-4 text-[13px]">
            <div>
              <dt className="text-muted">Project name</dt>
              <dd className="mt-0.5 font-semibold text-ink">{PROJECT_NAME}</dd>
            </div>
            <div>
              <dt className="text-muted">Project ID</dt>
              <dd className="mt-0.5 font-mono text-[12.5px] text-ink">{PROJECT_ID}</dd>
            </div>
          </dl>
        </Card>

        <Card title="System Status" className="lg:col-span-1">
          <div className="space-y-4 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-muted">API</span>
              <span className="flex items-center gap-2 font-semibold text-ink">
                <StatusDot ok={!health.loading && !health.error} />
                {health.loading ? 'Checking…' : health.error ? 'Unreachable' : 'Operational'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Database</span>
              <span className="flex items-center gap-2 font-semibold text-ink">
                <StatusDot ok={health.data?.db === 'connected'} />
                {health.loading ? 'Checking…' : health.data?.db || 'Unknown'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">API uptime</span>
              <span className="font-semibold text-ink">{health.data ? `${health.data.uptime_seconds}s` : '—'}</span>
            </div>
          </div>
        </Card>

        <Card title="Install the Tracking Snippet" className="lg:col-span-1">
          <p className="mb-3 text-[13px] text-muted">
            Paste this before the closing <code className="rounded bg-slate-100 px-1 py-0.5 text-[12px]">&lt;/body&gt;</code> tag of any site you want to track.
          </p>
          <div className="relative">
            <pre className="overflow-x-auto rounded-lg bg-ink px-3 py-3 text-[11.5px] leading-relaxed text-slate-200">{snippet()}</pre>
            <button
              onClick={copy}
              className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[11.5px] font-medium text-white hover:bg-white/20"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
