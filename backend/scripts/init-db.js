/* Creates schema + loads seed data. Usage: node scripts/init-db.js [--no-seed]
   Uses DB_ADMIN_USER / DB_ADMIN_PASSWORD (needs CREATE privileges) and DB_NAME (default rental_ks). */
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const mysql = require('mysql2/promise');

async function initDb({ seed = true } = {}) {
  const dbName = process.env.DB_NAME || 'rental_ks';
  if (!/^[A-Za-z0-9_]+$/.test(dbName)) throw new Error('Invalid DB_NAME');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_ADMIN_USER || process.env.DB_USER, password: process.env.DB_ADMIN_PASSWORD ?? process.env.DB_PASSWORD ?? '',
    multipleStatements: true, charset: 'utf8mb4',
  });
  const dir = path.join(__dirname, '..', '..', 'database');
  const rename = (sql) => sql.replace(/rental_ks/g, dbName);
  await conn.query(rename(fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8')));
  if (seed) await conn.query(rename(fs.readFileSync(path.join(dir, 'seed.sql'), 'utf8')));
  await conn.end();
  return dbName;
}

module.exports = initDb;
if (require.main === module) {
  initDb({ seed: !process.argv.includes('--no-seed') })
    .then((n) => { console.log(`Database "${n}" initialised.`); })
    .catch((e) => { console.error(e.message); process.exit(1); });
}
