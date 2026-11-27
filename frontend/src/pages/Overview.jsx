import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Users, Zap, FileText, MousePointerClick } from 'lucide-react';
import Topbar from '../components/Topbar';
import Card from '../components/Card';
import Kpi from '../components/Kpi';
import { NoTrackingData } from '../components/EmptyState';
import { LoadingState, ErrorState } from '../components/StatusViews';
import { api } from '../lib/api';
import { useDateRange } from '../lib/DateRangeContext';
import { formatNumber, formatDateTime, shortSessionId, pageLabel } from '../lib/format';
import useRefreshSignal from '../hooks/useRefreshSignal';

const COLORS = { page_view: '#6366F1', click: '#06B6D4' };

function formatDay(day) {
  const d = new Date(`${day}T00:00:00`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function Overview() {
  const { fromISO, toISO, label } = useDateRange();
  const refreshTick = useRefreshSignal();
  const [state, setState] = useState({ loading: true, error: null, data: null });

  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .overview({ from: fromISO, to: toISO })
      .then((data) => active && setState({ loading: false, error: null, data }))
      .catch((err) => active && setState({ loading: false, error: err.message, data: null }));
    return () => {
      active = false;
    };
  }, [fromISO, toISO, refreshTick]);

  const { loading, error, data } = state;

  return (
    <div>
      <Topbar title="Overview" subtitle="How your website is performing, at a glance" />
      <div className="px-6 py-6 md:px-8">
        {loading && <LoadingState label="Crunching the numbers…" />}
        {!loading && error && <ErrorState message={error} onRetry={() => setState((s) => ({ ...s }))} />}

        {!loading && !error && data && !data.has_data && (
          <NoTrackingData
            heading="No activity in this date range yet"
            description={`We haven't recorded any visits between the selected dates (${label.toLowerCase()}). Install the tracking snippet on a site, or open the demo store to generate real sample data in seconds.`}
          />
        )}

        {!loading && !error && data && data.has_data && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label="Total Sessions" value={formatNumber(data.kpis.total_sessions.value)} change={data.kpis.total_sessions.change} icon={Users} accent="accent" hint="Distinct visits in the selected period" />
              <Kpi label="Total Events" value={formatNumber(data.kpis.total_events.value)} change={data.kpis.total_events.change} icon={Zap} accent="cyan" hint="Page views plus clicks combined" />
              <Kpi label="Total Page Views" value={formatNumber(data.kpis.total_page_views.value)} change={data.kpis.total_page_views.change} icon={FileText} accent="success" hint="Number of pages loaded" />
              <Kpi label="Total Clicks" value={formatNumber(data.kpis.total_clicks.value)} change={data.kpis.total_clicks.change} icon={MousePointerClick} accent="amber" hint="Number of clicks recorded" />
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <Card title="Activity Over Time" subtitle="Sessions and events per day" className="lg:col-span-2">
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.activity_over_time} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                      <defs>
                        <linearGradient id="sessionsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366F1" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="eventsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#06B6D4" stopOpacity={0.2} />
                          <stop offset="100%" stopColor="#06B6D4" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#E5E7EB" />
                      <XAxis dataKey="day" tickFormatter={formatDay} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip
                        labelFormatter={formatDay}
                        contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 12.5 }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12.5 }} />
                      <Area type="monotone" dataKey="sessions" name="Sessions" stroke="#6366F1" strokeWidth={2} fill="url(#sessionsGrad)" />
                      <Area type="monotone" dataKey="events" name="Events" stroke="#06B6D4" strokeWidth={2} fill="url(#eventsGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card title="Event Distribution" subtitle="Page views vs. clicks">
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Page Views', value: data.event_distribution.page_view },
                          { name: 'Clicks', value: data.event_distribution.click },
                        ]}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="62%"
                        outerRadius="85%"
                        paddingAngle={3}
                      >
                        <Cell fill={COLORS.page_view} />
                        <Cell fill={COLORS.click} />
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 12.5 }} />
                      <Legend wrapperStyle={{ fontSize: 12.5 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <Card title="Most Visited Pages" subtitle="Top pages by views in this period">
                {data.top_pages.length === 0 ? (
                  <p className="py-6 text-center text-[13px] text-muted">No page views recorded yet.</p>
                ) : (
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="text-[11.5px] uppercase tracking-wide text-muted">
                        <th className="pb-2 font-medium">Page</th>
                        <th className="pb-2 font-medium">Views</th>
                        <th className="pb-2 font-medium">Clicks</th>
                        <th className="pb-2 font-medium">Visitors</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {data.top_pages.map((p) => (
                        <tr key={p.page_url}>
                          <td className="py-2.5 pr-2 font-medium text-ink">
                            <span className="truncate" title={p.page_url}>{pageLabel(p.page_url)}</span>
                          </td>
                          <td className="py-2.5 text-muted">{formatNumber(p.views)}</td>
                          <td className="py-2.5 text-muted">{formatNumber(p.clicks)}</td>
                          <td className="py-2.5 text-muted">{formatNumber(p.unique_sessions)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Card>

              <Card title="Recent Sessions" subtitle="Latest visitor activity" action={<Link to="/sessions" className="text-[12.5px] font-semibold text-accent hover:text-accent-dark">View all →</Link>}>
                {data.recent_sessions.length === 0 ? (
                  <p className="py-6 text-center text-[13px] text-muted">No sessions recorded yet.</p>
                ) : (
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="text-[11.5px] uppercase tracking-wide text-muted">
                        <th className="pb-2 font-medium">Session</th>
                        <th className="pb-2 font-medium">Events</th>
                        <th className="pb-2 font-medium">Last active</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {data.recent_sessions.map((s) => (
                        <tr key={s.session_id}>
                          <td className="py-2.5 pr-2 font-medium text-ink">
                            <Link to={`/sessions/${encodeURIComponent(s.session_id)}`} className="hover:text-accent" title={s.session_id}>
                              {shortSessionId(s.session_id)}
                            </Link>
                          </td>
                          <td className="py-2.5 text-muted">{formatNumber(s.total_events)}</td>
                          <td className="py-2.5 text-muted">{formatDateTime(s.last_seen)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
