<div align="center">

# ⚡ Pulse Analytics

### Understand every interaction. Improve every experience.

[![Live Dashboard](https://img.shields.io/badge/Live-Dashboard-6366F1?style=for-the-badge)](https://pulse-analytics-seven.vercel.app)
[![Demo Store](https://img.shields.io/badge/Demo-ShopSphere-06B6D4?style=for-the-badge)](https://pulse-analytics-seven.vercel.app/demo/)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=for-the-badge&logo=vercel)](https://vercel.com)

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/tests-16%20passing-10B981?logo=jest&logoColor=white)](#)

</div>

Pulse Analytics is a full-stack user behavior analytics platform: a lightweight JavaScript tracking SDK, a Node/Express/MongoDB API, and a React dashboard for exploring sessions, user journeys, and click heatmaps. Built for the CausalFunnel Full Stack Engineer hiring assignment.

A demo e-commerce storefront ("ShopSphere") is included and already instrumented with the SDK, so the dashboard has real data to show the moment it's deployed.

<table>
<tr>
<td align="center"><strong>🚀 Dashboard</strong><br/><a href="https://pulse-analytics-seven.vercel.app">pulse-analytics-seven.vercel.app</a></td>
<td align="center"><strong>🛍️ Demo Store</strong><br/><a href="https://pulse-analytics-seven.vercel.app/demo/">/demo/</a></td>
</tr>
<tr>
<td align="center"><strong>💚 API Health</strong><br/><a href="https://pulse-analytics-seven.vercel.app/api/health">/api/health</a></td>
<td align="center"><strong>📦 Source</strong><br/><a href="https://github.com/allen1407/pulse-analytics">github.com/allen1407/pulse-analytics</a></td>
</tr>
</table>

---

### Contents

[Features](#1-features) · [Tech Stack](#2-tech-stack) · [Architecture](#3-architecture) · [Folder Structure](#4-project-folder-structure) · [MongoDB Schema](#5-mongodb-schema) · [API Docs](#6-api-documentation) · [Local Install](#7-local-installation) · [Env Vars](#8-environment-variables) · [SDK Install](#9-installing-the-tracking-sdk-on-any-site) · [Demo Site](#10-running-the-demo-website) · [Dashboard](#11-running-the-dashboard) · [Deployment](#12-deployment-instructions) · [Security](#13-security) · [Trade-offs](#14-assumptions-and-trade-offs) · [Screenshots](#15-screenshots)

---

## 1. Features

- **JavaScript tracking SDK** (`tracking-sdk/tracker.js`) — drop-in `<script>` tag, no build step required.
  - Automatic `page_view` tracking, including SPA navigation (`pushState`/`replaceState`/`popstate`).
  - Global `click` tracking with viewport-relative coordinates, viewport size, and the clicked element's tag/text.
  - Session management via `crypto.randomUUID()` + `localStorage`, with a configurable inactivity timeout (default 30 minutes).
  - Resilient delivery via `navigator.sendBeacon` with a `fetch(..., { keepalive: true })` fallback; failed sends are dropped silently rather than retried/queued.
- **Express + MongoDB API** with aggregation-pipeline analytics (no loading full collections into memory), rate limiting, centralized error handling, and request validation.
- **React dashboard** ("Pulse Analytics") — Overview, Sessions, Session Journey, Heatmaps, Events, and Settings pages. Built with Vite, Tailwind CSS, Recharts, and Lucide icons.
- **Canvas-based click heatmap** that normalizes clicks across different visitor screen sizes before rendering, with a density legend and zoom controls.
- **Demo storefront** ("ShopSphere") — a realistic multi-page e-commerce site, pre-wired with the tracking SDK, used to generate real sample data.
- Human-friendly empty states everywhere: a dashboard with no data explains why and links straight to the install snippet and the demo store.

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Tracking SDK | Vanilla JavaScript, `localStorage`, `fetch`/`sendBeacon` |
| Backend | Node.js, Express, Mongoose, MongoDB Atlas |
| Frontend | React, Vite, React Router, Tailwind CSS, Recharts, Lucide React |
| Demo site | Static HTML/CSS/JS ("ShopSphere") |
| Deployment | Vercel (static frontend + serverless API), MongoDB Atlas, GitHub |
| Testing | Jest + Supertest against a real MongoDB instance |

## 3. Architecture

```
                ┌─────────────────────────┐
                │   ShopSphere demo site   │
                │  (and any tracked site)  │
                │                          │
                │   <script src=tracker.js>│
                └────────────┬─────────────┘
                             │ POST /api/events
                             │ (fetch / sendBeacon)
                             ▼
┌───────────────────────────────────────────────────┐
│                Vercel deployment                   │
│                                                     │
│  ┌───────────────────┐      ┌────────────────────┐│
│  │ Static assets      │      │ Serverless function ││
│  │ (frontend/dist)     │      │ api/index.js         ││
│  │ - dashboard (React) │      │  → Express app       ││
│  │ - /tracker.js        │      │  → /api/* routes     ││
│  │ - /demo/* storefront │      │                      ││
│  └───────────────────┘      └─────────┬──────────┘│
└────────────────────────────────────────┼────────────┘
                                          │ Mongoose
                                          ▼
                                 ┌──────────────────┐
                                 │  MongoDB Atlas     │
                                 │  `events` collection│
                                 └──────────────────┘
                                          ▲
                                          │ aggregation pipelines
                                          │ (sessions, pages, heatmap, overview)
                             ┌────────────┴─────────────┐
                             │   Pulse Analytics React    │
                             │   dashboard (this browser) │
                             └────────────────────────────┘
```

The dashboard and the tracking endpoint are deployed from the **same Vercel project**, so in production the SDK and the dashboard both call the API via a relative `/api/...` path (no CORS needed for the demo store; the API itself still sends permissive CORS headers so the SDK also works when embedded on a third-party domain).

## 4. Project Folder Structure

```
pulse-analytics/
├── api/
│   └── index.js            # Vercel serverless entry — re-exports the Express app
├── backend/
│   ├── src/
│   │   ├── app.js          # Express app: middleware, routing, error handling
│   │   ├── db.js           # Cached Mongoose connection (serverless-safe)
│   │   ├── server.js       # Local dev entry point (node backend/src/server.js)
│   │   ├── models/Event.js
│   │   ├── controllers/    # events, sessions, pages, heatmap, analytics, health
│   │   ├── routes/
│   │   └── middleware/errorHandler.js
│   └── test/api.test.js    # Jest + Supertest API tests
├── frontend/
│   ├── src/
│   │   ├── pages/          # Overview, Sessions, SessionDetail, Heatmaps, Events, Settings
│   │   ├── components/     # Sidebar, Topbar, Card, Kpi, HeatmapCanvas, EmptyState, ...
│   │   ├── lib/             # api client, formatting helpers, date-range context
│   │   └── hooks/
│   └── public/
│       ├── tracker.js      # copied from tracking-sdk/ at build time
│       └── demo/            # the ShopSphere demo storefront (static HTML/CSS/JS)
├── tracking-sdk/
│   └── tracker.js          # source of truth for the tracking SDK
├── scripts/copy-tracker.js # copies tracking-sdk/tracker.js → frontend/public/tracker.js
├── vercel.json
├── package.json            # root: backend deps + dev scripts
└── .env.example
```

## 5. MongoDB Schema

A single `events` collection holds every tracked interaction. Sessions, pages, and analytics are all **derived** from this collection via aggregation pipelines rather than stored redundantly.

```js
{
  _id: ObjectId,
  session_id: String,      // indexed
  event_type: "page_view" | "click",  // indexed
  page_url: String,        // indexed
  timestamp: Date,         // indexed
  metadata: {               // only populated for "click" events
    x: Number,
    y: Number,
    viewport_width: Number,
    viewport_height: Number,
    element_tag: String,
    element_text: String,
  }
}
```

Indexes: `session_id`, `event_type`, `page_url`, `timestamp`, plus compound indexes `{session_id, timestamp}` and `{page_url, event_type, timestamp}` to keep session lookups and heatmap queries fast as the collection grows.

## 6. API Documentation

Base path: `/api`. All list endpoints return `{ data, pagination }`; pagination accepts `page` and `limit` query params.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | API + database connectivity status |
| `POST` | `/events` | Record a tracking event (see payload shapes below) |
| `GET` | `/events` | Paginated raw event log. Filters: `event_type`, `session_id`, `page_url` |
| `GET` | `/sessions` | Aggregated sessions (`total_events`, `page_views`, `clicks`, `first_seen`, `last_seen`), sorted by latest activity. Filter: `search` (session ID substring) |
| `GET` | `/sessions/:sessionId` | Chronological events for one session |
| `GET` | `/pages` | Per-page views/clicks/unique sessions |
| `GET` | `/heatmap?page_url=` | Click coordinates + viewport size for one page (capped at 5,000 most recent points) |
| `GET` | `/analytics/overview?from=&to=` | KPIs with period-over-period change, activity-over-time series, event distribution, top pages, recent sessions |
| `GET` | `/analytics/pages?from=&to=` | Same shape as `/pages`, filterable by date range |

**POST /api/events payload:**

```json
{
  "session_id": "uuid",
  "event_type": "page_view",
  "page_url": "https://example.com/products",
  "timestamp": "2026-11-27T10:00:00.000Z",
  "metadata": {}
}
```

Click events additionally send `metadata.x`, `metadata.y`, `metadata.viewport_width`, `metadata.viewport_height`, `metadata.element_tag`, `metadata.element_text`.

## 7. Local Installation

**Prerequisites:** Node.js 18+, a running MongoDB instance (local `mongod` or an Atlas connection string).

```bash
git clone https://github.com/allen1407/pulse-analytics.git
cd pulse-analytics

# Install backend deps (root) and frontend deps
npm install
npm install --prefix frontend

cp .env.example .env
# edit .env and set MONGODB_URI

# Run both the API (port 5000) and the dashboard (port 5173) together:
npm run dev
```

Open `http://localhost:5173` for the dashboard and `http://localhost:5173/demo/` for the ShopSphere demo store (the dashboard's Vite dev server proxies `/api/*` to the backend, so both work without CORS configuration).

Run the backend alone: `npm run dev:backend`. Run the frontend alone: `npm run dev:frontend`.

## 8. Environment Variables

See `.env.example`. The only variable required to run the API is `MONGODB_URI`. `VITE_API_URL` can be left empty — the frontend then calls the API at the same origin it's served from, which is correct for both local dev (via the Vite proxy) and the single-domain Vercel deployment described below.

## 9. Installing the Tracking SDK on Any Site

```html
<script
  src="https://YOUR-DEPLOYED-DOMAIN/tracker.js"
  data-api-url="https://YOUR-DEPLOYED-DOMAIN/api/events">
</script>
```

Optional attributes: `data-session-timeout` (minutes of inactivity before a new session starts, default `30`), `data-debug="true"` (logs tracked events to the console). The exact snippet for your deployment, with a working copy button, is available on the dashboard's **Settings** page.

## 10. Running the Demo Website

The demo store lives at `frontend/public/demo/` and is served automatically alongside the dashboard — no separate process needed. Locally: `http://localhost:5173/demo/`. In production: `https://YOUR-DEPLOYED-DOMAIN/demo/`.

## 11. Running the Dashboard

`npm run dev:frontend` (or `npm run dev` to run API + dashboard together). Build for production with `npm run build:frontend`, which also copies the latest `tracking-sdk/tracker.js` into `frontend/public/` before building.

## 12. Deployment Instructions

### MongoDB Atlas
1. Create a free (M0) cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Add a database user and allow network access from anywhere (`0.0.0.0/0`) for Vercel's serverless functions, or Atlas's own Vercel integration if you prefer scoped access.
3. Copy the connection string (`mongodb+srv://...`).

### Vercel
1. `npm i -g vercel` (or use `npx vercel`), then `vercel login`.
2. From the repository root: `vercel link` to create/select the project.
3. Set the environment variable: `vercel env add MONGODB_URI` (paste the Atlas connection string; add it for Production, Preview, and Development as needed).
4. Deploy: `vercel --prod`.
5. Vercel builds the dashboard via `@vercel/static-build` (from `frontend/`) and the API via `@vercel/node` (from `api/index.js`) in one project — see `vercel.json`. `tracker.js` and the `demo/` storefront are served as static files because the SDK build step copies them into `frontend/public/` before Vite builds.

### GitHub
The source is pushed to [github.com/allen1407/pulse-analytics](https://github.com/allen1407/pulse-analytics). CI is not configured for this assignment — tests are run locally/on demand via `npm test`.

## 13. Security

A security pass was run over the full stack after initial deployment. Fixed:

- **NoSQL query-operator injection**: `/api/events` and `/api/heatmap` accepted raw `req.query` values into Mongo filters; a payload like `?page_url[$ne]=null` bypassed the intended per-page filter. Fixed by setting Express's `simple` query parser (no bracket/object syntax) plus explicit string-type guards in every controller, with a regression test locking it in.
- **`session_id`/`page_url` validation** tightened to a safe charset and real absolute `http(s)` URLs respectively, at ingestion time.
- **Serverless DB-connection cache bug**: a failed Mongoose connection was cached forever across warm Vercel invocations instead of retrying — fixed in `backend/src/db.js`.
- **Security headers**: `helmet` on the API; `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` on the dashboard/demo pages via `vercel.json` (attached per-route with `continue: true`, since a top-level `headers` key is silently ignored once legacy `routes` is present).
- **Rate limiting correctness**: `trust proxy` set so limits key on the real visitor IP behind Vercel's edge, not the proxy itself.
- Verified: no secrets in git history, `.env` never committed, no `dangerouslySetInnerHTML`/`innerHTML`/`eval` anywhere (React escapes all rendered data by default), `npm audit` clean on the backend.

Deliberately **not** changed, as a product decision for this assignment:

- **No authentication on the dashboard or API.** This is a public demo submitted for grading — evaluators need to open the live link without a login. There are no user accounts or private data to protect; all data is synthetic demo traffic. (A follow-up could add a shared-password gate on the dashboard only, leaving `/api/events` open for the tracker SDK, once grading is complete.)
- **Open CORS (`*`) on the API**, since the tracking SDK must be embeddable on arbitrary third-party domains with no API-key concept in scope.

## 14. Assumptions and Trade-offs

- **Single tenant / single project.** The assignment describes one tracked site at a time, so there's no multi-project API-key scoping — every event lands in one `events` collection. The Settings page shows a static project name/ID for UX completeness, not a stored multi-tenant record.
- **Open CORS on the API.** Because the tracking SDK must be embeddable on arbitrary third-party domains and there's no auth model in scope, the API allows all origins. A production version would scope this with a per-project write key.
- **No authentication.** The dashboard and API are unauthenticated, appropriate for a demo/assignment but not for production use with real user data.
- **Heatmap normalization.** Click coordinates are stored as viewport-relative pixels (`clientX`/`clientY`) plus the visitor's `viewport_width`/`viewport_height`. The heatmap normalizes each click to a 0–1 fraction of the viewport before plotting, so clicks from a phone and a desktop monitor land in comparable positions on one abstract canvas. This is explicitly labeled as an abstract viewport, not a real screenshot of the page, since capturing and storing actual page screenshots was out of scope.
- **Heatmap point cap.** `/api/heatmap` returns at most the 5,000 most recent clicks per page for rendering performance; the response flags `truncated: true` when more exist.
- **Aggregation over in-memory processing.** All session/page/overview analytics use MongoDB aggregation pipelines (`$group`, `$facet`, `$addToSet`) so the API never loads a full event collection into application memory, even as data grows.

## 15. Screenshots

_Add screenshots of the Overview, Sessions, Session Journey, Heatmaps, and Settings pages here once the deployed dashboard has data (open the demo store for a minute first, then refresh the dashboard)._

---

<div align="center">

Built for the CausalFunnel Full Stack Engineer assignment · [Live Dashboard](https://pulse-analytics-seven.vercel.app) · [Demo Store](https://pulse-analytics-seven.vercel.app/demo/) · [Source](https://github.com/allen1407/pulse-analytics)

</div>
