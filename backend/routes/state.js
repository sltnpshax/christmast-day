const express = require('express');
const { requireFamily } = require('../middleware/familyAuth');
const { fetchState } = require('../lib/state');
const { addClient } = require('../realtime/sse');

const router = express.Router();

// Ambil state pohon & doa (terlindungi PIN)
router.get('/state', requireFamily(), async (_req, res, next) => {
  try {
    const state = await fetchState();
    return res.json(state);
  } catch (err) {
    return next(err);
  }
});

// Stream SSE real-time (pakai ?token=...)
router.get('/events', requireFamily(true), async (req, res, next) => {
  try {
    const state = await fetchState();

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    addClient(req, res);
    res.write(`event: state\ndata: ${JSON.stringify(state)}\n\n`);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
