const Event = require('../models/Event');
const { ApiError } = require('../middleware/errorHandler');

function buildDateMatch(req) {
  const match = {};
  if (req.query.from || req.query.to) {
    match.timestamp = {};
    if (req.query.from) {
      const from = new Date(req.query.from);
      if (Number.isNaN(from.getTime())) throw new ApiError(400, 'from must be a valid date');
      match.timestamp.$gte = from;
    }
    if (req.query.to) {
      const to = new Date(req.query.to);
      if (Number.isNaN(to.getTime())) throw new ApiError(400, 'to must be a valid date');
      match.timestamp.$lte = to;
    }
  }
  return match;
}

async function listPages(req, res) {
  const match = buildDateMatch(req);

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: '$page_url',
        views: { $sum: { $cond: [{ $eq: ['$event_type', 'page_view'] }, 1, 0] } },
        clicks: { $sum: { $cond: [{ $eq: ['$event_type', 'click'] }, 1, 0] } },
        sessions: { $addToSet: '$session_id' },
      },
    },
    {
      $project: {
        _id: 0,
        page_url: '$_id',
        views: 1,
        clicks: 1,
        unique_sessions: { $size: '$sessions' },
      },
    },
    { $sort: { views: -1 } },
  ];

  const pages = await Event.aggregate(pipeline);
  res.json({ data: pages });
}

module.exports = { listPages, buildDateMatch };
