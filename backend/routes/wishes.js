const crypto = require('crypto');
const express = require('express');
const { pool } = require('../db/pool');
const { cleanText, sanitizeHex } = require('../lib/text');
const { fetchState, rowToWish } = require('../lib/state');
const { broadcast } = require('../realtime/sse');
const {
  requireFamily,
  requireAdminIfConfigured,
} = require('../middleware/familyAuth');
const {
  SETTINGS_KEY,
  VALID_CATEGORIES,
  VALID_SHAPES,
} = require('../config');

const router = express.Router();

// Tambah doa baru (terlindungi PIN keluarga)
router.post('/wishes', requireFamily(), async (req, res, next) => {
  try {
    const author = cleanText(req.body?.author, 30);
    const message = cleanText(req.body?.message, 220);
    const rawCat = cleanText(req.body?.category, 16);
    const rawShape = cleanText(req.body?.shape, 16);
    const color = sanitizeHex(req.body?.color);

    if (!author || !message) {
      return res
        .status(400)
        .json({ error: 'Nama pengirim dan isi doa wajib diisi.' });
    }

    const id = `w_${crypto.randomUUID().slice(0, 12)}`;
    const category = VALID_CATEGORIES.has(rawCat) ? rawCat : 'Doa';
    const shape = VALID_SHAPES.has(rawShape) ? rawShape : 'sphere';

    const { rows } = await pool.query(
      `INSERT INTO wishes (id, author_name, relation, message, color, ornament_type)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, author_name, relation, message, color, ornament_type, created_at`,
      [id, author, category, message, color, shape]
    );

    const newWish = rowToWish(rows[0]);
    const state = await fetchState();
    broadcast('state', state);

    return res.status(201).json({ wish: newWish, state });
  } catch (err) {
    return next(err);
  }
});

// Hapus doa (khusus ADMIN_PIN jika diset di .env)
router.delete(
  '/wishes/:id',
  requireFamily(),
  requireAdminIfConfigured,
  async (req, res, next) => {
    try {
      const id = cleanText(req.params.id, 64);
      const { rowCount } = await pool.query(
        'DELETE FROM wishes WHERE id = $1',
        [id]
      );

      if (rowCount === 0) {
        return res.status(404).json({ error: 'Ornamen doa tidak ditemukan.' });
      }

      await pool.query(
        'UPDATE site_settings SET updated_at = NOW() WHERE key = $1',
        [SETTINGS_KEY]
      );

      const state = await fetchState();
      broadcast('state', state);

      return res.json({ deletedId: id, state });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
