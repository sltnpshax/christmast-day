const { pool } = require('../db/pool');
const { DEFAULT_DATA } = require('./defaults');
const { cleanText, sanitizeHex, formatDateID } = require('./text');
const {
  SETTINGS_KEY,
  VALID_CATEGORIES,
  VALID_SHAPES,
  VALID_MOODS,
  VALID_STYLES,
  MAX_WISHES,
} = require('../config');

// Mapping baris tabel PostgreSQL -> format JSON frontend
function rowToWish(row) {
  return {
    id: row.id,
    author: row.author_name,
    category: VALID_CATEGORIES.has(row.relation) ? row.relation : 'Doa',
    message: row.message,
    color: sanitizeHex(row.color),
    shape: VALID_SHAPES.has(row.ornament_type) ? row.ornament_type : 'sphere',
    date: formatDateID(row.created_at),
  };
}

let lastUpdatedAt = DEFAULT_DATA.updatedAt;

function getLastUpdatedAt() {
  return lastUpdatedAt;
}

async function fetchState() {
  const [settingsRes, wishesRes] = await Promise.all([
    pool.query('SELECT value, updated_at FROM site_settings WHERE key = $1', [
      SETTINGS_KEY,
    ]),
    pool.query(
      `SELECT id, author_name, relation, message, color, ornament_type, created_at
       FROM wishes
       ORDER BY created_at DESC
       LIMIT $1`,
      [MAX_WISHES]
    ),
  ]);

  const saved = settingsRes.rows[0]?.value || {};
  const settingsUpdated = settingsRes.rows[0]?.updated_at
    ? new Date(settingsRes.rows[0].updated_at).getTime()
    : 0;
  const latestWishUpdated = wishesRes.rows[0]?.created_at
    ? new Date(wishesRes.rows[0].created_at).getTime()
    : 0;
  const newestTs = Math.max(settingsUpdated, latestWishUpdated);
  const updatedAt = newestTs
    ? new Date(newestTs).toISOString()
    : new Date().toISOString();

  lastUpdatedAt = updatedAt;

  return {
    recipient: cleanText(saved.recipient || DEFAULT_DATA.recipient, 40),
    sender: cleanText(saved.sender || DEFAULT_DATA.sender, 32),
    letter: cleanText(saved.letter || DEFAULT_DATA.letter, 500),
    mood: VALID_MOODS.has(saved.mood) ? saved.mood : 'cozy',
    treeStyle: VALID_STYLES.has(saved.treeStyle) ? saved.treeStyle : 'classic',
    updatedAt,
    wishes: wishesRes.rows.map(rowToWish),
  };
}

module.exports = { rowToWish, fetchState, getLastUpdatedAt };
