const Event = require('../models/Event');
const { validateEventPayload, parsePagination, asString, ALLOWED_EVENT_TYPES } = require('../utils/validate');

async function createEvent(req, res) {
  const event = validateEventPayload(req.body);
  const doc = await Event.create(event);
  res.status(201).json({ id: doc._id, status: 'recorded' });
}

async function listEvents(req, res) {
  const { page, limit, skip } = parsePagination(req.query, 25, 100);
  const filter = {};
  if (ALLOWED_EVENT_TYPES.includes(req.query.event_type)) {
    filter.event_type = req.query.event_type;
  }
  const sessionId = asString(req.query.session_id);
  if (sessionId) filter.session_id = sessionId;
  const pageUrl = asString(req.query.page_url);
  if (pageUrl) filter.page_url = pageUrl;

  const [items, total] = await Promise.all([
    Event.find(filter).sort({ timestamp: -1 }).skip(skip).limit(limit).lean(),
    Event.countDocuments(filter),
  ]);

  res.json({
    data: items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

module.exports = { createEvent, listEvents };
