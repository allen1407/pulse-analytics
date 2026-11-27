import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import Topbar from '../components/Topbar';
import Card from '../components/Card';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { LoadingState, ErrorState } from '../components/StatusViews';
import { api } from '../lib/api';
import { formatDateTime, shortSessionId, pageLabel } from '../lib/format';
import useRefreshSignal from '../hooks/useRefreshSignal';

export default function EventsPage() {
  const refreshTick = useRefreshSignal();
  const [eventType, setEventType] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: null, data: null });

  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .events({ event_type: eventType, session_id: search || undefined, page, limit: 25 })
      .then((data) => active && setState({ loading: false, error: null, data }))
      .catch((err) => active && setState({ loading: false, error: err.message, data: null }));
    return () => {
      active = false;
    };
  }, [eventType, search, page, refreshTick]);

  const { loading, error, data } = state;

  return (
    <div>
      <Topbar title="Events" subtitle="The raw interaction log behind every chart" showDateRange={false} />
      <div className="px-6 py-6 md:px-8">
        <Card
          action={
            <div className="flex items-center gap-2">
              <select
                value={eventType}
                onChange={(e) => {
                  setPage(1);
                  setEventType(e.target.value);
                }}
                className="rounded-lg border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink outline-none focus:border-accent"
              >
                <option value="">All event types</option>
                <option value="page_view">Page views</option>
                <option value="click">Clicks</option>
              </select>
              <div className="relative">
                <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  value={search}
                  onChange={(e) => {
                    setPage(1);
                    setSearch(e.target.value);
                  }}
                  placeholder="Filter by session ID…"
                  className="w-52 rounded-lg border border-line py-2 pl-8 pr-3 text-[13px] outline-none focus:border-accent"
                />
              </div>
            </div>
          }
        >
          {loading && <LoadingState label="Loading events…" />}
          {!loading && error && <ErrorState message={error} />}
          {!loading && !error && data && data.data.length === 0 && (
            <EmptyState heading="No events found" description="Try clearing your filters, or generate activity on the demo store." />
          )}

          {!loading && !error && data && data.data.length > 0 && (
            <>
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="text-[11.5px] uppercase tracking-wide text-muted">
                    <th className="pb-2.5 font-medium">Type</th>
                    <th className="pb-2.5 font-medium">Session</th>
                    <th className="pb-2.5 font-medium">Page</th>
                    <th className="pb-2.5 font-medium">Details</th>
                    <th className="pb-2.5 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.data.map((e) => (
                    <tr key={e._id}>
                      <td className="py-3 pr-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${
                            e.event_type === 'page_view' ? 'bg-accent/10 text-accent' : 'bg-cyan/10 text-cyan'
                          }`}
                        >
                          {e.event_type === 'page_view' ? 'Page View' : 'Click'}
                        </span>
                      </td>
                      <td className="py-3 font-mono text-[12px] text-muted" title={e.session_id}>{shortSessionId(e.session_id)}</td>
                      <td className="py-3 text-muted" title={e.page_url}>{pageLabel(e.page_url)}</td>
                      <td className="py-3 text-muted">
                        {e.event_type === 'click' && typeof e.metadata?.x === 'number'
                          ? `(${e.metadata.x}, ${e.metadata.y}) on <${(e.metadata.element_tag || '?').toLowerCase()}>`
                          : '—'}
                      </td>
                      <td className="py-3 text-muted">{formatDateTime(e.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} total={data.pagination.total} onChange={setPage} />
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
