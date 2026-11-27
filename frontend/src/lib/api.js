const BASE_URL = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok) {
    const message = body?.error || `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return body;
}

function qs(params = {}) {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''));
  const search = new URLSearchParams(clean).toString();
  return search ? `?${search}` : '';
}

export const api = {
  health: () => request('/api/health'),
  overview: (params) => request(`/api/analytics/overview${qs(params)}`),
  pages: (params) => request(`/api/pages${qs(params)}`),
  sessions: (params) => request(`/api/sessions${qs(params)}`),
  sessionDetail: (id, params) => request(`/api/sessions/${encodeURIComponent(id)}${qs(params)}`),
  heatmap: (pageUrl) => request(`/api/heatmap${qs({ page_url: pageUrl })}`),
  events: (params) => request(`/api/events${qs(params)}`),
};
