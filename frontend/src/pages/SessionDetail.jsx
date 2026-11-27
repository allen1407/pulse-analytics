import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, FileText, MousePointerClick, PlayCircle } from 'lucide-react';
import Topbar from '../components/Topbar';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import { LoadingState, ErrorState } from '../components/StatusViews';
import { api } from '../lib/api';
import { formatDateTime, pageLabel } from '../lib/format';
import useRefreshSignal from '../hooks/useRefreshSignal';

export default function SessionDetail() {
  const { sessionId } = useParams();
  const refreshTick = useRefreshSignal();
  const [state, setState] = useState({ loading: true, error: null, data: null, notFound: false });

  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null, notFound: false }));
    api
      .sessionDetail(sessionId, { limit: 500 })
      .then((data) => active && setState({ loading: false, error: null, data, notFound: false }))
      .catch((err) => {
        if (!active) return;
        const notFound = /no session found/i.test(err.message);
        setState({ loading: false, error: notFound ? null : err.message, data: null, notFound });
      });
    return () => {
      active = false;
    };
  }, [sessionId, refreshTick]);

  const { loading, error, data, notFound } = state;

  return (
    <div>
      <Topbar title="Session Journey" subtitle={sessionId} showDateRange={false} />
      <div className="px-6 py-6 md:px-8">
        <Link to="/sessions" className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink">
          <ArrowLeft size={14} /> Back to all sessions
        </Link>

        {loading && <LoadingState label="Loading session journey…" />}
        {!loading && error && <ErrorState message={error} />}
        {!loading && notFound && <EmptyState heading="Session not found" description="This session ID doesn't match any recorded activity." />}

        {!loading && !error && data && (
          <Card title="User Journey" subtitle={`${data.events.length} recorded events, in order`}>
            <div className="relative ml-3 border-l-2 border-line pl-6">
              <TimelineDot color="bg-ink" />
              <div className="mb-6 -ml-[29px] flex items-center gap-2 text-[13px] font-semibold text-ink">
                <PlayCircle size={16} className="text-ink" />
                Session Started
                <span className="font-normal text-muted">· {formatDateTime(data.events[0]?.timestamp)}</span>
              </div>

              {data.events.map((e) => (
                <div key={e._id} className="relative mb-6 last:mb-0">
                  <TimelineDot color={e.event_type === 'page_view' ? 'bg-accent' : 'bg-cyan'} />
                  <div className="-ml-[29px]">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                      {e.event_type === 'page_view' ? (
                        <FileText size={15} className="text-accent" />
                      ) : (
                        <MousePointerClick size={15} className="text-cyan" />
                      )}
                      {e.event_type === 'page_view' ? 'Page Viewed' : 'Clicked'}
                      {e.event_type === 'click' && e.metadata?.element_text && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[12px] font-medium text-ink">
                          “{e.metadata.element_text}”
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[12.5px] text-muted">
                      {formatDateTime(e.timestamp)} · <span title={e.page_url}>{pageLabel(e.page_url)}</span>
                    </div>
                    {e.event_type === 'click' && (
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[12px] text-muted">
                        {typeof e.metadata?.x === 'number' && <span>Position: ({e.metadata.x}, {e.metadata.y})</span>}
                        {e.metadata?.element_tag && <span>Element: &lt;{e.metadata.element_tag.toLowerCase()}&gt;</span>}
                        {typeof e.metadata?.viewport_width === 'number' && (
                          <span>Viewport: {e.metadata.viewport_width}×{e.metadata.viewport_height}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function TimelineDot({ color }) {
  return <span className={`absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-white ${color}`} />;
}
