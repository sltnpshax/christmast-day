const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { IS_PROD, ALLOWED_ORIGINS } = require('./config');
const authRoutes = require('./routes/auth');
const healthRoutes = require('./routes/health');
const stateRoutes = require('./routes/state');
const wishesRoutes = require('./routes/wishes');
const settingsRoutes = require('./routes/settings');

function createApp() {
  const app = express();

  // Wajib di belakang reverse proxy (Railway / Render / Cloudflare)
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true); // healthcheck / curl
        const cleanOrigin = origin.replace(/\/$/, '');
        const wildcardAllowed = !IS_PROD && ALLOWED_ORIGINS.includes('*');
        if (ALLOWED_ORIGINS.includes(cleanOrigin) || wildcardAllowed) {
          return callback(null, true);
        }
        return callback(new Error(`Origin tidak diizinkan oleh CORS: ${origin}`));
      },
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '16kb' }));

  app.use('/api', healthRoutes);
  app.use('/api', authRoutes);
  app.use('/api', stateRoutes);
  app.use('/api', wishesRoutes);
  app.use('/api', settingsRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
  });

  app.use((err, _req, res, _next) => {
    console.error('[API ERROR]', err.message);
    if (err.message && err.message.includes('CORS')) {
      return res.status(403).json({ error: 'Akses domain ditolak.' });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Format JSON tidak valid.' });
    }
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  });

  return app;
}

module.exports = { createApp };
