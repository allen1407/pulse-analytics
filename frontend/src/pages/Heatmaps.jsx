import React, { useEffect, useMemo, useState } from 'react';
import { MousePointerClick, Users2, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import Topbar from '../components/Topbar';
import Card from '../components/Card';
import HeatmapCanvas from '../components/HeatmapCanvas';
import { NoTrackingData } from '../components/EmptyState';
import EmptyState from '../components/EmptyState';
import { LoadingState, ErrorState } from '../components/StatusViews';
import { api } from '../lib/api';
import { formatNumber, pageLabel } from '../lib/format';
import useRefreshSignal from '../hooks/useRefreshSignal';

export default function Heatmaps() {
  const refreshTick = useRefreshSignal();
  const [pagesState, setPagesState] = useState({ loading: true, error: null, pages: [] });
  const [selectedPage, setSelectedPage] = useState('');
  const [heatState, setHeatState] = useState({ loading: false, error: null, data: null });
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    let active = true;
    api
      .pages()
      .then((res) => {
        if (!active) return;
        const pages = res.data || [];
        setPagesState({ loading: false, error: null, pages });
        if (pages.length > 0) {
          setSelectedPage((prev) => prev || pages[0].page_url);
        }
      })
      .catch((err) => active && setPagesState({ loading: false, error: err.message, pages: [] }));
    return () => {
      active = false;
    };
  }, [refreshTick]);

  useEffect(() => {
    if (!selectedPage) return;
    let active = true;
    setHeatState((s) => ({ ...s, loading: true, error: null }));
    api
      .heatmap(selectedPage)
      .then((data) => active && setHeatState({ loading: false, error: null, data }))
      .catch((err) => active && setHeatState({ loading: false, error: err.message, data: null }));
    return () => {
      active = false;
    };
  }, [selectedPage, refreshTick]);

  const normalizedPoints = useMemo(() => {
    if (!heatState.data) return [];
    return heatState.data.clicks
      .filter((c) => c.viewport_width && c.viewport_height)
      .map((c) => ({
        nx: Math.min(1, Math.max(0, c.x / c.viewport_width)),
        ny: Math.min(1, Math.max(0, c.y / c.viewport_height)),
      }));
  }, [heatState.data]);

  if (!pagesState.loading && !pagesState.error && pagesState.pages.length === 0) {
    return (
      <div>
        <Topbar title="Heatmaps" subtitle="See exactly where visitors click" showDateRange={false} />
        <div className="px-6 py-6 md:px-8">
          <NoTrackingData heading="No pages tracked yet" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title="Heatmaps" subtitle="See exactly where visitors click" showDateRange={false} />
      <div className="px-6 py-6 md:px-8">
        {pagesState.loading && <LoadingState label="Loading pages…" />}
        {pagesState.error && <ErrorState message={pagesState.error} />}

        {!pagesState.loading && !pagesState.error && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedPage}
                onChange={(e) => setSelectedPage(e.target.value)}
                className="rounded-lg border border-line bg-white px-3 py-2.5 text-[13px] font-medium text-ink outline-none focus:border-accent"
              >
                {pagesState.pages.map((p) => (
                  <option key={p.page_url} value={p.page_url}>
                    {pageLabel(p.page_url)} ({formatNumber(p.clicks)} clicks)
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink">
                <MousePointerClick size={15} className="text-accent" />
                {heatState.data ? formatNumber(heatState.data.total_clicks) : '—'} total clicks
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink">
                <Users2 size={15} className="text-cyan" />
                {heatState.data ? formatNumber(heatState.data.unique_sessions) : '—'} visitors
              </div>

              <div className="ml-auto flex items-center gap-1 rounded-lg border border-line bg-white p-1">
                <button onClick={() => setZoom((z) => Math.max(1, z - 0.25))} className="flex h-7 w-7 items-center justify-center rounded-md text-ink hover:bg-slate-50" aria-label="Zoom out">
                  <ZoomOut size={14} />
                </button>
                <span className="w-10 text-center text-[12px] font-medium text-muted">{Math.round(zoom * 100)}%</span>
                <button onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))} className="flex h-7 w-7 items-center justify-center rounded-md text-ink hover:bg-slate-50" aria-label="Zoom in">
                  <ZoomIn size={14} />
                </button>
                <button onClick={() => setZoom(1)} className="flex h-7 w-7 items-center justify-center rounded-md text-ink hover:bg-slate-50" aria-label="Reset zoom">
                  <RotateCcw size={13} />
                </button>
              </div>
            </div>

            <Card
              title="Click Heatmap"
              subtitle="Abstract viewport — click positions are normalized across visitor screen sizes, this is not a screenshot of the real page"
            >
              {heatState.loading && <LoadingState label="Rendering heatmap…" />}
              {!heatState.loading && heatState.error && <ErrorState message={heatState.error} />}

              {!heatState.loading && !heatState.error && heatState.data && normalizedPoints.length === 0 && (
                <EmptyState heading="No clicks recorded for this page yet" description="Click around on this page from the demo store to see the heatmap fill in." />
              )}

              {!heatState.loading && !heatState.error && normalizedPoints.length > 0 && (
                <>
                  <div className="overflow-auto rounded-lg border border-line bg-slate-50 p-3">
                    <div
                      className="mx-auto aspect-[16/10] w-full max-w-3xl origin-top rounded-lg border border-slate-300 bg-white shadow-inner"
                      style={{ transform: `scale(${zoom})`, transition: 'transform 0.15s ease' }}
                    >
                      <HeatmapCanvas points={normalizedPoints} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-center gap-3">
                    <span className="text-[12px] font-medium text-muted">Low activity</span>
                    <div className="h-2.5 w-56 rounded-full" style={{ background: 'linear-gradient(90deg, rgba(99,102,241,0.3), #6366F1, #06B6D4, #10B981, #F59E0B, #EF4444)' }} />
                    <span className="text-[12px] font-medium text-muted">High activity</span>
                  </div>
                  {heatState.data.truncated && (
                    <p className="mt-2 text-center text-[11.5px] text-muted">
                      Showing the most recent {formatNumber(heatState.data.sampled)} of {formatNumber(heatState.data.total_clicks)} clicks for performance.
                    </p>
                  )}
                </>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
