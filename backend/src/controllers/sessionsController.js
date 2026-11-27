const Event = require('../models/Event');
const { parsePagination, asString } = require('../utils/validate');
const { ApiError } = require('../middleware/errorHandler');

async function listSessions(req, res) {
  const { page, limit, skip } = parsePagination(req.query, 20, 100);
  const search = (asString(req.query.search) || '').trim();

  const match = search ? { session_id: { $regex: search.replace(/[^a-zA-Z0-9-]/g, ''), $options: 'i' } } : {};

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: '$session_id',
        total_events: { $sum: 1 },
        page_views: { $sum: { $cond: [{ $eq: ['$event_type', 'page_view'] }, 1, 0] } },
        clicks: { $sum: { $cond: [{ $eq: ['$event_type', 'click'] }, 1, 0] } },
        first_seen: { $min: '$timestamp' },
        last_seen: { $max: '$timestamp' },
      },
    },
    { $sort: { last_seen: -1 } },
    {
      $facet: {
        data: [{ $skip: skip }, { $limit: limit }],
        totalCount: [{ $count: 'count' }],
      },
    },
  ];

  const [result] = await Event.aggregate(pipeline);
  const data = (result.data || []).map((s) => ({ session_id: s._id, ...s, _id: undefined }));
  const total = result.totalCount[0]?.count || 0;

  res.json({
    data,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

async function getSessionDetail(req, res) {
  const { sessionId } = req.params;
  const { page, limit, skip } = parsePagination(req.query, 100, 500);

  const [events, total] = await Promise.all([
    Event.find({ session_id: sessionId }).sort({ timestamp: 1 }).skip(skip).limit(limit).lean(),
    Event.countDocuments({ session_id: sessionId }),
  ]);

  if (total === 0) {
    throw new ApiError(404, `No session found with id ${sessionId}`);
  }

  res.json({
    session_id: sessionId,
    events,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

module.exports = { listSessions, getSessionDetail };
