const express = require('express');
const cors = require('cors');
const { getDatabaseStatus } = require('./config/db');
const incidentRoutes = require('./routes/incidentRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function resolveCorsOrigin() {
  const raw = process.env.CLIENT_ORIGIN;
  if (!raw || raw.trim() === '*') return '*';
  const origins = raw.split(',').map((origin) => origin.trim()).filter(Boolean);
  return origins.length === 1 ? origins[0] : origins;
}

const app = express();
app.disable('x-powered-by');

app.use(cors({ origin: resolveCorsOrigin() }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'CloudOps Incident Management API',
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

app.use('/api/incidents', incidentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
