const { ApiError } = require('../middleware/errorHandler');

const ALLOWED_EVENT_TYPES = ['page_view', 'click'];
const MAX_TEXT_LEN = 200;
// Restricted to a safe, URL-path-free charset: prevents a crafted session_id (e.g. containing
// "/", "\\", or ":") from being stored and later reflected into a dashboard <Link to=...>,
// which could otherwise be used for an open-redirect/path-confusion attack against admins
// viewing the Sessions page.
const SESSION_ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;

function isSafePageUrl(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateEventPayload(body) {
  if (!body || typeof body !== 'object') {
    throw new ApiError(400, 'Request body must be a JSON object');
  }

  const { session_id, event_type, page_url, timestamp, metadata } = body;

  if (typeof session_id !== 'string' || !SESSION_ID_PATTERN.test(session_id)) {
    throw new ApiError(400, 'session_id is required and must contain only letters, numbers, "-" or "_" (max 100 chars)');
  }
  if (!ALLOWED_EVENT_TYPES.includes(event_type)) {
    throw new ApiError(400, `event_type must be one of: ${ALLOWED_EVENT_TYPES.join(', ')}`);
  }
  if (!isSafePageUrl(page_url)) {
    throw new ApiError(400, 'page_url is required and must be a valid absolute http(s) URL (max 2048 chars)');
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

// Only ever accept a plain string out of req.query for values that end up inside a Mongo
// filter or $regex. Without this, a crafted query string like ?page_url[$ne]=1 (parsed as
// { page_url: { $ne: '1' } } under Express's default query parser) could be passed straight
// into Mongoose and manipulate the query (NoSQL injection via query operators).
function asString(value) {
  return typeof value === 'string' ? value : undefined;
}

function parsePagination(query, defaultLimit = 25, maxLimit = 100) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);
  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(limit) || limit < 1) limit = defaultLimit;
  if (limit > maxLimit) limit = maxLimit;
  return { page, limit, skip: (page - 1) * limit };
}

module.exports = { validateEventPayload, parsePagination, asString, ALLOWED_EVENT_TYPES };
