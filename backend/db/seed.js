const crypto = require('crypto');
const { pool } = require('./pool');
const { cleanText, sanitizeHex } = require('../lib/text');
const { loadSeedSource } = require('../lib/defaults');
const {
  SETTINGS_KEY,
  VALID_CATEGORIES,
  VALID_SHAPES,
} = require('../config');

async function seedIfEmpty() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const settingsCheck = await client.query(
      'SELECT 1 FROM site_settings WHERE key = $1',
      [SETTINGS_KEY]
    );

    if (settingsCheck.rowCount === 0) {
      const seed = loadSeedSource();

      await client.query(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (key) DO NOTHING`,
        [
          SETTINGS_KEY,
          JSON.stringify({
            recipient: seed.recipient,
            sender: seed.sender,
            letter: seed.letter,
            mood: seed.mood,
            treeStyle: seed.treeStyle,
          }),
        ]
      );

      const wishesCount = await client.query(
        'SELECT COUNT(*)::int AS count FROM wishes'
      );

      if (wishesCount.rows[0].count === 0) {
        const baseTime = Date.now();
        for (let i = 0; i < seed.wishes.length; i += 1) {
          const item = seed.wishes[i];
          const author = cleanText(item.author || item.author_name || 'Anonim', 30);
          const message = cleanText(item.message || item.text || '', 220);
          if (!author || !message) continue;

          const id = cleanText(item.id || `w_${crypto.randomUUID().slice(0, 12)}`, 64);
          const rawCat = cleanText(item.category || item.relation, 16);
          const rawShape = cleanText(item.shape || item.ornament_type, 16);
          const category = VALID_CATEGORIES.has(rawCat) ? rawCat : 'Doa';
          const shape = VALID_SHAPES.has(rawShape) ? rawShape : 'sphere';
          const color = sanitizeHex(item.color);
          const createdAt = new Date(baseTime - i * 1000).toISOString();

          await client.query(
            `INSERT INTO wishes (id, author_name, relation, message, color, ornament_type, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (id) DO NOTHING`,
            [id, author, category, message, color, shape, createdAt]
          );
        }
        console.log('[SEED] Data awal berhasil dimasukkan ke PostgreSQL.');
      }
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { seedIfEmpty };
