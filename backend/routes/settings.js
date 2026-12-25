const express = require('express');
const { pool } = require('../db/pool');
const { cleanText } = require('../lib/text');
const { fetchState } = require('../lib/state');
const { broadcast } = require('../realtime/sse');
const { requireFamily } = require('../middleware/familyAuth');
const {
  SETTINGS_KEY,
  VALID_MOODS,
  VALID_STYLES,
} = require('../config');

const router = express.Router();

// Ubah setting surat, mood & gaya pohon (atomic JSONB merge)
router.patch('/settings', requireFamily(), async (req, res, next) => {
  try {
    const body = req.body || {};
    const patch = {};

    if (typeof body.recipient === 'string') {
      const val = cleanText(body.recipient, 40);
      if (val) patch.recipient = val;
    }
    if (typeof body.sender === 'string') {
      const val = cleanText(body.sender, 32);
      if (val) patch.sender = val;
    }
    if (typeof body.letter === 'string') {
      const val = cleanText(body.letter, 500);
      if (val) patch.letter = val;
    }
    if (typeof body.mood === 'string' && VALID_MOODS.has(body.mood)) {
      patch.mood = body.mood;
    }
    if (typeof body.treeStyle === 'string' && VALID_STYLES.has(body.treeStyle)) {
      patch.treeStyle = body.treeStyle;
    }

    if (Object.keys(patch).length > 0) {
      await pool.query(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (key) DO UPDATE
           SET value = site_settings.value || EXCLUDED.value,
               updated_at = NOW()`,
        [SETTINGS_KEY, JSON.stringify(patch)]
      );
    }

    const state = await fetchState();
    broadcast('state', state);

    return res.json({ state });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
