const router = require('express').Router();
const { z } = require('zod');
const pool = require('../config/db');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/async');
const { notFound } = require('../utils/errors');
const { LIST_COLUMNS, visibleSql } = require('../services/apartmentQueries');

const param = z.object({ apartmentId: z.coerce.number().int().positive() });
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT ${LIST_COLUMNS}, f.created_at AS favorited_at
       FROM favorites f JOIN apartments a ON a.id = f.apartment_id JOIN cities c ON c.id = a.city_id
      WHERE f.user_id = ? AND ${visibleSql('a.')} ORDER BY f.created_at DESC`, [req.user.id]);
  res.json({ favorites: rows });
}));

router.post('/:apartmentId', validate({ params: param }), asyncHandler(async (req, res) => {
  const [apt] = await pool.execute(`SELECT id FROM apartments WHERE id = ? AND ${visibleSql()}`, [req.params.apartmentId]);
  if (!apt.length) throw notFound('Apartamenti nuk u gjet.');
  await pool.execute('INSERT IGNORE INTO favorites (user_id, apartment_id) VALUES (?,?)', [req.user.id, req.params.apartmentId]);
  res.status(201).json({ favorite: true });
}));

router.delete('/:apartmentId', validate({ params: param }), asyncHandler(async (req, res) => {
  await pool.execute('DELETE FROM favorites WHERE user_id = ? AND apartment_id = ?', [req.user.id, req.params.apartmentId]);
  res.status(204).end();
}));

module.exports = router;
