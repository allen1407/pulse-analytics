const Event = require('../models/Event');
const { ApiError } = require('../middleware/errorHandler');
const { asString } = require('../utils/validate');

const MAX_POINTS = 5000;

async function getHeatmap(req, res) {
  const pageUrl = asString(req.query.page_url);
  if (!pageUrl) {
    throw new ApiError(400, 'page_url query parameter is required');
  }

  const filter = { event_type: 'click', page_url: pageUrl };

  const [points, totalClicks, sessionIds] = await Promise.all([
    Event.find(filter)
      .select('metadata.x metadata.y metadata.viewport_width metadata.viewport_height timestamp')
      .sort({ timestamp: -1 })
      .limit(MAX_POINTS)
      .lean(),
    Event.countDocuments(filter),
    Event.distinct('session_id', filter),
  ]);

  const clicks = points
    .filter((p) => typeof p.metadata?.x === 'number' && typeof p.metadata?.y === 'number')
    .map((p) => ({
      x: p.metadata.x,
      y: p.metadata.y,
      viewport_width: p.metadata.viewport_width || null,
      viewport_height: p.metadata.viewport_height || null,
      timestamp: p.timestamp,
    }));

  res.json({
    page_url: pageUrl,
    total_clicks: totalClicks,
    unique_sessions: sessionIds.length,
    sampled: clicks.length,
    truncated: totalClicks > MAX_POINTS,
    clicks,
  });
}

module.exports = { getHeatmap };
