const router = require('express').Router();
const { z } = require('zod');
const pool = require('../config/db');
const config = require('../config');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async');
const { HttpError } = require('../utils/errors');
const pipeline = require('../services/pipeline');
const { visibleSql } = require('../services/apartmentQueries');

router.get('/public', asyncHandler(async (_req, res) => {
  const [[t]] = await pool.query(`SELECT COUNT(*) AS apartments, COUNT(DISTINCT city_id) AS cities, ROUND(AVG(price_monthly),0) AS avg_price FROM apartments WHERE ${visibleSql()}`);
  const [[u]] = await pool.query(`SELECT COUNT(DISTINCT owner_id) AS owners FROM apartments WHERE ${visibleSql()}`);
  const [bedrooms] = await pool.query(`SELECT bedrooms, COUNT(*) AS count FROM apartments WHERE ${visibleSql()} GROUP BY bedrooms ORDER BY bedrooms`);
  const [types] = await pool.query(`SELECT type, COUNT(*) AS count FROM apartments WHERE ${visibleSql()} GROUP BY type ORDER BY count DESC`);
  res.json({ ...t, owners: u.owners, bedrooms, types });
}));

// Suggested monthly rent for the owner's listing form. The model is trained by Spark (MLlib linear regression);
// its coefficients are stored in MySQL, so the estimate is plain arithmetic here and needs no Spark at request time.
router.get('/price-estimate', authenticate, requireRole('owner', 'admin'), validate({ query: z.object({
  city: z.string().trim().min(1).max(80),
  type: z.enum(['apartment', 'studio', 'penthouse', 'duplex', 'house']),
  bedrooms: z.coerce.number().int().min(0).max(20),
  areaM2: z.coerce.number().int().min(1).max(2000),
}) }), asyncHandler(async (req, res) => {
  const [coefRows] = await pool.query('SELECT feature, coefficient FROM analytics_ml_coefficients').catch(() => [[]]);
  if (!coefRows.length) return res.json({ available: false });
  const [[model]] = await pool.query('SELECT n_train, n_test, rmse, r2 FROM analytics_ml_model WHERE id = 1');
  const c = Object.fromEntries(coefRows.map((r) => [r.feature, Number(r.coefficient)]));
  const { city, type, bedrooms, areaM2 } = req.query;
  // A linear model is only trustworthy inside the range of the data it was trained on, so refuse to extrapolate.
  const [[range]] = await pool.query('SELECT n, area_min, area_max FROM analytics_ml_ranges WHERE type = ?', [type]).catch(() => [[]]);
  if (!range) return res.json({ available: true, reliable: false, reason: 'Nuk ka mjaftueshëm të dhëna trajnimi për këtë lloj banese.' });
  const lo = Math.floor(range.area_min * 0.9), hi = Math.ceil(range.area_max * 1.1);
  if (areaM2 < lo || areaM2 > hi) {
    return res.json({ available: true, reliable: false, reason: `Sipërfaqja ${areaM2} m² është jashtë diapazonit të të dhënave të trajnimit për këtë lloj (${range.area_min}–${range.area_max} m²), prandaj nuk jepet sugjerim.` });
  }
  const raw = c.intercept + c.area_m2 * areaM2 + c.bedrooms * bedrooms + (c[`city=${city}`] || 0) + (c[`type=${type}`] || 0);
  const estimate = Math.max(Math.round(raw), 0);
  const margin = Math.round(Number(model.rmse));
  res.json({ available: true, reliable: true, estimate, low: Math.max(estimate - margin, 0), high: estimate + margin, rmse: model.rmse, r2: model.r2, trainedOn: model.n_train });
}));

router.use(authenticate, requireRole('admin'));

