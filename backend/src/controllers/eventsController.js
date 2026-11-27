const Event = require('../models/Event');
const { validateEventPayload, parsePagination, ALLOWED_EVENT_TYPES } = require('../utils/validate');

async function createEvent(req, res) {
  const event = validateEventPayload(req.body);
  const doc = await Event.create(event);
  res.status(201).json({ id: doc._id, status: 'recorded' });
}

async function listEvents(req, res) {
  const { page, limit, skip } = parsePagination(req.query, 25, 100);
  const filter = {};
  if (req.query.event_type && ALLOWED_EVENT_TYPES.includes(req.query.event_type)) {
    filter.event_type = req.query.event_type;
  }
  if (req.query.session_id) filter.session_id = req.query.session_id;
  if (req.query.page_url) filter.page_url = req.query.page_url;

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
