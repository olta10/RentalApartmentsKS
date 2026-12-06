const router = require('express').Router();
const { z } = require('zod');
const pool = require('../config/db');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async');
const { notFound, badRequest, forbidden } = require('../utils/errors');
const { searchApartments } = require('../services/apartmentQueries');
const { apartmentSnapshot, reservationSnapshot } = require('../services/snapshots');
const events = require('../services/events');
const { SELECT: RES_SELECT } = require('./reservations');

router.use(authenticate, requireRole('admin'));
const idParam = z.object({ id: z.coerce.number().int().positive() });

router.get('/stats', asyncHandler(async (_req, res) => {
  const [[s]] = await pool.query(`SELECT
      (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM users WHERE role='owner') AS owners, (SELECT COUNT(*) FROM users WHERE role='renter') AS renters,
      (SELECT COUNT(*) FROM apartments) AS apartments, (SELECT COUNT(*) FROM apartments WHERE status='pending') AS pending_apartments,
      (SELECT COUNT(*) FROM reservations) AS reservations, (SELECT COUNT(*) FROM reservations WHERE status='pending') AS pending_reservations,
      (SELECT COUNT(*) FROM messages) AS messages`);
  res.json({ stats: s });
}));

// ----- Users -----
router.get('/users', validate({ query: z.object({ q: z.string().trim().max(100).optional(), role: z.enum(['renter', 'owner', 'admin']).optional() }) }), asyncHandler(async (req, res) => {
  const where = []; const p = [];
  if (req.query.role) { where.push('role = ?'); p.push(req.query.role); }
  if (req.query.q) { where.push('(full_name LIKE ? OR email LIKE ?)'); p.push(`%${req.query.q}%`, `%${req.query.q}%`); }
  const [rows] = await pool.execute(`SELECT id, full_name, email, role, phone, is_active, created_at FROM users ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id`, p);
  res.json({ users: rows });
}));

router.patch('/users/:id', validate({ params: idParam, body: z.object({ isActive: z.boolean().optional(), role: z.enum(['renter', 'owner', 'admin']).optional() }) }), asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) throw forbidden('Nuk mund të ndryshoni llogarinë tuaj nga paneli.');
  const { isActive, role } = req.body;
  if (isActive === undefined && !role) throw badRequest('Asnjë ndryshim i dërguar.');
  const [r] = await pool.execute('UPDATE users SET is_active = COALESCE(?, is_active), role = COALESCE(?, role) WHERE id = ?', [isActive === undefined ? null : (isActive ? 1 : 0), role ?? null, req.params.id]);
  if (!r.affectedRows) throw notFound('Përdoruesi nuk u gjet.');
  const [rows] = await pool.execute('SELECT id, full_name, email, role, phone, is_active FROM users WHERE id = ?', [req.params.id]);
  res.json({ user: rows[0] });
}));

router.delete('/users/:id', validate({ params: idParam }), asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) throw forbidden('Nuk mund ta fshini llogarinë tuaj.');
  const [r] = await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) throw notFound('Përdoruesi nuk u gjet.');
  res.status(204).end();
}));

// ----- Apartments moderation -----
router.get('/apartments', validate({ query: z.object({ status: z.enum(['pending', 'approved', 'rejected']).optional(), page: z.coerce.number().int().min(1).optional(), limit: z.coerce.number().int().min(1).max(100).optional() }) }), asyncHandler(async (req, res) => {
  res.json(await searchApartments({ limit: 50, ...req.query }, { publicOnly: false }));
}));

router.patch('/apartments/:id/status', validate({ params: idParam, body: z.object({ status: z.enum(['approved', 'rejected', 'pending']) }) }), asyncHandler(async (req, res) => {
  const [r] = await pool.execute('UPDATE apartments SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
  if (!r.affectedRows) throw notFound('Apartamenti nuk u gjet.');
  const snap = await apartmentSnapshot(req.params.id);
  await events.publish('apartment.updated', snap);
  res.json({ apartment: snap });
}));

// ----- Reservations -----
router.get('/reservations', asyncHandler(async (_req, res) => {
  const [rows] = await pool.execute(`${RES_SELECT} ORDER BY r.created_at DESC, r.id DESC LIMIT 200`);
  res.json({ reservations: rows });
}));

router.patch('/reservations/:id/status', validate({ params: idParam, body: z.object({ status: z.enum(['pending', 'accepted', 'rejected', 'cancelled']) }) }), asyncHandler(async (req, res) => {
  const [r] = await pool.execute('UPDATE reservations SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
  if (!r.affectedRows) throw notFound('Rezervimi nuk u gjet.');
  await events.publish('reservation.status_changed', await reservationSnapshot(req.params.id));
  const [rows] = await pool.execute(`${RES_SELECT} WHERE r.id = ?`, [req.params.id]);
  res.json({ reservation: rows[0] });
}));

router.delete('/reservations/:id', validate({ params: idParam }), asyncHandler(async (req, res) => {
  const [r] = await pool.execute('DELETE FROM reservations WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) throw notFound('Rezervimi nuk u gjet.');
  res.status(204).end();
}));

module.exports = router;
