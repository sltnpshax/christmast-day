import crypto from 'node:crypto';
import { Pool } from 'pg';

const globalForDb = globalThis;

const SETTINGS_KEY = 'tree_config';
const VALID_SHAPES = new Set(['sphere', 'diamond', 'star']);
const VALID_CATEGORIES = new Set(['Doa', 'Syukur', 'Harapan', 'Keluarga']);
const VALID_MOODS = new Set(['cozy', 'bethlehem', 'aurora', 'festive']);
const VALID_STYLES = new Set(['classic', 'frosted', 'golden']);
const MAX_WISHES = 120;

export { SETTINGS_KEY, VALID_SHAPES, VALID_CATEGORIES, VALID_MOODS, VALID_STYLES };

const SEED_SETTINGS = {
  recipient: 'Sahabatku & Keluarga',
  sender: 'Sahabat Terbaikmu',
  letter:
    'Di hari Natal yang penuh damai ini, aku menyiapkan ruang kecil yang hangat ini khusus untukmu dan seluruh keluarga di rumah.\n\nTerima kasih sudah menjadi sahabat yang selalu membawa kebaikan dan tawa sepanjang tahun ini. Semoga terang Natal memenuhi setiap sudut rumah kalian dengan kesehatan, sukacita, dan berkat yang melimpah.\n\nSilakan putar pohonnya, klik bintang di puncak, buka kotak kado di bawah pohon, dan ajak seluruh keluarga menggantungkan ornamen doa bersama.',
  mood: 'cozy',
  treeStyle: 'classic',
};

const SEED_WISHES = [
  {
    id: 'w1',
    author: 'Sahabatmu',
    category: 'Doa',
    message:
      'Selamat Natal! Semoga damai dan sukacita selalu menyertai langkahmu dan keluarga sepanjang tahun mendatang.',
    color: '#d4a34b',
    shape: 'star',
  },
  {
    id: 'w2',
    author: 'Ayah & Ibu',
    category: 'Syukur',
    message:
      'Bersyukur rumah selalu penuh tawa. Tuhan berkati kesehatan dan masa depan anak-anak kami.',
    color: '#c93640',
    shape: 'sphere',
  },
  {
    id: 'w3',
    author: 'Kakak',
    category: 'Harapan',
    message:
      'Kiranya tahun baru membuka pintu kesempatan baik dan hati yang selalu bersyukur.',
    color: '#4e89b8',
    shape: 'diamond',
  },
  {
    id: 'w4',
    author: 'Adik',
    category: 'Keluarga',
    message:
      'Semoga kita selalu bisa makan malam hangat dan liburan bareng seperti hari ini. Merry Christmas!',
    color: '#e8edf2',
    shape: 'sphere',
  },
  {
    id: 'w5',
    author: 'Oma & Opa',
    category: 'Doa',
    message:
      'Tetap rukun, saling mengasihi, dan jadilah terang bagi sesama di mana pun berada.',
    color: '#d4a34b',
    shape: 'sphere',
  },
  {
    id: 'w6',
    author: 'Om & Tante',
    category: 'Syukur',
    message:
      'Sukacita Natal yang berlimpah dan kebahagiaan tanpa henti untuk seluruh keluarga di rumah!',
    color: '#c93640',
    shape: 'diamond',
  },
];

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS wishes (
  id TEXT PRIMARY KEY,
  author_name VARCHAR(40) NOT NULL,
  relation VARCHAR(40) DEFAULT 'Keluarga',
  message VARCHAR(280) NOT NULL,
  color VARCHAR(7) NOT NULL DEFAULT '#f59e0b'
    CHECK (color ~ '^#[0-9a-fA-F]{6}$'),
  ornament_type VARCHAR(24) NOT NULL DEFAULT 'bauble',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wishes_created_at
  ON wishes (created_at DESC);

CREATE TABLE IF NOT EXISTS site_settings (
  key VARCHAR(64) PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

export function cleanText(value, maxLen) {
  return String(value ?? '')
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeHex(hex) {
  return /^#[0-9a-fA-F]{6}$/.test(String(hex || ''))
    ? String(hex).toLowerCase()
    : '#d4a34b';
}

export function formatDateID(dateInput) {
  try {
    const d = dateInput ? new Date(dateInput) : new Date();
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    }).format(d);
  } catch (_err) {
    return '25 Des 2026';
  }
}

export function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL belum diset di environment variable.');
  }
  if (!globalForDb.__webNatalPool) {
    globalForDb.__webNatalPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl:
        process.env.DATABASE_SSL === 'true'
          ? { rejectUnauthorized: false }
          : false,
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 15000,
    });
    globalForDb.__webNatalPool.on('error', (err) => {
      console.error('[DB POOL]', err.message);
    });
  }
  return globalForDb.__webNatalPool;
}

async function initDb() {
  const pool = getPool();
  await pool.query(SCHEMA_SQL);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(727001)');

    const check = await client.query(
      'SELECT 1 FROM site_settings WHERE key = $1',
      [SETTINGS_KEY]
    );

    if (check.rowCount === 0) {
      await client.query(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (key) DO NOTHING`,
        [SETTINGS_KEY, JSON.stringify(SEED_SETTINGS)]
      );

      const countRes = await client.query(
        'SELECT COUNT(*)::int AS count FROM wishes'
      );

      if (countRes.rows[0].count === 0) {
        const baseTime = Date.now();
        for (let i = 0; i < SEED_WISHES.length; i += 1) {
          const item = SEED_WISHES[i];
          const createdAt = new Date(baseTime - i * 1000).toISOString();
          await client.query(
            `INSERT INTO wishes (id, author_name, relation, message, color, ornament_type, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (id) DO NOTHING`,
            [
              item.id,
              cleanText(item.author, 30),
              VALID_CATEGORIES.has(item.category) ? item.category : 'Doa',
              cleanText(item.message, 220),
              sanitizeHex(item.color),
              VALID_SHAPES.has(item.shape) ? item.shape : 'sphere',
              createdAt,
            ]
          );
        }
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

export async function ensureReady() {
  if (!globalForDb.__webNatalReady) {
    globalForDb.__webNatalReady = initDb().catch((err) => {
      globalForDb.__webNatalReady = null;
      throw err;
    });
  }
  await globalForDb.__webNatalReady;
}

export function rowToWish(row) {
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

export async function fetchState() {
  await ensureReady();
  const pool = getPool();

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

  return {
    recipient: cleanText(saved.recipient || SEED_SETTINGS.recipient, 40),
    sender: cleanText(saved.sender || SEED_SETTINGS.sender, 32),
    letter: cleanText(saved.letter || SEED_SETTINGS.letter, 500),
    mood: VALID_MOODS.has(saved.mood) ? saved.mood : 'cozy',
    treeStyle: VALID_STYLES.has(saved.treeStyle) ? saved.treeStyle : 'classic',
    updatedAt,
    wishes: wishesRes.rows.map(rowToWish),
  };
}

export function newWishId() {
  return `w_${crypto.randomUUID().slice(0, 12)}`;
}
