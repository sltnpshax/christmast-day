const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { pool } = require('../db/pool');
const { ensureSchema } = require('../db/schema');

const jsonPath = path.resolve(__dirname, '..', 'data', 'store.json');

async function run() {
  if (!fs.existsSync(jsonPath)) {
    console.log('File data/store.json tidak ditemukan, migrasi dilewati.');
    return;
  }

  await ensureSchema();

  const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  const wishes = Array.isArray(raw)
    ? raw
    : raw.wishes || raw.ornaments || [];

  let inserted = 0;
  for (const item of wishes) {
    const id = String(item.id || crypto.randomUUID());
    const author = String(item.author_name || item.author || item.name || 'Anonim').slice(0, 40);
    const relation = String(item.relation || item.category || 'Keluarga').slice(0, 40);
    const message = String(item.message || item.text || '').slice(0, 280);
    const color = /^#[0-9a-fA-F]{6}$/.test(item.color || '')
      ? item.color
      : '#f59e0b';
    const type = String(item.ornament_type || item.shape || item.type || 'bauble').slice(0, 24);
    const createdAt = item.created_at || item.createdAt || new Date().toISOString();

    if (!message.trim()) continue;

    const res = await pool.query(
      `INSERT INTO wishes (id, author_name, relation, message, color, ornament_type, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO NOTHING`,
      [id, author, relation, message, color, type, createdAt]
    );
    inserted += res.rowCount;
  }

  console.log(`Selesai! ${inserted} data doa masuk ke PostgreSQL.`);
}

run()
  .catch((err) => {
    console.error('Migrasi gagal:', err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
