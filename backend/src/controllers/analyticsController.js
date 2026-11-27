const Event = require('../models/Event');
const { ApiError } = require('../middleware/errorHandler');
const { listPages } = require('./pagesController');

const DAY_MS = 24 * 60 * 60 * 1000;

function resolveRange(query) {
  const to = query.to ? new Date(query.to) : new Date();
  const from = query.from ? new Date(query.from) : new Date(to.getTime() - 6 * DAY_MS);
  if (Number.isNaN(to.getTime()) || Number.isNaN(from.getTime())) {
    throw new ApiError(400, 'from/to must be valid dates');
  }
  if (from > to) {
    throw new ApiError(400, 'from must be before to');
  }
  return { from, to };
}

async function getTotals(from, to) {
  const [result] = await Event.aggregate([
    { $match: { timestamp: { $gte: from, $lte: to } } },
    {
      $group: {
        _id: null,
        total_events: { $sum: 1 },
        page_views: { $sum: { $cond: [{ $eq: ['$event_type', 'page_view'] }, 1, 0] } },
        clicks: { $sum: { $cond: [{ $eq: ['$event_type', 'click'] }, 1, 0] } },
        sessionsSet: { $addToSet: '$session_id' },
      },
    },
    {
      $project: {
        _id: 0,
        total_events: 1,
        page_views: 1,
        clicks: 1,
        total_sessions: { $size: '$sessionsSet' },
      },
    },
  ]);
  return result || { total_events: 0, page_views: 0, clicks: 0, total_sessions: 0 };
}

function percentChange(current, previous) {
  if (!previous) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

async function getOverview(req, res) {
  const { from, to } = resolveRange(req.query);
  const periodMs = to.getTime() - from.getTime();
  const prevTo = new Date(from.getTime() - 1);
  const prevFrom = new Date(prevTo.getTime() - periodMs);

  const [current, previous, activity, distribution, topPagesAgg, recentSessionsAgg] = await Promise.all([
    getTotals(from, to),
    getTotals(prevFrom, prevTo),
    Event.aggregate([
      { $match: { timestamp: { $gte: from, $lte: to } } },
      {
        $project: {
          day: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          session_id: 1,
        },
      },
      { $group: { _id: '$day', events: { $sum: 1 }, sessionsSet: { $addToSet: '$session_id' } } },
      { $project: { _id: 0, day: '$_id', events: 1, sessions: { $size: '$sessionsSet' } } },
      { $sort: { day: 1 } },
    ]),
    Event.aggregate([
      { $match: { timestamp: { $gte: from, $lte: to } } },
      { $group: { _id: '$event_type', count: { $sum: 1 } } },
    ]),
    Event.aggregate([
      { $match: { timestamp: { $gte: from, $lte: to } } },
      {
        $group: {
          _id: '$page_url',
          views: { $sum: { $cond: [{ $eq: ['$event_type', 'page_view'] }, 1, 0] } },
          clicks: { $sum: { $cond: [{ $eq: ['$event_type', 'click'] }, 1, 0] } },
          sessions: { $addToSet: '$session_id' },
        },
      },
      { $project: { _id: 0, page_url: '$_id', views: 1, clicks: 1, unique_sessions: { $size: '$sessions' } } },
      { $sort: { views: -1 } },
      { $limit: 5 },
    ]),
    Event.aggregate([
      { $match: { timestamp: { $gte: from, $lte: to } } },
      {
        $group: {
          _id: '$session_id',
          total_events: { $sum: 1 },
          first_seen: { $min: '$timestamp' },
          last_seen: { $max: '$timestamp' },
        },
      },
      { $sort: { last_seen: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, session_id: '$_id', total_events: 1, first_seen: 1, last_seen: 1 } },
    ]),
  ]);

  const distMap = Object.fromEntries(distribution.map((d) => [d._id, d.count]));

  res.json({
    range: { from, to },
    kpis: {
      total_sessions: { value: current.total_sessions, change: percentChange(current.total_sessions, previous.total_sessions) },
      total_events: { value: current.total_events, change: percentChange(current.total_events, previous.total_events) },
      total_page_views: { value: current.page_views, change: percentChange(current.page_views, previous.page_views) },
      total_clicks: { value: current.clicks, change: percentChange(current.clicks, previous.clicks) },
    },
    activity_over_time: activity,
    event_distribution: {
      page_view: distMap.page_view || 0,
      click: distMap.click || 0,
    },
    top_pages: topPagesAgg,
    recent_sessions: recentSessionsAgg,
    has_data: current.total_events > 0,
  });
}

async function getPageAnalytics(req, res) {
  await listPages(req, res);
}

module.exports = { getOverview, getPageAnalytics };
