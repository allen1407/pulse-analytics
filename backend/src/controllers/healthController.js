const mongoose = require('mongoose');
const { connectionState } = require('../db');

async function getHealth(req, res) {
  let dbStatus = connectionState();
  try {
    await mongoose.connection.db?.admin().ping();
    if (dbStatus === 'connected') dbStatus = 'connected';
  } catch {
    dbStatus = 'disconnected';
  }

  res.json({
    status: 'ok',
    db: dbStatus,
    uptime_seconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}

module.exports = { getHealth };
