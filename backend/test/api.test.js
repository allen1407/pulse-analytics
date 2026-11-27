process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pulse_test';

const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/Event');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Event.deleteMany({});

  const now = Date.now();
  const sessionA = 'session-aaa';
  const sessionB = 'session-bbb';

  await Event.insertMany([
    { session_id: sessionA, event_type: 'page_view', page_url: 'https://shop.test/home', timestamp: new Date(now - 60000) },
    { session_id: sessionA, event_type: 'click', page_url: 'https://shop.test/home', timestamp: new Date(now - 50000), metadata: { x: 100, y: 200, viewport_width: 1440, viewport_height: 900, element_tag: 'BUTTON', element_text: 'Add to Cart' } },
    { session_id: sessionA, event_type: 'page_view', page_url: 'https://shop.test/pricing', timestamp: new Date(now - 40000) },
    { session_id: sessionB, event_type: 'page_view', page_url: 'https://shop.test/home', timestamp: new Date(now - 30000) },
    { session_id: sessionB, event_type: 'click', page_url: 'https://shop.test/home', timestamp: new Date(now - 20000), metadata: { x: 110, y: 210, viewport_width: 1440, viewport_height: 900, element_tag: 'A', element_text: 'Shop now' } },
  ]);
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('GET /api/health', () => {
  it('reports ok status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('POST /api/events', () => {
  it('rejects a missing event_type', async () => {
    const res = await request(app).post('/api/events').send({ session_id: 'x', page_url: 'https://a.test' });
    expect(res.status).toBe(400);
  });

  it('rejects an invalid event_type', async () => {
    const res = await request(app)
      .post('/api/events')
      .send({ session_id: 'x', event_type: 'bogus', page_url: 'https://a.test', timestamp: new Date().toISOString() });
    expect(res.status).toBe(400);
  });

  it('rejects a session_id with unsafe characters', async () => {
    const res = await request(app)
      .post('/api/events')
      .send({ session_id: '../evil', event_type: 'page_view', page_url: 'https://a.test' });
    expect(res.status).toBe(400);
  });

  it('rejects a non-http(s) page_url', async () => {
    const res = await request(app)
      .post('/api/events')
      .send({ session_id: 'session-ddd', event_type: 'page_view', page_url: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
  });

  it('accepts a valid page_view event', async () => {
    const res = await request(app).post('/api/events').send({
      session_id: 'session-ccc',
      event_type: 'page_view',
      page_url: 'https://shop.test/new',
      timestamp: new Date().toISOString(),
      metadata: {},
    });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('recorded');
  });

  it('accepts a valid click event with coordinates', async () => {
    const res = await request(app).post('/api/events').send({
      session_id: 'session-ccc',
      event_type: 'click',
      page_url: 'https://shop.test/new',
      timestamp: new Date().toISOString(),
      metadata: { x: 42, y: 84, viewport_width: 1280, viewport_height: 800, element_tag: 'BUTTON', element_text: 'Buy' },
    });
    expect(res.status).toBe(201);
  });
});

describe('GET /api/sessions', () => {
  it('returns aggregated sessions sorted by last activity', async () => {
    const res = await request(app).get('/api/sessions');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    const sample = res.body.data.find((s) => s.session_id === 'session-aaa');
    expect(sample.total_events).toBe(3);
    expect(sample.page_views).toBe(2);
    expect(sample.clicks).toBe(1);
  });

  it('supports search by session id', async () => {
    const res = await request(app).get('/api/sessions').query({ search: 'aaa' });
    expect(res.status).toBe(200);
    expect(res.body.data.every((s) => s.session_id.includes('aaa'))).toBe(true);
  });
});

describe('GET /api/sessions/:sessionId', () => {
  it('returns chronological events for a session', async () => {
    const res = await request(app).get('/api/sessions/session-aaa');
    expect(res.status).toBe(200);
    expect(res.body.events.length).toBe(3);
    const timestamps = res.body.events.map((e) => new Date(e.timestamp).getTime());
    expect(timestamps).toEqual([...timestamps].sort((a, b) => a - b));
  });

  it('returns 404 for an unknown session', async () => {
    const res = await request(app).get('/api/sessions/does-not-exist');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/pages', () => {
  it('aggregates page-level stats', async () => {
    const res = await request(app).get('/api/pages');
    expect(res.status).toBe(200);
    const home = res.body.data.find((p) => p.page_url === 'https://shop.test/home');
    expect(home.views).toBe(2);
    expect(home.clicks).toBe(2);
    expect(home.unique_sessions).toBe(2);
  });
});

describe('GET /api/heatmap', () => {
  it('requires page_url', async () => {
    const res = await request(app).get('/api/heatmap');
    expect(res.status).toBe(400);
  });

  it('ignores a NoSQL-operator-injection payload instead of matching every page', async () => {
    const res = await request(app).get('/api/heatmap?page_url[$ne]=null');
    expect(res.status).toBe(400);
  });

  it('returns click coordinates for a page', async () => {
    const res = await request(app).get('/api/heatmap').query({ page_url: 'https://shop.test/home' });
    expect(res.status).toBe(200);
    expect(res.body.total_clicks).toBe(2);
    expect(res.body.clicks.length).toBe(2);
    expect(res.body.clicks[0]).toHaveProperty('x');
    expect(res.body.clicks[0]).toHaveProperty('y');
  });
});

describe('GET /api/analytics/overview', () => {
  it('returns kpis and chart data', async () => {
    const res = await request(app).get('/api/analytics/overview');
    expect(res.status).toBe(200);
    expect(res.body.kpis).toHaveProperty('total_sessions');
    expect(res.body.kpis).toHaveProperty('total_events');
    expect(Array.isArray(res.body.activity_over_time)).toBe(true);
    expect(Array.isArray(res.body.top_pages)).toBe(true);
    expect(Array.isArray(res.body.recent_sessions)).toBe(true);
  });
});
