const router = require('express').Router();
const pool = require('../config/db');
const asyncHandler = require('../utils/async');
const { visibleSql } = require('../services/apartmentQueries');

router.get('/', asyncHandler(async (_req, res) => {
  const [rows] = await pool.execute(
    `SELECT c.id, c.name, c.region, c.latitude, c.longitude,
            (SELECT COUNT(*) FROM apartments a WHERE a.city_id = c.id AND ${visibleSql('a.')}) AS apartment_count
       FROM cities c ORDER BY apartment_count DESC, c.name`);
  res.json({ cities: rows });
}));

module.exports = router;
