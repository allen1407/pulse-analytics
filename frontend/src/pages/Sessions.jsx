import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import Topbar from '../components/Topbar';
import Card from '../components/Card';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { LoadingState, ErrorState } from '../components/StatusViews';
import { api } from '../lib/api';
import { formatNumber, formatDateTime, shortSessionId } from '../lib/format';
import useRefreshSignal from '../hooks/useRefreshSignal';

export default function Sessions() {
  const navigate = useNavigate();
  const refreshTick = useRefreshSignal();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: null, data: null });

  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .sessions({ search, page, limit: 20 })
      .then((data) => active && setState({ loading: false, error: null, data }))
      .catch((err) => active && setState({ loading: false, error: err.message, data: null }));
    return () => {
      active = false;
    };
  }, [search, page, refreshTick]);

  const { loading, error, data } = state;

  return (
    <div>
      <Topbar title="Sessions" subtitle="Every visit, with a full journey behind it" showDateRange={false} />
      <div className="px-6 py-6 md:px-8">
        <Card
          action={
            <div className="relative">
              <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                placeholder="Search by session ID…"
                className="w-56 rounded-lg border border-line py-2 pl-8 pr-3 text-[13px] outline-none focus:border-accent"
              />
            </div>
          }
        >
          {loading && <LoadingState label="Loading sessions…" />}
          {!loading && error && <ErrorState message={error} />}
          {!loading && !error && data && data.data.length === 0 && (
            <EmptyState heading="No sessions found" description={search ? 'Try a different search term.' : 'Sessions will appear here once visitors start browsing a tracked site.'} />
          )}

          {!loading && !error && data && data.data.length > 0 && (
            <>
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="text-[11.5px] uppercase tracking-wide text-muted">
                    <th className="pb-2.5 font-medium">Session ID</th>
                    <th className="pb-2.5 font-medium">Events</th>
                    <th className="pb-2.5 font-medium">Page Views</th>
                    <th className="pb-2.5 font-medium">Clicks</th>
                    <th className="pb-2.5 font-medium">First Seen</th>
                    <th className="pb-2.5 font-medium">Last Seen</th>
                    <th className="pb-2.5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.data.map((s) => (
                    <tr
                      key={s.session_id}
                      onClick={() => navigate(`/sessions/${encodeURIComponent(s.session_id)}`)}
                      className="cursor-pointer hover:bg-slate-50"
                    >
                      <td className="py-3 pr-2 font-mono text-[12.5px] font-medium text-ink" title={s.session_id}>{shortSessionId(s.session_id)}</td>
                      <td className="py-3 text-muted">{formatNumber(s.total_events)}</td>
                      <td className="py-3 text-muted">{formatNumber(s.page_views)}</td>
                      <td className="py-3 text-muted">{formatNumber(s.clicks)}</td>
                      <td className="py-3 text-muted">{formatDateTime(s.first_seen)}</td>
                      <td className="py-3 text-muted">{formatDateTime(s.last_seen)}</td>
                      <td className="py-3 text-right text-muted"><ArrowRight size={14} /></td>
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
