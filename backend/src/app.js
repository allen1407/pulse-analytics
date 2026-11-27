const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const { connectDB } = require('./db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const eventsRouter = require('./routes/events');
const sessionsRouter = require('./routes/sessions');
const pagesRouter = require('./routes/pages');
const heatmapRouter = require('./routes/heatmap');
const analyticsRouter = require('./routes/analytics');
const healthRouter = require('./routes/health');

const app = express();

// Running behind Vercel's proxy: trust its X-Forwarded-For so rate limiting and req.ip
// key on the real visitor instead of bucketing every visitor under the proxy's own address.
app.set('trust proxy', 1);

// Use the "simple" query parser (no bracket/object syntax) so a request like
// ?page_url[$ne]=null can never deserialize into { page_url: { $ne: 'null' } } and be
// passed straight into a Mongo filter — closes an entire class of NoSQL query injection.
app.set('query parser', 'simple');

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please slow down.' },
  })
);

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/events', eventsRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/pages', pagesRouter);
app.use('/api/heatmap', heatmapRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/health', healthRouter);

app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
