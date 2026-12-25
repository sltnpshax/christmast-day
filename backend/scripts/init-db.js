const { pool } = require('../db/pool');
const { ensureSchema } = require('../db/schema');

ensureSchema()
  .then(() => {
    console.log('Schema PostgreSQL siap (tabel wishes & site_settings).');
  })
  .catch((err) => {
    console.error('Gagal menyiapkan schema:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
