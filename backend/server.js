import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { connectDB } from './src/config/db.js';
import leadRoutes from './src/routes/leadRoutes.js';
import trackingRoutes from './src/routes/trackingRoutes.js';
import analyticsRoutes from './src/routes/analyticsRoutes.js';

const app = express();

// CORS: in local dev allow everything; in production set CORS_ORIGIN to your frontend URL.
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// Health check
app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'lead-tracker-api' });
});

// Feature routes
app.use('/api/leads', leadRoutes); //  capture + list leads
app.use('/api/track', trackingRoutes); //  email open pixel + link click redirect
app.use('/api/analytics', analyticsRoutes); //  dashboard aggregates

// 404 + error handler
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
