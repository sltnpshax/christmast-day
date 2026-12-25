const express = require('express');
const { pool } = require('../db/pool');
const { clientCount } = require('../realtime/sse');
const { getLastUpdatedAt } = require('../lib/state');

const router = express.Router();

// Healthcheck publik (tanpa PIN)
router.get('/health', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM wishes');
    res.json({
      ok: true,
      db: 'connected',
      wishesCount: rows[0].count,
      connectedClients: clientCount(),
      updatedAt: getLastUpdatedAt(),
    });
  } catch (err) {
    console.error('[HEALTH ERROR]', err.message);
    res.status(503).json({ ok: false, db: 'disconnected' });
  }
});

module.exports = router;
