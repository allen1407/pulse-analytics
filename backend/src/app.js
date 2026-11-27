const express = require('express');
const cors = require('cors');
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
