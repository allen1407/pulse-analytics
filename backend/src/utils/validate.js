const { ApiError } = require('../middleware/errorHandler');

const ALLOWED_EVENT_TYPES = ['page_view', 'click'];
const MAX_TEXT_LEN = 200;

function validateEventPayload(body) {
  if (!body || typeof body !== 'object') {
    throw new ApiError(400, 'Request body must be a JSON object');
  }

  const { session_id, event_type, page_url, timestamp, metadata } = body;

  if (!session_id || typeof session_id !== 'string' || session_id.length > 100) {
    throw new ApiError(400, 'session_id is required and must be a string (max 100 chars)');
  }
  if (!ALLOWED_EVENT_TYPES.includes(event_type)) {
    throw new ApiError(400, `event_type must be one of: ${ALLOWED_EVENT_TYPES.join(', ')}`);
  }
  if (!page_url || typeof page_url !== 'string' || page_url.length > 2048) {
    throw new ApiError(400, 'page_url is required and must be a string (max 2048 chars)');
  }

  let ts = timestamp ? new Date(timestamp) : new Date();
  if (Number.isNaN(ts.getTime())) {
    throw new ApiError(400, 'timestamp must be a valid ISO-8601 date string');
  }

  const cleanMeta = {};
  if (metadata && typeof metadata === 'object') {
    if (typeof metadata.x === 'number') cleanMeta.x = metadata.x;
    if (typeof metadata.y === 'number') cleanMeta.y = metadata.y;
    if (typeof metadata.viewport_width === 'number') cleanMeta.viewport_width = metadata.viewport_width;
    if (typeof metadata.viewport_height === 'number') cleanMeta.viewport_height = metadata.viewport_height;
    if (typeof metadata.element_tag === 'string') cleanMeta.element_tag = metadata.element_tag.slice(0, 50);
    if (typeof metadata.element_text === 'string') cleanMeta.element_text = metadata.element_text.slice(0, MAX_TEXT_LEN);
  }

  return {
    session_id,
    event_type,
    page_url: page_url.slice(0, 2048),
    timestamp: ts,
    metadata: cleanMeta,
  };
}

function parsePagination(query, defaultLimit = 25, maxLimit = 100) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);
  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(limit) || limit < 1) limit = defaultLimit;
  if (limit > maxLimit) limit = maxLimit;
  return { page, limit, skip: (page - 1) * limit };
}

module.exports = { validateEventPayload, parsePagination, ALLOWED_EVENT_TYPES };
