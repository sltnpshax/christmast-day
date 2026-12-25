const path = require('path');

const PORT = Number(process.env.PORT) || 4000;
const IS_PROD = process.env.NODE_ENV === 'production';

function parseOrigins(value) {
  return String(value || '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

// Gabungkan ALLOWED_ORIGINS dan CLIENT_ORIGIN agar keduanya sama-sama dihormati.
const parsedAllowed = parseOrigins(process.env.ALLOWED_ORIGINS);
const parsedClient = parseOrigins(process.env.CLIENT_ORIGIN);
const ALLOWED_ORIGINS =
  parsedAllowed.length || parsedClient.length
    ? [...new Set([...parsedAllowed, ...parsedClient])]
    : ['http://localhost:3000', 'http://127.0.0.1:3000'];

const SETTINGS_KEY = 'tree_config';
const STORE_PATH = path.join(__dirname, 'data', 'store.json');

const VALID_SHAPES = new Set(['sphere', 'diamond', 'star']);
const VALID_CATEGORIES = new Set(['Doa', 'Syukur', 'Harapan', 'Keluarga']);
const VALID_MOODS = new Set(['cozy', 'bethlehem', 'aurora', 'festive']);
const VALID_STYLES = new Set(['classic', 'frosted', 'golden']);
const MAX_WISHES = 120;

module.exports = {
  PORT,
  IS_PROD,
  ALLOWED_ORIGINS,
  SETTINGS_KEY,
  STORE_PATH,
  VALID_SHAPES,
  VALID_CATEGORIES,
  VALID_MOODS,
  VALID_STYLES,
  MAX_WISHES,
};
