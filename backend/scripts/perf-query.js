/* Measures the main search query with and without its composite index on a 100k-row copy of `apartments`.
   Usage: node scripts/perf-query.js   (needs DB_ADMIN_* privileges to create a temporary table) */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const mysql = require('mysql2/promise');

(async () => {
  const c = await mysql.createConnection({ host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306), user: process.env.DB_ADMIN_USER || process.env.DB_USER, password: process.env.DB_ADMIN_PASSWORD ?? process.env.DB_PASSWORD ?? '', database: process.env.DB_NAME || 'rental_ks', multipleStatements: true });
  await c.query('DROP TABLE IF EXISTS apartments_perf');
  await c.query('CREATE TABLE apartments_perf LIKE apartments');
  await c.query('ALTER TABLE apartments_perf DROP INDEX ft_apt_search'); // keep the test focused on B-tree indexes
  await c.query(`INSERT INTO apartments_perf (owner_id, city_id, title, description, neighborhood, price_monthly, bedrooms, area_m2, type, status)
    SELECT 2, 1 + (n % 16), CONCAT('Perf ', n), 'x', 'Qendra', 100 + (n % 900), n % 5, 30 + (n % 100), 'apartment', IF(n % 10 = 0, 'pending', 'approved')
      FROM (SELECT a.n + b.n*10 + c.n*100 + d.n*1000 + e.n*10000 AS n FROM
        (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) a,
        (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) b,
        (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) c,
        (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) d,
        (SELECT 0 n UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) e) t`);
  await c.query('ANALYZE TABLE apartments_perf');
  const [[{ n }]] = await c.query('SELECT COUNT(*) n FROM apartments_perf');
  const sql = (hint) => `SELECT id, title, price_monthly FROM apartments_perf a ${hint} WHERE a.city_id = 1 AND a.price_monthly BETWEEN 300 AND 500 ORDER BY a.price_monthly ASC LIMIT 12`;
  const time = async (q, runs = 30) => { const t = []; for (let i = 0; i < runs; i++) { const s = process.hrtime.bigint(); await c.query(q); t.push(Number(process.hrtime.bigint() - s) / 1e6); } t.sort((a, b) => a - b); return { avg: +(t.reduce((x, y) => x + y) / runs).toFixed(2), p95: +t[Math.floor(runs * 0.95) - 1].toFixed(2) }; };
  const withIdx = await time(sql(''));
  const noIdx = await time(sql('IGNORE INDEX (idx_apt_city_price, idx_apt_status_avail, idx_apt_bedrooms, idx_apt_type)'));
  const [planWith] = await c.query('EXPLAIN ' + sql(''));
  const [planNo] = await c.query('EXPLAIN ' + sql('IGNORE INDEX (idx_apt_city_price, idx_apt_status_avail, idx_apt_bedrooms, idx_apt_type)'));
  console.log(JSON.stringify({ rows: n, query: sql('').replace('apartments_perf', 'apartments'), withIndex_ms: withIdx, withoutIndex_ms: noIdx,
    explainWithIndex: { key: planWith[0].key, type: planWith[0].type, rows: planWith[0].rows }, explainWithoutIndex: { key: planNo[0].key, type: planNo[0].type, rows: planNo[0].rows } }, null, 2));
  await c.query('DROP TABLE apartments_perf');
  await c.end();
})().catch((e) => { console.error(e); process.exit(1); });
