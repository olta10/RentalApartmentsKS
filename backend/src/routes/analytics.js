const router = require('express').Router();
const { z } = require('zod');
const pool = require('../config/db');
const config = require('../config');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async');
const { HttpError } = require('../utils/errors');
const pipeline = require('../services/pipeline');

// Public, lightweight numbers for the homepage
router.get('/public', asyncHandler(async (_req, res) => {
  const [[t]] = await pool.query(`SELECT COUNT(*) AS apartments, COUNT(DISTINCT city_id) AS cities, ROUND(AVG(price_monthly),0) AS avg_price FROM apartments WHERE status='approved' AND is_available=1`);
  const [[u]] = await pool.query(`SELECT COUNT(*) AS owners FROM users WHERE role='owner' AND is_active=1`);
  res.json({ ...t, owners: u.owners });
}));

router.use(authenticate, requireRole('admin'));

// Live statistics computed directly from MySQL
router.get('/overview', asyncHandler(async (_req, res) => {
  const [[totals]] = await pool.query(`SELECT
      (SELECT COUNT(*) FROM apartments) AS total_apartments,
      (SELECT COUNT(*) FROM apartments WHERE status='approved') AS approved_apartments,
      (SELECT COUNT(*) FROM users) AS total_users,
      (SELECT COUNT(*) FROM reservations) AS total_reservations,
      (SELECT ROUND(AVG(price_monthly),2) FROM apartments WHERE status='approved') AS avg_price`);
  const [byCity] = await pool.query(`SELECT c.name AS city, COUNT(*) AS apartment_count, ROUND(AVG(a.price_monthly),2) AS avg_price, MIN(a.price_monthly) AS min_price, MAX(a.price_monthly) AS max_price
      FROM apartments a JOIN cities c ON c.id = a.city_id WHERE a.status='approved' GROUP BY c.id, c.name ORDER BY apartment_count DESC`);
  const [resByMonth] = await pool.query(`SELECT DATE_FORMAT(created_at,'%Y-%m') AS month, COUNT(*) AS reservations_count, SUM(status='accepted') AS accepted, ROUND(SUM(total_price),2) AS total_value
      FROM reservations GROUP BY month ORDER BY month`);
  const [listingsByMonth] = await pool.query(`SELECT DATE_FORMAT(created_at,'%Y-%m') AS month, COUNT(*) AS listings_count, ROUND(AVG(price_monthly),2) AS avg_price FROM apartments GROUP BY month ORDER BY month`);
  const [popular] = await pool.query(`SELECT c.name AS city, a.neighborhood, COUNT(DISTINCT a.id) AS listings_count, COUNT(r.id) AS reservations_count, SUM(a.views) AS views
      FROM apartments a JOIN cities c ON c.id = a.city_id LEFT JOIN reservations r ON r.apartment_id = a.id WHERE a.status='approved'
      GROUP BY c.name, a.neighborhood ORDER BY reservations_count DESC, views DESC LIMIT 10`);
  const [byBedrooms] = await pool.query(`SELECT bedrooms, COUNT(*) AS listings_count, ROUND(AVG(price_monthly),2) AS avg_price FROM apartments WHERE status='approved' GROUP BY bedrooms ORDER BY bedrooms`);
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
  res.json({ cityStats, monthly, reservations, popular, comparison, runs, lastRun: runs[0] || null });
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