// Live statistics computed directly from MySQL
router.get('/overview', asyncHandler(async (_req, res) => {
  const real = (alias) => (config.showDemoListings ? '1=1' : `${alias}.is_demo = 0`);
  const [[totals]] = await pool.query(`SELECT
      (SELECT COUNT(*) FROM apartments a WHERE ${real('a')}) AS total_apartments,
      (SELECT COUNT(*) FROM apartments a WHERE a.status='approved' AND ${real('a')}) AS approved_apartments,
      (SELECT COUNT(*) FROM users) AS total_users,
      (SELECT COUNT(*) FROM reservations r JOIN apartments a ON a.id = r.apartment_id WHERE ${real('a')}) AS total_reservations,
      (SELECT ROUND(AVG(a.price_monthly),2) FROM apartments a WHERE a.status='approved' AND ${real('a')}) AS avg_price`);
  const [byCity] = await pool.query(`SELECT c.name AS city, COUNT(*) AS apartment_count, ROUND(AVG(a.price_monthly),2) AS avg_price, MIN(a.price_monthly) AS min_price, MAX(a.price_monthly) AS max_price
      FROM apartments a JOIN cities c ON c.id = a.city_id WHERE a.status='approved' AND ${real('a')} GROUP BY c.id, c.name ORDER BY apartment_count DESC`);
  const [resByMonth] = await pool.query(`SELECT DATE_FORMAT(r.created_at,'%Y-%m') AS month, COUNT(*) AS reservations_count, SUM(r.status='accepted') AS accepted, ROUND(SUM(r.total_price),2) AS total_value
      FROM reservations r JOIN apartments a ON a.id = r.apartment_id WHERE ${real('a')} GROUP BY month ORDER BY month`);
  const [listingsByMonth] = await pool.query(`SELECT DATE_FORMAT(a.created_at,'%Y-%m') AS month, COUNT(*) AS listings_count, ROUND(AVG(a.price_monthly),2) AS avg_price FROM apartments a WHERE ${real('a')} GROUP BY month ORDER BY month`);
  const [popular] = await pool.query(`SELECT c.name AS city, a.neighborhood, COUNT(DISTINCT a.id) AS listings_count, COUNT(r.id) AS reservations_count, SUM(a.views) AS views
      FROM apartments a JOIN cities c ON c.id = a.city_id LEFT JOIN reservations r ON r.apartment_id = a.id WHERE a.status='approved' AND ${real('a')}
      GROUP BY c.name, a.neighborhood ORDER BY reservations_count DESC, views DESC LIMIT 10`);
  const [byBedrooms] = await pool.query(`SELECT a.bedrooms, COUNT(*) AS listings_count, ROUND(AVG(a.price_monthly),2) AS avg_price FROM apartments a WHERE a.status='approved' AND ${real('a')} GROUP BY a.bedrooms ORDER BY a.bedrooms`);
  res.json({ totals, byCity, reservationsByMonth: resByMonth, listingsByMonth, popularLocations: popular, priceByBedrooms: byBedrooms });
}));


// Results computed by Spark from Kafka events
router.get('/processed', asyncHandler(async (_req, res) => {
  const [cityStats] = await pool.query('SELECT city, apartment_count, avg_price, min_price, max_price, avg_price_per_m2, updated_at FROM analytics_city_stats ORDER BY apartment_count DESC');
  const [monthly] = await pool.query('SELECT month, listings_count, avg_price FROM analytics_monthly_listings ORDER BY month');
  const [reservations] = await pool.query('SELECT month, reservations_count, total_value, avg_nights FROM analytics_reservation_stats ORDER BY month');
  const [popular] = await pool.query('SELECT city, neighborhood, listings_count, reservations_count, popularity_score FROM analytics_popular_locations ORDER BY popularity_score DESC LIMIT 10');
  const [comparison] = await pool.query('SELECT city, bedrooms, listings_count, avg_price, vs_national_pct FROM analytics_price_comparison ORDER BY city, bedrooms');
  const [runs] = await pool.query('SELECT id, started_at, finished_at, events_read, events_valid, events_invalid, events_duplicate FROM processing_runs ORDER BY id DESC LIMIT 5');
  const [[mlModel]] = await pool.query('SELECT trained_at, algorithm, n_train, n_test, rmse, mae, r2, baseline_rmse FROM analytics_ml_model WHERE id = 1').catch(() => [[]]);
  const [mlCoefficients] = await pool.query('SELECT feature, coefficient FROM analytics_ml_coefficients ORDER BY feature').catch(() => [[]]);
  // listings priced furthest from what the model expects (|difference| largest)
  const [mlOutliers] = await pool.query(`SELECT p.apartment_id, a.title, p.actual_price, p.predicted_price, p.diff_pct, p.is_test
    FROM analytics_ml_predictions p LEFT JOIN apartments a ON a.id = p.apartment_id ORDER BY ABS(p.diff_pct) DESC LIMIT 8`).catch(() => [[]]);
  res.json({ cityStats, monthly, reservations, popular, comparison, runs, lastRun: runs[0] || null, ml: mlModel ? { model: mlModel, coefficients: mlCoefficients, outliers: mlOutliers } : null });
}));

router.post('/backfill', asyncHandler(async (_req, res) => {
  if (!config.kafka.enabled) throw new HttpError(503, 'Kafka nuk është i aktivizuar (KAFKA_ENABLED=false).');
  try { res.json(await pipeline.backfill()); } catch (e) { throw new HttpError(503, `Kafka nuk është i arritshëm: ${e.message}`); }
}));

router.post('/test-events', validate({ body: z.object({ valid: z.number().int().min(1).max(200).default(20), duplicates: z.number().int().min(0).max(50).default(5), invalid: z.number().int().min(0).max(5).default(5) }).default({}) }), asyncHandler(async (req, res) => {
  if (!config.kafka.enabled) throw new HttpError(503, 'Kafka nuk është i aktivizuar (KAFKA_ENABLED=false).');
  try { res.json(await pipeline.sendTestEvents(req.body)); } catch (e) { throw new HttpError(503, `Kafka nuk është i arritshëm: ${e.message}`); }
}));

module.exports = router;
