/**
 * Entry point Backend API — Pohon Harapan & Kasih (web-natal)
 * Struktur:
 * - config.js          : env & konstanta validasi
 * - app.js             : Express app + middleware + pemasangan route
 * - routes/            : endpoint REST & SSE
 * - realtime/sse.js    : registry klien SSE + broadcast
 * - lib/               : util teks, default data, state mapping
 * - db/                : koneksi pool, schema auto-init, seed data awal
 * - middleware/        : autentikasi PIN & token HMAC
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { pool } = require('./db/pool');
const { ensureSchema } = require('./db/schema');
const { seedIfEmpty } = require('./db/seed');
const { closeAll } = require('./realtime/sse');
const { PORT, ALLOWED_ORIGINS } = require('./config');
const { createApp } = require('./app');

let server;
let isShuttingDown = false;

async function shutdown() {
  if (isShuttingDown) return;
  isShuttingDown = true;

  closeAll();

  const closePool = async () => {
    await pool.end().catch(() => {});
    process.exit(0);
  };

  if (server) {
    server.close(closePool);
  } else {
    await closePool();
  }
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

async function startServer() {
  await ensureSchema();
  await seedIfEmpty();

  const app = createApp();
  server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend web-natal (PostgreSQL) berjalan di http://0.0.0.0:${PORT}`);
    console.log(`CORS diizinkan untuk: ${ALLOWED_ORIGINS.join(', ')}`);
  });
}

startServer().catch((err) => {
  console.error('[BOOT ERROR] Gagal menyalakan backend:', err.message);
  process.exit(1);
});
